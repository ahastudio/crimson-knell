import { expect, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

interface Fight {
  roomId: string;
  reach: number;
  seconds: number;
  attempts: number;
}

function meetGuardian(hooks: DeveloperHooks, fight: Fight): { hp: number; others: number } {
  hooks.enterRoom(fight.roomId);
  const elite = hooks.app.game.enemies.find((enemy) => enemy.isGuardian);
  return {
    hp: elite?.hp ?? 0,
    others: hooks.app.game.enemies.length - (elite === undefined ? 0 : 1),
  };
}

function strikeGuardian(hooks: DeveloperHooks, fight: Fight): void {
  function strikeOnce(): void {
    const elite = hooks.app.game.enemies.find((enemy) => enemy.isGuardian && !enemy.isDead);
    if (elite !== undefined) {
      elite.hp = 1;
      hooks.placeAt(elite.x - fight.reach, elite.y + elite.height);
      hooks.step({ seconds: fight.seconds, codes: ['KeyZ'] });
    }
  }
  for (let attempt = 0; attempt < fight.attempts; attempt += 1) {
    strikeOnce();
  }
}

function afterFight(hooks: DeveloperHooks, fight: Fight): { fragments: number; left: number } {
  hooks.enterRoom(fight.roomId);
  const game = hooks.app.game;
  return {
    fragments: game.collection.healthFragments,
    left: game.enemies.filter((enemy) => enemy.isGuardian).length,
  };
}

const PLAIN_HP = 3;
const FIGHT = { roomId: 'E1', reach: 20, seconds: 0.4, attempts: 6 };

test.describe('중간 보스', () => {
  test('중간 보스는 일반 몬스터보다 체력이 많다', async ({ page }) => {
    await openPlay(page);
    const guardian = await runInGame({ page, script: meetGuardian, argument: FIGHT });
    expect(guardian.hp).toBeGreaterThan(PLAIN_HP);
  });

  test('중간 보스를 쓰러뜨리면 최대 체력이 한 칸 늘고 다시 들어가도 나오지 않는다', async ({
    page,
  }) => {
    await openPlay(page);
    await runInGame({ page, script: meetGuardian, argument: FIGHT });
    await runInGame({ page, script: strikeGuardian, argument: FIGHT });
    const result = await runInGame({ page, script: afterFight, argument: FIGHT });
    expect(result).toEqual({ fragments: 4, left: 0 });
  });
});
