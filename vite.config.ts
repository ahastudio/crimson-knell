import { defineConfig } from 'vitest/config';

export default defineConfig({
  server: { port: 38751, strictPort: true },
  build: { assetsDir: 'bundle' },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      reporter: ['text'],
      thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    },
  },
});
