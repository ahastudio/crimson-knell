import { TILE_SIZE } from '../../domain/shared/constants';
import type { Game, Point } from '../../domain/shared/types';
import { type CellView, isSolidCell, viewCell } from '../../domain/world/cells';

export interface TileSpot {
  game: Game;
  column: number;
  row: number;
  screen: Point;
  here: CellView;
  cellAt: (offset: Point) => string;
  isAirAt: (offset: Point) => boolean;
}

const MARGIN_TILES = 2;

export function visibleSpots(game: Game, camera: Point): TileSpot[] {
  const firstColumn = Math.floor(camera.x / TILE_SIZE) - 1;
  const firstRow = Math.floor(camera.y / TILE_SIZE) - 1;
  const columns = Math.ceil(game.view.width / TILE_SIZE) + MARGIN_TILES + 1;
  const rows = Math.ceil(game.view.height / TILE_SIZE) + MARGIN_TILES + 1;
  return Array.from({ length: rows * columns }, (_value, index) =>
    createSpot({
      game,
      camera,
      cell: {
        x: firstColumn + (index % columns),
        y: firstRow + Math.floor(index / columns),
      },
    }),
  );
}

export function createSpot({
  game,
  camera,
  cell,
}: {
  game: Game;
  camera: Point;
  cell: Point;
}): TileSpot {
  const cellAt = (offset: Point): string =>
    viewCell({
      rooms: game.rooms,
      room: game.room,
      point: { x: cell.x + offset.x, y: cell.y + offset.y },
    }).cell;
  const screen = { x: cell.x * TILE_SIZE - camera.x, y: cell.y * TILE_SIZE - camera.y };
  const here = viewCell({ rooms: game.rooms, room: game.room, point: cell });
  return {
    game,
    column: cell.x,
    row: cell.y,
    screen,
    here,
    cellAt,
    isAirAt: (offset) => !isSolidCell(cellAt(offset)),
  };
}
