import { CAMERA, TILE_SIZE } from '../shared/constants';
import type { Game, Point } from '../shared/types';
import { update } from '../shared/update';

interface Sizes {
  room: number;
  view: number;
}

function clampToRoom(value: number, sizes: Sizes): number {
  if (sizes.room <= sizes.view) {
    return (sizes.room - sizes.view) / 2;
  }
  return Math.max(0, Math.min(sizes.room - sizes.view, value));
}

export function cameraTarget(game: Game): Point {
  const { player, room, view } = game;
  const x = player.x + player.width / 2 - view.width / 2 + player.facing * CAMERA.lookAheadPixels;
  const y = player.y + player.height / 2 - view.height / 2 - CAMERA.lookUpPixels;
  return {
    x: clampToRoom(x, { room: room.columns * TILE_SIZE, view: view.width }),
    y: clampToRoom(y, { room: room.rows * TILE_SIZE, view: view.height }),
  };
}

export function snapCamera(game: Game): void {
  update(game.camera, cameraTarget(game));
}

export function followCamera(game: Game, deltaSeconds: number): void {
  const target = cameraTarget(game);
  const blend = 1 - CAMERA.followRemainPerSecond ** deltaSeconds;
  game.camera.x += (target.x - game.camera.x) * blend;
  game.camera.y += (target.y - game.camera.y) * blend;
}
