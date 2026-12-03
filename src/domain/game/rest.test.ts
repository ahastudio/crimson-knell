import { describe, expect, it } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { PLAYER, TILE_SIZE } from '../shared/constants';
import type { RoomDefinition } from '../shared/types';
import { touchRest } from './rest';

const REST_ROOM: RoomDefinition = {
  id: 'Z',
  name: '쉼터 방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['..........', '.P..R.....', '##########'],
};
const REST_COLUMN = 4;
const EMPTY_COLUMN = 8;
const ROW = 1;
const HURT_HP = 1;
const HALF = 0.5;

describe('쉼터', () => {
  it('쉼터 위에 서면 그곳을 되살아날 곳으로 기억하고 체력을 채운다', () => {
    const game = createTestGame([REST_ROOM]);
    standAt({ game, column: REST_COLUMN, row: ROW });
    game.player.hp = HURT_HP;
    touchRest(game);
    expect([game.checkpoint?.room.id, game.checkpoint?.placement.centerX, game.player.hp]).toEqual([
      'Z',
      (REST_COLUMN + HALF) * TILE_SIZE,
      PLAYER.maxHp,
    ]);
  });

  it('쉼터가 아닌 곳에서는 아무것도 기억하지 않는다', () => {
    const game = createTestGame([REST_ROOM]);
    standAt({ game, column: EMPTY_COLUMN, row: ROW });
    game.player.hp = HURT_HP;
    touchRest(game);
    expect([game.checkpoint, game.player.hp]).toEqual([null, HURT_HP]);
  });

  it('이미 기억한 쉼터에 서 있으면 체력을 다시 채우지 않는다', () => {
    const game = createTestGame([REST_ROOM]);
    standAt({ game, column: REST_COLUMN, row: ROW });
    touchRest(game);
    game.player.hp = HURT_HP;
    touchRest(game);
    expect(game.player.hp).toBe(HURT_HP);
  });
});
