// Defaults applied to every folder served by doc-server.
export const defaults = {
  description: " ",
  cleanUrls: true,
  // Serve folder index pages at /folder instead of redirecting to /folder/
  rewrites: {
    ":dir/index.md": ":dir.md",
  },
  vite: {
    resolve: { preserveSymlinks: true },
  },
  themeConfig: {
    nav: [{ text: "Home", link: "/" }],
  },
};
