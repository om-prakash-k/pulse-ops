import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { PORT = '3000' } = loadEnv(mode, '../..', 'PORT');
  return {
    plugins: [react(), tailwindcss()],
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
