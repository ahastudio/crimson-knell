// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SaveData } from '../../domain/game/saveData';
import { WORLD_HASH } from '../../domain/world/worldHash';
import { createSaveStore } from './saveStore';

const SAVE: SaveData = {
  world: WORLD_HASH,
  roomId: 'saved-room',
  centerX: 8,
  feetY: 16,
  relicCount: 2,
  healthFragments: 1,
  maxHp: 5,
  abilities: { doubleJump: true, dash: false, wallJump: false },
  seals: ['red'],
  visited: ['saved-room'],
  guardians: ['saved-room'],
  boss: { isDefeated: false, hp: null },
  changes: { 'saved-room': ['1,1,.'] },
};
const KEY = 'crimson-knell-save';

beforeEach(() => {
  window.localStorage.clear();
});

describe('저장소', () => {
  it('쓴 저장 데이터를 그대로 읽는다', () => {
    const store = createSaveStore(window);
    store.write(SAVE);
    expect(store.read()).toEqual(SAVE);
  });

  it('저장한 것이 없으면 null이다', () => {
    expect(createSaveStore(window).read()).toBeNull();
  });

  it('깨진 글이나 다른 버전은 저장이 없는 것으로 본다', () => {
    const store = createSaveStore(window);
    window.localStorage.setItem(KEY, '{깨짐');
    const broken = store.read();
    window.localStorage.setItem(KEY, JSON.stringify({ ...SAVE, world: 'other' }));
    expect([broken, store.read()]).toEqual([null, null]);
  });

  it('저장소를 못 쓰는 브라우저에서는 쓰기도 읽기도 조용히 넘어간다', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('막힘');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('막힘');
    });
    const store = createSaveStore(window);
    store.write(SAVE);
    expect(store.read()).toBeNull();
    vi.restoreAllMocks();
  });

  it('지우면 저장이 없는 것이 되고, 못 쓰는 브라우저에서도 조용히 넘어간다', () => {
    const store = createSaveStore(window);
    store.write(SAVE);
    store.clear();
    const cleared = store.read();
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('막힘');
    });
    expect(() => store.clear()).not.toThrow();
    expect(cleared).toBeNull();
    vi.restoreAllMocks();
  });
});
