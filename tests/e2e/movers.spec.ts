import { expect, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const RIDE = { room: 'K3', centerX: 312, feetY: 512, seconds: 1, settleSeconds: 0.1, tolerance: 1 };

function rideLift(
  hooks: DeveloperHooks,
  ride: typeof RIDE,
): { onGround: boolean; offset: number; moved: number } {
  function lift(): { y: number } {
    return hooks.app.game.movers.find((mover) => mover.kind === 'platformY') as { y: number };
  }
  function standOnLift(): void {
    hooks.enterRoom(ride.room);
    hooks.app.game.enemies.length = 0;
    hooks.placeAt(ride.centerX, ride.feetY);
    hooks.step({ seconds: ride.settleSeconds });
  }
  standOnLift();
  const startY = lift().y;
  hooks.step({ seconds: ride.seconds });
  const player = hooks.app.game.player;
  return {
    onGround: player.isOnGround,
    offset: player.y + player.height - lift().y,
    moved: lift().y - startY,
  };
}

test.describe('움직이는 발판', () => {
  test('승강 발판 위에 서면 발판과 함께 내려간다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({ page, script: rideLift, argument: RIDE });
    expect([result.onGround, Math.abs(result.offset) <= RIDE.tolerance, result.moved > 0]).toEqual([
      true,
      true,
      true,
    ]);
  });
});
