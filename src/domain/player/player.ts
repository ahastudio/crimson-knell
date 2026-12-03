import { PLAYER } from '../shared/constants';
import type { Placement, Player } from '../shared/types';
import { update } from '../shared/update';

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
    dashSeconds: 0,
    dashCooldownSeconds: 0,
    hasAirDashed: false,
    wallLockSeconds: 0,
    hp: PLAYER.maxHp,
    invincibleSeconds: 0,
    hurtSeconds: 0,
    animationSeconds: 0,
    attack: null,
  };
}

export function placePlayer(player: Player, placement: Placement): void {
  update(player, {
    x: placement.centerX - player.width / 2,
    y: placement.feetY - player.height,
    velocityX: 0,
    velocityY: 0,
  });
}

export function playerCenterX(player: Player): number {
  return player.x + player.width / 2;
}
