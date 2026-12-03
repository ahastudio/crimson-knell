import { expect, test } from '@playwright/test';
import { PLAYER } from '../../src/domain/shared/constants';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const SPIKE_PLACE = {
  roomId: 'A',
  safeCenterX: 128,
  spikeCenterX: 392,
  feetY: 192,
  settleSeconds: 0.1,
  touchSeconds: 0.05,
  maxBouncePixels: 80,
};

interface SpikeResult {
  roomId: string;
  hp: number;
  bouncePixels: number;
  isInvincible: boolean;
  hpAfterSecondTouch: number;
}

function touchSpikes(hooks: DeveloperHooks, place: typeof SPIKE_PLACE): SpikeResult {
  function stepOnSpike(): void {
    hooks.placeAt(place.spikeCenterX, place.feetY);
    hooks.step({ seconds: place.touchSeconds });
  }
  function standOnSafeGround(): void {
    hooks.enterRoom(place.roomId);
    hooks.placeAt(place.safeCenterX, place.feetY);
    hooks.step({ seconds: place.settleSeconds });
  }
  function readFirstTouch(): Omit<SpikeResult, 'hpAfterSecondTouch'> {
    const { player } = hooks.app.game;
    return {
      roomId: hooks.app.game.room.id,
      hp: player.hp,
      bouncePixels: Math.abs(player.x + player.width / 2 - place.spikeCenterX),
      isInvincible: player.invincibleSeconds > 0,
    };
  }
  standOnSafeGround();
  stepOnSpike();
  const first = readFirstTouch();
  stepOnSpike();
  return { ...first, hpAfterSecondTouch: hooks.app.game.player.hp };
}

test.describe('가시', () => {
  test('가시에 찔리면 그 자리에서 한 번 튕기고 잠깐 무적이며 방 밖으로 나오지 않는다', async ({
    page,
  }) => {
    const errors = await openPlay(page);
    const result = await runInGame({ page, script: touchSpikes, argument: SPIKE_PLACE });
    expect([
      result.roomId,
      result.hp,
      result.bouncePixels < SPIKE_PLACE.maxBouncePixels,
      result.isInvincible,
      result.hpAfterSecondTouch,
      errors,
    ]).toEqual([SPIKE_PLACE.roomId, PLAYER.maxHp - 1, true, true, PLAYER.maxHp - 1, []]);
  });
});
