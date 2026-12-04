import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Separate from vite.config.ts so tests skip the PWA and Tailwind build plugins.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.{ts,tsx}'],
    setupFiles: ['./test/setup.ts'],
    css: false,
    // Files run in parallel workers. Pure-logic suites opt in to concurrent
    // tests with `describe.concurrent`; component suites stay sequential
    // because Testing Library shares one document per file.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Type-only files have no runtime code to cover.
      exclude: ['src/**/interface.ts', 'src/models/**', 'src/vite-env.d.ts'],
      // json-summary feeds the CI coverage table; html is the detailed report.
      reporter: ['text', 'text-summary', 'html', 'json-summary'],
      // Fails `test:coverage` (and CI) if coverage drops below today's level,
      // with a small margin. main.tsx and the canvas chart are left to E2E.
      thresholds: { lines: 90, statements: 90, functions: 85, branches: 80 },
    },
  },
});
