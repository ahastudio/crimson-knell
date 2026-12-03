import { expect, test } from '@playwright/test';
import { TILE_SIZE } from '../../src/domain/shared/constants';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const GROUND_ROW = 11;
const WORLD = {
  groundRow: GROUND_ROW,
  tileSize: TILE_SIZE,
  settleSeconds: 0.3,
  dashSeconds: 0.4,
  approachTiles: 3,
  clingSeconds: 0.1,
  kickSeconds: 0.15,
};
const SLIDE_LIMIT = 100;
const DOOR_ROWS = [GROUND_ROW - 2, GROUND_ROW - 1, GROUND_ROW];

interface StatueCase {
  world: typeof WORLD;
  column: number;
  cell: string;
}

interface BarrierCase {
  world: typeof WORLD;
  column: number;
  rows: number[];
}

interface ClingCase {
  world: typeof WORLD;
  roomId: string;
  column: number;
  row: number;
  slideLimit: number;
}

/**
 * 석상을 놓고 그 위에 선 뒤 얻은 능력을 돌려준다. 브라우저로 문자열로 넘어가므로 도우미는 이 함수 안에 둔다.
 */
function standOnStatue(
  hooks: DeveloperHooks,
  statue: StatueCase,
): { dash: boolean; wallJump: boolean } {
  function arrange(): void {
    const { world, column } = statue;
    hooks.app.game.room.grid[world.groundRow]?.splice(column, 1, statue.cell);
    hooks.placeAt(
      column * world.tileSize + world.tileSize / 2,
      (world.groundRow + 1) * world.tileSize,
    );
    hooks.step({ seconds: world.settleSeconds });
  }
  arrange();
  return { dash: hooks.app.game.abilities.hasDash, wallJump: hooks.app.game.abilities.hasWallJump };
}

function dashIntoBarrier(
  hooks: DeveloperHooks,
  barrier: BarrierCase,
): { cells: string[]; passed: boolean } {
  const { world, column, rows } = barrier;
  function arrange(): void {
    for (const row of rows) {
      hooks.app.game.room.grid[row]?.splice(column, 1, 'D');
    }
    hooks.app.game.abilities.hasDash = true;
    hooks.placeAt(
      (column - world.approachTiles) * world.tileSize,
      (world.groundRow + 1) * world.tileSize,
    );
    hooks.step({ seconds: world.settleSeconds });
  }
  function dash(): { cells: string[]; passed: boolean } {
    hooks.step({ seconds: world.dashSeconds, codes: ['KeyC'] });
    const cells = rows.map((row) => hooks.app.game.room.grid[row]?.[column] ?? '?');
    return { cells, passed: hooks.app.game.player.x > column * world.tileSize };
  }
  arrange();
  return dash();
}

function clingAndJump(hooks: DeveloperHooks, cling: ClingCase): { slid: boolean; rose: boolean } {
  const { world, roomId, row, column } = cling;
  function arrange(): void {
    hooks.enterRoom(roomId);
    hooks.app.game.abilities.hasWallJump = true;
    hooks.placeAt(column * world.tileSize + world.tileSize / 2, row * world.tileSize);
  }
  function measure(): { slid: boolean; rose: boolean } {
    hooks.step({ seconds: world.clingSeconds, codes: ['ArrowLeft'], isKeptHeld: true });
    const slidSpeed = hooks.app.game.player.velocityY;
    const beforeY = hooks.app.game.player.y;
    hooks.step({ seconds: world.kickSeconds, codes: ['ArrowLeft', 'KeyX'], isKeptHeld: true });
    return { slid: slidSpeed <= cling.slideLimit, rose: hooks.app.game.player.y < beforeY };
  }
  arrange();
  return measure();
}

test.describe('능력', () => {
  test('대시 석상에 서면 대시를 얻는다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: standOnStatue,
      argument: { world: WORLD, column: 10, cell: 'E' },
    });
    expect(result).toEqual({ dash: true, wallJump: false });
  });

  test('벽 점프 석상에 서면 벽 점프를 얻는다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: standOnStatue,
      argument: { world: WORLD, column: 10, cell: 'W' },
    });
    expect(result).toEqual({ dash: false, wallJump: true });
  });

  test('대시로 돌진하면 수정 장벽이 부서지고 지나간다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: dashIntoBarrier,
      argument: {
        world: WORLD,
        column: 20,
        rows: DOOR_ROWS,
      },
    });
    expect(result).toEqual({ cells: ['.', '.', '.'], passed: true });
  });

  test('벽에 붙어 미끄러지다 점프하면 벽을 차고 위로 오른다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: clingAndJump,
      argument: {
        world: WORLD,
        roomId: 'B',
        column: 1,
        row: 20,
        slideLimit: SLIDE_LIMIT,
      },
    });
    expect(result).toEqual({ slid: true, rose: true });
  });
});
