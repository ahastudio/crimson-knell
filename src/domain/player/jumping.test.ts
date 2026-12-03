import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../input/input';
import { PLAYER } from '../shared/constants';
import type { Attack, Game, Input } from '../shared/types';
import { update } from '../shared/update';
import { updateInputBuffers, updateJumping } from './jumping';

const DELTA = 0.01;
const GRAVITY_STEP = PLAYER.gravity * DELTA;

function inputWith(codes: readonly string[]): Input {
  const input = createInput();
  for (const code of codes) {
    pressKey(input, code);
  }
  return input;
}

function jumpWith(game: Game, codes: readonly string[]): Game {
  const input = inputWith(codes);
  updateInputBuffers({ player: game.player, input, deltaSeconds: DELTA });
  updateJumping({ game, input, deltaSeconds: DELTA });
  return game;
}

function gameWith(gameChanges: Partial<Game>, playerChanges: Partial<Game['player']>): Game {
  const game = createTestGame();
  update(game, gameChanges);
  update(game.player, playerChanges);
  return game;
}

function withDoubleJump(game: Game): Game {
  game.abilities.hasDoubleJump = true;
  return game;
}

const BOUNCED: Attack = {
  elapsedSeconds: 0,
  direction: 'down',
  hitEnemies: new Set(),
  hasHitWall: false,
  hasBounced: true,
};

describe('입력 버퍼', () => {
  it('누른 공격은 버퍼에 담기고 누르지 않은 점프 버퍼는 줄어든다', () => {
    const game = jumpWith(createTestGame(), ['KeyZ']);
    expect([game.player.attackBufferSeconds, game.player.jumpBufferSeconds < 0]).toEqual([
      PLAYER.bufferSeconds,
      true,
    ]);
  });
});

describe('점프', () => {
  it('땅에서 X를 누르면 점프한다', () => {
    const game = jumpWith(gameWith({}, { isOnGround: true }), ['KeyX']);
    expect([game.player.velocityY, game.player.jumpCount]).toEqual([
      -PLAYER.jumpSpeed + GRAVITY_STEP,
      1,
    ]);
  });

  it('다친 동안에는 뛰지 못한다', () => {
    expect(
      jumpWith(gameWith({}, { isOnGround: true, hurtSeconds: 1 }), ['KeyX']).player.jumpCount,
    ).toBe(0);
  });
});

describe('이단 점프', () => {
  it('얻었으면 공중에서 한 번 더 뛰고 고리 효과를 남긴다', () => {
    const game = jumpWith(withDoubleJump(gameWith({}, { jumpCount: 1 })), ['KeyX']);
    expect([game.player.jumpCount, game.effects.map((effect) => effect.kind)]).toEqual([
      2,
      ['ring'],
    ]);
  });

  it('얻지 못했으면 공중에서 뛰지 못한다', () => {
    expect(jumpWith(createTestGame(), ['KeyX']).player.jumpCount).toBe(0);
  });
});

describe('점프 높이와 낙하', () => {
  it('점프 키를 떼면 오르는 속도를 줄인다', () => {
    expect(jumpWith(gameWith({}, { velocityY: -PLAYER.jumpSpeed }), []).player.velocityY).toBe(
      PLAYER.jumpCutSpeed + GRAVITY_STEP,
    );
  });

  it('아래 베기로 튀어 오를 때는 줄이지 않는다', () => {
    expect(
      jumpWith(gameWith({}, { velocityY: -PLAYER.jumpSpeed, attack: BOUNCED }), []).player
        .velocityY,
    ).toBe(-PLAYER.jumpSpeed + GRAVITY_STEP);
  });

  it('떨어지는 속도는 최대 낙하 속도를 넘지 않는다', () => {
    expect(jumpWith(gameWith({}, { velocityY: PLAYER.maxFallSpeed }), []).player.velocityY).toBe(
      PLAYER.maxFallSpeed,
    );
  });
});
