import type { RoomDefinition } from '../shared/types';
import { ROOM_DEFINITIONS } from './roomDefinitions';

const OFFSET_BASIS = 0x811c9dc5;
const PRIME = 0x01000193;
const HEX_RADIX = 16;
const HASH_DIGITS = 8;

/**
 * 방 데이터 전체의 해시(FNV-1a)다. 저장 데이터가 지금 세계의 것인지 가릴 때 쓴다. 맵이 바뀌면 값이 바뀐다.
 */
export function hashWorld(definitions: readonly RoomDefinition[]): string {
  let hash = OFFSET_BASIS;
  for (const char of JSON.stringify(definitions)) {
    hash = Math.imul(hash ^ (char.codePointAt(0) as number), PRIME) >>> 0;
  }
  return hash.toString(HEX_RADIX).padStart(HASH_DIGITS, '0');
}

export const WORLD_HASH = hashWorld(ROOM_DEFINITIONS);
