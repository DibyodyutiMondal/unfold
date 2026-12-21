#!/usr/bin/env node
// Usage: unfold [dev|build|preview] [dir] [vitepress options...]
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);

const commands = ["dev", "build", "preview"];
const command = commands.includes(args[0]) ? args.shift()! : "dev";
const dir = resolve(args[0] && !args[0].startsWith("-") ? args.shift()! : ".");

if (!existsSync(dir) || !statSync(dir).isDirectory()) {
  console.error(`Not a directory: ${dir}`);
  process.exit(1);
}

const cli = resolve(root, "node_modules/vitepress/bin/vitepress.js");
const result = spawnSync(process.execPath, [cli, command, root, ...args], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, DOCS_DIR: dir },
});
process.exit(result.status ?? 1);
