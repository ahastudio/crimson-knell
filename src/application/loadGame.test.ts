import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../tests/fixtures/gameFixtures';
import { loadGame } from './loadGame';

describe('loadGame', () => {
  it('바깥 자원을 모두 받은 뒤에 타이틀 장면이 된다', async () => {
    const game = createTestGame();
    game.scene = 'loading';
    const scenes: string[] = [];
    await loadGame(game, {
      loadAll: () => {
        scenes.push(game.scene);
        return Promise.resolve();
      },
    });
    expect([scenes, game.scene]).toEqual([['loading'], 'title']);
  });

  it('바깥 자원을 받지 못하면 실패를 기록하고 로딩 장면에 남는다', async () => {
    const game = createTestGame();
    game.scene = 'loading';
    const failure = new Error('받지 못했다');
    await expect(loadGame(game, { loadAll: () => Promise.reject(failure) })).rejects.toBe(failure);
    expect([game.hasLoadFailed, game.scene]).toEqual([true, 'loading']);
  });
});
