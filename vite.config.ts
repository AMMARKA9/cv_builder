import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Base path: '/' locally, '/<repo-name>/' on GitHub Pages project sites.
// The GitHub Actions workflow sets VITE_BASE_PATH automatically.
function resolveBasePath(): string {
  const raw = (process.env.VITE_BASE_PATH || '/').trim();
  const withLead = raw.startsWith('/') ? raw : `/${raw}`;
  return withLead.endsWith('/') ? withLead : `${withLead}/`;
}

function collectProjectSourceFiles(rootDir: string): Record<string, string> {
  const files: Record<string, string> = {};
  const rootFiles = [
    '.env.example',
    '.gitignore',
    'index.html',
    'metadata.json',
    'package.json',
    'tsconfig.json',
    'vite.config.ts',
    'public/icon.svg',
  ];

  for (const rel of rootFiles) {
    const abs = path.join(rootDir, rel);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      files[rel] = fs.readFileSync(abs, 'utf8');
    }
  }

  const walkDir = (absDir: string, relPrefix: string) => {
    if (!fs.existsSync(absDir)) return;
    const entries = fs.readdirSync(absDir, {withFileTypes: true});
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const absPath = path.join(absDir, entry.name);
      const relPath = `${relPrefix}/${entry.name}`;
      if (entry.isDirectory()) {
        walkDir(absPath, relPath);
      } else if (entry.isFile()) {
        files[relPath] = fs.readFileSync(absPath, 'utf8');
      }
    }
  };

  walkDir(path.join(rootDir, 'src'), 'src');
  return files;
}

function projectSourceBundlePlugin(): Plugin {
  const virtualModuleId = 'virtual:project-source-files';
  const resolvedVirtualId = `\0${virtualModuleId}`;
  let rootDir = __dirname;

  return {
    name: 'project-source-bundle',
    configResolved(config) {
      rootDir = config.root || __dirname;
    },
    resolveId(id) {
      if (id === virtualModuleId) {
        return resolvedVirtualId;
      }
      return undefined;
    },
    load(id) {
      if (id === resolvedVirtualId) {
        const files = collectProjectSourceFiles(rootDir);
        return `export const projectSourceFiles = ${JSON.stringify(files)};`;
      }
      return undefined;
    },
  };
}

export default defineConfig(() => {
  const base = resolveBasePath();
  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      projectSourceBundlePlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: base,
          name: 'مصمم السيرة الذاتية',
          short_name: 'السيرة الذاتية',
          description: 'تطبيق تصميم وتصدير السيرة الذاتية الاحترافية بصيغة PDF و PNG، مهيأ للعمل على أندرويد وتثبيته كتطبيق مستقل.',
          theme_color: '#04261f',
          background_color: '#f9f7f2',
          display: 'standalone',
          orientation: 'portrait',
          dir: 'rtl',
          lang: 'ar',
          start_url: base,
          scope: base,
          icons: [
            {
              src: 'pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
