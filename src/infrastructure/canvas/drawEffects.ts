import { EFFECTS } from '../../domain/shared/constants';
import type { Effect, Game, Point } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import { drawSprite } from './drawSprite';
import { SPRITE_SHEETS } from './sprites';
import type { Renderer } from './surface';

interface EffectDraw {
  renderer: Renderer;
  effect: Effect;
  camera: Point;
}

const SPARK = { count: 6, startRadius: 4, speed: 60, size: 2, fadeRate: 4, color: '255,240,200' };
const RING = {
  radiusX: 6,
  radiusY: 2,
  growX: 50,
  growY: 10,
  alpha: 0.8,
  fadeRate: 3,
  color: '230,220,255',
};
const BURST_SINK_PIXELS = 4;
const DEBRIS = { color: '#8a7a9e', size: 3 };
const FULL_TURN = Math.PI * 2;

function drawSpark({ renderer, effect, camera }: EffectDraw): void {
  renderer.surface.fillStyle = `rgba(${SPARK.color},${1 - effect.ageSeconds * SPARK.fadeRate})`;
  const distance = SPARK.startRadius + effect.ageSeconds * SPARK.speed;
  for (let index = 0; index < SPARK.count; index += 1) {
    const angle = (index * FULL_TURN) / SPARK.count;
    renderer.surface.fillRect(
      Math.round(effect.x + Math.cos(angle) * distance - camera.x),
      Math.round(effect.y + Math.sin(angle) * distance - camera.y),
      SPARK.size,
      SPARK.size,
    );
  }
}

function drawRing({ renderer, effect, camera }: EffectDraw): void {
  const surface = renderer.surface;
  update(surface, {
    strokeStyle: `rgba(${RING.color},${Math.max(0, RING.alpha - effect.ageSeconds * RING.fadeRate)})`,
    lineWidth: 1,
  });
  surface.beginPath();
  surface.ellipse(
    effect.x - camera.x,
    effect.y - camera.y,
    RING.radiusX + effect.ageSeconds * RING.growX,
    RING.radiusY + effect.ageSeconds * RING.growY,
    0,
    0,
    FULL_TURN,
  );
  surface.stroke();
}

function drawBurst({ renderer, effect, camera }: EffectDraw): void {
  const sheet = SPRITE_SHEETS[effect.sheet];
  const frame = effect.firstFrame + Math.floor(effect.ageSeconds * EFFECTS.burstFramesPerSecond);
  if (sheet !== undefined && frame < sheet.frameCount) {
    const anchor = { x: sheet.frameWidth / 2, y: sheet.frameHeight - BURST_SINK_PIXELS };
    drawSprite(renderer, {
      sheet: effect.sheet,
      frame,
      position: { x: effect.x - camera.x, y: effect.y - camera.y },
      anchor,
      isMirrored: false,
      isFlashing: false,
    });
  }
}

const EFFECT_DRAWERS: Readonly<Record<Effect['kind'], (draw: EffectDraw) => void>> = {
  spark: drawSpark,
  ring: drawRing,
  burst: drawBurst,
};

export function drawEffects({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  for (const effect of game.effects) {
    EFFECT_DRAWERS[effect.kind]({ renderer, effect, camera });
  }
  renderer.surface.fillStyle = DEBRIS.color;
  for (const piece of game.debris) {
    renderer.surface.fillRect(
      Math.round(piece.x - camera.x),
      Math.round(piece.y - camera.y),
      DEBRIS.size,
      DEBRIS.size,
    );
  }
}
