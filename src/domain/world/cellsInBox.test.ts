import { describe, expect, it } from 'vitest';
import { TILE_SIZE } from '../shared/constants';
import { columnsOf, hasCellInBox, rowsOf } from './cellsInBox';
import { parseRoom } from './rooms';

const ROOM = parseRoom({
  id: 'S',
  name: '가시 방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['....', '..^.'],
});
const HALF = TILE_SIZE / 2;

describe('칸 범위', () => {
  it('상자가 걸친 열과 행을 돌려준다', () => {
    const box = { x: HALF, y: 0, width: TILE_SIZE, height: TILE_SIZE };
    expect([columnsOf(box), rowsOf(box)]).toEqual([[0, 1], [0]]);
  });

  it('상자 안에 찾는 칸이 있는지 본다', () => {
    const touching = { x: TILE_SIZE * 2, y: TILE_SIZE, width: HALF, height: HALF };
    expect([
      hasCellInBox({ room: ROOM, box: touching, cell: '^' }),
      hasCellInBox({ room: ROOM, box: { ...touching, y: 0 }, cell: '^' }),
    ]).toEqual([true, false]);
  });
});
