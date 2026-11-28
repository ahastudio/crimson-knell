// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from '../tests/fixtures/browserFixtures';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.resetModules();
  window.crimsonKnell = undefined;
});

describe('main', () => {
  it('개발 서버에서는 브라우저로 게임을 시작하고 개발 훅을 단다', async () => {
    const browser = fakeBrowser();
    vi.stubEnv('DEV', true);
    await import('./main');
    browser.frames[0]?.(0);
    expect([
      window.crimsonKnell?.app.game.scene,
      document.getElementById('developer-information')?.textContent?.startsWith('FPS'),
    ]).toEqual(['loading', true]);
  });

  it('배포판에서는 개발 훅을 달지 않는다', async () => {
    fakeBrowser();
    vi.stubEnv('DEV', false);
    await import('./main');
    expect(window.crimsonKnell).toBeUndefined();
  });
});
