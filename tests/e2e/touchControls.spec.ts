import { expect, type Page, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame, waitForScene } from './gamePage';

test.use({ hasTouch: true });

const TIMING = { settleSeconds: 0.3, walkRightSeconds: 0.6, holdSeconds: 0.5, swingSeconds: 0.05 };
const MOVED_PIXELS = 10;
const STICK_PUSH = 0.9;
const STICK_POINTER = { pointerId: 1, pointerType: 'touch' };
const BUTTON_POINTER = { pointerId: 2, pointerType: 'touch' };
const PORTRAIT = { width: 390, height: 844 };
const LANDSCAPE = { width: 844, height: 390 };
const NARROW_LANDSCAPE = { width: 420, height: 300 };
const WIDE_PORTRAIT = { width: 500, height: 1000 };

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
  hooks.step({ seconds: timing.settleSeconds });
  hooks.step({ seconds: timing.walkRightSeconds, codes: ['ArrowRight'] });
  hooks.step({ seconds: timing.settleSeconds });
}

function settle(hooks: DeveloperHooks, timing: typeof TIMING): void {
  hooks.step({ seconds: timing.settleSeconds });
}

function walkedAfter(hooks: DeveloperHooks, timing: typeof TIMING): number {
  const before = hooks.app.game.player.x;
  hooks.step({ seconds: timing.holdSeconds });
  return hooks.app.game.player.x - before;
}

function riseAfter(hooks: DeveloperHooks, timing: typeof TIMING): number {
  const before = hooks.app.game.player.y;
  hooks.step({ seconds: timing.holdSeconds / 2 });
  return before - hooks.app.game.player.y;
}

function isSwinging(hooks: DeveloperHooks, timing: typeof TIMING): boolean {
  hooks.step({ seconds: timing.swingSeconds });
  return hooks.app.game.player.attack !== null;
}

async function walkWithStick(
  page: Page,
  walk: { push: { x: number; y: number }; walkRightSeconds: number },
): Promise<number> {
  await openPlay(page);
  await runInGame({
    page,
    script: settleAndWalkRight,
    argument: { ...TIMING, walkRightSeconds: walk.walkRightSeconds },
  });
  await pushStick(page, walk.push);
  return runInGame({ page, script: walkedAfter, argument: TIMING });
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
    await runInGame({ page, script: settle, argument: TIMING });
    const stopped = await runInGame({ page, script: walkedAfter, argument: TIMING });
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
    await runInGame({ page, script: settle, argument: TIMING });
    await pressButton(page, '#touch-jump');
    expect((await runInGame({ page, script: riseAfter, argument: TIMING })) > MOVED_PIXELS).toBe(
      true,
    );
  });

  test('Z 버튼을 누르면 주인공이 칼을 휘두른다', async ({ page }) => {
    await openPlay(page);
    await runInGame({ page, script: settle, argument: TIMING });
    await pressButton(page, '#touch-attack');
    expect(await runInGame({ page, script: isSwinging, argument: TIMING })).toBe(true);
  });

  test('터치 화면에서는 스틱과 버튼 두 개가 보인다', async ({ page }) => {
    await openPlay(page);
    const selectors = ['#touch-stick', '#touch-jump', '#touch-attack'];
    await Promise.all(selectors.map((selector) => expect(page.locator(selector)).toBeVisible()));
  });
});

async function isJumpAboveAttack(
  page: Page,
  size: { width: number; height: number },
): Promise<boolean> {
  await page.setViewportSize(size);
  const [jump, attack] = await Promise.all([
    boxOf(page, '#touch-jump'),
    boxOf(page, '#touch-attack'),
  ]);
  return jump.y < attack.y && jump.x === attack.x;
}

test.describe('화면 가로 폭', () => {
  test('가로 해상도가 좁으면 X 버튼이 Z 버튼 바로 위에 놓인다', async ({ page }) => {
    await page.setViewportSize(PORTRAIT);
    await openPlay(page);
    const [jump, attack] = await Promise.all([
      boxOf(page, '#touch-jump'),
      boxOf(page, '#touch-attack'),
    ]);
    expect([jump.y < attack.y, jump.x === attack.x]).toEqual([true, true]);
  });

  test('방향이 아니라 가로 해상도로 배치를 정한다', async ({ page }) => {
    await openPlay(page);
    const narrow = await isJumpAboveAttack(page, NARROW_LANDSCAPE);
    const wide = await isJumpAboveAttack(page, WIDE_PORTRAIT);
    expect([narrow, wide]).toEqual([true, false]);
  });

  test('가로 해상도가 좁으면 버튼이 더 작다', async ({ page }) => {
    await openPlay(page);
    const portraitWidth = await buttonWidthAt(page, PORTRAIT);
    const landscapeWidth = await buttonWidthAt(page, LANDSCAPE);
    expect(portraitWidth < landscapeWidth).toBe(true);
  });
});

function enterGameOver(hooks: DeveloperHooks, wait: { seconds: number }): string {
  Object.assign(hooks.app.game, { scene: 'gameover', sceneSeconds: 0 });
  hooks.step({ seconds: wait.seconds });
  return hooks.app.game.scene;
}

function enterEnding(hooks: DeveloperHooks, wait: { seconds: number }): boolean {
  hooks.app.game.isWon = true;
  hooks.app.game.sceneSeconds = 0;
  hooks.step({ seconds: wait.seconds });
  return hooks.app.game.isWon;
}

function stateAfterButton(hooks: DeveloperHooks, wait: { seconds: number }): string {
  hooks.step({ seconds: wait.seconds });
  return `${hooks.app.game.scene}:${String(hooks.app.game.isWon)}`;
}

const SCREEN_WAIT = { seconds: 4 };

async function shownControls(page: Page, buttonSelector: string): Promise<boolean[]> {
  return [
    await page.locator('#touch-stick').isVisible(),
    await page.locator(buttonSelector).isVisible(),
  ];
}

async function pressAndStep(page: Page, selector: string): Promise<string> {
  await pressButton(page, selector);
  return runInGame({ page, script: stateAfterButton, argument: { seconds: 0.2 } });
}

test.describe('화면별 스틱과 버튼', () => {
  test('타이틀에서는 스틱과 버튼이 보이지 않는다', async ({ page }) => {
    await page.goto('/');
    await waitForScene(page, 'title');
    const visible = await Promise.all(
      ['#touch-stick', '#touch-jump', '#touch-attack'].map((selector) =>
        page.locator(selector).isVisible(),
      ),
    );
    expect(visible).toEqual([false, false, false]);
  });

  test('게임 오버에서는 스틱과 버튼 대신 다시 시작 버튼이 보이고, 누르면 다시 시작한다', async ({
    page,
  }) => {
    await openPlay(page);
    await runInGame({ page, script: enterGameOver, argument: SCREEN_WAIT });
    const shown = await shownControls(page, '#restart-button');
    expect([shown, await pressAndStep(page, '#restart-button')]).toEqual([
      [false, true],
      'play:false',
    ]);
  });

  test('엔딩에서는 스틱과 버튼 대신 타이틀로 버튼이 보이고, 누르면 타이틀로 간다', async ({
    page,
  }) => {
    await openPlay(page);
    await runInGame({ page, script: enterEnding, argument: SCREEN_WAIT });
    const shown = await shownControls(page, '#ending-button');
    expect([shown, await pressAndStep(page, '#ending-button')]).toEqual([
      [false, true],
      'title:false',
    ]);
  });
});
