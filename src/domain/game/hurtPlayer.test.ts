import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ATTACK, GUARDIAN_TOUCH_DAMAGE, PLAYER } from '../shared/constants';
import type { Game } from '../shared/types';
import { update } from '../shared/update';
import { hurtPlayer } from './hurtPlayer';

const FAR_RIGHT = 1000;

function hurtFrom(fromX: number, setUp: (game: Game) => void = () => undefined): Game {
  const game = createTestGame();
  setUp(game);
  hurtPlayer({ game, fromX });
  return game;
}

describe('hurtPlayer', () => {
  it('치트가 켜져 있으면 체력을 잃지 않는다', () => {
    const { player } = hurtFrom(FAR_RIGHT, (game) => {
      game.isCheating = true;
    });
    expect(player.hp).toBe(PLAYER.maxHp);
  });

  it('피해량을 정하면 그만큼 체력을 잃는다', () => {
    const game = createTestGame();
    hurtPlayer({ game, fromX: FAR_RIGHT, damage: GUARDIAN_TOUCH_DAMAGE });
    expect(game.player.hp).toBe(PLAYER.maxHp - GUARDIAN_TOUCH_DAMAGE);
  });

  it('체력을 하나 잃고 무적이 되며 맞은 반대쪽으로 튕긴다', () => {
    const { player, screenEffects } = hurtFrom(FAR_RIGHT);
    const { hitStopSeconds } = screenEffects;
    expect([
      player.hp,
      player.invincibleSeconds,
      player.velocityX,
      player.velocityY,
      hitStopSeconds,
    ]).toEqual([
      PLAYER.maxHp - 1,
      PLAYER.invincibleSeconds,
      -PLAYER.hurtSpeedX,
      PLAYER.hurtSpeedY,
      ATTACK.hurtStopSeconds,
    ]);
  });

  it('왼쪽에서 맞으면 오른쪽으로 튕긴다', () => {
    expect(hurtFrom(-FAR_RIGHT).player.velocityX).toBe(PLAYER.hurtSpeedX);
  });

  it('무적이면 다치지 않는다', () => {
    expect(hurtFrom(0, (game) => update(game.player, { invincibleSeconds: 1 })).player.hp).toBe(
      PLAYER.maxHp,
    );
  });

  it('끝 화면이면 다치지 않는다', () => {
    expect(hurtFrom(0, (game) => update(game, { isWon: true })).player.hp).toBe(PLAYER.maxHp);
  });

  it('체력이 0이 되면 게임 오버 화면으로 가고 message를 지운다', () => {
    const game = hurtFrom(0, (setUp) =>
      update(setUp, {
        player: { ...setUp.player, hp: 1 },
        message: { ...setUp.message, remainingSeconds: 1 },
      }),
    );
    expect([game.scene, game.sceneSeconds, game.message.remainingSeconds]).toEqual([
      'gameover',
      0,
      0,
    ]);
  });
});
