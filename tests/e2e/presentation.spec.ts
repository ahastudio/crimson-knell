import { expect, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const WAIT = { seconds: 0.1 };

function showGameOver(hooks: DeveloperHooks, wait: { seconds: number }): string {
  Object.assign(hooks.app.game, { scene: 'gameover', sceneSeconds: 0 });
  hooks.step({ seconds: wait.seconds });
  return hooks.app.game.scene;
}

function showEnding(hooks: DeveloperHooks, wait: { seconds: number }): boolean {
  Object.assign(hooks.app.game, { isWon: true, sceneSeconds: 0 });
  hooks.step({ seconds: wait.seconds });
  return hooks.app.game.isWon;
}

async function isAnimated(
  page: import('@playwright/test').Page,
  selector: string,
): Promise<boolean> {
  return page
    .locator(selector)
    .evaluate((element) => getComputedStyle(element).animationName !== 'none');
}

test.describe('연출', () => {
  test('게임 오버는 흐려진 화면 위에 글이 차례로 나타난다', async ({ page }) => {
    const errors = await openPlay(page);
    await runInGame({ page, script: showGameOver, argument: WAIT });
    await expect(page.locator('#game-over-subtitle')).toHaveText('종소리가 멀어집니다…');
    expect([
      await isAnimated(page, '.game-over-heading'),
      await isAnimated(page, '#game-over-subtitle'),
      await page
        .locator('#game-over-screen')
        .evaluate((element) => getComputedStyle(element).backdropFilter),
      errors,
    ]).toEqual([true, true, expect.stringContaining('grayscale'), []]);
  });

  test('엔딩은 새벽빛 위에 제목, 이야기, 모은 수, 안내가 차례로 나타난다', async ({ page }) => {
    const errors = await openPlay(page);
    await runInGame({ page, script: showEnding, argument: WAIT });
    await expect(page.locator('#ending-story')).toHaveText(
      '종소리가 그치고 죽은 이들이 다시 잠듭니다.',
    );
    expect([
      await isAnimated(page, '#ending-screen h2'),
      await isAnimated(page, '#ending-story'),
      await isAnimated(page, '#ending-collection'),
      await isAnimated(page, '#ending-actions'),
      errors,
    ]).toEqual([true, true, true, true, []]);
  });
});
