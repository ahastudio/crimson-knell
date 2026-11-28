import { describe, expect, it } from 'vitest';
import type { RoomDefinition } from '../shared/types';
import { ROOM_DEFINITIONS } from './roomDefinitions';
import { findStartPoint, parseRoom, parseRooms, placementAt } from './rooms';

const TINY: RoomDefinition = {
  id: 'T',
  name: '작은 방',
  area: 'church',
  worldColumn: 3,
  worldRow: -4,
  map: ['#####', '#PsrS', '#tA', '#####'],
};
const SECOND_COLUMN = 2;
const THIRD_ROW = 2;
const SKELETON_COLUMN = 2;
const STONE_COLUMN = 3;
const SHRINE_COLUMN = 4;
const ANGEL_COLUMN = 2;
const TREE_COLUMN = 1;
const MARKER_ROW = 1;
const SECOND_MARKER_ROW = 2;
const START_COLUMN = 1;
const STONE_VARIANT = 4;
const ROOM_COUNT = 4;
const TINY_COLUMNS = 5;
const TINY_ROWS = 4;
const WALL_HITS = 3;

describe('placementAt', () => {
  it('칸 가운데 x와 칸 바닥 y를 돌려준다', () => {
    expect(placementAt({ x: SECOND_COLUMN, y: THIRD_ROW })).toEqual({ centerX: 40, feetY: 48 });
  });
});

const room = parseRoom(TINY);

describe('parseRoom의 칸', () => {
  it('짧은 줄을 빈 칸으로 채워 모든 줄의 길이를 맞춘다', () => {
    expect([room.columns, room.rows, room.grid[SECOND_MARKER_ROW]?.join('')]).toEqual([
      TINY_COLUMNS,
      TINY_ROWS,
      '#....',
    ]);
  });

  it('정의의 이름, 구역, 월드 위치와 처음 벽 체력을 옮긴다', () => {
    const { id, name, area, worldColumn, worldRow } = TINY;
    expect([room.id, room.name, room.area, room.worldColumn, room.worldRow, room.wallHp]).toEqual([
      id,
      name,
      area,
      worldColumn,
      worldRow,
      WALL_HITS,
    ]);
  });
});

describe('parseRoom의 표시', () => {
  it('적 표시를 적 등장 위치로 옮긴다', () => {
    expect(room.spawns).toEqual([
      { kind: 'skeleton', ...placementAt({ x: SKELETON_COLUMN, y: MARKER_ROW }) },
      { kind: 'angel', ...placementAt({ x: ANGEL_COLUMN, y: SECOND_MARKER_ROW }) },
    ]);
  });

  it('나무와 비석 표시를 소품으로 옮기고 비석은 열에 따라 그림을 고른다', () => {
    expect(room.props).toEqual([
      {
        picture: `props/gravestone-${String(1 + (STONE_COLUMN % STONE_VARIANT))}`,
        ...placementAt({ x: STONE_COLUMN, y: MARKER_ROW }),
      },
      { picture: 'props/dead-tree-1', ...placementAt({ x: TREE_COLUMN, y: SECOND_MARKER_ROW }) },
    ]);
  });

  it('시작 위치와 석상 위치를 옮기고 표시 칸을 비운다', () => {
    expect([room.start, room.shrine, room.grid[MARKER_ROW]?.join('')]).toEqual([
      placementAt({ x: START_COLUMN, y: MARKER_ROW }),
      placementAt({ x: SHRINE_COLUMN, y: MARKER_ROW }),
      '#....',
    ]);
  });
});

describe('parseRooms와 findStartRoom', () => {
  it('데모의 방 네 개를 만들고 시작 위치가 있는 방은 묘지 입구다', () => {
    const rooms = parseRooms(ROOM_DEFINITIONS);
    expect([rooms.length, findStartPoint(rooms).room.name]).toEqual([ROOM_COUNT, '묘지 입구']);
  });

  it('시작 위치가 있는 방이 뒤에 있어도 찾는다', () => {
    const rooms = parseRooms([{ ...TINY, map: ['....'] }, TINY]);
    expect(findStartPoint(rooms).room).toBe(rooms[1]);
  });

  it('시작 위치가 없으면 알려 준다', () => {
    expect(() => findStartPoint([])).toThrow('시작 위치(P)가 있는 방이 없다');
  });
});
