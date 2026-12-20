# ⚡ doc-server

**Point it at any folder. Get a beautiful site. Instantly.**

Markdown, Vue, Tailwind, motion, assets — all served by VitePress, zero setup.

## 💡 Why

You have a folder of notes, specs, or generated docs, and you want to read it as a real site. Normally that means a new VitePress project, `npm install`, and config copied into every folder. doc-server flips that: install once, then point it at any folder. Your folder stays clean (no `node_modules`, no config, no build output), and you still get the full VitePress, Vue and Tailwind toolbox when you want it.

**Most useful for:**

- 📝 People with piles of Markdown (notes, research, project docs, agent- or AI-generated write-ups) who want to browse them nicely
- 🧪 Anyone who wants to preview or share a docs folder without turning it into a project
- 🎛️ Developers who like VitePress but are tired of re-scaffolding it

## ✨ Out of the box

- 🚀 **Any folder, one command**: `docs [dev|build|preview] [dir]`; extra args go to VitePress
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
