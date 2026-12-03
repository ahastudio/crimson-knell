import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { TILE_SIZE } from '../shared/constants';
import type { Box, Game, RoomDefinition } from '../shared/types';
import { cellAt } from '../world/cells';
import { pullLevers } from './levers';

const LEVER_ROOM: RoomDefinition = {
  id: 'L',
  name: '레버방',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['.P.l......', '##########'],
};
const GATE_ROOM: RoomDefinition = {
  id: 'G',
  name: '문방',
  area: 'church',
  worldColumn: 20,
  worldRow: 0,
  map: ['..4.......', '..4.......', '##########'],
};
const LEVER_COLUMN = 3;

function boxOver(column: number): Box {
  return { x: column * TILE_SIZE, y: 0, width: TILE_SIZE, height: TILE_SIZE };
}

function gameWithLever(): Game {
  return createTestGame([LEVER_ROOM, GATE_ROOM]);
}

describe('레버', () => {
  it('공격이 레버에 닿으면 레버가 켜진 모양이 된다', () => {
    const game = gameWithLever();
    pullLevers(game, boxOver(LEVER_COLUMN));
    expect(cellAt(game.room, { x: LEVER_COLUMN, y: 0 })).toBe('L');
  });

  it('레버를 당기면 다른 방의 짝 문이 모두 열린다', () => {
    const game = gameWithLever();
    pullLevers(game, boxOver(LEVER_COLUMN));
    const gateRoom = game.rooms.find((room) => room.id === 'G');
    expect(gateRoom?.grid.map((line) => line.join(''))).toEqual([
      '..........',
      '..........',
      '##########',
    ]);
  });

  it('레버를 당기면 알림이 뜬다', () => {
    const game = gameWithLever();
    pullLevers(game, boxOver(LEVER_COLUMN));
    expect(game.message.text).toBe('레버를 당겼습니다. 멀리서 문이 열리는 소리가 납니다.');
  });

  it('이미 당긴 레버나 레버가 없는 곳에서는 아무 일도 없다', () => {
    const game = gameWithLever();
    const before = game.message.text;
    pullLevers(game, boxOver(0));
    expect(game.message.text).toBe(before);
  });
});
