import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { readFileSync, realpathSync } from "node:fs";

type ExportTarget = string | { [condition: string]: ExportTarget } | null;
const conditions = ["import", "browser", "module", "default"];

function pickFile(target: ExportTarget): string | undefined {
  if (typeof target === "string") return target.endsWith(".d.ts") ? undefined : target;
  if (!target) return;
  for (const c of conditions) {
    const file = c in target ? pickFile(target[c]) : undefined;
    if (file) return file;
  }
}

/**
 * Vite alias entries that make an npm package importable from any served folder (which has no
 * node_modules of its own): every subpath export (`pkg`, `pkg/react`, ...) is aliased to its ESM
 * file in this project's install. Wildcard subpaths and non-JS entries are skipped.
 */
export function packageAliases(name: string) {
  const dir = realpathSync(
    dirname(createRequire(import.meta.url).resolve(`${name}/package.json`)),
  );
  const pkg = JSON.parse(readFileSync(resolve(dir, "package.json"), "utf8"));
  const exports: Record<string, ExportTarget> =
    typeof pkg.exports === "object" && !("import" in pkg.exports) && !("default" in pkg.exports)
      ? pkg.exports
      : { ".": pkg.exports ?? pkg.module ?? pkg.main };

  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return Object.entries(exports).flatMap(([sub, target]) => {
    const file = pickFile(target);
    if (!file || sub.includes("*") || sub.endsWith("package.json")) return [];
    return [
      {
        find: new RegExp(`^${escape(name + (sub === "." ? "" : sub.slice(1)))}$`),
        replacement: resolve(dir, file),
      },
    ];
  });
}
