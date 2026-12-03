import { expect, test } from '@playwright/test';
import { FIXED_STEP_SECONDS, PLAYER } from '../../src/domain/shared/constants';
import type { Enemy } from '../../src/domain/shared/types';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const TOUCH = { seconds: 0.1, fullHp: PLAYER.maxHp };
const SWINGS = { gapPixels: 34, swingSeconds: 0.4, maxSwings: 8, invincibleSeconds: 5 };
const RECOIL = {
  gapPixels: 40,
  stepSeconds: FIXED_STEP_SECONDS,
  watchSteps: 60,
  invincibleSeconds: 5,
  enemyFeet: { x: 128, y: 192 },
  wallFeet: { x: 596, y: 304 },
};
const SKELETON_HP = 3;
const WALL_HP = 3;

function touchSkeleton(
  hooks: DeveloperHooks,
  touch: typeof TOUCH,
): { enemyHp: number; isHurt: boolean } {
  function wakeSkeleton(): Enemy {
    const found = hooks.app.game.enemies.find((enemy) => enemy.kind === 'skeleton');
    if (found === undefined) {
      throw new Error('해골이 없다');
    }
    return Object.assign(found, { state: 'walk', stateSeconds: 0 });
  }
  const skeleton = wakeSkeleton();
  const player = Object.assign(hooks.app.game.player, { invincibleSeconds: 0 });
  Object.assign(player, {
    x: skeleton.x + skeleton.width / 2 - player.width / 2,
    y: skeleton.y + skeleton.height - player.height,
  });
  hooks.step({ seconds: touch.seconds });
  return { enemyHp: skeleton.hp, isHurt: player.hp < touch.fullHp };
}

function swingsToDefeatSkeleton(hooks: DeveloperHooks, swings: typeof SWINGS): number {
  function wakeSkeleton(): Enemy {
    const found = hooks.app.game.enemies.find((enemy) => enemy.kind === 'skeleton');
    if (found === undefined) {
      throw new Error('해골이 없다');
    }
    return Object.assign(found, { state: 'walk', stateSeconds: 0 });
  }
  const skeleton = wakeSkeleton();
  function swingOnce(): boolean {
    Object.assign(hooks.app.game.player, {
      x: skeleton.x - swings.gapPixels,
      y: skeleton.y + skeleton.height - hooks.app.game.player.height,
      facing: 1,
      invincibleSeconds: swings.invincibleSeconds,
    });
    hooks.step({ seconds: swings.swingSeconds, codes: ['KeyZ'] });
    return skeleton.isDead;
  }
  const counts = Array.from({ length: swings.maxSwings }, (_value, index) => index + 1);
  return counts.find(() => swingOnce()) ?? 0;
}

function recoilWhenHittingEnemy(
  hooks: DeveloperHooks,
  recoil: typeof RECOIL,
): { enemyHp: number; pushedPixels: number } {
  function wakeSkeleton(): Enemy {
    const found = hooks.app.game.enemies.find((enemy) => enemy.kind === 'skeleton');
    if (found === undefined) {
      throw new Error('해골이 없다');
    }
    return Object.assign(found, { state: 'walk', stateSeconds: 0 });
  }
  function pushedBackPixels(): number {
    const start = hooks.app.game.player.x;
    hooks.step({ seconds: recoil.stepSeconds, codes: ['KeyZ'] });
    const steps = Array.from({ length: recoil.watchSteps }, () => recoil.stepSeconds);
    return steps.reduce((farthest, seconds) => {
      hooks.step({ seconds });
      return Math.max(farthest, start - hooks.app.game.player.x);
    }, 0);
  }
  const skeleton = wakeSkeleton();
  hooks.placeAt(recoil.enemyFeet.x, recoil.enemyFeet.y);
  const player = Object.assign(hooks.app.game.player, {
    facing: 1,
    invincibleSeconds: recoil.invincibleSeconds,
  });
  Object.assign(skeleton, {
    x: player.x + recoil.gapPixels,
    y: player.y + player.height - skeleton.height,
  });
  return { pushedPixels: pushedBackPixels(), enemyHp: skeleton.hp };
}

function recoilWhenHittingWall(
  hooks: DeveloperHooks,
  recoil: typeof RECOIL,
): { wallHp: number; pushedPixels: number } {
  const player = hooks.app.game.player;
  hooks.enterRoom('C');
  hooks.app.game.enemies.length = 0;
  hooks.placeAt(recoil.wallFeet.x, recoil.wallFeet.y);
  function pushedBackPixels(): number {
    const start = Object.assign(player, { facing: 1 }).x;
    hooks.step({ seconds: recoil.stepSeconds, codes: ['KeyZ'] });
    const steps = Array.from({ length: recoil.watchSteps }, () => recoil.stepSeconds);
    return steps.reduce((farthest, seconds) => {
      hooks.step({ seconds });
      return Math.max(farthest, start - player.x);
    }, 0);
  }
  return { pushedPixels: pushedBackPixels(), wallHp: hooks.app.game.room.wallHp };
}

test.describe('전투', () => {
  test('해골의 몸에 닿으면 주인공이 다치고 해골은 다치지 않는다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({ page, script: touchSkeleton, argument: TOUCH });
    expect(result).toEqual({ enemyHp: SKELETON_HP, isHurt: true });
  });

  test('Z로 세 번 베면 해골이 쓰러진다', async ({ page }) => {
    await openPlay(page);
    expect(await runInGame({ page, script: swingsToDefeatSkeleton, argument: SWINGS })).toBe(
      SKELETON_HP,
    );
  });

  test('적을 맞히는 동안 주인공은 제자리에 있다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({ page, script: recoilWhenHittingEnemy, argument: RECOIL });
    expect([result.enemyHp < SKELETON_HP, result.pushedPixels]).toEqual([true, 0]);
  });

  test('부서지는 벽을 치는 동안 주인공은 제자리에 있다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({ page, script: recoilWhenHittingWall, argument: RECOIL });
    expect([result.wallHp < WALL_HP, result.pushedPixels]).toEqual([true, 0]);
  });
});
