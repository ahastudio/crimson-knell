import { ONE_WAY_CELL, TILE_SIZE } from '../../domain/shared/constants';
import type { Game, Point } from '../../domain/shared/types';
import { pictureOf, type Renderer, snapToPixel } from './surface';
import { type TileSpot, visibleSpots } from './tileSpot';

const CEMETERY = {
  picture: 'tiles/cemetery',
  columns: 28,
  grassTop: 116,
  dirt: 144,
  grassTuft: 88,
  spikes: 120,
  fill: '#000022',
};
const CHURCH = {
  picture: 'tiles/church',
  columns: 21,
  slabTop: 210,
  slabMiddle: 231,
  slabBottom: 252,
  stoneBlock: 148,
  crackBlock: 151,
  fill: '#1b0f2b',
};
const BLOCK_SIZE = 2;
const ABOVE = { x: 0, y: -1 };
const TWO_ABOVE = { x: 0, y: -2 };
const LEFT = { x: -1, y: 0 };
const RIGHT = { x: 1, y: 0 };
const EDGE_NEIGHBORS: readonly Point[] = [
  LEFT,
  RIGHT,
  { x: 0, y: 1 },
  { x: -1, y: -1 },
  { x: 1, y: -1 },
];
const GRASS_VARIANTS = 4;
const SPIKE_VARIANTS = 2;
const SLAB_RISE_PIXELS = 8;
const SLAB_RIGHT_END = 2;

interface TileSheet {
  picture: string;
  columns: number;
}

function drawTile(
  renderer: Renderer,
  sheet: TileSheet,
  placement: { id: number; at: Point },
): void {
  const sourceX = (placement.id % sheet.columns) * TILE_SIZE;
  const sourceY = Math.floor(placement.id / sheet.columns) * TILE_SIZE;
  const { x, y } = placement.at;
  renderer.surface.drawImage(
    pictureOf(renderer, sheet.picture),
    sourceX,
    sourceY,
    TILE_SIZE,
    TILE_SIZE,
    snapToPixel(renderer, x),
    snapToPixel(renderer, y),
    TILE_SIZE,
    TILE_SIZE,
  );
}

function fillCell(renderer: Renderer, spot: TileSpot, color: string): void {
  renderer.surface.fillStyle = color;
  renderer.surface.fillRect(spot.screen.x, spot.screen.y, TILE_SIZE, TILE_SIZE);
}

function wrapWithin(count: number): (value: number) => number {
  return (value) => ((value % count) + count) % count;
}

const wrapBlock = wrapWithin(BLOCK_SIZE);

function blockTile(sheet: TileSheet, firstTile: number, spot: TileSpot): number {
  return firstTile + wrapBlock(spot.column) + wrapBlock(spot.row) * sheet.columns;
}

function isTop(spot: TileSpot): boolean {
  return spot.isAirAt(ABOVE);
}

function isEdge(spot: TileSpot): boolean {
  return EDGE_NEIGHBORS.some((offset) => spot.isAirAt(offset));
}

function variant(spot: TileSpot, count: number): number {
  return wrapWithin(count)(spot.column);
}

function drawChurchGround(renderer: Renderer, spot: TileSpot): void {
  if (isEdge(spot) && !isTop(spot)) {
    drawTile(renderer, CHURCH, { id: blockTile(CHURCH, CHURCH.stoneBlock, spot), at: spot.screen });
    return;
  }
  fillCell(renderer, spot, CHURCH.fill);
}

function cemeteryGroundTile(spot: TileSpot): number | null {
  if (isTop(spot)) {
    return CEMETERY.grassTop + variant(spot, GRASS_VARIANTS);
  }
  return isEdge(spot) || spot.isAirAt(TWO_ABOVE)
    ? CEMETERY.dirt + variant(spot, GRASS_VARIANTS)
    : null;
}

function drawCemeteryGround(renderer: Renderer, spot: TileSpot): void {
  const id = cemeteryGroundTile(spot);
  if (id === null) {
    fillCell(renderer, spot, CEMETERY.fill);
    return;
  }
  drawTile(renderer, CEMETERY, { id, at: spot.screen });
}

type SpotDrawer = (renderer: Renderer, spot: TileSpot) => void;

const BASE_DRAWERS: Readonly<Partial<Record<string, SpotDrawer>>> = {
  '#': (renderer, spot) =>
    (spot.here.area === 'church' ? drawChurchGround : drawCemeteryGround)(renderer, spot),
  X: (renderer, spot) =>
    drawTile(renderer, CHURCH, { id: blockTile(CHURCH, CHURCH.crackBlock, spot), at: spot.screen }),
  '^': (renderer, spot) =>
    drawTile(renderer, CEMETERY, {
      id: CEMETERY.spikes + variant(spot, SPIKE_VARIANTS),
      at: spot.screen,
    }),
};

function slabEnd(spot: TileSpot): number {
  const isOpenLeft = spot.isAirAt(LEFT) && spot.cellAt(LEFT) !== ONE_WAY_CELL;
  const isOpenRight = spot.isAirAt(RIGHT) && spot.cellAt(RIGHT) !== ONE_WAY_CELL;
  if (isOpenLeft) {
    return 0;
  }
  return isOpenRight ? SLAB_RIGHT_END : 1;
}

function drawChurchSlab(renderer: Renderer, spot: TileSpot): void {
  const end = slabEnd(spot);
  drawTile(renderer, CHURCH, {
    id: CHURCH.slabTop + end,
    at: { x: spot.screen.x, y: spot.screen.y - SLAB_RISE_PIXELS },
  });
  drawTile(renderer, CHURCH, {
    id: CHURCH.slabMiddle + end,
    at: { x: spot.screen.x, y: spot.screen.y + SLAB_RISE_PIXELS },
  });
  if (spot.here.cell !== ONE_WAY_CELL) {
    drawTile(renderer, CHURCH, {
      id: CHURCH.slabBottom + end,
      at: { x: spot.screen.x, y: spot.screen.y + TILE_SIZE + SLAB_RISE_PIXELS },
    });
  }
}

function drawCemeteryGrass(renderer: Renderer, spot: TileSpot): void {
  if (spot.here.cell === ONE_WAY_CELL) {
    drawTile(renderer, CEMETERY, {
      id: CEMETERY.grassTop + variant(spot, GRASS_VARIANTS),
      at: spot.screen,
    });
  }
  if (spot.cellAt(ABOVE) === '.') {
    drawTile(renderer, CEMETERY, {
      id: CEMETERY.grassTuft + variant(spot, GRASS_VARIANTS),
      at: { x: spot.screen.x, y: spot.screen.y - TILE_SIZE },
    });
  }
}

function hasTopSurface(spot: TileSpot): boolean {
  return spot.here.cell === ONE_WAY_CELL || (spot.here.cell === '#' && isTop(spot));
}

function drawTop(renderer: Renderer, spot: TileSpot): void {
  if (hasTopSurface(spot)) {
    (spot.here.area === 'church' ? drawChurchSlab : drawCemeteryGrass)(renderer, spot);
  }
}

export function drawTiles(renderer: Renderer, game: Game, camera: Point): void {
  const spots = visibleSpots(game, camera);
  for (const spot of spots) {
    BASE_DRAWERS[spot.here.cell]?.(renderer, spot);
  }
  for (const spot of spots) {
    drawTop(renderer, spot);
  }
}
