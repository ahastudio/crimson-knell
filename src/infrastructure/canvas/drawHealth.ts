import type { Game, Point } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import type { Renderer } from './surface';

const MASK = {
  left: 8,
  top: 7,
  spacing: 13,
  fullColor: '#f2eef8',
  emptyColor: 'rgba(40,34,60,0.8)',
  outline: '#120c22',
};
const MASK_OUTLINE = {
  start: { x: 5, y: 0 },
  corners: [
    { x: 10, y: 4 },
    { x: 8, y: 12 },
    { x: 2, y: 12 },
    { x: 0, y: 4 },
  ],
};
const MASK_EYES: readonly Point[] = [
  { x: 3, y: 5 },
  { x: 7, y: 5 },
];
const MASK_EYE_SIZE = { width: 1, height: 2 };
function drawFullMask(renderer: Renderer, origin: Point): void {
  drawMask({ renderer, origin, color: MASK.fullColor });
  drawMaskEyes(renderer, origin);
}

function drawEmptyMask(renderer: Renderer, origin: Point): void {
  drawMask({ renderer, origin, color: MASK.emptyColor });
}

function drawMask({
  renderer,
  origin,
  color,
}: {
  renderer: Renderer;
  origin: Point;
  color: string;
}): void {
  const surface = renderer.surface;
  update(surface, {
    fillStyle: color,
    strokeStyle: MASK.outline,
    lineWidth: 1,
  });
  traceMask(renderer, origin);
  paintMask(renderer);
}

function paintMask(renderer: Renderer): void {
  renderer.surface.closePath();
  renderer.surface.fill();
  renderer.surface.stroke();
}

function traceMask(renderer: Renderer, origin: Point): void {
  const surface = renderer.surface;
  surface.beginPath();
  surface.moveTo(origin.x + MASK_OUTLINE.start.x, origin.y + MASK_OUTLINE.start.y);
  for (const corner of MASK_OUTLINE.corners) {
    surface.lineTo(origin.x + corner.x, origin.y + corner.y);
  }
}

function drawMaskEyes(renderer: Renderer, origin: Point): void {
  renderer.surface.fillStyle = MASK.outline;
  for (const eye of MASK_EYES) {
    renderer.surface.fillRect(
      origin.x + eye.x,
      origin.y + eye.y,
      MASK_EYE_SIZE.width,
      MASK_EYE_SIZE.height,
    );
  }
}

export function drawHealth(renderer: Renderer, game: Game): void {
  for (let index = 0; index < game.maxHp; index += 1) {
    const draw = index < game.player.hp ? drawFullMask : drawEmptyMask;
    draw(renderer, { x: MASK.left + index * MASK.spacing, y: MASK.top });
  }
}
