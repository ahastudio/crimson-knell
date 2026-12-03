import { describe, expect, it } from 'vitest';
import { FAKE_VIEW } from '../../tests/fixtures/platformFixtures';
import type { SaveData } from '../domain/game/saveData';
import type { SaveStore } from './ports';
import { startNewGame } from './startNewGame';

function storeWith(save: SaveData | null): SaveStore & { saved: SaveData | null } {
  const store = {
    saved: save,
    read: () => store.saved,
    write: (data: SaveData) => {
      store.saved = data;
    },
    clear: () => {
      store.saved = null;
    },
    readMuted: () => false,
    writeMuted: () => undefined,
  };
  return store;
}

describe('새로 시작', () => {
  it('저장을 지우고 새 게임을 처음 시작 방에서 플레이 장면으로 만든다', () => {
    const store = storeWith({} as SaveData);
    const game = startNewGame({ view: FAKE_VIEW, random: () => 0, saves: store });
    expect([store.saved, game.scene, game.room === game.startRoom, game.checkpoint]).toEqual([
      null,
      'play',
      true,
      null,
    ]);
  });
});
