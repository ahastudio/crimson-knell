import { expect, test } from '@playwright/test';
import { TILE_SIZE } from '../../src/domain/shared/constants';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const BELOW_FIRST_LEDGE_ROW = 35.5;
const CLIFF_TRY = {
  feet: { x: 248, y: 656 },
  tries: 20,
  jumpSeconds: 0.5,
  tileSize: TILE_SIZE,
};
const CHURCH_WALL = {
  feet: { x: 600, y: 336 },
  swings: 4,
  swingSeconds: 0.45,
  wallCell: { x: 39, y: 19 },
  walkSeconds: 1.2,
};
const CLIMB = {
  hasAllAbilities: true,
  start: { x: 208, y: 656 },
  routes: [
    { edgeX: 208, targetX: 240 },
    { edgeX: 200, targetX: 80 },
    { edgeX: 152, targetX: 240 },
    { edgeX: 200, targetX: 80 },
    { edgeX: 128, targetX: 160 },
    { edgeX: 216, targetX: 288 },
  ],
  frameSeconds: 1 / 60,
  walkLimit: 200,
  walkNearPixels: 3,
  steerLimit: 60,
  steerNearPixels: 4,
  holdSeconds: 0.26,
  walkSettleSeconds: 0.15,
  landSettleSeconds: 0.3,
  enterSeconds: 1.5,
};

const SHAFT_EXIT = {
  feet: { x: 650, y: 432 },
  wallColumn: 39,
  firstBrokenRow: 15,
  brokenRowCount: 6,
  frameSeconds: 1 / 60,
  firstJumpTicks: 15,
  gapTicks: 2,
  secondJumpTicks: 17,
  landTicks: 90,
  settleSeconds: 0.3,
};

function leaveStatueShaftLeft(hooks: DeveloperHooks, exit: typeof SHAFT_EXIT): number {
  const { player } = hooks.app.game;
  const keys = ['KeyX', 'ArrowLeft'];
  function hold(ticks: number, codes: string[]): void {
    for (let tick = 0; tick < ticks; tick += 1) {
      for (const key of keys.filter((candidate) => !codes.includes(candidate))) {
        hooks.release(key);
      }
      hooks.step({ seconds: exit.frameSeconds, codes, isKeptHeld: true });
    }
  }
  function clearRoomAndBreakWall(): void {
    hooks.app.game.enemies.length = 0;
    for (let row = exit.firstBrokenRow; row < exit.firstBrokenRow + exit.brokenRowCount; row += 1) {
      hooks.app.game.room.grid[row]?.splice(exit.wallColumn, 1, '.');
    }
  }
  function prepare(): void {
    hooks.enterRoom('C');
    hooks.app.game.abilities.hasDoubleJump = true;
    clearRoomAndBreakWall();
    hooks.placeAt(exit.feet.x, exit.feet.y);
    hooks.step({ seconds: exit.settleSeconds });
  }
  function jumpTwiceLeft(): void {
    hold(exit.firstJumpTicks, ['ArrowLeft', 'KeyX']);
    hold(exit.gapTicks, ['ArrowLeft']);
    hold(exit.secondJumpTicks, ['ArrowLeft', 'KeyX']);
    hold(exit.landTicks, ['ArrowLeft']);
  }
  prepare();
  jumpTwiceLeft();
  return player.x + player.width / 2;
}

function highestFeetRowWithoutDoubleJump(hooks: DeveloperHooks, attempt: typeof CLIFF_TRY): number {
  const player = hooks.app.game.player;
  hooks.enterRoom('B');
  hooks.placeAt(attempt.feet.x, attempt.feet.y);
  const directions = Array.from({ length: attempt.tries }, (_value, index) =>
    index % 2 === 0 ? 'ArrowLeft' : 'ArrowRight',
  );
  return directions.reduce((highest, direction) => {
    hooks.step({ seconds: attempt.jumpSeconds, codes: ['KeyX', direction] });
    return Math.min(highest, (player.y + player.height) / attempt.tileSize);
  }, Number.POSITIVE_INFINITY);
}

