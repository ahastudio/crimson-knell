import { expect, test } from '@playwright/test';
import { TILE_SIZE } from '../../src/domain/shared/constants';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const GROUND_ROW = 11;
const WORLD = {
  groundRow: GROUND_ROW,
  tileSize: TILE_SIZE,
  settleSeconds: 0.3,
  attackSeconds: 0.4,
};
const DOOR_ROWS = [GROUND_ROW - 2, GROUND_ROW - 1, GROUND_ROW];

interface DoorCase {
  world: typeof WORLD;
  doorColumn: number;
  rows: number[];
  hasSeal: boolean;
}

interface LeverCase {
  world: typeof WORLD;
  leverColumn: number;
  gate: { roomId: string; row: number; column: number };
}

/**
 * 땅 위에 문을 세우고, 봉인이 있거나 없는 주인공을 문 옆에 세운 뒤 문 칸이 남았는지 돌려준다.
 * 브라우저로 문자열로 넘어가므로 필요한 도우미는 모두 이 함수 안에 둔다.
 */
function standByDoor(hooks: DeveloperHooks, door: DoorCase): string[] {
  const { world, doorColumn, rows } = door;
  function standBeside(): void {
    const centerX = (doorColumn - 1) * world.tileSize + world.tileSize / 2;
    hooks.placeAt(centerX, (world.groundRow + 1) * world.tileSize);
    hooks.step({ seconds: world.settleSeconds });
  }
  function arrange(): void {
    for (const row of rows) {
      hooks.app.game.room.grid[row]?.splice(doorColumn, 1, '1');
    }
    if (door.hasSeal) {
      hooks.app.game.seals.add('red');
    }
    standBeside();
  }
  arrange();
  return rows.map((row) => hooks.app.game.room.grid[row]?.[doorColumn] ?? '?');
}

/**
 * 레버를 놓고 그 옆에서 공격한 뒤 레버 칸과 다른 방의 레버 문 칸이 어떻게 되었는지 돌려준다.
 */
function swingAtLever(hooks: DeveloperHooks, lever: LeverCase): { lever: string; gate: string } {
  function gateRoom() {
    return hooks.app.game.rooms.find((room) => room.id === lever.gate.roomId);
  }
  function arrange(): void {
    const { world, leverColumn, gate } = lever;
    hooks.app.game.room.grid[world.groundRow]?.splice(leverColumn, 1, 'l');
    gateRoom()?.grid[gate.row]?.splice(gate.column, 1, '4');
    const centerX = (leverColumn - 1) * world.tileSize + world.tileSize / 2;
    hooks.placeAt(centerX, (world.groundRow + 1) * world.tileSize);
  }
  function swing(): { lever: string; gate: string } {
    hooks.step({ seconds: lever.world.settleSeconds });
    hooks.step({ seconds: lever.world.attackSeconds, codes: ['KeyZ'] });
    return {
      lever: hooks.app.game.room.grid[lever.world.groundRow]?.[lever.leverColumn] ?? '?',
      gate: gateRoom()?.grid[lever.gate.row]?.[lever.gate.column] ?? '?',
    };
  }
  arrange();
  return swing();
}

test.describe('문과 레버', () => {
  test('붉은 봉인이 있으면 붉은 문이 열린다', async ({ page }) => {
    await openPlay(page);
    const cells = await runInGame({
      page,
      script: standByDoor,
      argument: {
        world: WORLD,
        doorColumn: 20,
        rows: DOOR_ROWS,
        hasSeal: true,
      },
    });
    expect(cells).toEqual(['.', '.', '.']);
  });

  test('봉인이 없으면 문이 닫혀 있다', async ({ page }) => {
    await openPlay(page);
    const cells = await runInGame({
      page,
      script: standByDoor,
      argument: {
        world: WORLD,
        doorColumn: 20,
        rows: DOOR_ROWS,
        hasSeal: false,
      },
    });
    expect(cells).toEqual(['1', '1', '1']);
  });

  test('레버를 공격으로 당기면 다른 방의 레버 문이 열린다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: swingAtLever,
      argument: {
        world: WORLD,
        leverColumn: 12,
        gate: { roomId: 'B', row: 10, column: 5 },
      },
    });
    expect(result).toEqual({ lever: 'L', gate: '.' });
  });
});
