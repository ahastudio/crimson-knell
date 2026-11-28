import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../tests/fixtures/gameFixtures';
import type { Scene } from '../domain/shared/types';
import { startPlay } from './startPlay';

function sceneAfterStart(scene: Scene): Scene {
  const game = createTestGame();
  game.scene = scene;
  startPlay(game);
  return game.scene;
}

describe('startPlay', () => {
  it('타이틀에서만 플레이를 시작한다', () => {
    expect([sceneAfterStart('title'), sceneAfterStart('loading')]).toEqual(['play', 'loading']);
  });
});
