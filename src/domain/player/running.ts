import { isHeld } from '../input/input';
import { PLAYER } from '../shared/constants';
import type { Input, Player } from '../shared/types';

interface RunStep {
  direction: number;
  deltaSeconds: number;
}

function runDirection(player: Player, input: Input): number {
  if (player.hurtSeconds > 0 || player.wallLockSeconds > 0) {
    return 0;
  }
  return Number(isHeld(input, 'right')) - Number(isHeld(input, 'left'));
}

function accelerate(player: Player, step: RunStep): void {
  const { direction, deltaSeconds } = step;
  const isTurning = Math.sign(player.velocityX) !== direction;
  player.velocityX +=
    direction * (PLAYER.acceleration + (isTurning ? PLAYER.friction : 0)) * deltaSeconds;
  if (player.attack === null) {
    player.facing = direction > 0 ? 1 : -1;
  }
}

function slowDown(player: Player, deltaSeconds: number): void {
  const friction = PLAYER.friction * deltaSeconds;
  const isStopping = Math.abs(player.velocityX) <= friction;
  player.velocityX = isStopping ? 0 : player.velocityX - Math.sign(player.velocityX) * friction;
}

function limitSpeed(player: Player, direction: number): void {
  const isCoasting = direction === 0 && Math.abs(player.velocityX) > PLAYER.runSpeed;
  const limit = isCoasting ? Math.abs(player.velocityX) : PLAYER.runSpeed;
  player.velocityX = Math.max(-limit, Math.min(limit, player.velocityX));
}

function applyDirection(player: Player, step: RunStep): void {
  if (step.direction !== 0) {
    accelerate(player, step);
    return;
  }
  if (player.hurtSeconds <= 0 && player.wallLockSeconds <= 0) {
    slowDown(player, step.deltaSeconds);
  }
}

export function updateRunning({
  player,
  input,
  deltaSeconds,
}: {
  player: Player;
  input: Input;
  deltaSeconds: number;
}): void {
  const step = { direction: runDirection(player, input), deltaSeconds };
  applyDirection(player, step);
  limitSpeed(player, step.direction);
}
