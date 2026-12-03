import { describe, expect, it } from 'vitest';
import type { RoomDefinition } from '../shared/types';
import { hashWorld, WORLD_HASH } from './worldHash';

const ROOM: RoomDefinition = {
  id: 'a',
  name: '방',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['##'],
};

describe('hashWorld', () => {
  it('같은 방이면 같은 해시이다', () => {
    expect(hashWorld([{ ...ROOM }])).toBe(hashWorld([ROOM]));
  });

  it('방이 바뀌면 해시가 바뀐다', () => {
    expect(hashWorld([{ ...ROOM, map: ['#.'] }])).not.toBe(hashWorld([ROOM]));
  });

  it('세계 해시는 8자리 16진수다', () => {
    expect(WORLD_HASH).toMatch(/^[0-9a-f]{8}$/);
  });
});
