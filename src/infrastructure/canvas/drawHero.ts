import { attackBox } from '../../domain/combat/attack';
import { ATTACK, TILE_SIZE } from '../../domain/shared/constants';
import { itemAt } from '../../domain/shared/itemAt';
import type { Attack, Game, Point } from '../../domain/shared/types';
import { isSolidCell, viewCell } from '../../domain/world/cells';
import { drawSprite } from './drawSprite';
import { chooseHeroPose, isBlinkedOut, isSlashVisible } from './heroPose';
import { HERO_FEET_Y, HERO_POSES } from './sprites';
import type { Renderer } from './surface';

const BODY_PROBE_INSET = 4;
const EDGE_EPSILON = 0.01;
const CLIP_REACH_PIXELS = 80;
const CLIP_ABOVE_PIXELS = 40;
const CLIP_BELOW_PIXELS = 24;
const SLASH = {
  color: '#f4eefc',
  alpha: 0.55,
  lineWidth: 2,
  downLift: 6,
  downRadiusX: 16,
  downRadiusY: 18,
  sideLift: 9,
  sideRadiusY: 10,
};
const DEGREES_PER_HALF_TURN = 180;
const SLASH_ARCS_IN_DEGREES = {
  down: { start: 27, end: 153 },
  right: { start: -81, end: 81 },
  left: { start: 99, end: 261 },
};

function radiansOf(degrees: number): number {
  return (degrees * Math.PI) / DEGREES_PER_HALF_TURN;
}

function isSolidPixel(game: Game, point: Point): boolean {
  return isSolidCell(
    viewCell(game.rooms, game.room, {
      x: Math.floor(point.x / TILE_SIZE),
      y: Math.floor(point.y / TILE_SIZE),
    }).cell,
  );
}

interface BodyEdges {
  left: number;
  right: number;
}

function pushAt(game: Game, edges: BodyEdges, y: number): number {
  const fromLeft = isSolidPixel(game, { x: edges.left, y })
    ? (Math.floor(edges.left / TILE_SIZE) + 1) * TILE_SIZE - edges.left
    : 0;
  const fromRight = isSolidPixel(game, { x: edges.right, y })
    ? Math.floor(edges.right / TILE_SIZE) * TILE_SIZE - edges.right - EDGE_EPSILON
    : 0;
  return fromLeft + fromRight;
}

/**
 * 몸 그림이 충돌 상자보다 넓은 자세에서 벽에 파고들어 보이지 않게, 몸 끝이 벽 칸에 들어간 만큼 반대쪽으로 민다.
 */
export function bodyPushPixels(game: Game, edges: BodyEdges): number {
  const player = game.player;
  const heights = [
    player.y + BODY_PROBE_INSET,
    player.y + player.height / 2,
    player.y + player.height - BODY_PROBE_INSET,
  ];
  const pushes = heights.map((y) => pushAt(game, edges, y));
  return Math.round(Math.max(0, ...pushes) + Math.min(0, ...pushes));
}

function clipToAir(renderer: Renderer, game: Game, camera: Point): void {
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
  addAirCells(renderer, game, { columns, rows, camera });
}

interface CellRange {
  columns: { from: number; to: number };
  rows: { from: number; to: number };
  camera: Point;
}

function addAirCells(renderer: Renderer, game: Game, range: CellRange): void {
  renderer.surface.beginPath();
  for (let row = range.rows.from; row <= range.rows.to; row += 1) {
    addAirRow(renderer, game, { ...range, rows: { from: row, to: row } });
  }
  renderer.surface.clip();
}

