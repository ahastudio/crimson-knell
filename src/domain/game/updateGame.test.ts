import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../input/input';
import { EFFECTS, FIXED_STEP_SECONDS } from '../shared/constants';
import type { Game, Input } from '../shared/types';
import { ROOM_DEFINITIONS } from '../world/roomDefinitions';
import { returnToTitle, updateGame } from './updateGame';

const LONG_WAIT = 5;

function pressed(code: string): Input {
  const input = createInput();
  pressKey(input, code);
  return input;
}

function updated(game: Game, input: Input = createInput()): Game {
  updateGame(game, input, FIXED_STEP_SECONDS);
  return game;
}

function endedGame(sceneSeconds: number): Game {
  const game = createTestGame([...ROOM_DEFINITIONS]);
  Object.assign(game, { isWon: true, sceneSeconds, hasDoubleJump: true });
  return game;
}

describe('updateGame', () => {
  it('시간, 장면 시간, 흔들림, 어둡기를 흐르게 한다', () => {
    const game = createTestGame();
    Object.assign(game, { scene: 'loading', shakeSeconds: 1, fadeLevel: 1 });
    updated(game);
    expect([game.timeSeconds, game.sceneSeconds, game.shakeSeconds, game.fadeLevel]).toEqual([
      FIXED_STEP_SECONDS,
      FIXED_STEP_SECONDS,
      1 - FIXED_STEP_SECONDS,
      1 - FIXED_STEP_SECONDS * EFFECTS.fadeOutPerSecond,
    ]);
  });

  it('타이틀에서는 타이틀 갱신을 한다', () => {
    const game = createTestGame();
    game.scene = 'title';
    expect(updated(game, pressed('KeyZ')).scene).toBe('play');
  });

  it('플레이에서는 세계를 갱신한다', () => {
    const game = createTestGame();
    game.player.isOnGround = true;
    expect(updated(game, pressed('KeyX')).player.jumpCount).toBe(1);
  });

  it('끝 화면에서는 세계를 움직이지 않는다', () => {
    const game = endedGame(0);
    const y = game.player.y;
    expect(updated(game).player.y).toBe(y);
  });

  it('끝 화면에서 기다린 뒤 Z로 처음 상태의 타이틀로 돌아간다', () => {
    const game = updated(endedGame(LONG_WAIT), pressed('KeyZ'));
    expect([game.scene, game.isWon, game.hasDoubleJump]).toEqual(['title', false, false]);
  });
});

describe('returnToTitle', () => {
  it('보스와 방 기록을 처음으로 되돌린다', () => {
    const game = createTestGame([...ROOM_DEFINITIONS]);
    Object.assign(game, { bossHp: 1, isBossDefeated: true });
    returnToTitle(game);
    expect([game.bossHp, game.isBossDefeated, game.scene, game.visitedRoomIds.size]).toEqual([
      null,
      false,
      'title',
      1,
    ]);
  });
});
