import { describe, expect, it } from 'vitest';
import { TILE_SIZE } from '../shared/constants';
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
const STATUE_COLUMN = 4;
const ANGEL_COLUMN = 2;
const TREE_COLUMN = 1;
const MARKER_ROW = 1;
const SECOND_MARKER_ROW = 2;
const START_COLUMN = 1;
const STONE_VARIANT = 4;
const MIN_ROOMS = 16;
const FLAME_X = 33;
const FLAME_Y = 1;
const TINY_COLUMNS = 5;
const TINY_ROWS = 4;
const WALL_HITS = 3;

describe('placementAt', () => {
  it('칸 가운데 x와 칸 바닥 y를 돌려준다', () => {
    expect(placementAt({ x: SECOND_COLUMN, y: THIRD_ROW })).toEqual({ centerX: 40, feetY: 48 });
  });
});

const room = parseRoom(TINY);

describe('parseRoom의 색조', () => {
  it('정의에 색조가 있으면 방이 그대로 가지고 없으면 없다', () => {
    const tinted = parseRoom({ ...TINY, tint: 'rgba(1,2,3,0.4)' });
    expect([tinted.tint, parseRoom(TINY).tint]).toEqual(['rgba(1,2,3,0.4)', undefined]);
  });
});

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

  it('나무와 비석 표시를 소품으로 옮기고 비석은 열에 따라 이미지를 고른다', () => {
    expect(room.props).toEqual([
      {
        picture: `props/gravestone-${String(1 + (STONE_COLUMN % STONE_VARIANT))}`,
        ...placementAt({ x: STONE_COLUMN, y: MARKER_ROW }),
      },
      { picture: 'props/dead-tree-1', ...placementAt({ x: TREE_COLUMN, y: SECOND_MARKER_ROW }) },
    ]);
  });

  it('시작 위치와 석상 위치를 옮기고 표시 칸을 비운다', () => {
    expect([room.start, room.statue, room.grid[MARKER_ROW]?.join('')]).toEqual([
      placementAt({ x: START_COLUMN, y: MARKER_ROW }),
      placementAt({ x: STATUE_COLUMN, y: MARKER_ROW }),
      '#....',
    ]);
  });
});

describe('parseRooms와 findStartRoom', () => {
  it('전체 방 목록은 방이 16개 이상이고 시작 위치가 있는 방은 묘지 지표다', () => {
    const rooms = parseRooms(ROOM_DEFINITIONS);
    expect([rooms.length >= MIN_ROOMS, findStartPoint(rooms).room.name]).toEqual([
      true,
      '묘지 입구',
    ]);
  });

  it('시작 위치가 있는 방이 뒤에 있어도 찾는다', () => {
    const rooms = parseRooms([{ ...TINY, map: ['....'] }, TINY]);
    expect(findStartPoint(rooms).room).toBe(rooms[1]);
  });

  it('시작 위치가 없으면 알려 준다', () => {
    expect(() => findStartPoint([])).toThrow('시작 위치(P)가 있는 방이 없다');
  });

  describe('움직이는 칸', () => {
    it('~는 오른쪽으로, :는 아래로 움직이는 발판, *는 오른쪽으로 오가는 불덩이 함정이 되고 칸은 빈다', () => {
      const room = parseRoom({
        ...TINY,
        map: ['~:*..', '.....', 'P....', '#####'],
      });
      expect([
        room.movers.map((mover) => [mover.kind, mover.axis, mover.x, mover.y]),
        room.grid[0]?.join(''),
      ]).toEqual([
        [
          ['platformX', 'x', 0, 0],
          ['platformY', 'y', TILE_SIZE, 0],
          ['flame', 'x', FLAME_X, FLAME_Y],
        ],
        '.....',
      ]);
    });
  });

  describe('중간 보스 칸', () => {
    it('G 칸은 중간 보스로 표시된 걷는 적 등장 위치가 되고 칸은 빈다', () => {
      const room = parseRoom({ ...TINY, map: ['.G.', '###'] });
      expect([
        room.spawns.map((spawn) => [spawn.kind, spawn.isGuardian]),
        room.grid[0]?.join(''),
      ]).toEqual([[['ghoul', true]], '...']);
    });

    it('중간 보스의 종류는 구역에 따라 달라서 야외는 지옥 고양이, 성당은 구울이다', () => {
      const outdoors = parseRoom({ ...TINY, area: 'cemetery', map: ['.G.', '###'] });
      const indoors = parseRoom({ ...TINY, area: 'church', map: ['.G.', '###'] });
      expect([outdoors.spawns[0]?.kind, indoors.spawns[0]?.kind]).toEqual(['cat', 'ghoul']);
    });
  });

  describe('늪 풀 칸', () => {
    it('p, q, j 칸은 늪 풀 이미지 소품이 되고 칸은 빈다', () => {
      const room = parseRoom({ ...TINY, map: ['pqj', '###'] });
      expect([room.props.map((prop) => prop.picture), room.grid[0]?.join('')]).toEqual([
        ['props/swamp-plant-1', 'props/swamp-plant-2', 'props/swamp-plant-3'],
        '...',
      ]);
    });
  });

  describe('거미 칸', () => {
    it('d 칸은 거미 등장 위치가 되고 칸은 빈다', () => {
      const room = parseRoom({ ...TINY, map: ['.d.', '###'] });
      expect([room.spawns.map((spawn) => spawn.kind), room.grid[0]?.join('')]).toEqual([
        ['spider'],
        '...',
      ]);
    });
  });
});
