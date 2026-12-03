import { TILE_SIZE } from '../../domain/shared/constants';
import type { Game, Point } from '../../domain/shared/types';
import { isSolidCell, viewCell } from '../../domain/world/cells';
import type { Renderer } from './surface';

const BODY_PROBE_INSET = 4;
const EDGE_EPSILON = 0.01;
const CLIP_REACH_PIXELS = 80;
const CLIP_ABOVE_PIXELS = 40;
const CLIP_BELOW_PIXELS = 24;

function isSolidPixel(game: Game, point: Point): boolean {
  return isSolidCell(
    viewCell({
      rooms: game.rooms,
      room: game.room,
      point: {
        x: Math.floor(point.x / TILE_SIZE),
        y: Math.floor(point.y / TILE_SIZE),
      },
    }).cell,
  );
}

interface BodyEdges {
  left: number;
  right: number;
}

function pushAt({ game, edges, y }: { game: Game; edges: BodyEdges; y: number }): number {
  const fromLeft = isSolidPixel(game, { x: edges.left, y })
    ? (Math.floor(edges.left / TILE_SIZE) + 1) * TILE_SIZE - edges.left
    : 0;
  const fromRight = isSolidPixel(game, { x: edges.right, y })
    ? Math.floor(edges.right / TILE_SIZE) * TILE_SIZE - edges.right - EDGE_EPSILON
    : 0;
  return fromLeft + fromRight;
}

/**
 * 몸 이미지가 충돌 상자보다 넓은 자세에서 벽에 파고들어 보이지 않게, 몸 끝이 벽 칸에 들어간 만큼 반대쪽으로 민다.
 */
export function bodyPushPixels(game: Game, edges: BodyEdges): number {
  const player = game.player;
  const heights = [
    player.y + BODY_PROBE_INSET,
    player.y + player.height / 2,
    player.y + player.height - BODY_PROBE_INSET,
  ];
  const pushes = heights.map((y) => pushAt({ game, edges, y }));
  return Math.round(Math.max(0, ...pushes) + Math.min(0, ...pushes));
}

export function clipToAir({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  const player = game.player;
  const centerX = player.x + player.width / 2;
  const columns = {
    from: Math.floor((centerX - CLIP_REACH_PIXELS) / TILE_SIZE),
    to: Math.floor((centerX + CLIP_REACH_PIXELS) / TILE_SIZE),
  };
  const rows = {
    from: Math.floor((player.y - CLIP_ABOVE_PIXELS) / TILE_SIZE),
    to: Math.floor((player.y + player.height + CLIP_BELOW_PIXELS) / TILE_SIZE),
  };
  addAirCells({ renderer, game, range: { columns, rows, camera } });
}

interface CellRange {
  columns: { from: number; to: number };
  rows: { from: number; to: number };
  camera: Point;
}

function addAirCells({
  renderer,
  game,
  range,
}: {
  renderer: Renderer;
  game: Game;
  range: CellRange;
}): void {
  renderer.surface.beginPath();
  for (let row = range.rows.from; row <= range.rows.to; row += 1) {
    addAirRow({ renderer, game, range: { ...range, rows: { from: row, to: row } } });
  }
  renderer.surface.clip();
}

function addAirRow({
  renderer,
  game,
  range,
}: {
  renderer: Renderer;
  game: Game;
  range: CellRange;
}): void {
  for (let column = range.columns.from; column <= range.columns.to; column += 1) {
    const isAir = !isSolidCell(
      viewCell({ rooms: game.rooms, room: game.room, point: { x: column, y: range.rows.from } })
        .cell,
    );
    if (isAir) {
      renderer.surface.rect(
        column * TILE_SIZE - range.camera.x,
        range.rows.from * TILE_SIZE - range.camera.y,
        TILE_SIZE,
        TILE_SIZE,
      );
    }
  }
}
