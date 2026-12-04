import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import type { Game, RoomDefinition, SealKind } from '../shared/types';
import { cellAt } from '../world/cells';
import { touchDoors } from './doors';

const DOOR_ROOM: RoomDefinition = {
  id: 'D',
  name: '문방',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '....1.....', '.P..1.....', '##########'],
};
const BESIDE_DOOR = 3;
const FAR_FROM_DOOR = 8;
const DOOR_COLUMN = 4;
const FEET_ROW = 2;

function standingBeside(column: number, seals: SealKind[]): Game {
  const game = createTestGame([DOOR_ROOM]);
  standAt({ game, column, row: FEET_ROW });
  for (const seal of seals) {
    game.seals.add(seal);
  }
  return game;
}

function doorCells(game: Game): string[] {
  return [1, 2].map((row) => cellAt(game.room, { x: DOOR_COLUMN, y: row }));
}

describe('봉인된 문', () => {
  it('같은 색 봉인이 있으면 문에 닿을 때 문 칸이 모두 열린다', () => {
    const game = standingBeside(BESIDE_DOOR, ['red']);
    touchDoors(game);
    expect(doorCells(game)).toEqual(['.', '.']);
  });

  it('봉인이 없으면 문은 닫혀 있다', () => {
    const game = standingBeside(BESIDE_DOOR, []);
    touchDoors(game);
    expect(doorCells(game)).toEqual(['1', '1']);
  });

  it('다른 색 봉인으로는 열리지 않는다', () => {
    const game = standingBeside(BESIDE_DOOR, ['blue', 'gold']);
    touchDoors(game);
    expect(doorCells(game)).toEqual(['1', '1']);
  });

  it('문에서 떨어져 있으면 열리지 않는다', () => {
    const game = standingBeside(FAR_FROM_DOOR, ['red']);
    touchDoors(game);
    expect(doorCells(game)).toEqual(['1', '1']);
  });

  it('문이 열리면 알림이 뜬다', () => {
    const game = standingBeside(BESIDE_DOOR, ['red']);
    touchDoors(game);
    expect(game.message.text).toBe('붉은 문이 열렸습니다.');
  });
});

const BELL_ROOM: RoomDefinition = {
  id: 'H',
  name: '종탑 문 방',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '....H.....', '.P..H.....', '##########'],
};

function bellGame(abilities: { doubleJump: boolean; dash: boolean; wallJump: boolean }): Game {
  const game = createTestGame([BELL_ROOM]);
  standAt({ game, column: BESIDE_DOOR, row: FEET_ROW });
  Object.assign(game.abilities, {
    hasDoubleJump: abilities.doubleJump,
    hasDash: abilities.dash,
    hasWallJump: abilities.wallJump,
  });
  return game;
}

describe('종탑 문', () => {
  it('능력 세 개를 모두 모았으면 닿을 때 열린다', () => {
    const game = bellGame({ doubleJump: true, dash: true, wallJump: true });
    touchDoors(game);
    expect([1, 2].map((row) => cellAt(game.room, { x: DOOR_COLUMN, y: row }))).toEqual(['.', '.']);
  });

  it('능력이 모자라면 닫혀 있고 몇 개를 모았는지 알려 준다', () => {
    const game = bellGame({ doubleJump: true, dash: false, wallJump: true });
    touchDoors(game);
    expect([cellAt(game.room, { x: DOOR_COLUMN, y: 1 }), game.message.text]).toEqual([
      'H',
      '능력 3개를 모두 모아야 열립니다(2/3).',
    ]);
  });
});