function addAirRow(renderer: Renderer, game: Game, range: CellRange): void {
  for (let column = range.columns.from; column <= range.columns.to; column += 1) {
    const isAir = !isSolidCell(
      viewCell(game.rooms, game.room, { x: column, y: range.rows.from }).cell,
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

function drawSlash(renderer: Renderer, game: Game, slash: { attack: Attack; offset: Point }): void {
  const { attack, offset } = slash;
  const fade =
    1 -
    (attack.elapsedSeconds - ATTACK.activeFromSeconds) /
      (ATTACK.activeUntilSeconds - ATTACK.activeFromSeconds);
  strokeSlash(renderer, {
    box: attackBox(game.player, attack),
    fade,
    offset,
    direction: attack.direction,
    facing: game.player.facing,
  });
}

interface SlashStroke {
  box: { x: number; y: number; width: number };
  fade: number;
  offset: Point;
  direction: Attack['direction'];
  facing: number;
}

function strokeSlash(renderer: Renderer, stroke: SlashStroke): void {
  const surface = renderer.surface;
  Object.assign(surface, {
    globalAlpha: SLASH.alpha * stroke.fade,
    strokeStyle: SLASH.color,
    lineWidth: SLASH.lineWidth,
  });
  surface.beginPath();
  traceSlash(renderer, stroke);
  surface.stroke();
}

function traceDownSlash(renderer: Renderer, stroke: SlashStroke): void {
  const { box, offset } = stroke;
  renderer.surface.ellipse(
    box.x + box.width / 2 + offset.x,
    box.y + SLASH.downLift + offset.y,
    SLASH.downRadiusX,
    SLASH.downRadiusY,
    0,
    radiansOf(SLASH_ARCS_IN_DEGREES.down.start),
    radiansOf(SLASH_ARCS_IN_DEGREES.down.end),
  );
}

function traceSideSlash(renderer: Renderer, stroke: SlashStroke): void {
  const { box, offset } = stroke;
  const arc = stroke.facing > 0 ? SLASH_ARCS_IN_DEGREES.right : SLASH_ARCS_IN_DEGREES.left;
  renderer.surface.ellipse(
    box.x + (stroke.facing > 0 ? 0 : box.width) + offset.x,
    box.y + SLASH.sideLift + offset.y,
    box.width,
    SLASH.sideRadiusY,
    0,
    radiansOf(arc.start),
    radiansOf(arc.end),
  );
}

function traceSlash(renderer: Renderer, stroke: SlashStroke): void {
  (stroke.direction === 'down' ? traceDownSlash : traceSideSlash)(renderer, stroke);
}

function drawBody(renderer: Renderer, game: Game, camera: Point): void {
  const player = game.player;
  const pose = chooseHeroPose(player);
  const { anchorX, behind, ahead } = itemAt(HERO_POSES[pose.sheet], pose.frame);
  drawPushedBody(renderer, game, {
    pose,
    anchorX,
    extents: player.facing < 0 ? [ahead, behind] : [behind, ahead],
    camera,
  });
}

interface BodyDrawing {
  pose: { sheet: string; frame: number };
  anchorX: number;
  extents: readonly [number, number];
  camera: Point;
}

function drawPushedBody(renderer: Renderer, game: Game, body: BodyDrawing): void {
  const middle = game.player.x + game.player.width / 2;
  const push = bodyPushPixels(game, {
    left: middle - body.extents[0],
    right: middle + body.extents[1],
  });
  const position = {
    x: middle + push - body.camera.x,
    y: game.player.y + game.player.height - body.camera.y,
  };
  drawSprite(renderer, {
    ...body.pose,
    position,
    anchor: { x: body.anchorX, y: HERO_FEET_Y },
    isMirrored: game.player.facing < 0,
    isFlashing: false,
  });
  drawSlashWhenVisible(renderer, game, { x: push - body.camera.x, y: -body.camera.y });
}

function drawSlashWhenVisible(renderer: Renderer, game: Game, offset: Point): void {
  const attack = game.player.attack;
  if (attack !== null && isSlashVisible(attack)) {
    drawSlash(renderer, game, { attack, offset });
  }
}

function drawClippedBody(renderer: Renderer, game: Game, camera: Point): void {
  renderer.surface.save();
  clipToAir(renderer, game, camera);
  drawBody(renderer, game, camera);
  renderer.surface.restore();
}

export function drawHero(renderer: Renderer, game: Game, camera: Point): void {
  if (!isBlinkedOut(game.player)) {
    drawClippedBody(renderer, game, camera);
  }
}
