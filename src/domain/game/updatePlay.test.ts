import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../input/input';
import { ATTACK, FIXED_STEP_SECONDS, PLAYER } from '../shared/constants';
import type { Game, Input } from '../shared/types';
import { updatePlay } from './updatePlay';

function pressed(...codes: string[]): Input {
  const input = createInput();
  for (const code of codes) {
    pressKey(input, code);
  }
  return input;
}

function played(game: Game, input: Input = createInput()): Game {
  updatePlay({ game, input, deltaSeconds: FIXED_STEP_SECONDS });
  return game;
}

describe('도움말', () => {
  it('Space로 열면 게임이 멈춘다', () => {
    const game = played(createTestGame(), pressed('Space'));
    game.player.y -= PLAYER.height;
    const y = game.player.y;
    expect([played(game).isHelpOpen, game.player.y]).toEqual([true, y]);
  });

  it('열린 도움말은 Space를 다시 누르면 닫힌다', () => {
    const game = played(createTestGame(), pressed('Space'));
    expect(played(game, pressed('Space')).isHelpOpen).toBe(false);
  });
});

describe('치트', () => {
  it('Tab을 켜면 모든 능력을 얻는다', () => {
    const game = played(createTestGame(), pressed('Tab'));
    expect([
      game.abilities.hasDoubleJump,
      game.abilities.hasDash,
      game.abilities.hasWallJump,
    ]).toEqual([true, true, true]);
  });

  it('치트가 준 능력만 기록하고 원래 가진 능력은 기록하지 않는다', () => {
    const game = createTestGame();
    game.abilities.hasDash = true;
    played(game, pressed('Tab'));
    expect([...game.abilities.cheatGranted].sort()).toEqual(['hasDoubleJump', 'hasWallJump']);
  });

  it('Tab을 누르면 켜지고 다시 누르면 꺼진다', () => {
    const game = played(createTestGame(), pressed('Tab'));
    const isOn = game.isCheating;
    expect([isOn, played(game, pressed('Tab')).isCheating]).toEqual([true, false]);
  });
});

describe('updatePlay', () => {
  it('히트 스톱 동안에는 세계가 멈추지만 입력은 버퍼에 담긴다', () => {
    const game = createTestGame();
    game.screenEffects.hitStopSeconds = ATTACK.hitStopSeconds;
    const y = game.player.y;
    expect([played(game, pressed('KeyX')).player.y, game.player.jumpBufferSeconds]).toEqual([
      y,
      PLAYER.bufferSeconds,
    ]);
  });

  it('보통 때는 공중의 주인공이 중력으로 떨어진다', () => {
    const game = createTestGame();
    game.player.y -= PLAYER.height;
    const y = game.player.y;
    expect(played(game).player.y).toBeGreaterThan(y);
  });

  it('보스를 쓰러뜨린 뒤 기다리는 시간이 끝나면 끝 화면이 되고, 남았으면 아직이다', () => {
    const done = createTestGame();
    done.winDelaySeconds = FIXED_STEP_SECONDS / 2;
    const waiting = createTestGame();
    waiting.winDelaySeconds = 1;
    expect([played(done).isWon, played(waiting).isWon]).toEqual([true, false]);
  });

  it('움직이는 동안 무적 시간이 줄고 동작 시간이 흐른다', () => {
    const game = createTestGame();
    game.player.invincibleSeconds = 1;
    expect([
      played(game, pressed('ArrowDown')).player.invincibleSeconds,
      game.player.animationSeconds,
    ]).toEqual([1 - FIXED_STEP_SECONDS, FIXED_STEP_SECONDS]);
  });
});
