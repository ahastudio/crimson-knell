import { isHeld, isPressed } from '../input/input';
import { PLAYER } from '../shared/constants';
import type { Game, Input, Player } from '../shared/types';
import { update } from '../shared/update';

const MAX_JUMPS = 2;

type JumpAction = (game: Game) => void;

export function updateInputBuffers({
  player,
  input,
  deltaSeconds,
}: {
  player: Player;
  input: Input;
  deltaSeconds: number;
}): void {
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

function startJump(game: Game): void {
  const player = game.player;
  update(player, {
    velocityY: -PLAYER.jumpSpeed,
    coyoteSeconds: 0,
    jumpBufferSeconds: 0,
    jumpCount: 1,
  });
}

function startDoubleJump(game: Game): void {
  const player = game.player;
  update(player, {
    velocityY: -PLAYER.jumpSpeed * PLAYER.doubleJumpScale,
    jumpBufferSeconds: 0,
    jumpCount: MAX_JUMPS,
  });
  game.effects.push({
    kind: 'ring',
    sheet: '',
    firstFrame: 0,
    ageSeconds: 0,
    x: player.x + player.width / 2,
    y: player.y + player.height,
  });
}

const jump = startJump;
const doubleJump = startDoubleJump;

function chooseJump(game: Game): JumpAction | null {
  if (game.player.jumpBufferSeconds <= 0 || game.player.hurtSeconds > 0) {
    return null;
  }
  if (game.player.coyoteSeconds > 0) {
    return jump;
  }
  return game.abilities.hasDoubleJump && game.player.jumpCount < MAX_JUMPS ? doubleJump : null;
}

function cutJump(player: Player): void {
  const hasBounced = player.attack?.hasBounced === true;
  if (player.velocityY < PLAYER.jumpCutSpeed && !hasBounced) {
    player.velocityY = PLAYER.jumpCutSpeed;
  }
}

export function updateJumping({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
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
