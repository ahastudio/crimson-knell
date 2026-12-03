import { TILE_SIZE } from '../shared/constants';
import type { Box, Room } from '../shared/types';
import { cellAt } from './cells';

interface Span {
  start: number;
  length: number;
}

function spanOf(span: Span): number[] {
  const first = Math.floor(span.start / TILE_SIZE);
  const last = Math.floor((span.start + span.length - 1) / TILE_SIZE);
  return Array.from({ length: last - first + 1 }, (_value, offset) => first + offset);
}

export function columnsOf(box: Box): number[] {
  return spanOf({ start: box.x, length: box.width });
}

export function rowsOf(box: Box): number[] {
  return spanOf({ start: box.y, length: box.height });
}

export function hasCellInBox({ room, box, cell }: { room: Room; box: Box; cell: string }): boolean {
  return rowsOf(box).some((row) =>
    columnsOf(box).some((column) => cellAt(room, { x: column, y: row }) === cell),
  );
}
