// https://vitepress.dev/guide/custom-theme
import { h } from "vue";
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import folderTheme from "virtual:doc-server/theme";
import "./tailwind.css";
import "./style.css";
// Folder CSS comes last so it overrides the built-in theme (empty module if absent).
import "virtual:doc-server/theme.css";

const slots = Object.entries(folderTheme.layoutSlots ?? {});

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(
      DefaultTheme.Layout,
      null,
      // https://vitepress.dev/guide/extending-default-theme#layout-slots
      Object.fromEntries(slots.map(([slot, comp]) => [slot, () => h(comp)])),
    );
  },
  async enhanceApp(ctx) {
    for (const [name, comp] of Object.entries(folderTheme.components ?? {})) {
      ctx.app.component(name, comp);
    }
    await folderTheme.enhanceApp?.(ctx);
  },
} satisfies Theme;
