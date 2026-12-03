import { describe, expect, it } from 'vitest';
import { PLAYER } from '../shared/constants';
import { ROOM_DEFINITIONS } from '../world/roomDefinitions';
import { parseRooms } from '../world/rooms';
import { createGame } from './createGame';

const VIEW = { width: 384, height: 216 };

describe('createGame', () => {
  it('시작 방과 시작 위치를 정하고 로딩 장면에서 시작한다', () => {
    const rooms = parseRooms(ROOM_DEFINITIONS);
    const game = createGame({ rooms, view: VIEW, random: () => 0 });
    expect([
      game.room.name,
      game.startPlacement,
      game.scene,
      game.player.hp,
      game.abilities.hasDoubleJump,
    ]).toEqual(['묘지 입구', game.startRoom.start, 'loading', PLAYER.maxHp, false]);
  });
});
