import { PLAYER } from '../shared/constants';
import type { Placement, Player } from '../shared/types';

export function createPlayer(): Player {
  return {
    x: 0,
    y: 0,
    width: PLAYER.width,
    height: PLAYER.height,
    velocityX: 0,
    velocityY: 0,
    facing: 1,
    isOnGround: false,
    coyoteSeconds: 0,
    jumpBufferSeconds: 0,
    attackBufferSeconds: 0,
    attackCooldownSeconds: 0,
    jumpCount: 0,
    hp: PLAYER.maxHp,
    invincibleSeconds: 0,
    hurtSeconds: 0,
    animationSeconds: 0,
    safePosition: null,
    attack: null,
  };
}

export function placePlayer(player: Player, placement: Placement): void {
  player.x = placement.centerX - player.width / 2;
  player.y = placement.feetY - player.height;
  player.velocityX = 0;
  player.velocityY = 0;
}

export function playerCenterX(player: Player): number {
  return player.x + player.width / 2;
}
