import { ATTACK, EFFECTS, PLAYER } from '../shared/constants';
import { clearMessage } from '../shared/messages';
import type { Game } from '../shared/types';
import { update } from '../shared/update';

function showGameOver(game: Game): void {
  update(game, {
    scene: 'gameover',
    sceneSeconds: 0,
  });
  clearMessage(game.message);
}

function knockPlayerAway(game: Game, fromX: number): void {
  const player = game.player;
  const away = player.x + player.width / 2 < fromX ? -1 : 1;
  update(player, {
    velocityX: away * PLAYER.hurtSpeedX,
    velocityY: PLAYER.hurtSpeedY,
    attack: null,
  });
  update(game.screenEffects, {
    hitStopSeconds: ATTACK.hurtStopSeconds,
    shakeSeconds: EFFECTS.hurtShakeSeconds,
  });
}

function takeHit(game: Game, hit: { fromX: number; damage: number }): void {
  update(game.player, {
    hp: game.player.hp - hit.damage,
    invincibleSeconds: PLAYER.invincibleSeconds,
    hurtSeconds: PLAYER.hurtLockSeconds,
  });
  knockPlayerAway(game, hit.fromX);
}

export function hurtPlayer({
  game,
  fromX,
  damage = 1,
}: {
  game: Game;
  fromX: number;
  damage?: number;
}): void {
  if (game.player.invincibleSeconds > 0 || game.isWon || game.isCheating) {
    return;
  }
  takeHit(game, { fromX, damage });
  if (game.player.hp <= 0) {
    showGameOver(game);
  }
}
