import { isHeld, isPressed } from '../input/input';
import { PLAYER, WALL_JUMP } from '../shared/constants';
import type { Game, Input, Player } from '../shared/types';
import { update } from '../shared/update';
import { isSolidAt } from '../world/cells';

type Side = -1 | 0 | 1;

function isWallAt(game: Game, offsetX: number): boolean {
  const chestY = game.player.y + game.player.height / 2;
  return isSolidAt(game.room, { x: game.player.x + offsetX, y: chestY });
}

function wallSide(game: Game): Side {
  if (isWallAt(game, -WALL_JUMP.probePixels)) {
    return -1;
  }
  return isWallAt(game, game.player.width + WALL_JUMP.probePixels) ? 1 : 0;
}

function isPressingToward(input: Input, side: Side): boolean {
  return side < 0 ? isHeld(input, 'left') : isHeld(input, 'right');
}

function kickOff(player: Player, side: Side): void {
  update(player, {
    velocityY: -PLAYER.jumpSpeed * WALL_JUMP.jumpScale,
    velocityX: -side * WALL_JUMP.kickSpeed,
    wallLockSeconds: WALL_JUMP.lockSeconds,
    jumpBufferSeconds: 0,
    jumpCount: 1,
  });
}

function slideDown({ player, input, side }: { player: Player; input: Input; side: Side }): void {
  if (isPressingToward(input, side)) {
    player.velocityY = Math.min(player.velocityY, WALL_JUMP.slideSpeed);
  }
}

function tryKickOff(player: Player, side: Side): boolean {
  const canJump = player.jumpBufferSeconds > 0 && player.hurtSeconds <= 0;
  if (canJump) {
    kickOff(player, side);
  }
  return canJump;
}

function cling({ game, input, side }: { game: Game; input: Input; side: Side }): void {
  if (!tryKickOff(game.player, side)) {
    slideDown({ player: game.player, input, side });
  }
}

function canCling({ game, input, side }: { game: Game; input: Input; side: number }): boolean {
  const isAirborne = !game.player.isOnGround && side !== 0;
  return game.abilities.hasWallJump && isAirborne && !isPressed(input, 'dash');
}

/**
 * 벽 점프를 정한다. 공중에서 벽에 붙어 벽 쪽을 누르면 천천히 미끄러지고, 그때 점프를 누르면 벽을 차고 반대쪽 위로 오른다.
 * 점프 판정보다 먼저 불러야 점프 입력을 이 쪽이 먼저 쓴다.
 */
export function updateWallJump({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  const { player } = game;
  player.wallLockSeconds = Math.max(0, player.wallLockSeconds - deltaSeconds);
  const side = wallSide(game);
  if (canCling({ game, input, side })) {
    cling({ game, input, side });
  }
}
