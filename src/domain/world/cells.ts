import { EMPTY_CELL, ONE_WAY_CELL, SOLID_CELLS } from '../shared/cellKinds';
import { TILE_SIZE } from '../shared/constants';
import type { Area, Point, Room } from '../shared/types';

export interface CellView {
  cell: string;
  area: Area;
}

export function cellAt(room: Room, cell: Point): string {
  return room.grid[cell.y]?.[cell.x] ?? EMPTY_CELL;
}

export function isSolidCell(cell: string): boolean {
  return SOLID_CELLS.includes(cell);
}

export function isFloorCell(cell: string): boolean {
  return isSolidCell(cell) || cell === ONE_WAY_CELL;
}

function cellAtPoint(room: Room, point: Point): string {
  return cellAt(room, { x: Math.floor(point.x / TILE_SIZE), y: Math.floor(point.y / TILE_SIZE) });
}

export function isSolidAt(room: Room, point: Point): boolean {
  return isSolidCell(cellAtPoint(room, point));
}

export function isFloorAt(room: Room, point: Point): boolean {
  return isFloorCell(cellAtPoint(room, point));
}

function containsWorldCell(room: Room, worldCell: Point): boolean {
  const column = worldCell.x - room.worldColumn;
  const row = worldCell.y - room.worldRow;
  return column >= 0 && row >= 0 && column < room.columns && row < room.rows;
}

export function findRoomAtWorldCell(rooms: readonly Room[], worldCell: Point): Room | undefined {
  return rooms.find((room) => containsWorldCell(room, worldCell));
}

/**
 * 그리기용 칸 조회다. 방 밖은 이웃 방의 칸을 보고, 이웃 방도 없으면 바위로 본다.
 * 화면이 방보다 넓어도 허공 없이 이웃 방이 이어져 보인다.
 */
export function viewCell({
  rooms,
  room,
  point,
}: {
  rooms: readonly Room[];
  room: Room;
  point: Point;
}): CellView {
  const world = { x: room.worldColumn + point.x, y: room.worldRow + point.y };
  const owner = containsWorldCell(room, world) ? room : findRoomAtWorldCell(rooms, world);
  if (owner === undefined) {
    return { cell: SOLID_CELLS.charAt(0), area: room.area };
  }
  return {
    cell: cellAt(owner, { x: world.x - owner.worldColumn, y: world.y - owner.worldRow }),
    area: owner.area,
  };
}

/**
 * 방 전체에서 칸 기호가 몇 개 있는지 센다.
 */
export function countCells(rooms: readonly Room[], cell: string): number {
  const countInRoom = (room: Room): number =>
    room.grid
      .map((line) => line.join(''))
      .join('')
      .split(cell).length - 1;
  return rooms.reduce((total, room) => total + countInRoom(room), 0);
}

/**
 * 칸을 빈 칸으로 만든다. 방 밖의 칸이면 아무것도 하지 않는다.
 */
export function clearCell(room: Room, cell: Point): void {
  room.grid[cell.y]?.splice(cell.x, 1, EMPTY_CELL);
}
