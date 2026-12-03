import { EMPTY_CELL } from '../shared/cellKinds';
import type { Room } from '../shared/types';

/**
 * 방 안에서 같은 기호의 칸을 모두 비운다. 비운 칸의 수를 돌려준다.
 */
export function clearAllCells(room: Room, cell: string): number {
  let cleared = 0;
  for (const line of room.grid) {
    line.forEach((found, column) => {
      if (found === cell) {
        line[column] = EMPTY_CELL;
        cleared += 1;
      }
    });
  }
  return cleared;
}

/**
 * 모든 방에서 같은 기호의 칸을 비운다. 비운 칸의 수를 돌려준다.
 */
export function clearCellEverywhere(rooms: readonly Room[], cell: string): number {
  return rooms.reduce((total, room) => total + clearAllCells(room, cell), 0);
}
