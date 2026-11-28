// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { findCanvas, resizeCanvas, surfaceOf } from './canvas';

const SIZE = { pixelWidth: 1920, pixelHeight: 1080, cssWidth: 960, cssHeight: 540 };

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('canvas', () => {
  it('이름으로 캔버스를 찾고 없으면 알려 준다', () => {
    document.body.innerHTML = '<canvas id="screen"></canvas><div id="panel"></div>';
    expect(findCanvas(document, 'screen').id).toBe('screen');
    expect(() => findCanvas(document, 'panel')).toThrow('캔버스(#panel)가 없다');
  });

  it('2D 그리기를 쓸 수 없으면 알려 준다', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(() => surfaceOf(document.createElement('canvas'))).toThrow(
      '캔버스 2D 그리기를 쓸 수 없다',
    );
  });

  it('캔버스 화소 크기와 화면 크기를 맞춘다', () => {
    const canvas = document.createElement('canvas');
    resizeCanvas(canvas, SIZE);
    expect([canvas.width, canvas.height, canvas.style.width, canvas.style.height]).toEqual([
      SIZE.pixelWidth,
      SIZE.pixelHeight,
      '960px',
      '540px',
    ]);
  });
});
