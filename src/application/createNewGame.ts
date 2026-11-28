import { createGame } from '../domain/game/createGame';
import type { Game, View } from '../domain/shared/types';
import { ROOM_DEFINITIONS } from '../domain/world/roomDefinitions';
import { parseRooms } from '../domain/world/rooms';
import type { RandomSource } from './ports';

export function createNewGame(setting: { view: View; random: RandomSource }): Game {
  return createGame({ rooms: parseRooms(ROOM_DEFINITIONS), ...setting });
}
