import { TILE_SIZE } from '../../domain/shared/constants';
import type { Area, Point } from '../../domain/shared/types';
import { SLAB_RIGHT_END } from './drawTiles';
import type { Renderer } from './surface';
import { wrapWithin } from './tileNeighbors';
import { drawTile } from './tilePrimitives';
import { CEMETERY, SWAMP_ROOT, type TileSheet } from './tileSheets';

const GRASS_VARIANTS = 4;

type StoneArea = Exclude<Area, 'swamp'>;

const LEDGE_SHEETS: Readonly<
  Record<StoneArea, { sheet: TileSheet; top: number; dirt: number; variants: number }>
> = {
  cemetery: {
    sheet: CEMETERY,
    top: CEMETERY.grassTop,
    dirt: CEMETERY.dirt,
    variants: GRASS_VARIANTS,
  },
  church: {
    sheet: CEMETERY,
    top: CEMETERY.grassTop,
    dirt: CEMETERY.dirt,
    variants: GRASS_VARIANTS,
  },
};

interface LedgeSegment {
  area: Area;
  at: Point;
  index: number;
  count: number;
}

function rootEnd(segment: LedgeSegment): number {
  if (segment.index === 0) {
    return 0;
  }
  return segment.index === segment.count - 1 ? SLAB_RIGHT_END : 1;
}

function drawRootSegment(renderer: Renderer, segment: LedgeSegment): void {
  drawTile({ renderer, sheet: SWAMP_ROOT, placement: { id: rootEnd(segment), at: segment.at } });
}

function drawStoneSegment(renderer: Renderer, segment: LedgeSegment): void {
  const look = LEDGE_SHEETS[segment.area as StoneArea];
  const shade = wrapWithin(look.variants)(segment.index);
  drawTile({ renderer, sheet: look.sheet, placement: { id: look.top + shade, at: segment.at } });
  drawTile({
    renderer,
    sheet: look.sheet,
    placement: {
      id: look.dirt + shade,
      at: { x: segment.at.x, y: segment.at.y + TILE_SIZE },
    },
  });
}

/**
 * 움직이는 발판 한 칸을 그린다. 늪은 뿌리, 나머지는 윗면과 흙이다.
 */
export function drawLedgeSegment(renderer: Renderer, segment: LedgeSegment): void {
  const draw = segment.area === 'swamp' ? drawRootSegment : drawStoneSegment;
  draw(renderer, segment);
}
