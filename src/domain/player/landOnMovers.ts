import { overlaps } from '../shared/boxes';
import type { Mover, Player } from '../shared/types';
import { update } from '../shared/update';

const ABOVE_TOLERANCE_PIXELS = 0.01;

interface Landing {
  previousBottom: number;
  isDropping: boolean;
}

function isPlatform(mover: Mover): boolean {
  return mover.kind !== 'flame';
}

function isLandingOn({
  player,
  platform,
  landing,
}: {
  player: Player;
  platform: Mover;
  landing: Landing;
}): boolean {
  const bottom = player.y + player.height;
  const isAbove = landing.previousBottom <= platform.y + ABOVE_TOLERANCE_PIXELS;
  const reached = bottom >= platform.y;
  const isOverColumn = overlaps(
    { x: player.x, y: platform.y - 1, width: player.width, height: 2 },
    platform,
  );
  return isAbove && reached && isOverColumn && !landing.isDropping;
}

/**
 * 떨어지는 주인공이 움직이는 발판 윗면을 지났으면 그 위에 세운다. 아래에서는 통과하고 아래 방향키를 누르면 내려간다.
 */
export function landOnMovers({
  movers,
  player,
  landing,
}: {
  movers: readonly Mover[];
  player: Player;
  landing: Landing;
}): void {
  const platform = movers
    .filter(isPlatform)
    .find((found) => isLandingOn({ player, platform: found, landing }));
  if (platform !== undefined) {
    update(player, {
      y: platform.y - player.height,
      velocityY: 0,
      isOnGround: true,
    });
  }
}
