// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { VIEW_HEIGHT_PIXELS } from '../../domain/shared/constants';
import { computeScreenLayout } from './screenLayout';

const WIDE = { innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1 };
const ZOOM_FOR_1080 = 5;
const RETINA = 2;

describe('computeScreenLayout', () => {
  it('창의 실제 화소로 캔버스를 잡고 그림은 정수 배율로 키운다', () => {
    const layout = computeScreenLayout(WIDE);
    expect([layout.pixelWidth, layout.pixelHeight, layout.zoom, layout.view.height]).toEqual([
      WIDE.innerWidth,
      WIDE.innerHeight,
      ZOOM_FOR_1080,
      WIDE.innerHeight / ZOOM_FOR_1080,
    ]);
  });

  it('기기 화소 비율을 곱하고 비율이 없으면 1로 본다', () => {
    const retina = computeScreenLayout({ ...WIDE, devicePixelRatio: RETINA });
    const unknown = computeScreenLayout({ ...WIDE, devicePixelRatio: 0 });
    expect([retina.pixelWidth, unknown.pixelWidth, retina.cssWidth]).toEqual([
      WIDE.innerWidth * RETINA,
      WIDE.innerWidth,
      WIDE.innerWidth,
    ]);
  });

  it('아주 작은 창에서도 배율은 1 이상이다', () => {
    expect(
      computeScreenLayout({
        innerWidth: VIEW_HEIGHT_PIXELS / RETINA,
        innerHeight: VIEW_HEIGHT_PIXELS / RETINA / RETINA,
        devicePixelRatio: 1,
      }).zoom,
    ).toBe(1);
  });
});
