import { describe, expect, it } from 'vitest';
import { ROOM_DEFINITIONS } from '../domain/world/roomDefinitions';
import { createNewGame } from './createNewGame';

const VIEW = { width: 384, height: 216 };

describe('createNewGame', () => {
  it('모든 방을 담아 묘지 입구에서 로딩 장면으로 시작한다', () => {
    const game = createNewGame({ view: VIEW, random: () => 0 });
    expect([game.rooms.length, game.room.id, game.scene, game.view]).toEqual([
      ROOM_DEFINITIONS.length,
      'A',
      'loading',
      VIEW,
    ]);
  });
});
