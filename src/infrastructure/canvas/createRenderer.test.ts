// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from '../../../tests/fixtures/browserFixtures';
import { createRenderer } from './createRenderer';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createRenderer', () => {
  it('화면과 번쩍임용 캔버스의 2D 그리기를 쓴다', () => {
    fakeBrowser();
    const renderer = createRenderer(document, document.createElement('canvas'));
    expect([
      renderer.zoom,
      renderer.pictures.size,
      renderer.flash.canvas instanceof HTMLCanvasElement,
    ]).toEqual([1, 0, true]);
  });
});
