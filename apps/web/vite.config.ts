import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const BRAND_COLOR = '#08111f';

export default defineConfig(({ mode }) => {
  const { PORT = '3000' } = loadEnv(mode, '../..', 'PORT');
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Installable app: web manifest plus a Workbox service worker that
      // precaches the build so the shell opens instantly and offline.
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'script-defer',
        includeAssets: [
          'favicon.svg',
          'favicon-32x32.png',
          'apple-touch-icon-180x180.png',
        ],
        manifest: {
          id: '/',
          name: 'PulseOps — Service Intelligence',
          short_name: 'PulseOps',
          description:
            'Service usage dashboard: traffic, reliability, latency and the services getting worse.',
          start_url: '/#/dashboard',
          scope: '/',
          display: 'standalone',
          orientation: 'any',
          theme_color: BRAND_COLOR,
          background_color: BRAND_COLOR,
          categories: ['business', 'productivity', 'utilities'],
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            {
              src: 'maskable-icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
          // The lazy ECharts chunk is ~525 kB; keep it in the offline shell.
          maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          // API and health requests must reach the network, never the SPA shell.
          navigateFallbackDenylist: [/^\/api\//, /^\/health$/],
          runtimeCaching: [
            {
              // Fresh data when online; the last loaded snapshot when offline.
              urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'pulseops-api',
                networkTimeoutSeconds: 5,
                expiration: { maxEntries: 80, maxAgeSeconds: 24 * 60 * 60 },
                cacheableResponse: { statuses: [200] },
              },
            },
          ],
        },
      }),
    ],
    build: {
      // The lazy ECharts chunk is ~516 kB minified (~175 kB gzip) even when
      // tree-shaken to line/bar/grid/tooltip; it loads after the dashboard renders.
      chunkSizeWarningLimit: 600,
    },
    server: {
      proxy: { '/api': `http://localhost:${PORT}` },
    },
  };
});
