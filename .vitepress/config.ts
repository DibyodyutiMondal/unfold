import { createRequire } from "node:module";
import { basename, dirname, resolve } from "node:path";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { defineConfig } from "vitepress";
import tailwindcss from "@tailwindcss/vite";
import { defaults } from "./defaults";
import { deepMerge } from "./merge";
import { createLinks } from "./links";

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

// Make `motion` (motion.dev) importable from any served folder: alias every subpath export
// (`motion`, `motion/react`, `motion/mini`, ...) to its ESM file in this project's install.
const motionDir = realpathSync(
  dirname(createRequire(import.meta.url).resolve("motion/package.json")),
);
const motionExports: Record<string, { import?: string }> = JSON.parse(
  readFileSync(resolve(motionDir, "package.json"), "utf8"),
).exports;
const motionAliases = Object.entries(motionExports)
  .filter(([, target]) => target.import)
  .map(([sub, target]) => ({
    find: new RegExp(`^motion${sub === "." ? "" : sub.slice(1)}$`),
    replacement: resolve(motionDir, target.import!),
  }));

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
        ...motionAliases,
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
