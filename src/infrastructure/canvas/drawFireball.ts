import type { Point, Shot } from '../../domain/shared/types';
import { drawSprite } from './drawSprite';
import { loopFrame } from './loopFrame';
import type { Renderer } from './surface';

const FIREBALL_FRAMES_PER_SECOND = 12;
const FIREBALL_ANCHOR = { x: 13, y: 13 };

/**
 * 불덩이 이미지를 가운데 좌표(화면 기준)에 그린다. 시간이 지나면 칸이 돌아간다.
 */
export function drawFireball(
  renderer: Renderer,
  fire: { center: Point; seconds: number; isMirrored: boolean },
): void {
  const pose = loopFrame('effects/fireball', {
    seconds: fire.seconds,
    framesPerSecond: FIREBALL_FRAMES_PER_SECOND,
  });
  drawSprite(renderer, {
    ...pose,
    position: fire.center,
    anchor: FIREBALL_ANCHOR,
    isMirrored: fire.isMirrored,
    isFlashing: false,
  });
}

export function drawShot({
  renderer,
  shot,
  camera,
}: {
  renderer: Renderer;
  shot: Shot;
  camera: Point;
}): void {
  drawFireball(renderer, {
    center: { x: shot.x - camera.x, y: shot.y - camera.y },
    seconds: shot.ageSeconds,
    isMirrored: shot.velocityX < 0,
  });
}
