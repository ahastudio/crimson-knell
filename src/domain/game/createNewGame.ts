import type { Game, View } from '../shared/types';
import { ROOM_DEFINITIONS } from '../world/roomDefinitions';
import { parseRooms } from '../world/rooms';
import { createGame } from './createGame';

export function createNewGame(setting: { view: View; random: () => number }): Game {
  return createGame({ rooms: parseRooms(ROOM_DEFINITIONS), ...setting });
}
