import { copyFileSync, createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, extname, join, posix, relative, resolve, sep } from 'node:path';

// Relative links in a page are resolved against the page's *source* location, then turned
// into absolute site URLs. This keeps them correct when a page's URL differs from its file
// path (folder index pages are served without a trailing slash, see `rewrites`).
// Linked non-page files (pdf, xlsx, ...) are served in dev and copied into the build output.

const EXTERNAL = /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i;
const NOT_ASSET = new Set(['.md', '.html', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.css', '.vue']);
const TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.json': 'application/json',
  '.zip': 'application/zip',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
};

const toPosix = (p: string) => p.split(sep).join('/');
const isFile = (p: string) => existsSync(p) && statSync(p).isFile();

export function createLinks(docsDir: string) {
  const assets = new Set<string>();

  function markdown(md: any) {
    md.core.ruler.push('doc-server-links', (state: any) => {
      const file: string | undefined = state.env?.realPath ?? state.env?.path;
      if (!file) return;
      const fromDir = posix.dirname(toPosix(relative(docsDir, file)));

      for (const block of state.tokens) {
        for (const token of block.children ?? []) {
          if (token.type !== 'link_open') continue;
          const href: string | null = token.attrGet('href');
          if (!href || EXTERNAL.test(href)) continue;

          const [, rawPath, rest = ''] = /^([^?#]*)([?#].*)?$/.exec(href)!;
          if (!rawPath) continue;
          let decoded: string;
          try {
            decoded = decodeURI(rawPath);
          } catch {
            continue;
          }
          const target = posix.normalize(posix.join(fromDir, decoded));
          if (target.startsWith('..')) continue;

          let url: string;
          if (target.endsWith('.md')) {
            // a/index.md -> /a, index.md -> /
            url = '/' + target.replace(/\.md$/, '').replace(/(^|\/)index$/, '');
          } else if (isFile(join(docsDir, target))) {
            assets.add(target);
            url = '/' + target;
          } else if (!extname(target) || target.endsWith('/')) {
            url = '/' + target.replace(/\/$/, '');
          } else {
            continue;
          }
          token.attrSet('href', encodeURI(url) + rest);
        }
      }
    });
  }

  const vitePlugin = {
    name: 'doc-server-assets',
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: () => void) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next();
        let pathname: string;
        try {
          pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        } catch {
          return next();
        }
        const segments = pathname.split('/').filter(Boolean);
        if (!segments.length || segments.some((s) => s.startsWith('.') || s === 'node_modules')) return next();
        if (NOT_ASSET.has(extname(pathname).toLowerCase())) return next();

        const file = resolve(docsDir, ...segments);
        if (!file.startsWith(docsDir + sep) || !isFile(file)) return next();

        res.setHeader('Content-Type', TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream');
        res.setHeader('Content-Length', statSync(file).size);
        if (req.method === 'HEAD') return res.end();
        createReadStream(file).pipe(res);
      });
    }
  };

  function buildEnd(siteConfig: { outDir: string }) {
    for (const rel of assets) {
      const dest = join(siteConfig.outDir, rel);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(join(docsDir, rel), dest);
    }
  }

  return { markdown, vitePlugin, buildEnd };
}
