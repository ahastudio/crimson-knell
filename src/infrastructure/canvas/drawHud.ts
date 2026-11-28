import { ENEMY_TYPES, PLAYER, TILE_SIZE } from '../../domain/shared/constants';
import type { Game, Point, Room } from '../../domain/shared/types';
import type { Renderer } from './surface';

const MASK = {
  left: 8,
  top: 7,
  spacing: 13,
  fullColor: '#f2eef8',
  emptyColor: 'rgba(40,34,60,0.8)',
  outline: '#120c22',
};
const MASK_OUTLINE = {
  start: { x: 5, y: 0 },
  corners: [
    { x: 10, y: 4 },
    { x: 8, y: 12 },
    { x: 2, y: 12 },
    { x: 0, y: 4 },
  ],
};
const MASK_EYES: readonly Point[] = [
  { x: 3, y: 5 },
  { x: 7, y: 5 },
];
const MASK_EYE_SIZE = { width: 1, height: 2 };
const MAP = {
  scale: 0.7,
  padding: 3,
  margin: 6,
  background: 'rgba(12,8,28,0.6)',
  current: '#d9c8ff',
  visited: '#6b5a8e',
  marker: '#ff5a6a',
  markerSize: 2,
};
const BOSS_BAR = {
  halfWidth: 80,
  bottom: 12,
  height: 5,
  inset: 1,
  background: 'rgba(12,8,28,0.7)',
  fill: '#e8dcff',
};

function drawFullMask(renderer: Renderer, origin: Point): void {
  drawMask(renderer, origin, MASK.fullColor);
  drawMaskEyes(renderer, origin);
}

function drawEmptyMask(renderer: Renderer, origin: Point): void {
  drawMask(renderer, origin, MASK.emptyColor);
}

function drawMask(renderer: Renderer, origin: Point, color: string): void {
  const surface = renderer.surface;
  Object.assign(surface, {
    fillStyle: color,
    strokeStyle: MASK.outline,
    lineWidth: 1,
  });
  traceMask(renderer, origin);
  paintMask(renderer);
}

function paintMask(renderer: Renderer): void {
  renderer.surface.closePath();
  renderer.surface.fill();
  renderer.surface.stroke();
}

function traceMask(renderer: Renderer, origin: Point): void {
  const surface = renderer.surface;
  surface.beginPath();
  surface.moveTo(origin.x + MASK_OUTLINE.start.x, origin.y + MASK_OUTLINE.start.y);
  for (const corner of MASK_OUTLINE.corners) {
    surface.lineTo(origin.x + corner.x, origin.y + corner.y);
  }
}

function drawMaskEyes(renderer: Renderer, origin: Point): void {
  renderer.surface.fillStyle = MASK.outline;
  for (const eye of MASK_EYES) {
    renderer.surface.fillRect(
      origin.x + eye.x,
      origin.y + eye.y,
      MASK_EYE_SIZE.width,
      MASK_EYE_SIZE.height,
    );
  }
}

function drawHealth(renderer: Renderer, game: Game): void {
  for (let index = 0; index < PLAYER.maxHp; index += 1) {
    const draw = index < game.player.hp ? drawFullMask : drawEmptyMask;
    draw(renderer, { x: MASK.left + index * MASK.spacing, y: MASK.top });
  }
}

interface MapFrame {
  origin: Point;
  minimum: Point;
}

function mapFrame(game: Game): MapFrame & { width: number; height: number } {
  const minimum = {
    x: Math.min(...game.rooms.map((room) => room.worldColumn)),
    y: Math.min(...game.rooms.map((room) => room.worldRow)),
  };
  const maximum = {
    x: Math.max(...game.rooms.map((room) => room.worldColumn + room.columns)),
    y: Math.max(...game.rooms.map((room) => room.worldRow + room.rows)),
  };
  const width = (maximum.x - minimum.x) * MAP.scale + MAP.padding * 2;
  const height = (maximum.y - minimum.y) * MAP.scale + MAP.padding * 2;
  return {
    origin: { x: game.view.width - width - MAP.margin, y: MAP.margin },
    minimum,
    width,
    height,
  };
}

function roomOrigin(frame: MapFrame, room: Room): Point {
  return {
    x: frame.origin.x + MAP.padding + (room.worldColumn - frame.minimum.x) * MAP.scale,
    y: frame.origin.y + MAP.padding + (room.worldRow - frame.minimum.y) * MAP.scale,
  };
}

function drawMapRoom(
  renderer: Renderer,
  game: Game,
  placed: { frame: MapFrame; room: Room },
): void {
  const origin = roomOrigin(placed.frame, placed.room);
  const isCurrent = placed.room === game.room;
  renderer.surface.fillStyle = isCurrent ? MAP.current : MAP.visited;
  renderer.surface.fillRect(
    origin.x,
    origin.y,
    placed.room.columns * MAP.scale - 1,
    placed.room.rows * MAP.scale - 1,
  );
  drawMapMarker(renderer, game, { origin, isCurrent });
}

function drawMapMarker(
  renderer: Renderer,
  game: Game,
  marker: { origin: Point; isCurrent: boolean },
): void {
  if (marker.isCurrent) {
    renderer.surface.fillStyle = MAP.marker;
    renderer.surface.fillRect(
      marker.origin.x + (game.player.x / TILE_SIZE) * MAP.scale - 1,
      marker.origin.y + (game.player.y / TILE_SIZE) * MAP.scale - 1,
      MAP.markerSize,
      MAP.markerSize,
    );
  }
}

function drawMap(renderer: Renderer, game: Game): void {
  const frame = mapFrame(game);
  renderer.surface.fillStyle = MAP.background;
  renderer.surface.fillRect(frame.origin.x, frame.origin.y, frame.width, frame.height);
  for (const room of game.rooms.filter((candidate) => game.visitedRoomIds.has(candidate.id))) {
    drawMapRoom(renderer, game, { frame, room });
  }
}

function drawBossBar(renderer: Renderer, game: Game): void {
  const boss = game.enemies.find((enemy) => ENEMY_TYPES[enemy.kind].isBoss && !enemy.isDead);
  if (boss === undefined) {
    return;
  }
  fillBossBar(renderer, game, boss.hp / ENEMY_TYPES[boss.kind].hp);
}

function fillBossBar(renderer: Renderer, game: Game, ratio: number): void {
  const left = game.view.width / 2 - BOSS_BAR.halfWidth;
  const top = game.view.height - BOSS_BAR.bottom;
  Object.assign(renderer.surface, { fillStyle: BOSS_BAR.background });
  renderer.surface.fillRect(left, top, BOSS_BAR.halfWidth * 2, BOSS_BAR.height);
  fillBossRemaining(renderer, { left, top, ratio });
}

function fillBossRemaining(
  renderer: Renderer,
  bar: { left: number; top: number; ratio: number },
): void {
  const inner = BOSS_BAR.halfWidth * 2 - BOSS_BAR.inset * 2;
  renderer.surface.fillStyle = BOSS_BAR.fill;
  renderer.surface.fillRect(
    bar.left + BOSS_BAR.inset,
    bar.top + BOSS_BAR.inset,
    inner * bar.ratio,
    BOSS_BAR.height - BOSS_BAR.inset * 2,
  );
}

export function drawHud(renderer: Renderer, game: Game): void {
  drawHealth(renderer, game);
  drawMap(renderer, game);
  drawBossBar(renderer, game);
}
