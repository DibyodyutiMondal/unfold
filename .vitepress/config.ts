import { createRequire } from "node:module";
import { basename, dirname, resolve } from "node:path";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { defineConfig } from "vitepress";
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
    plugins: [links.vitePlugin],
    resolve: { alias: [{ find: /^vue(\/.*)?$/, replacement: `${vueDir}$1` }] },
    server: { fs: { allow: [docsDir, projectRoot] } },
  },
};

// Precedence: built-in base < doc-server defaults < the folder's docs.config
export default defineConfig(deepMerge(deepMerge(base, defaults), overrides));
