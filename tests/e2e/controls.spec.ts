import { expect, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const TIMING = { settleSeconds: 0.3, pressSeconds: 0.15, tapSeconds: 0.05, walkSeconds: 0.5 };
const JUMP_RISE_PIXELS = 10;
const WALK_PIXELS = 10;
const KEYS = [
  { code: 'ArrowUp', isJump: false },
  { code: 'KeyZ', isJump: false },
  { code: 'KeyX', isJump: true },
  { code: 'Space', isJump: false },
];

function riseAfterPress(
  hooks: DeveloperHooks,
  press: { code: string; timing: typeof TIMING },
): number {
  hooks.step({ seconds: press.timing.settleSeconds });
  const before = hooks.app.game.player.y;
  hooks.step({ seconds: press.timing.pressSeconds, codes: [press.code] });
  return before - hooks.app.game.player.y;
}

function toggleHelpAndWalk(
  hooks: DeveloperHooks,
  timing: typeof TIMING,
): { isHelpOpen: boolean; walked: number } {
  hooks.step({ seconds: timing.tapSeconds, codes: ['Space'] });
  const before = hooks.app.game.player.x;
  hooks.step({ seconds: timing.walkSeconds, codes: ['ArrowRight'] });
  return { isHelpOpen: hooks.app.game.isHelpOpen, walked: hooks.app.game.player.x - before };
}

test.describe('키 배치', () => {
  for (const key of KEYS) {
    test(`${key.code}는 ${key.isJump ? '점프한다' : '점프하지 않는다'}`, async ({ page }) => {
      await openPlay(page);
      const rise = await runInGame({
        page,
        script: riseAfterPress,
        argument: { code: key.code, timing: TIMING },
      });
      expect(rise > JUMP_RISE_PIXELS).toBe(key.isJump);
    });
  }

  test('Space로 도움말을 열면 게임이 멈추고, 다시 누르면 닫히고 움직인다', async ({ page }) => {
    await openPlay(page);
    const opened = await runInGame({ page, script: toggleHelpAndWalk, argument: TIMING });
    const closed = await runInGame({ page, script: toggleHelpAndWalk, argument: TIMING });
    expect([opened, closed.isHelpOpen, closed.walked > WALK_PIXELS]).toEqual([
      { isHelpOpen: true, walked: 0 },
      false,
      true,
    ]);
  });
});
