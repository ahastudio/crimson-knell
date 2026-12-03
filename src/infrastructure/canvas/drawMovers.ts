import { TILE_SIZE } from '../../domain/shared/constants';
import type { Game, Mover, Point } from '../../domain/shared/types';
import { drawFireball } from './drawFireball';
import { drawLedgeSegment } from './drawLedgeSegment';
import type { Renderer } from './surface';

interface MoverDraw {
  renderer: Renderer;
  game: Game;
  mover: Mover;
  camera: Point;
}

function drawPlatform({ renderer, game, mover, camera }: MoverDraw): void {
  const count = mover.width / TILE_SIZE;
  for (let index = 0; index < count; index += 1) {
    drawLedgeSegment(renderer, {
      area: game.room.area,
      at: { x: mover.x + index * TILE_SIZE - camera.x, y: mover.y - camera.y },
      index,
      count,
    });
  }
}

function drawFlame({ renderer, game, mover, camera }: MoverDraw): void {
  drawFireball(renderer, {
    center: { x: mover.x + mover.width / 2 - camera.x, y: mover.y + mover.height / 2 - camera.y },
    seconds: game.timeSeconds,
    isMirrored: mover.direction < 0,
  });
}

/**
 * 움직이는 발판은 바위 턱으로, 불덩이 함정은 불덩이로 그린다.
 */
export function drawMovers({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  for (const mover of game.movers) {
    (mover.kind === 'flame' ? drawFlame : drawPlatform)({ renderer, game, mover, camera });
  }
}
