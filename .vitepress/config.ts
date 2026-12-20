import { createRequire } from "node:module";
import { basename, dirname, resolve } from "node:path";
import { existsSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { defineConfig } from "vitepress";
import tailwindcss from "@tailwindcss/vite";
import { defaults } from "./defaults";
import { deepMerge } from "./merge";
import { createLinks } from "./links";
import { packageAliases } from "./packages";

// Site root: DOCS_DIR (set by bin/docs.ts) or this project when run directly.
const projectRoot = resolve(import.meta.dirname, "..");
const docsDir = resolve(process.env.DOCS_DIR ?? projectRoot);
const name = basename(docsDir);
// Temp location, unique per folder (name + short hash of its full path)
const tmpRoot = resolve(
  tmpdir(),
  "doc-server",
  `${name}-${createHash("sha1").update(docsDir).digest("hex").slice(0, 8)}`,
);

// Optional per-folder overrides: <docs dir>/docs.config.{ts,mjs,js}.
// Keep it a plain `export default { ... }`; it can't import 'vitepress' from there.
let overrides: Record<string, unknown> = {};
for (const file of ["docs.config.ts", "docs.config.mjs", "docs.config.js"]) {
  const path = resolve(docsDir, file);
  if (existsSync(path)) {
    overrides = (await import(pathToFileURL(path).href)).default ?? {};
    break;
  }
}

// Pages outside this project can't resolve `vue` by themselves.
const vueDir = dirname(createRequire(import.meta.url).resolve("vue/package.json"));

// VitePress asks Vite to prebundle `vitepress > <dep>`, but Vite looks `vitepress` up from the
// served folder (which has no node_modules). Rewrite those entries to plain package names and
// alias the names to the real install dirs, so prebundling works for any folder.
const vitepressPkg = realpathSync(
  dirname(createRequire(import.meta.url).resolve("vitepress/package.json")),
);
const vitepressDeps = ["@vue/devtools-api", "@vueuse/core"].map((dep) => ({
  dep,
  dir: realpathSync(resolve(vitepressPkg, "..", dep)), // pnpm: deps are siblings
}));

// Packages from this project's node_modules that served folders can import (theme.ts, .vue, md
// scripts). Add a name here to expose another one, with all its subpath exports.
const exposedPackages = ["motion"];
const packageAliasEntries = exposedPackages.flatMap(packageAliases);

// Optional per-folder theme: <docs dir>/theme.ts (layout slots, enhanceApp, global components)
// and <docs dir>/theme.css. Exposed as virtual modules that resolve to an empty module when the
// file is absent, so folders without them are unaffected.
const emptyId = "\0virtual:doc-server/empty";
const themeVirtuals: Record<string, string> = {
  "virtual:doc-server/theme": resolve(docsDir, "theme.ts"),
  "virtual:doc-server/theme.css": resolve(docsDir, "theme.css"),
};
const themePlugin = {
  name: "doc-server:folder-theme",
  enforce: "pre" as const,
  resolveId(id: string) {
    const file = themeVirtuals[id];
    if (!file) return;
    return existsSync(file) ? file : emptyId;
  },
  load(id: string) {
    if (id === emptyId) return "export default {}";
  },
};

const links = createLinks(docsDir);

const base = {
  title: name,
  srcDir: docsDir,
  cacheDir: resolve(tmpRoot, "cache"),
  outDir: resolve(tmpRoot, "dist"),
  srcExclude: ["**/node_modules/**", "**/.*/**"],
  markdown: { config: links.markdown },
  buildEnd: links.buildEnd,
  vite: {
    plugins: [
      links.vitePlugin,
      themePlugin,
      tailwindcss(),
      {
        // Tailwind's content scanner only looks under the CSS file's own
        // project tree by default. Point it at the folder actually being
        // served, which is only known at runtime via DOCS_DIR.
        name: "doc-server:tailwind-source",
        enforce: "pre" as const,
        transform(code: string, id: string) {
          if (!id.endsWith("tailwind.css")) return;
          const glob = `${docsDir.replace(/\\/g, "/")}/**/*.{md,vue,html}`;
          return `${code}\n@source "${glob}";\n`;
        },
      },
      {
        name: "doc-server:vitepress-prebundle",
        enforce: "post" as const,
        config(config: { optimizeDeps?: { include?: string[] } }) {
          const include = config.optimizeDeps?.include;
          if (include) {
            config.optimizeDeps!.include = include.map((id) =>
              id.startsWith("vitepress > ") ? id.slice("vitepress > ".length) : id,
            );
          }
        },
      },
    ],
    resolve: {
      alias: [
        { find: /^vue(\/.*)?$/, replacement: `${vueDir}$1` },
        ...packageAliasEntries,
        ...vitepressDeps.map(({ dep, dir }) => ({
          find: new RegExp(`^${dep}$`),
          replacement: dir,
        })),
      ],
    },
    server: { fs: { allow: [docsDir, projectRoot] } },
  },
};

// Precedence: built-in base < doc-server defaults < the folder's docs.config
export default defineConfig(deepMerge(deepMerge(base, defaults), overrides));
