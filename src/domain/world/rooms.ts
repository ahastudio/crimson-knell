import { EMPTY_CELL, GUARDIAN_CELL, MOVER_CELLS } from '../shared/cellKinds';
import { TILE_SIZE } from '../shared/constants';
import type { EnemyKind, Placement, Point, Room, RoomDefinition } from '../shared/types';
import { createMover } from './createMover';

const ENEMY_CELLS: ReadonlyMap<string, EnemyKind> = new Map([
  ['s', 'skeleton'],
  ['g', 'ghost'],
  ['c', 'cat'],
  ['b', 'ghoul'],
  ['z', 'wizard'],
  ['A', 'angel'],
  ['d', 'spider'],
]);
const PROP_CELLS: ReadonlyMap<string, string> = new Map([
  ['t', 'props/dead-tree-1'],
  ['y', 'props/dead-tree-2'],
  ['T', 'props/dead-tree-3'],
  ['u', 'props/bush-large'],
  ['v', 'props/bush-small'],
  ['p', 'props/swamp-plant-1'],
  ['q', 'props/swamp-plant-2'],
  ['j', 'props/swamp-plant-3'],
]);
const STONE_CELL = 'r';
const STONE_VARIANT_COUNT = 4;
const START_CELL = 'P';
const STATUE_CELL = 'S';
const WALL_HITS_TO_BREAK = 3;

interface Spot {
  column: number;
  placement: Placement;
}

interface Marker {
  room: Room;
  cell: string;
  spot: Spot;
}

type MarkerReader = (marker: Marker) => boolean;

/**
 * 칸 하나가 놓인 곳을, 칸 가운데 x와 칸 바닥 y(발이 닿는 높이)로 돌려준다.
 */
export function placementAt(cell: Point): Placement {
  return { centerX: cell.x * TILE_SIZE + TILE_SIZE / 2, feetY: (cell.y + 1) * TILE_SIZE };
}

function readEnemy({ room, cell, spot }: Marker): boolean {
  const kind = ENEMY_CELLS.get(cell);
  if (kind === undefined) {
    return false;
  }
  room.spawns.push({ kind, ...spot.placement });
  return true;
}

function readGuardian({ room, cell, spot }: Marker): boolean {
  if (cell !== GUARDIAN_CELL) {
    return false;
  }
  const kind = room.area === 'cemetery' ? 'cat' : 'ghoul';
  room.spawns.push({ kind, isGuardian: true, ...spot.placement });
  return true;
}

function readProp({ room, cell, spot }: Marker): boolean {
  const picture = PROP_CELLS.get(cell);
  if (picture === undefined) {
    return false;
  }
  room.props.push({ picture, ...spot.placement });
  return true;
}

function readStone({ room, cell, spot }: Marker): boolean {
  if (cell !== STONE_CELL) {
    return false;
  }
  room.props.push({
    picture: `props/gravestone-${String(1 + (spot.column % STONE_VARIANT_COUNT))}`,
    ...spot.placement,
  });
  return true;
}

function readStart({ room, cell, spot }: Marker): boolean {
  if (cell !== START_CELL) {
    return false;
  }
  room.start = spot.placement;
  return true;
}

function readStatue({ room, spot }: Marker): boolean {
  room.statue = spot.placement;
  return true;
}

function readMover({ room, cell, spot }: Marker): boolean {
  const kind = MOVER_CELLS.get(cell);
  if (kind === undefined) {
    return false;
  }
  room.movers.push(
    createMover(kind, { x: spot.column * TILE_SIZE, y: spot.placement.feetY - TILE_SIZE }),
  );
  return true;
}

const MARKER_READERS: readonly MarkerReader[] = [
  readMover,
  readEnemy,
  readGuardian,
  readProp,
  readStone,
  readStart,
  readStatue,
];

interface GridCell {
  line: string[];
  cell: string;
  column: number;
  row: number;
}

const MARKER_CHARS: ReadonlySet<string> = new Set([
  ...ENEMY_CELLS.keys(),
  GUARDIAN_CELL,
  ...PROP_CELLS.keys(),
  STONE_CELL,
  START_CELL,
  STATUE_CELL,
  ...MOVER_CELLS.keys(),
]);

function readMarker(room: Room, gridCell: GridCell): void {
  const { line, cell, column, row } = gridCell;
  const spot = { column, placement: placementAt({ x: column, y: row }) };
  MARKER_READERS.some((reader) => reader({ room, cell, spot }));
  line[column] = EMPTY_CELL;
}

function readCell(room: Room, gridCell: GridCell): void {
  if (MARKER_CHARS.has(gridCell.cell)) {
    readMarker(room, gridCell);
  }
}

function emptyParts(): Pick<Room, 'spawns' | 'props' | 'statue' | 'start' | 'wallHp' | 'movers'> {
  return {
    spawns: [],
    props: [],
    statue: null,
    start: null,
    wallHp: WALL_HITS_TO_BREAK,
    movers: [],
  };
}

function createEmptyRoom(definition: RoomDefinition): Room {
  const columns = Math.max(...definition.map.map((line) => line.length));
  const grid = definition.map.map((line) => line.padEnd(columns, EMPTY_CELL).split(''));
  const { id, name, area, worldColumn, worldRow, tint } = definition;
  const room = { id, name, area, worldColumn, worldRow, columns, rows: grid.length, grid };
  return { ...room, ...emptyParts(), ...(tint === undefined ? {} : { tint }) };
}

/**
 * 지도 문자열을 읽어 방을 만든다. 적, 소품, 시작 위치, 석상 표시는 방 정보로 옮기고 칸에서는 지운다.
 */
export function parseRoom(definition: RoomDefinition): Room {
  const room = createEmptyRoom(definition);
  room.grid.forEach((line, row) => {
    line.forEach((cell, column) => {
      readCell(room, { line, cell, column, row });
    });
  });
  return room;
}

/**
 * 방 정의 목록을 방 목록으로 만든다.
 */
export function parseRooms(definitions: readonly RoomDefinition[]): Room[] {
  return definitions.map(parseRoom);
}

/**
 * 시작 위치가 있는 방을 찾는다.
 */
interface StartPoint {
  room: Room;
  placement: Placement;
}

export function findStartPoint(rooms: readonly Room[]): StartPoint {
  for (const room of rooms) {
    if (room.start !== null) {
      return { room, placement: room.start };
    }
  }
  throw new Error('시작 위치(P)가 있는 방이 없다');
}
