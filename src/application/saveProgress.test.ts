import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../tests/fixtures/gameFixtures';
import { touchRest } from '../domain/game/rest';
import type { SaveData } from '../domain/game/saveData';
import type { RoomDefinition } from '../domain/shared/types';
import type { SaveStore } from './ports';
import { restoreSave, saveWhenRested } from './saveProgress';

const REST_ROOM: RoomDefinition = {
  id: 'A',
  name: '쉼터 방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P..R.....', '##########'],
};
const REST_COLUMN = 4;
const ROW = 1;

function memoryStore(initial: SaveData | null = null): SaveStore & { writes: SaveData[] } {
  const writes: SaveData[] = [];
  return {
    writes,
    read: () => initial,
    write: (save) => writes.push(save),
    clear: () => writes.splice(0),
  };
}

function restedGame() {
  const game = createTestGame([REST_ROOM]);
  standAt({ game, column: REST_COLUMN, row: ROW });
  touchRest(game);
  return game;
}

describe('쉴 때 저장', () => {
  it('새 쉼터에서 쉬면 한 번 저장하고 같은 쉼터는 다시 저장하지 않는다', () => {
    const game = restedGame();
    const store = memoryStore();
    const memory = { savedCheckpoint: null };
    saveWhenRested({ game, saves: store, memory });
    saveWhenRested({ game, saves: store, memory });
    expect(store.writes.length).toBe(1);
  });

  it('쉬지 않았으면 저장하지 않는다', () => {
    const game = createTestGame([REST_ROOM]);
    const store = memoryStore();
    saveWhenRested({ game, saves: store, memory: { savedCheckpoint: null } });
    expect(store.writes).toEqual([]);
  });
});

describe('이어하기', () => {
  it('저장한 것이 있으면 게임에 되살리고 다시 저장하지 않게 기억한다', () => {
    const save = memoryStore();
    saveWhenRested({ game: restedGame(), saves: save, memory: { savedCheckpoint: null } });
    const stored = save.writes[0] ?? null;
    const game = createTestGame([REST_ROOM]);
    const memory = { savedCheckpoint: null };
    restoreSave({ game, saves: memoryStore(stored), memory });
    expect([game.checkpoint !== null, memory.savedCheckpoint === game.checkpoint]).toEqual([
      true,
      true,
    ]);
  });

  it('저장한 것이 없으면 아무것도 바꾸지 않는다', () => {
    const game = createTestGame([REST_ROOM]);
    const memory = { savedCheckpoint: null };
    restoreSave({ game, saves: memoryStore(), memory });
    expect([game.checkpoint, memory.savedCheckpoint]).toEqual([null, null]);
  });
});
