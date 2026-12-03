import { defineConfig } from 'vitest/config';

// 앱 전체를 불러오는 테스트는 병렬로 많이 돌면 기본 시간 제한을 넘길 수 있다.
const TEST_TIMEOUT_MILLISECONDS = 30000;

export default defineConfig({
  server: { port: 38751, strictPort: true },
  build: { assetsDir: 'bundle' },
  test: {
    environment: 'node',
    testTimeout: TEST_TIMEOUT_MILLISECONDS,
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
