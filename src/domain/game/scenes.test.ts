import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../input/input';
import type { Game, Input, Scene } from '../shared/types';
import { update } from '../shared/update';
import {
  beginPlay,
  isReadyToLeaveEnding,
  showEnding,
  showTitle,
  updateGameOver,
  updateTitle,
} from './scenes';

const LONG_WAIT = 5;

function pressed(code: string): Input {
  const input = createInput();
  pressKey(input, code);
  return input;
}

function gameIn(scene: Scene, sceneSeconds = 0): Game {
  const game = createTestGame();
  update(game, { scene, sceneSeconds });
  return game;
}

describe('로딩과 타이틀', () => {
  it('다 불러오면 시작 방에 들어가 타이틀을 보인다', () => {
    const game = gameIn('loading');
    showTitle(game);
    expect([game.scene, game.room]).toEqual(['title', game.startRoom]);
  });

  it('타이틀에서 Z나 Enter를 누르면 시작하고 이야기 뒤에 조작 안내를 이어 보인다', () => {
    const game = gameIn('title');
    updateTitle(game, pressed('Enter'));
    expect([game.scene, game.message.text, game.message.queue.map((item) => item.text)]).toEqual([
      'play',
      '붉은 달이 뜬 밤, 종소리에 죽은 이들이 일어납니다.',
      ['← → 이동   X 점프   Z 공격   Space 도움말'],
    ]);
  });

  it('타이틀에서 다른 키는 시작하지 않는다', () => {
    const game = gameIn('title');
    updateTitle(game, pressed('KeyX'));
    expect(game.scene).toBe('title');
  });

  it('시작하면 무적 없이 바로 움직일 수 있다', () => {
    const game = createTestGame();
    beginPlay(game);
    expect([game.player.invincibleSeconds, game.screenEffects.fadeLevel]).toEqual([0, 1]);
  });
});

describe('게임 오버와 끝 화면', () => {
  it('게임 오버 직후에는 Z를 눌러도 그대로다', () => {
    const game = gameIn('gameover');
    updateGameOver(game, pressed('KeyZ'));
    expect(game.scene).toBe('gameover');
  });

  it('게임 오버에서 잠깐 기다린 뒤 Z로 묘지 입구에서 다시 시작한다', () => {
    const game = gameIn('gameover', LONG_WAIT);
    updateGameOver(game, pressed('KeyZ'));
    expect([game.scene, game.message.text]).toEqual(['play', '묘지 입구에서 다시 시작합니다.']);
  });

  it('끝 화면은 잠깐 기다린 뒤에만 Z로 떠날 수 있다', () => {
    const game = createTestGame();
    showEnding(game);
    const early = isReadyToLeaveEnding(game, pressed('KeyZ'));
    game.sceneSeconds = LONG_WAIT;
    expect([
      early,
      isReadyToLeaveEnding(game, pressed('KeyZ')),
      isReadyToLeaveEnding(createTestGame(), pressed('KeyZ')),
    ]).toEqual([false, true, false]);
  });
});
