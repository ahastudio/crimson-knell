// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from '../../../tests/fixtures/browserFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { PICTURE_NAMES } from '../canvas/sprites';
import { createLoadingProgress, createPictureStore } from './pictureStore';

afterEach(() => {
  vi.restoreAllMocks();
});

function failFirstImageLoad(): void {
  let failures = 1;
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true,
    set(this: HTMLImageElement) {
      const outcome = failures > 0 ? 'error' : 'load';
      failures -= 1;
      queueMicrotask(() => this.dispatchEvent(new Event(outcome)));
    },
  });
}

async function loadedStore(): Promise<{
  renderer: ReturnType<typeof createTestRenderer>;
  progress: ReturnType<typeof createLoadingProgress>;
}> {
  const target = { renderer: createTestRenderer(), progress: createLoadingProgress() };
  target.renderer.pictures = new Map();
  await createPictureStore(document, target).loadAll();
  return target;
}

describe('createPictureStore', () => {
  it('게임 이미지를 모두 받아 그리기 도구에 넣고 받은 수를 센다', async () => {
    fakeBrowser();
    const { renderer, progress } = await loadedStore();
    expect([renderer.pictures.size, progress]).toEqual([
      PICTURE_NAMES.length,
      { loaded: PICTURE_NAMES.length, total: PICTURE_NAMES.length },
    ]);
  });

  it('첫 읽기에 실패한 이미지는 잠깐 기다렸다가 다시 받는다', async () => {
    fakeBrowser();
    failFirstImageLoad();
    const { renderer } = await loadedStore();
    expect(renderer.pictures.size).toBe(PICTURE_NAMES.length);
  });
});