function breakWallAndTouchStatue(
  hooks: DeveloperHooks,
  wall: typeof CHURCH_WALL,
): { isBroken: boolean; hasDoubleJump: boolean } {
  function standBeforeWall(): void {
    hooks.enterRoom('C');
    hooks.app.game.enemies.length = 0;
    hooks.placeAt(wall.feet.x, wall.feet.y);
    hooks.app.game.player.facing = 1;
  }
  function swingAtWall(): boolean {
    for (let swing = 0; swing < wall.swings; swing += 1) {
      hooks.step({ seconds: wall.swingSeconds, codes: ['KeyZ'] });
    }
    return hooks.app.game.room.grid[wall.wallCell.y]?.[wall.wallCell.x] === '.';
  }
  standBeforeWall();
  const isBroken = swingAtWall();
  hooks.step({ seconds: wall.walkSeconds, codes: ['ArrowRight'] });
  return { isBroken, hasDoubleJump: hooks.app.game.abilities.hasDoubleJump };
}

function climbCliffToBelfry(hooks: DeveloperHooks, climb: typeof CLIMB): string {
  const player = hooks.app.game.player;
  function centerX(): number {
    return player.x + player.width / 2;
  }
  function towards(x: number): string {
    return x > centerX() ? 'ArrowRight' : 'ArrowLeft';
  }
  function walkTo(x: number): void {
    for (
      let step = 0;
      step < climb.walkLimit && Math.abs(centerX() - x) > climb.walkNearPixels;
      step += 1
    ) {
      hooks.step({ seconds: climb.frameSeconds, codes: [towards(x)] });
    }
    hooks.step({ seconds: climb.walkSettleSeconds });
  }
  function jumpTwice(direction: string): void {
    hooks.step({ seconds: climb.holdSeconds, codes: ['KeyX'], isKeptHeld: true });
    hooks.release('KeyX');
    hooks.step({ seconds: climb.frameSeconds });
    hooks.step({ seconds: climb.holdSeconds, codes: ['KeyX', direction], isKeptHeld: true });
    hooks.release('KeyX', direction);
  }
  function steerTo(x: number): void {
    for (let step = 0; step < climb.steerLimit && !player.isOnGround; step += 1) {
      const isNear = Math.abs(centerX() - x) <= climb.steerNearPixels;
      hooks.step({ seconds: climb.frameSeconds, codes: isNear ? [] : [towards(x)] });
    }
    hooks.step({ seconds: climb.landSettleSeconds });
  }
  function climbLedge(route: { edgeX: number; targetX: number }): void {
    walkTo(route.edgeX);
    jumpTwice(towards(route.targetX));
    steerTo(route.targetX);
  }
  function prepare(): void {
    Object.assign(hooks.app.game.abilities, {
      hasDoubleJump: true,
      hasDash: climb.hasAllAbilities,
      hasWallJump: climb.hasAllAbilities,
    });
    hooks.enterRoom('B');
    hooks.app.game.enemies.length = 0;
    hooks.placeAt(climb.start.x, climb.start.y);
  }
  prepare();
  climb.routes.forEach(climbLedge);
  hooks.step({ seconds: climb.enterSeconds, codes: ['ArrowRight'] });
  return hooks.app.game.room.id;
}

test.describe('방과 능력', () => {
  test('이단 점프가 없으면 벼랑의 첫 발판에 오르지 못한다', async ({ page }) => {
    await openPlay(page);
    const row = await runInGame({
      page,
      script: highestFeetRowWithoutDoubleJump,
      argument: CLIFF_TRY,
    });
    expect(row).toBeGreaterThan(BELOW_FIRST_LEDGE_ROW);
  });

  test('Z로 예배당 벽을 부수고 석상에 닿으면 이단 점프를 얻는다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: breakWallAndTouchStatue,
      argument: CHURCH_WALL,
    });
    expect(result).toEqual({ isBroken: true, hasDoubleJump: true });
  });

  test('석상 방에서 이단 점프로 왼쪽 벽을 넘어 나온다', async ({ page }) => {
    await openPlay(page);
    const centerX = await runInGame({ page, script: leaveStatueShaftLeft, argument: SHAFT_EXIT });
    expect(centerX).toBeLessThan(SHAFT_EXIT.wallColumn * TILE_SIZE);
  });

  test('능력 세 개를 모두 모으면 벼랑을 키 입력만으로 올라 종탑에 들어간다', async ({ page }) => {
    await openPlay(page);
    expect(await runInGame({ page, script: climbCliffToBelfry, argument: CLIMB })).toBe('D');
  });

  test('능력이 모자라면 벼랑 위 종탑 문이 닫혀 있어 종탑에 들어가지 못한다', async ({ page }) => {
    await openPlay(page);
    const argument = { ...CLIMB, hasAllAbilities: false };
    expect(await runInGame({ page, script: climbCliffToBelfry, argument })).toBe('B');
  });
});
