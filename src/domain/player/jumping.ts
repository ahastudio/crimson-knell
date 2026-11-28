import { isHeld, isPressed } from '../input/input';
import { PLAYER } from '../shared/constants';
import type { Game, Input, Player } from '../shared/types';

const MAX_JUMPS = 2;

type JumpAction = (game: Game) => void;

export function updateInputBuffers(player: Player, input: Input, deltaSeconds: number): void {
  player.jumpBufferSeconds = isPressed(input, 'jump')
    ? PLAYER.bufferSeconds
    : player.jumpBufferSeconds - deltaSeconds;
  player.attackBufferSeconds = isPressed(input, 'attack')
    ? PLAYER.bufferSeconds
    : player.attackBufferSeconds - deltaSeconds;
}

function refreshCoyoteTime(player: Player, deltaSeconds: number): void {
  player.coyoteSeconds = player.isOnGround
    ? PLAYER.coyoteSeconds
    : player.coyoteSeconds - deltaSeconds;
  if (player.isOnGround) {
    player.jumpCount = 0;
  }
}

function jump(game: Game): void {
  const player = game.player;
  player.velocityY = -PLAYER.jumpSpeed;
  player.coyoteSeconds = 0;
  player.jumpBufferSeconds = 0;
  player.jumpCount = 1;
}

function doubleJump(game: Game): void {
  const player = game.player;
  player.velocityY = -PLAYER.jumpSpeed * PLAYER.doubleJumpScale;
  player.jumpBufferSeconds = 0;
  player.jumpCount = MAX_JUMPS;
  game.effects.push({
    kind: 'ring',
    sheet: '',
    firstFrame: 0,
    ageSeconds: 0,
    x: player.x + player.width / 2,
    y: player.y + player.height,
  });
}

function chooseJump(game: Game): JumpAction | null {
  if (game.player.jumpBufferSeconds <= 0 || game.player.hurtSeconds > 0) {
    return null;
  }
  if (game.player.coyoteSeconds > 0) {
    return jump;
  }
  return game.hasDoubleJump && game.player.jumpCount < MAX_JUMPS ? doubleJump : null;
}

function cutJump(player: Player): void {
  const hasBounced = player.attack?.hasBounced === true;
  if (player.velocityY < PLAYER.jumpCutSpeed && !hasBounced) {
    player.velocityY = PLAYER.jumpCutSpeed;
  }
}

export function updateJumping(game: Game, input: Input, deltaSeconds: number): void {
  refreshCoyoteTime(game.player, deltaSeconds);
  chooseJump(game)?.(game);
  if (!isHeld(input, 'jump')) {
    cutJump(game.player);
  }
  game.player.velocityY = Math.min(
    PLAYER.maxFallSpeed,
    game.player.velocityY + PLAYER.gravity * deltaSeconds,
  );
}
