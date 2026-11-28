import { expect, test } from '@playwright/test';
import { openPlay } from './gamePage';

const WINDOW_SIZES = [
  { width: 1152, height: 648 },
  { width: 1440, height: 900 },
  { width: 1920, height: 800 },
  { width: 800, height: 1000 },
];
const RESIZE_SETTLE_MILLISECONDS = 150;
interface ScreenBox {
  left: number;
  top: number;
  width: number;
  height: number;
  scrollWidth: number;
  scrollHeight: number;
}

function screenBox(): ScreenBox {
  const box = document.getElementById('screen')?.getBoundingClientRect() ?? new DOMRect();
  const page = document.documentElement;
  return {
    left: box.x,
    top: box.y,
    width: box.width,
    height: box.height,
    scrollWidth: page.scrollWidth,
    scrollHeight: page.scrollHeight,
  };
}

test.describe('화면', () => {
  for (const size of WINDOW_SIZES) {
    test(`창이 ${String(size.width)}×${String(size.height)}이면 캔버스가 창 전체를 덮고 스크롤이 없다`, async ({
      page,
    }) => {
      await openPlay(page);
      await page.setViewportSize(size);
      await page.waitForTimeout(RESIZE_SETTLE_MILLISECONDS);
      expect(await page.evaluate(screenBox)).toEqual({
        left: 0,
        top: 0,
        ...size,
        scrollWidth: size.width,
        scrollHeight: size.height,
      });
    });
  }
});
