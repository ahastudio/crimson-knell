import { expect, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const SHAPE = { rooms: 23, guardians: 5 };

/**
 * 세계의 모양을 읽는다. 종탑(보스)이 가장 위에, 벽 점프 석상이 가장 아래에 있고 중간 보스가 다섯 명이다.
 */
function readShape(hooks: DeveloperHooks): {
  rooms: number;
  guardians: number;
  wallJumpIsDeepest: boolean;
  bossIsTop: boolean;
} {
  const rooms = hooks.app.game.rooms;
  function bottomOf(room: { worldRow: number; grid: string[][] }): number {
    return room.worldRow + room.grid.length;
  }
  const statue = rooms.find((room) => room.grid.some((line) => line.includes('W')));
  const boss = rooms.find((room) => room.spawns.some((spawn) => spawn.kind === 'angel'));
  return {
    rooms: rooms.length,
    guardians: rooms.flatMap((room) => room.spawns).filter((spawn) => spawn.isGuardian).length,
    wallJumpIsDeepest:
      statue !== undefined && bottomOf(statue) === Math.max(...rooms.map(bottomOf)),
    bossIsTop: boss?.worldRow === Math.min(...rooms.map((room) => room.worldRow)),
  };
}

test.describe('세계의 모양', () => {
  test('방은 23개이고 중간 보스가 다섯 명이다', async ({ page }) => {
    await openPlay(page);
    const shape = await runInGame({ page, script: readShape, argument: null });
    expect([shape.rooms, shape.guardians]).toEqual([SHAPE.rooms, SHAPE.guardians]);
  });

  test('종탑은 가장 위에, 벽 점프 석상은 가장 아래에 있다', async ({ page }) => {
    await openPlay(page);
    const shape = await runInGame({ page, script: readShape, argument: null });
    expect([shape.bossIsTop, shape.wallJumpIsDeepest]).toEqual([true, true]);
  });
});
