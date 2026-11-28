import { ATTACK, EFFECTS, PLAYER } from '../shared/constants';
import { clearMessage } from '../shared/messages';
import type { Game } from '../shared/types';

function showGameOver(game: Game): void {
  game.scene = 'gameover';
  game.sceneSeconds = 0;
  clearMessage(game.message);
}

function knockPlayerAway(game: Game, fromX: number): void {
  const player = game.player;
  const away = player.x + player.width / 2 < fromX ? -1 : 1;
  Object.assign(player, {
    velocityX: away * PLAYER.hurtSpeedX,
    velocityY: PLAYER.hurtSpeedY,
    attack: null,
  });
  game.hitStopSeconds = ATTACK.hurtStopSeconds;
  game.shakeSeconds = EFFECTS.hurtShakeSeconds;
}

function takeHit(game: Game, fromX: number): void {
  Object.assign(game.player, {
    hp: game.player.hp - 1,
    invincibleSeconds: PLAYER.invincibleSeconds,
    hurtSeconds: PLAYER.hurtLockSeconds,
  });
  knockPlayerAway(game, fromX);
}

export function hurtPlayer(game: Game, fromX: number): void {
  if (game.player.invincibleSeconds > 0 || game.isWon) {
    return;
  }
  takeHit(game, fromX);
  if (game.player.hp <= 0) {
    showGameOver(game);
  }
}
