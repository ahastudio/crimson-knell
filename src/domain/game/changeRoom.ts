import { EFFECTS, TILE_SIZE } from '../shared/constants';
import type { Game, Point, Room } from '../shared/types';
import { update } from '../shared/update';
import { snapCamera } from './camera';
import { enterRoom } from './enterRoom';

function isInsideRoom(room: Room, point: Point): boolean {
  return (
    point.x >= 0 &&
    point.y >= 0 &&
    point.x < room.columns * TILE_SIZE &&
    point.y < room.rows * TILE_SIZE
  );
}

function findRoomAtWorldPixel(game: Game, worldPoint: Point): Room | undefined {
  return game.rooms.find(
    (room) =>
      room !== game.room &&
      isInsideRoom(room, {
        x: worldPoint.x - room.worldColumn * TILE_SIZE,
        y: worldPoint.y - room.worldRow * TILE_SIZE,
      }),
  );
}

function moveIntoRoom(game: Game, next: Room): void {
  game.player.x += (game.room.worldColumn - next.worldColumn) * TILE_SIZE;
  game.player.y += (game.room.worldRow - next.worldRow) * TILE_SIZE;
  enterRoom(game, next);
  game.screenEffects.fadeLevel = EFFECTS.roomFadeLevel;
  snapCamera(game);
}

function keepInsideRoom(game: Game): void {
  const { player, room } = game;
  const maxY = room.rows * TILE_SIZE - player.height;
  const y = Math.max(0, Math.min(maxY, player.y));
  update(player, {
    x: Math.max(0, Math.min(room.columns * TILE_SIZE - player.width, player.x)),
    y,
    velocityY: y === player.y ? player.velocityY : 0,
  });
}

function moveToNeighbor(game: Game, center: Point): void {
  const next = findRoomAtWorldPixel(game, {
    x: game.room.worldColumn * TILE_SIZE + center.x,
    y: game.room.worldRow * TILE_SIZE + center.y,
  });
  if (next === undefined) {
    keepInsideRoom(game);
    return;
  }
  moveIntoRoom(game, next);
}

export function changeRoomWhenOutside(game: Game): void {
  const center = {
    x: game.player.x + game.player.width / 2,
    y: game.player.y + game.player.height / 2,
  };
  if (!isInsideRoom(game.room, center)) {
    moveToNeighbor(game, center);
  }
}
