import { expect, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

function toggleCheat(hooks: DeveloperHooks, seconds: number): boolean[] {
  hooks.step({ seconds, codes: ['Tab'] });
  const turnedOn = hooks.app.game.isCheating;
  hooks.step({ seconds, codes: ['Tab'] });
  return [turnedOn, hooks.app.game.isCheating];
}

function abilitiesAfterCheat(hooks: DeveloperHooks, seconds: number): boolean[] {
  hooks.step({ seconds, codes: ['Tab'] });
  const { hasDoubleJump, hasDash, hasWallJump } = hooks.app.game.abilities;
  return [hasDoubleJump, hasDash, hasWallJump];
}

const KEY_SECONDS = 0.05;

test.describe('치트', () => {
  test('Tab으로 켜고 끄고, 도움말에는 나오지 않는다', async ({ page }) => {
    await openPlay(page);
    expect(await runInGame({ page, script: toggleCheat, argument: KEY_SECONDS })).toEqual([
      true,
      false,
    ]);
    await expect(page.locator('body')).not.toContainText('Tab');
  });

  test('Tab을 눌러도 능력은 모이지 않는다', async ({ page }) => {
    await openPlay(page);
    expect(await runInGame({ page, script: abilitiesAfterCheat, argument: KEY_SECONDS })).toEqual([
      false,
      false,
      false,
    ]);
  });
});
