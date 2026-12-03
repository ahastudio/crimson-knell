import type { Point } from '../../domain/shared/types';
import type { TileSpot } from './tileSpot';

export function wrapWithin(count: number): (value: number) => number {
  return (value) => ((value % count) + count) % count;
}

export const ABOVE = { x: 0, y: -1 };

export const TWO_ABOVE = { x: 0, y: -2 };

export const LEFT = { x: -1, y: 0 };

export const RIGHT = { x: 1, y: 0 };

export const BELOW = { x: 0, y: 1 };

const EDGE_NEIGHBORS: readonly Point[] = [LEFT, RIGHT, BELOW, { x: -1, y: -1 }, { x: 1, y: -1 }];

export function isTop(spot: TileSpot): boolean {
  return spot.isAirAt(ABOVE);
}

export function isEdge(spot: TileSpot): boolean {
  return EDGE_NEIGHBORS.some((offset) => spot.isAirAt(offset));
}

export function variant(spot: TileSpot, count: number): number {
  return wrapWithin(count)(spot.column);
}
