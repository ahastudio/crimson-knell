import { snapCamera } from '../domain/game/camera';
import { enterRoom } from '../domain/game/enterRoom';
import { placePlayer } from '../domain/player/player';
import type { Game, Placement } from '../domain/shared/types';

/**
 * 개발과 E2E 테스트에서 주인공을 정한 방으로 바로 옮긴다.
 */
export function warpToRoom(game: Game, roomId: string): void {
  const room = game.rooms.find((candidate) => candidate.id === roomId);
  if (room === undefined) {
    throw new Error(`방이 없다: ${roomId}`);
  }
  enterRoom(game, room);
}

export function warpPlayerTo(game: Game, placement: Placement): void {
  placePlayer(game.player, placement);
  snapCamera(game);
}
