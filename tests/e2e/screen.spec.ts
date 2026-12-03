import { expect, type Page, test } from '@playwright/test';
import { NARROW_SCREEN_MAX_WIDTH } from '../../src/domain/shared/constants';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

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

const PHONE_PORTRAIT = { width: 390, height: 844 };
const JUST_OVER_LIMIT = { width: NARROW_SCREEN_MAX_WIDTH + 1, height: 844 };
const PHONE_PIXEL_RATIO = 3;

function viewWidth(hooks: DeveloperHooks): number {
  return hooks.app.game.view.width;
}

async function viewWidthAt(page: Page, size: { width: number; height: number }): Promise<number> {
  await page.setViewportSize(size);
  await page.waitForTimeout(RESIZE_SETTLE_MILLISECONDS);
  return runInGame({ page, script: viewWidth, argument: null });
}

test.describe('좁은 화면', () => {
  test.use({ deviceScaleFactor: PHONE_PIXEL_RATIO, viewport: PHONE_PORTRAIT });

  test('가로 해상도가 기준 이하이면 배율을 한 단계 줄여 기준을 넘을 때보다 게임 화면이 넓다', async ({
    page,
  }) => {
    await openPlay(page);
    const narrow = await viewWidthAt(page, PHONE_PORTRAIT);
    const over = await viewWidthAt(page, JUST_OVER_LIMIT);
    expect(narrow > over).toBe(true);
  });
});
