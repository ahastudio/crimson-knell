import { createGame } from '../../src/domain/game/createGame';
import { enterRoom } from '../../src/domain/game/enterRoom';
import { placePlayer } from '../../src/domain/player/player';
import { TILE_SIZE } from '../../src/domain/shared/constants';
import type { Game, RoomDefinition } from '../../src/domain/shared/types';
import { parseRooms } from '../../src/domain/world/rooms';

export const TEST_VIEW = { width: 384, height: 216 };

export const FLAT_ROOM: RoomDefinition = {
  id: 'F',
  name: '평지',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['#..........#', '#..........#', '#..........#', '#..P.......#', '############'],
};

export function createTestGame(definitions: readonly RoomDefinition[] = [FLAT_ROOM]): Game {
  const game = createGame({ rooms: parseRooms(definitions), view: TEST_VIEW, random: () => 0 });
  enterRoom(game, game.startRoom);
  placePlayer(game.player, game.startPlacement);
  game.scene = 'play';
  return game;
}

export function standAt({ game, column, row }: { game: Game; column: number; row: number }): void {
  placePlayer(game.player, {
    centerX: column * TILE_SIZE + TILE_SIZE / 2,
    feetY: (row + 1) * TILE_SIZE,
  });
  game.player.isOnGround = true;
}
