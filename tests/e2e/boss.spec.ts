import { expect, test } from '@playwright/test';
import { ENEMY_TYPES, PLAYER, TILE_SIZE } from '../../src/domain/shared/constants';
import type { Enemy } from '../../src/domain/shared/types';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const BELFRY_FLOOR_ROW = 9;
const KEPT_HP = {
  feet: { x: 160, y: 192 },
  invincibleSeconds: 99,
  hits: 3,
  gapPixels: 30,
  swingSeconds: 0.4,
};
const FIGHT = {
  timeLimitSeconds: 60,
  maxHp: PLAYER.maxHp,
  lowBossBottom: BELFRY_FLOOR_ROW * TILE_SIZE,
  groundGapPixels: 40,
  jumpGapPixels: 30,
  bodyOffsetPixels: 7,
  swingSeconds: 0.35,
  jumpHoldSeconds: 0.22,
  airSwingSeconds: 0.3,
  landSeconds: 0.4,
  waitSeconds: 0.1,
  endingSeconds: 3,
};

function bossHpAfterLeaving(
  hooks: DeveloperHooks,
  rule: typeof KEPT_HP,
): { before: number; after: number } {
  function angel(): Enemy {
    const found = hooks.app.game.enemies.find((enemy) => enemy.kind === 'angel');
    if (found === undefined) {
      throw new Error('천사가 없다');
    }
    return found;
  }
  function hitOnce(): void {
    const player = hooks.app.game.player;
    Object.assign(angel(), { state: 'swoop', stateSeconds: 0, velocityX: 0, velocityY: 0 });
    Object.assign(angel(), { x: player.x + rule.gapPixels, y: player.y });
    hooks.step({ seconds: rule.swingSeconds, codes: ['KeyZ'] });
  }
  function prepare(): void {
    hooks.enterRoom('D');
    hooks.placeAt(rule.feet.x, rule.feet.y);
    Object.assign(hooks.app.game.player, { facing: 1, invincibleSeconds: rule.invincibleSeconds });
  }
  function leaveAndReturn(): void {
    hooks.enterRoom('B');
    hooks.enterRoom('D');
  }
  prepare();
  Array.from({ length: rule.hits }).forEach(hitOnce);
  const before = angel().hp;
  leaveAndReturn();
  return { before, after: angel().hp };
}

function fightAngel(
  hooks: DeveloperHooks,
  fight: typeof FIGHT,
): { isDead: boolean; isWon: boolean } {
  function findAngel(): Enemy {
    const found = hooks.app.game.enemies.find((enemy) => enemy.kind === 'angel');
    if (found === undefined) {
      throw new Error('천사가 없다');
    }
    return found;
  }
  const angel = findAngel();
  const player = hooks.app.game.player;
  function standFacing(gap: number): void {
    const bossCenter = angel.x + angel.width / 2;
    player.facing = bossCenter > player.x ? 1 : -1;
    player.x = bossCenter - player.facing * gap - fight.bodyOffsetPixels;
  }
  function waitFor(seconds: number): number {
    hooks.step({ seconds });
    return seconds;
  }
  function groundSwing(): number {
    standFacing(fight.groundGapPixels);
    hooks.step({ seconds: fight.swingSeconds, codes: ['KeyZ'] });
    return fight.swingSeconds;
  }
  function jumpAndSwing(): number {
    standFacing(fight.jumpGapPixels);
    hooks.step({ seconds: fight.jumpHoldSeconds, codes: ['KeyX'], isKeptHeld: true });
    hooks.step({ seconds: fight.airSwingSeconds, codes: ['KeyZ'] });
    hooks.release('KeyX');
    return fight.jumpHoldSeconds + fight.airSwingSeconds + waitFor(fight.landSeconds);
  }
  function act(): number {
    Object.assign(player, { invincibleSeconds: 1, hp: fight.maxHp });
    if (angel.y + angel.height > fight.lowBossBottom) {
      return groundSwing();
    }
    return player.isOnGround ? jumpAndSwing() : waitFor(fight.waitSeconds);
  }
  function fightUntilDown(): void {
    let seconds = 0;
    while (seconds < fight.timeLimitSeconds && !angel.isDead) {
      seconds += act();
    }
  }
  fightUntilDown();
  hooks.step({ seconds: fight.endingSeconds });
  return { isDead: angel.isDead, isWon: hooks.app.game.isWon };
}

test.describe('종탑의 천사', () => {
  test('보스 방을 나갔다 와도 깎은 보스 체력이 그대로다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({ page, script: bossHpAfterLeaving, argument: KEPT_HP });
    expect([result.before < ENEMY_TYPES.angel.hp, result.after]).toEqual([true, result.before]);
  });

  test('천사를 공격으로 쓰러뜨리면 끝 화면이 나온다', async ({ page }) => {
    await openPlay(page);
    await runInGame({
      page,
      script: (hooks: DeveloperHooks) => hooks.enterRoom('D'),
      argument: null,
    });
    expect(await runInGame({ page, script: fightAngel, argument: FIGHT })).toEqual({
      isDead: true,
      isWon: true,
    });
  });
});
