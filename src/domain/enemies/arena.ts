import { GROUND_CELL, SOLID_CELLS } from '../shared/cellKinds';
import { TILE_SIZE } from '../shared/constants';
import type { Point, Room } from '../shared/types';

interface ArenaBounds {
  topY: number;
  floorY: number;
}

function isSolid(room: Room, cell: Point): boolean {
  return SOLID_CELLS.includes(room.grid[cell.y]?.[cell.x] ?? GROUND_CELL);
}

function firstRow({
  room,
  column,
  from,
}: {
  room: Room;
  column: number;
  from: { row: number; wantSolid: boolean };
}): number {
  let row = from.row;
  while (row < room.rows && isSolid(room, { x: column, y: row }) !== from.wantSolid) {
    row += 1;
  }
  return row;
}

/**
 * 보스가 움직일 천장과 바닥 높이(픽셀)를 방 가운데 열에서 읽는다.
 */
export function arenaBounds(room: Room): ArenaBounds {
  const column = Math.floor(room.columns / 2);
  const top = firstRow({ room, column, from: { row: 0, wantSolid: false } });
  return {
    topY: top * TILE_SIZE,
    floorY: firstRow({ room, column, from: { row: top, wantSolid: true } }) * TILE_SIZE,
  };
}
