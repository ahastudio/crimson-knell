import { TILE_SIZE } from '../../domain/shared/constants';
import type { Checkpoint, Game, Point, Room } from '../../domain/shared/types';
import type { Renderer } from './surface';

const MAP = {
  scale: 0.25,
  width: 96,
  height: 56,
  margin: 6,
  background: 'rgba(12,8,28,0.6)',
  current: '#d9c8ff',
  visited: '#6b5a8e',
  marker: '#ff5a6a',
  rest: '#ffe08a',
  markerSize: 2,
};
interface MapFrame {
  origin: Point;
  focus: Point;
}

/**
 * 미니맵은 플레이어 주변만 보이는 창이다. 창의 가운데가 주인공이고, 세계가 커도 같은 크기로 그린다.
 */
function mapFrame(game: Game): MapFrame {
  return {
    origin: { x: game.view.width - MAP.width - MAP.margin, y: MAP.margin },
    focus: {
      x: game.room.worldColumn + game.player.x / TILE_SIZE,
      y: game.room.worldRow + game.player.y / TILE_SIZE,
    },
  };
}

function roomOrigin(frame: MapFrame, room: Room): Point {
  return {
    x: frame.origin.x + MAP.width / 2 + (room.worldColumn - frame.focus.x) * MAP.scale,
    y: frame.origin.y + MAP.height / 2 + (room.worldRow - frame.focus.y) * MAP.scale,
  };
}

function drawMapRoom({
  renderer,
  game,
  placed,
}: {
  renderer: Renderer;
  game: Game;
  placed: { frame: MapFrame; room: Room };
}): void {
  const origin = roomOrigin(placed.frame, placed.room);
  renderer.surface.fillStyle = placed.room === game.room ? MAP.current : MAP.visited;
  renderer.surface.fillRect(
    origin.x,
    origin.y,
    placed.room.columns * MAP.scale - 1,
    placed.room.rows * MAP.scale - 1,
  );
}

function drawMapMarker(renderer: Renderer, frame: MapFrame): void {
  renderer.surface.fillStyle = MAP.marker;
  renderer.surface.fillRect(
    frame.origin.x + MAP.width / 2 - MAP.markerSize / 2,
    frame.origin.y + MAP.height / 2 - MAP.markerSize / 2,
    MAP.markerSize,
    MAP.markerSize,
  );
}

function restSpot(frame: MapFrame, checkpoint: Checkpoint): Point {
  const origin = roomOrigin(frame, checkpoint.room);
  return {
    x: origin.x + (checkpoint.placement.centerX / TILE_SIZE) * MAP.scale - MAP.markerSize / 2,
    y: origin.y + (checkpoint.placement.feetY / TILE_SIZE) * MAP.scale - MAP.markerSize,
  };
}

function drawMapRest({
  renderer,
  game,
  frame,
}: {
  renderer: Renderer;
  game: Game;
  frame: MapFrame;
}): void {
  if (game.checkpoint !== null) {
    const spot = restSpot(frame, game.checkpoint);
    renderer.surface.fillStyle = MAP.rest;
    renderer.surface.fillRect(spot.x, spot.y, MAP.markerSize, MAP.markerSize);
  }
}

function clipToMap(renderer: Renderer, frame: MapFrame): void {
  renderer.surface.beginPath();
  renderer.surface.rect(frame.origin.x, frame.origin.y, MAP.width, MAP.height);
  renderer.surface.clip();
}

function paintVisitedRooms({
  renderer,
  game,
  frame,
}: {
  renderer: Renderer;
  game: Game;
  frame: MapFrame;
}): void {
  const shown = game.rooms.filter(
    (candidate) => game.isCheating || game.visitedRoomIds.has(candidate.id),
  );
  for (const room of shown) {
    drawMapRoom({ renderer, game, placed: { frame, room } });
  }
  drawMapRest({ renderer, game, frame });
}

function paintClipped({
  renderer,
  game,
  frame,
}: {
  renderer: Renderer;
  game: Game;
  frame: MapFrame;
}): void {
  renderer.surface.save();
  clipToMap(renderer, frame);
  paintVisitedRooms({ renderer, game, frame });
  renderer.surface.restore();
}

export function drawMinimap(renderer: Renderer, game: Game): void {
  const frame = mapFrame(game);
  renderer.surface.fillStyle = MAP.background;
  renderer.surface.fillRect(frame.origin.x, frame.origin.y, MAP.width, MAP.height);
  paintClipped({ renderer, game, frame });
  drawMapMarker(renderer, frame);
}
