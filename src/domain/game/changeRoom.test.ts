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
const LEFT_ROWS = 3;
const LEFT_HEIGHT = TILE_SIZE * LEFT_ROWS;
const FALL_SPEED = 300;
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
    expect([game.room.id, game.player.x, game.screenEffects.fadeLevel]).toEqual([
      'R',
      NUDGE - game.player.width / 2,
      EFFECTS.roomFadeLevel,
    ]);
  });

  it('이웃 방이 없으면 방 끝에 붙잡는다', () => {
    const game = createTestGame([LEFT, RIGHT]);
    game.player.x = -game.player.width;
    game.player.y = 0;
    game.player.velocityY = FALL_SPEED;
    changeRoomWhenOutside(game);
    expect([game.room.id, game.player.x, game.player.velocityY]).toEqual(['L', 0, FALL_SPEED]);
  });

  it('이웃 방이 없는 아래로 떨어지면 방 바닥에 붙잡고 떨어지는 속도를 멈춘다', () => {
    const game = createTestGame([LEFT, RIGHT]);
    game.player.y = LEFT_HEIGHT;
    game.player.velocityY = FALL_SPEED;
    changeRoomWhenOutside(game);
    expect([game.room.id, game.player.y, game.player.velocityY]).toEqual([
      'L',
      LEFT_HEIGHT - game.player.height,
      0,
    ]);
  });

  it('이웃 방이 없는 위로 나가면 방 천장에 붙잡는다', () => {
    const game = createTestGame([LEFT, RIGHT]);
    game.player.y = -game.player.height;
    changeRoomWhenOutside(game);
    expect([game.room.id, game.player.y]).toEqual(['L', 0]);
  });
});
