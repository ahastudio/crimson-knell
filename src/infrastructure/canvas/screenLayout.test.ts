// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { NARROW_SCREEN_MAX_WIDTH, VIEW_HEIGHT_PIXELS } from '../../domain/shared/constants';
import { computeScreenLayout } from './screenLayout';

const WIDE = { innerWidth: 1920, innerHeight: 1080, devicePixelRatio: 1 };
const ZOOM_FOR_1080 = 5;
const RETINA = 2;
const PHONE_PORTRAIT = { innerWidth: 390, innerHeight: 844, devicePixelRatio: 3 };
const PHONE_LANDSCAPE = { innerWidth: 844, innerHeight: 390, devicePixelRatio: 3 };
const ZOOM_FOR_NARROW_PHONE = 6;
const ZOOM_FOR_WIDE_PHONE = 12;

describe('computeScreenLayout', () => {
  it('창의 실제 화소로 캔버스를 잡고 이미지는 정수 배율로 키운다', () => {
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

  it('가로 해상도가 기준 이하이면 배율을 한 단계(절반)만 줄여 좌우를 더 보인다', () => {
    expect(computeScreenLayout(PHONE_PORTRAIT).zoom).toBe(ZOOM_FOR_NARROW_PHONE);
  });

  it('기준 폭까지는 줄이고 기준 폭을 넘으면 줄이지 않는다', () => {
    const atLimit = { ...PHONE_PORTRAIT, innerWidth: NARROW_SCREEN_MAX_WIDTH };
    const overLimit = { ...PHONE_PORTRAIT, innerWidth: NARROW_SCREEN_MAX_WIDTH + 1 };
    expect([computeScreenLayout(atLimit).zoom, computeScreenLayout(overLimit).zoom]).toEqual([
      ZOOM_FOR_NARROW_PHONE,
      ZOOM_FOR_WIDE_PHONE,
    ]);
  });

  it('가로가 충분하면 방향과 상관없이 높이로 배율을 정한다', () => {
    expect(computeScreenLayout(PHONE_LANDSCAPE).zoom).toBe(ZOOM_FOR_1080);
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
