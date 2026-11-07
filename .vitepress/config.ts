import { defineConfig } from 'vitepress';

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Rohan India",
  description: " ",
  cleanUrls: true,
  vite: {
    // Resolve imports from the linked path (bezalel -> OneDrive) so node_modules is found
    resolve: { preserveSymlinks: true }
  },
  // Serve folder index pages at /folder instead of redirecting to /folder/
  rewrites: {
    ':dir/index.md': ':dir.md'
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' },
    ],

    sidebar: [
      { text: 'Bezalel', link: '/bezalel' }
      // {
      //   text: 'Examples',
      //   items: [
      //     { text: 'Markdown Examples', link: '/markdown-examples' },
      //     { text: 'Runtime API Examples', link: '/api-examples' }
      //   ]
      // }
    ],

    socialLinks: [
      // { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    ]
  }
});
