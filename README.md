# ⚡ unfold

**Point it at any folder. Get a beautiful site. Instantly.**

Markdown, Vue, Tailwind, motion, assets — all served by VitePress, zero setup.

## 💡 Why

Rich docs (reports, specs, research, diagrams, PDFs) are mostly read, not written. The usual formats each leave a gap:

- 📄 **Markdown** is simple, but has no navigation, layout or interactivity.
- 🌐 **HTML** can do anything, but needs a full editor and drifts in style.
- 🏗️ **Docs frameworks** look great, but need a project and a build step per folder.

unfold fills the gap: keep plain content in your folder, get a consistent VitePress site on top. No `node_modules`, types or tooling needed, which suits AI agents writing the docs.

**Most useful when:**

- 🤖 **An AI agent produced a folder of docs** (plans, specs, research, reports) and you need to review it properly, not scroll through raw files
- 🔀 **The content is a set of connected docs**, not one file: cross-links, a sidebar and search matter more than formatting
- 📊 **The docs need more than text**: charts, diagrams, tables, PDFs or small interactive pieces that plain Markdown can't carry
- ⚡ **It's a one-off or throwaway folder** (a project's notes, an audit, a handoff) that doesn't deserve its own docs project

## 🚀 Usage

```sh
unfold                  # serve the current folder (dev server)
unfold ~/notes          # serve another folder
unfold build ~/notes    # build a static site
unfold preview ~/notes  # preview the build
unfold dev ~/notes --port 4000   # extra flags go to VitePress
```

`dev` is the default command. The built site is written to your temp dir (see "No pollution" below), not your folder.

## ✨ Out of the box

- 🚀 **Any folder, one command**: `unfold [dev|build|preview] [dir]`; extra args go to VitePress
- 🎨 **Tailwind CSS v4**: use utility classes directly in your Markdown, Vue and HTML
- 🎞️ **[Motion](https://motion.dev)**: `import { animate } from "motion"` (and its other subpaths) works from any folder
- 🧩 **Vue 3**: `.vue` components and `<script setup>` in pages, no install needed in your folder
- 🔗 **Smart links**: relative Markdown links just work, even for folder index pages
- 📎 **Linked files served**: PDFs, images, spreadsheets, slides and more, in dev and copied into the build
- 🧼 **Clean URLs**: `/folder` instead of `/folder/` or `.html`
- 📦 **No pollution**: cache and build output live in your temp dir, never in your folder

## 🛠️ Customize (optional)

None of this is needed to get started. Reach for it when the defaults aren't enough. Both go in the folder you serve, and are ignored when absent.

- ⚙️ **Customizable config**: add a `docs.config.ts` to override the title, nav, sidebar, or anything else in the VitePress config
- 🖌️ **Customizable theme**: add a `theme.ts` (layout slots, global components, `enhanceApp`) and/or a `theme.css`; they load after the built-in theme

## 📦 Installation

You need [Node.js](https://nodejs.org) 26+ (it runs the TypeScript launcher directly) and [pnpm](https://pnpm.io).

```sh
git clone <this repo> unfold
cd unfold
pnpm install
pnpm link --global   # optional: puts the `unfold` command on your PATH
```

Without the global link, run `node bin/unfold.ts` from the repo wherever this guide says `unfold`.

> **💡 Recommended: use [Vite+](https://viteplus.dev).** It manages Node and pnpm for you, so there's nothing else to set up. Install it once, open a new terminal, then use `vp` in place of the pnpm commands above:
>
> ```powershell
> irm https://vite.plus/ps1 | iex     # Windows (PowerShell)
> ```
>
> ```sh
> curl -fsSL https://vite.plus | bash   # macOS / Linux
> ```
>
> ```sh
> vp install        # install dependencies
> vp install -g .   # put `unfold` on your PATH
> ```
