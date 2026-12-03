import { MOVERS, TILE_SIZE } from '../shared/constants';
import type { Mover, MoverKind, Point } from '../shared/types';

interface Layout {
  axis: Mover['axis'];
  width: number;
  height: number;
  range: number;
  speed: number;
  inset: number;
}

const PLATFORM = { width: MOVERS.platformWidth, height: MOVERS.platformHeight, inset: 0 };
const LAYOUTS: Readonly<Record<MoverKind, Layout>> = {
  platformX: { ...PLATFORM, axis: 'x', range: MOVERS.platformRange, speed: MOVERS.platformSpeed },
  platformY: { ...PLATFORM, axis: 'y', range: MOVERS.liftRange, speed: MOVERS.platformSpeed },
  flame: {
    axis: 'x',
    width: MOVERS.flameSize,
    height: MOVERS.flameSize,
    range: MOVERS.flameRange,
    speed: MOVERS.flameSpeed,
    inset: (TILE_SIZE - MOVERS.flameSize) / 2,
  },
};

/**
 * 표시 칸(왼쪽 위 모서리 좌표)에서 출발하는 움직이는 발판이나 함정을 만든다. 처음에는 오른쪽이나 아래로 간다.
 */
export function createMover(kind: MoverKind, corner: Point): Mover {
  const layout = LAYOUTS[kind];
  const x = corner.x + layout.inset;
  const y = corner.y + layout.inset;
  return {
    kind,
    axis: layout.axis,
    x,
    y,
    width: layout.width,
    height: layout.height,
    origin: layout.axis === 'x' ? x : y,
    range: layout.range,
    speed: layout.speed,
    direction: 1,
  };
}
