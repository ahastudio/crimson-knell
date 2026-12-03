import { describe, expect, it } from 'vitest';
import {
  cellAt,
  clearCell,
  countCells,
  findRoomAtWorldCell,
  isFloorAt,
  isFloorCell,
  isSolidAt,
  isSolidCell,
  viewCell,
} from './cells';
import { parseRoom } from './rooms';

const LEFT = parseRoom({
  id: 'L',
  name: '왼쪽',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['#=.', '#..'],
});
const RIGHT = parseRoom({
  id: 'R',
  name: '오른쪽',
  area: 'church',
  worldColumn: 3,
  worldRow: 0,
  map: ['X^.', '...'],
});
const ROOMS = [LEFT, RIGHT];
const OUTSIDE = 9;
const RIGHT_ROOM_COLUMN = 3;
const TILE = 16;
const HALF_TILE = 8;

describe('cellAt', () => {
  it('방 안의 칸을 돌려주고 방 밖은 빈 칸으로 본다', () => {
    expect([
      cellAt(LEFT, { x: 0, y: 0 }),
      cellAt(LEFT, { x: 1, y: 0 }),
      cellAt(LEFT, { x: OUTSIDE, y: 0 }),
      cellAt(LEFT, { x: 0, y: -1 }),
    ]).toEqual(['#', '=', '.', '.']);
  });
});

describe('칸의 성질', () => {
  it('땅과 부서지는 벽은 단단하고 한쪽 발판은 단단하지 않다', () => {
    expect(['#', 'X', '=', '.', '^'].map(isSolidCell)).toEqual([true, true, false, false, false]);
  });

  it('단단한 칸과 한쪽 발판은 디딜 수 있다', () => {
    expect(['#', '=', '.'].map(isFloorCell)).toEqual([true, true, false]);
  });

  it('점이 든 칸으로 단단함과 디딤을 판단한다', () => {
    const point = { x: TILE + HALF_TILE, y: HALF_TILE };
    expect([
      isSolidAt(LEFT, { x: HALF_TILE, y: HALF_TILE }),
      isSolidAt(LEFT, point),
      isFloorAt(LEFT, point),
    ]).toEqual([true, false, true]);
  });
});

describe('findRoomAtWorldCell', () => {
  it('월드 칸을 가진 방을 찾고 없으면 undefined다', () => {
    expect([
      findRoomAtWorldCell(ROOMS, { x: RIGHT_ROOM_COLUMN, y: 1 })?.id,
      findRoomAtWorldCell(ROOMS, { x: OUTSIDE, y: 0 }),
    ]).toEqual(['R', undefined]);
  });
});

describe('viewCell', () => {
  it('방 안은 그 방의 칸과 구역을 본다', () => {
    expect(viewCell({ rooms: ROOMS, room: LEFT, point: { x: 1, y: 0 } })).toEqual({
      cell: '=',
      area: 'cemetery',
    });
  });

  it('방 밖은 이웃 방의 칸과 구역을 본다', () => {
    expect(viewCell({ rooms: ROOMS, room: LEFT, point: { x: RIGHT_ROOM_COLUMN, y: 0 } })).toEqual({
      cell: 'X',
      area: 'church',
    });
  });

  it('이웃 방도 없으면 지금 방 구역의 바위로 본다', () => {
    expect(viewCell({ rooms: ROOMS, room: RIGHT, point: { x: OUTSIDE, y: 0 } })).toEqual({
      cell: '#',
      area: 'church',
    });
  });
});

describe('칸 지우기와 세기', () => {
  it('칸을 빈 칸으로 만들고, 방 밖의 칸이면 아무 일도 하지 않는다', () => {
    const room = parseRoom({
      id: 'E',
      name: '지우기',
      area: 'cemetery',
      worldColumn: 0,
      worldRow: 0,
      map: ['#=.'],
    });
    clearCell(room, { x: 1, y: 0 });
    clearCell(room, { x: 1, y: 9 });
    expect([cellAt(room, { x: 1, y: 0 }), room.grid.length]).toEqual(['.', 1]);
  });

  it('여러 방에서 같은 기호의 개수를 모두 센다', () => {
    const rooms = [LEFT, RIGHT];
    expect([countCells(rooms, '#'), countCells(rooms, 'Z')]).toEqual([2, 0]);
  });
});
