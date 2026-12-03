import { TILE_SIZE } from '../../domain/shared/constants';
import type { Point } from '../../domain/shared/types';
import { pictureOf, type Renderer, snapToPixel } from './surface';
import { wrapWithin } from './tileNeighbors';
import type { TileSheet } from './tileSheets';
import type { TileSpot } from './tileSpot';

const BLOCK_SIZE = 2;

export function drawTile({
  renderer,
  sheet,
  placement,
}: {
  renderer: Renderer;
  sheet: TileSheet;
  placement: { id: number; at: Point };
}): void {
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

export function fillCell({
  renderer,
  spot,
  color,
}: {
  renderer: Renderer;
  spot: TileSpot;
  color: string;
}): void {
  renderer.surface.fillStyle = color;
  renderer.surface.fillRect(spot.screen.x, spot.screen.y, TILE_SIZE, TILE_SIZE);
}

const wrapBlock = wrapWithin(BLOCK_SIZE);

export function blockTile({
  sheet,
  firstTile,
  spot,
}: {
  sheet: TileSheet;
  firstTile: number;
  spot: TileSpot;
}): number {
  return firstTile + wrapBlock(spot.column) + wrapBlock(spot.row) * sheet.columns;
}
