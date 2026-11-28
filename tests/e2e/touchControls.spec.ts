import { expect, type Page, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

test.use({ hasTouch: true });

const TIMING = { settleSeconds: 0.3, walkRightSeconds: 0.6, holdSeconds: 0.5, swingSeconds: 0.05 };
const MOVED_PIXELS = 10;
const STICK_PUSH = 0.9;
const STICK_POINTER = { pointerId: 1, pointerType: 'touch' };
const BUTTON_POINTER = { pointerId: 2, pointerType: 'touch' };
const PORTRAIT = { width: 390, height: 844 };
const LANDSCAPE = { width: 844, height: 390 };

interface Box {
  x: number;
  y: number;
  width: number;
}

async function boxOf(page: Page, selector: string): Promise<Box> {
  const box = await page.locator(selector).boundingBox();
  if (box === null) {
    throw new Error(`화면에 없다: ${selector}`);
  }
  return box;
}

async function pushStick(page: Page, push: { x: number; y: number }): Promise<void> {
  const box = await boxOf(page, '#touch-stick');
  const center = box.width / 2;
  await page.locator('#touch-stick').dispatchEvent('pointerdown', {
    ...STICK_POINTER,
    clientX: box.x + center + push.x * center,
    clientY: box.y + center + push.y * center,
  });
}

function releaseStick(page: Page): Promise<void> {
  return page.locator('#touch-stick').dispatchEvent('pointerup', STICK_POINTER);
}

function pressButton(page: Page, selector: string): Promise<void> {
  return page.locator(selector).dispatchEvent('pointerdown', BUTTON_POINTER);
}

function settleAndWalkRight(hooks: DeveloperHooks, timing: typeof TIMING): void {
  hooks.step(timing.settleSeconds);
  hooks.step(timing.walkRightSeconds, ['ArrowRight']);
  hooks.step(timing.settleSeconds);
}

function settle(hooks: DeveloperHooks, timing: typeof TIMING): void {
  hooks.step(timing.settleSeconds);
}

function walkedAfter(hooks: DeveloperHooks, timing: typeof TIMING): number {
  const before = hooks.app.game.player.x;
  hooks.step(timing.holdSeconds);
  return hooks.app.game.player.x - before;
}

function riseAfter(hooks: DeveloperHooks, timing: typeof TIMING): number {
  const before = hooks.app.game.player.y;
  hooks.step(timing.holdSeconds / 2);
  return before - hooks.app.game.player.y;
}

function isSwinging(hooks: DeveloperHooks, timing: typeof TIMING): boolean {
  hooks.step(timing.swingSeconds);
  return hooks.app.game.player.attack !== null;
}

async function walkWithStick(
  page: Page,
  walk: { push: { x: number; y: number }; walkRightSeconds: number },
): Promise<number> {
  await openPlay(page);
  await runInGame(page, settleAndWalkRight, { ...TIMING, walkRightSeconds: walk.walkRightSeconds });
  await pushStick(page, walk.push);
  return runInGame(page, walkedAfter, TIMING);
}

async function buttonWidthAt(
  page: Page,
  viewport: { width: number; height: number },
): Promise<number> {
  await page.setViewportSize(viewport);
  return (await boxOf(page, '#touch-jump')).width;
}

test.describe('모바일 터치 조작', () => {
  test('스틱을 오른쪽으로 밀면 주인공이 오른쪽으로 걷고, 떼면 멈춘다', async ({ page }) => {
    const walked = await walkWithStick(page, {
      push: { x: STICK_PUSH, y: 0 },
      walkRightSeconds: 0,
    });
    await releaseStick(page);
    await runInGame(page, settle, TIMING);
    const stopped = await runInGame(page, walkedAfter, TIMING);
    expect([walked > MOVED_PIXELS, stopped]).toEqual([true, 0]);
  });

  test('스틱을 왼쪽으로 밀면 주인공이 왼쪽으로 걷는다', async ({ page }) => {
    const walked = await walkWithStick(page, {
      push: { x: -STICK_PUSH, y: 0 },
      walkRightSeconds: TIMING.walkRightSeconds,
    });
    expect(walked < -MOVED_PIXELS).toBe(true);
  });

  test('X 버튼을 누르면 주인공이 뛰어오른다', async ({ page }) => {
    await openPlay(page);
    await runInGame(page, settle, TIMING);
    await pressButton(page, '#touch-jump');
    expect((await runInGame(page, riseAfter, TIMING)) > MOVED_PIXELS).toBe(true);
  });

  test('Z 버튼을 누르면 주인공이 칼을 휘두른다', async ({ page }) => {
    await openPlay(page);
    await runInGame(page, settle, TIMING);
    await pressButton(page, '#touch-attack');
    expect(await runInGame(page, isSwinging, TIMING)).toBe(true);
  });

  test('터치 화면에서는 스틱과 버튼 두 개가 보인다', async ({ page }) => {
    await openPlay(page);
    const selectors = ['#touch-stick', '#touch-jump', '#touch-attack'];
    const visible = await Promise.all(
      selectors.map((selector) => page.locator(selector).isVisible()),
    );
    expect(visible).toEqual([true, true, true]);
  });
});

test.describe('화면 방향', () => {
  test('세로 화면에서는 X 버튼이 Z 버튼 바로 위에 놓인다', async ({ page }) => {
    await page.setViewportSize(PORTRAIT);
    await openPlay(page);
    const [jump, attack] = await Promise.all([
      boxOf(page, '#touch-jump'),
      boxOf(page, '#touch-attack'),
    ]);
    expect([jump.y < attack.y, jump.x === attack.x]).toEqual([true, true]);
  });

  test('세로 화면의 버튼은 가로 화면보다 작다', async ({ page }) => {
    await openPlay(page);
    const portraitWidth = await buttonWidthAt(page, PORTRAIT);
    const landscapeWidth = await buttonWidthAt(page, LANDSCAPE);
    expect(portraitWidth < landscapeWidth).toBe(true);
  });
});
