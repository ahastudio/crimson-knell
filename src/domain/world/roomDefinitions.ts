import type { RoomDefinition } from '../shared/types';
import rooms from './data/rooms.json';

/**
 * 방 100개의 데이터다.
 */
export const ROOM_DEFINITIONS: readonly RoomDefinition[] = rooms as RoomDefinition[];
