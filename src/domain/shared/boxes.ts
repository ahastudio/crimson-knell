import type { Box, Point } from './types';

export function overlaps(first: Box, second: Box): boolean {
  const isApartX = first.x >= second.x + second.width || first.x + first.width <= second.x;
  const isApartY = first.y >= second.y + second.height || first.y + first.height <= second.y;
  return !isApartX && !isApartY;
}

export function centerOf(box: Box): Point {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

export function shrinkBox(box: Box, inset: number): Box {
  return {
    x: box.x + inset,
    y: box.y + inset,
    width: box.width - inset * 2,
    height: box.height - inset * 2,
  };
}

export function boxAround(center: Point, halfSize: number): Box {
  return {
    x: center.x - halfSize,
    y: center.y - halfSize,
    width: halfSize * 2,
    height: halfSize * 2,
  };
}
