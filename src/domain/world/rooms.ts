import { EMPTY_CELL, TILE_SIZE } from '../shared/constants';
import type { EnemyKind, Placement, Point, Room, RoomDefinition } from '../shared/types';

const ENEMY_CELLS: ReadonlyMap<string, EnemyKind> = new Map([
  ['s', 'skeleton'],
  ['g', 'ghost'],
  ['c', 'cat'],
  ['b', 'ghoul'],
  ['z', 'wizard'],
  ['A', 'angel'],
]);
const PROP_CELLS: ReadonlyMap<string, string> = new Map([
  ['t', 'props/dead-tree-1'],
  ['y', 'props/dead-tree-2'],
  ['T', 'props/dead-tree-3'],
  ['u', 'props/bush-large'],
  ['v', 'props/bush-small'],
]);
const STONE_CELL = 'r';
const STONE_VARIANT_COUNT = 4;
const START_CELL = 'P';
const SHRINE_CELL = 'S';
const WALL_HITS_TO_BREAK = 3;

interface Spot {
  column: number;
  placement: Placement;
}

type MarkerReader = (room: Room, cell: string, spot: Spot) => boolean;

/**
 * 칸 하나가 놓인 곳을, 칸 가운데 x와 칸 바닥 y(발이 닿는 높이)로 돌려준다.
 */
export function placementAt(cell: Point): Placement {
  return { centerX: cell.x * TILE_SIZE + TILE_SIZE / 2, feetY: (cell.y + 1) * TILE_SIZE };
}

function readEnemy(room: Room, cell: string, spot: Spot): boolean {
  const kind = ENEMY_CELLS.get(cell);
  if (kind === undefined) {
    return false;
  }
  room.spawns.push({ kind, ...spot.placement });
  return true;
}

function readProp(room: Room, cell: string, spot: Spot): boolean {
  const picture = PROP_CELLS.get(cell);
  if (picture === undefined) {
    return false;
  }
  room.props.push({ picture, ...spot.placement });
  return true;
}

function readStone(room: Room, cell: string, spot: Spot): boolean {
  if (cell !== STONE_CELL) {
    return false;
  }
  room.props.push({
    picture: `props/gravestone-${String(1 + (spot.column % STONE_VARIANT_COUNT))}`,
    ...spot.placement,
  });
  return true;
}

function readStart(room: Room, cell: string, spot: Spot): boolean {
  if (cell !== START_CELL) {
    return false;
  }
  room.start = spot.placement;
  return true;
}

function readShrine(room: Room, cell: string, spot: Spot): boolean {
  if (cell !== SHRINE_CELL) {
    return false;
  }
  room.shrine = spot.placement;
  return true;
}

const MARKER_READERS: readonly MarkerReader[] = [
  readEnemy,
  readProp,
  readStone,
  readStart,
  readShrine,
];

interface GridCell {
  line: string[];
  cell: string;
  column: number;
  row: number;
}

function readCell(room: Room, gridCell: GridCell): void {
  const { line, cell, column, row } = gridCell;
  const spot = { column, placement: placementAt({ x: column, y: row }) };
  const isMarker = MARKER_READERS.some((reader) => reader(room, cell, spot));
  line[column] = isMarker ? EMPTY_CELL : cell;
}

function createEmptyRoom(definition: RoomDefinition): Room {
  const columns = Math.max(...definition.map.map((line) => line.length));
  const grid = definition.map.map((line) => line.padEnd(columns, EMPTY_CELL).split(''));
  const { id, name, area, worldColumn, worldRow } = definition;
  const empty = { spawns: [], props: [], shrine: null, start: null, wallHp: WALL_HITS_TO_BREAK };
  return { id, name, area, worldColumn, worldRow, columns, rows: grid.length, grid, ...empty };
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
