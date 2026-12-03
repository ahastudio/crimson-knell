import { expect, type Page, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { collectErrors, runInGame, waitForScene } from './gamePage';

const PROP_PICTURES = '**/assets/sprites/props/*.png';
const PROP_PICTURES_WITH_RETRY = '**/assets/sprites/props/*.png*';
const START_PRESS_SECONDS = 0.1;
const MAIN_SCRIPT = '**/src/main.ts*';
const LOADING_BACKGROUND = 'rgb(7, 4, 26)';
const STYLE_SHEET_COUNT = 8;
const LOAD_FAILURE_TIMEOUT = 20000;
const LOAD_FAILURE_TEXT = '이미지를 받지 못했습니다. 새로고침해 주세요.';

interface LoadingState {
  scene: string;
  loaded: number;
  total: number;
  isShown: boolean;
}

function loadingState(hooks: DeveloperHooks): LoadingState {
  const isShown = document.getElementById('loading-screen')?.hidden === false;
  const [loaded = 0, total = 0] = (document.getElementById('loading-count')?.textContent ?? '')
    .split('/')
    .map(Number);
  return { scene: hooks.app.game.scene, loaded, total, isShown };
}

function startFromTitle(
  hooks: DeveloperHooks,
  pressSeconds: number,
): { scene: string; roomId: string } {
  hooks.pause(true);
  hooks.step({ seconds: pressSeconds, codes: ['KeyZ'] });
  return { scene: hooks.app.game.scene, roomId: hooks.app.game.room.id };
}

/**
 * 주소가 맞는 요청을 붙잡아 두고, 놓아주는 함수를 돌려준다.
 */
async function holdRequests(page: Page, pattern: string): Promise<() => void> {
  let release = (): void => undefined;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(pattern, async (route) => {
    await gate;
    await route.continue();
  });
  return release;
}

async function readLoading(page: Page): Promise<LoadingState> {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(
    () => Number(document.getElementById('loading-count')?.textContent?.split('/')[0] ?? 0) > 0,
  );
  return runInGame({ page, script: loadingState, argument: null });
}

interface FirstPaint {
  background: string;
  shownTexts: string[];
}

function firstPaint(): FirstPaint {
  const visibleText = (element: HTMLElement): string => {
    const copy = element.cloneNode(true) as HTMLElement;
    for (const hidden of copy.querySelectorAll('[hidden]')) {
      hidden.remove();
    }
    return copy.textContent.trim();
  };
  const shown = [...document.body.children].filter(
    (element): element is HTMLElement =>
      element instanceof HTMLElement &&
      !element.hidden &&
      getComputedStyle(element).display !== 'none',
  );
  return {
    background: getComputedStyle(document.body).backgroundColor,
    shownTexts: shown.map(visibleText).filter((text) => text !== ''),
  };
}

async function paintBeforeScript(page: Page): Promise<FirstPaint> {
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForSelector('#developer-information', { state: 'attached' });
  await page.waitForFunction(
    (count) =>
      [...document.styleSheets].filter((sheet) => sheet.href?.includes('/styles/')).length ===
      count,
    STYLE_SHEET_COUNT,
  );
  return page.evaluate(firstPaint);
}

test.describe('게임 들어가기', () => {
  test('스크립트가 오기 전에도 꾸민 로딩 화면만 보이고 다른 텍스트는 없다', async ({ page }) => {
    const release = await holdRequests(page, MAIN_SCRIPT);
    const paint = await paintBeforeScript(page);
    release();
    expect(paint).toEqual({
      background: LOADING_BACKGROUND,
      shownTexts: ['불러오는 중'],
    });
  });

  test('이미지를 받는 동안 로딩 화면과 받은 수를 보인다', async ({ page }) => {
    const release = await holdRequests(page, PROP_PICTURES);
    const state = await readLoading(page);
    release();
    expect([state.scene, state.loaded < state.total, state.isShown]).toEqual([
      'loading',
      true,
      true,
    ]);
  });

  test('이미지를 끝내 받지 못하면 로딩 화면에 실패를 알린다', async ({ page }) => {
    await page.route(PROP_PICTURES_WITH_RETRY, (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('#loading-error')).toBeVisible({ timeout: LOAD_FAILURE_TIMEOUT });
    await expect(page.locator('#loading-error')).toHaveText(LOAD_FAILURE_TEXT);
  });

  test('이미지를 다 받으면 타이틀이 나오고 Z로 묘지 입구에서 시작한다', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await waitForScene(page, 'title');
    expect(
      await runInGame({ page, script: startFromTitle, argument: START_PRESS_SECONDS }),
    ).toEqual({
      scene: 'play',
      roomId: 'A',
    });
    expect(errors).toEqual([]);
  });

  test('타이틀에 제목과 디스코드, GitHub 링크가 있다', async ({ page }) => {
    await page.goto('/');
    await waitForScene(page, 'title');
    const links = page.locator('.community-links a');
    expect([
      await page.title(),
      await links.evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href'))),
    ]).toEqual([
      'Crimson Knell',
      ['https://discord.gg/Y6kNcJvCwU', 'https://github.com/ahastudio/crimson-knell'],
    ]);
  });
});
