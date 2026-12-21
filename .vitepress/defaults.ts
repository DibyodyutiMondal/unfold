// Defaults applied to every folder served by unfold.
export const defaults = {
  description: " ",
  cleanUrls: true,
  // Serve folder index pages at /folder instead of redirecting to /folder/
  rewrites: {
    ":dir/index.md": ":dir.md",
  },
  vite: {
    resolve: { preserveSymlinks: true },
    // Vite 5's esbuild reads `target` from the served folder's tsconfig and warns on values it
    // doesn't know yet (e.g. "es2024"). Vite already handles downleveling, so pin it.
    esbuild: { tsconfigRaw: { compilerOptions: { target: "esnext" } } },
  },
  themeConfig: {
    nav: [{ text: "Home", link: "/" }],
  },
};
