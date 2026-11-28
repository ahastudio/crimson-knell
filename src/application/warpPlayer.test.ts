import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../tests/fixtures/gameFixtures';
import { ROOM_DEFINITIONS } from '../domain/world/roomDefinitions';
import { warpPlayerTo, warpToRoom } from './warpPlayer';

const FEET = { centerX: 100, feetY: 192 };

describe('warpPlayer', () => {
  it('정한 방으로 옮기고 정한 위치에 세운다', () => {
    const game = createTestGame([...ROOM_DEFINITIONS]);
    warpToRoom(game, 'C');
    warpPlayerTo(game, FEET);
    expect([game.room.id, game.player.y + game.player.height]).toEqual(['C', FEET.feetY]);
  });

  it('없는 방이면 알려 준다', () => {
    expect(() => warpToRoom(createTestGame(), 'Z')).toThrow('방이 없다: Z');
  });
});
