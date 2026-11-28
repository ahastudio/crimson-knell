import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../tests/fixtures/gameFixtures';
import { resizeView } from './resizeView';

const VIEW = { width: 400, height: 216 };

describe('resizeView', () => {
  it('보이는 세상 크기를 바꾼다', () => {
    const game = createTestGame();
    resizeView(game, VIEW);
    expect(game.view).toEqual(VIEW);
  });
});
