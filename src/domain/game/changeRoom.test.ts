import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { EFFECTS, TILE_SIZE } from '../shared/constants';
import type { RoomDefinition } from '../shared/types';
import { changeRoomWhenOutside } from './changeRoom';

const LEFT: RoomDefinition = {
  id: 'L',
  name: '왼쪽',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['....', '.P..', '####'],
};
const RIGHT: RoomDefinition = {
  id: 'R',
  name: '오른쪽',
  area: 'church',
  worldColumn: 4,
  worldRow: 0,
  map: ['....', '....', '####'],
};
const LEFT_COLUMNS = 4;
const LEFT_WIDTH = TILE_SIZE * LEFT_COLUMNS;
const NUDGE = 2;

describe('changeRoomWhenOutside', () => {
  it('방 안에 있으면 그대로다', () => {
    const game = createTestGame([LEFT, RIGHT]);
    changeRoomWhenOutside(game);
    expect(game.room.id).toBe('L');
  });

  it('방 끝을 넘으면 이웃 방으로 옮기고 좌표를 바꾼다', () => {
    const game = createTestGame([LEFT, RIGHT]);
    game.player.x = LEFT_WIDTH - game.player.width / 2 + NUDGE;
    changeRoomWhenOutside(game);
    expect([game.room.id, game.player.x, game.fadeLevel]).toEqual([
      'R',
      NUDGE - game.player.width / 2,
      EFFECTS.roomFadeLevel,
    ]);
  });

  it('이웃 방이 없으면 방 끝에 붙잡는다', () => {
    const game = createTestGame([LEFT, RIGHT]);
    game.player.x = -game.player.width;
    changeRoomWhenOutside(game);
    expect([game.room.id, game.player.x]).toEqual(['L', 0]);
  });
});
