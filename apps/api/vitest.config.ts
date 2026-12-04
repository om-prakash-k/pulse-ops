import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // Files run in parallel workers; tests inside a file run concurrently too.
    // Every test is independent (pure functions or its own HTTP request).
    sequence: { concurrent: true },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // server.ts only binds a port; repositories/interface.ts is types only.
      exclude: ['src/server.ts', 'src/repositories/interface.ts'],
      // json-summary feeds the CI coverage table; html is the detailed report.
      reporter: ['text', 'text-summary', 'html', 'json-summary'],
      // Fails `test:coverage` (and CI) if coverage drops below today's level,
      // with a small margin so ordinary changes don't trip it.
      thresholds: { lines: 95, statements: 95, functions: 95, branches: 90 },
    },
  },
});
