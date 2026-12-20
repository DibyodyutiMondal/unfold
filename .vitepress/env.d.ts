declare module "*.css";

declare module "virtual:doc-server/theme" {
  import type { Component } from "vue";
  import type { EnhanceAppContext } from "vitepress";

  /** Shape of the optional `<docs dir>/theme.ts` default export. All fields are optional. */
  export interface FolderTheme {
    /** Layout slots by name (e.g. "layout-top", "doc-after"), each a component. */
    layoutSlots?: Record<string, Component>;
    /** Runs after the built-in theme's enhanceApp. */
    enhanceApp?: (ctx: EnhanceAppContext) => void | Promise<void>;
    /** Registered globally, usable in any markdown page. */
    components?: Record<string, Component>;
  }
  const theme: FolderTheme;
  export default theme;
}

declare module "virtual:doc-server/theme.css";
