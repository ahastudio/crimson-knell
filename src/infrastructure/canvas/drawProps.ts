import type { Game, Placement, Point, Prop } from '../../domain/shared/types';
import { pictureOf, type Renderer, snapToPixel } from './surface';

const PROP_SINK_PIXELS = 3;
const STATUE = 'props/gravekeeper-statue';
const GLOW = {
  liftPixels: 40,
  innerRadius: 4,
  outerRadius: 46,
  halfSize: 50,
  topLift: 90,
  size: 100,
  baseAlpha: 0.35,
  pulseAlpha: 0.12,
  pulseRate: 3,
};
const GLOW_COLOR = '190,170,255';

function isVisible(game: Game, span: { left: number; width: number }): boolean {
  return span.left < game.view.width && span.left + span.width > 0;
}

function drawProp(renderer: Renderer, game: Game, placed: { prop: Prop; camera: Point }): void {
  const picture = pictureOf(renderer, placed.prop.picture);
  const left = placed.prop.centerX - picture.width / 2 - placed.camera.x;
  if (isVisible(game, { left, width: picture.width })) {
    renderer.surface.drawImage(
      picture,
      snapToPixel(renderer, left),
      snapToPixel(
        renderer,
        placed.prop.feetY - picture.height + PROP_SINK_PIXELS - placed.camera.y,
      ),
    );
  }
}

function drawGlow(
  renderer: Renderer,
  game: Game,
  placed: { shrine: Placement; camera: Point },
): void {
  const center = {
    x: placed.shrine.centerX - placed.camera.x,
    y: placed.shrine.feetY - GLOW.liftPixels - placed.camera.y,
  };
  const gradient = renderer.surface.createRadialGradient(
    center.x,
    center.y,
    GLOW.innerRadius,
    center.x,
    center.y,
    GLOW.outerRadius,
  );
  gradient.addColorStop(
    0,
    `rgba(${GLOW_COLOR},${GLOW.baseAlpha + Math.sin(game.timeSeconds * GLOW.pulseRate) * GLOW.pulseAlpha})`,
  );
  gradient.addColorStop(1, `rgba(${GLOW_COLOR},0)`);
  fillGlow(renderer, gradient, {
    x: center.x - GLOW.halfSize,
    y: placed.shrine.feetY - GLOW.topLift - placed.camera.y,
  });
}

function fillGlow(renderer: Renderer, gradient: CanvasGradient, topLeft: Point): void {
  renderer.surface.fillStyle = gradient;
  renderer.surface.fillRect(topLeft.x, topLeft.y, GLOW.size, GLOW.size);
}

function drawShrine(
  renderer: Renderer,
  game: Game,
  placed: { shrine: Placement; camera: Point },
): void {
  const picture = pictureOf(renderer, STATUE);
  if (!game.hasDoubleJump) {
    drawGlow(renderer, game, placed);
  }
  const { shrine, camera } = placed;
  renderer.surface.drawImage(
    picture,
    snapToPixel(renderer, shrine.centerX - picture.width / 2 - camera.x),
    snapToPixel(renderer, shrine.feetY - picture.height - camera.y),
  );
}

export function drawProps(renderer: Renderer, game: Game, camera: Point): void {
  for (const prop of game.room.props) {
    drawProp(renderer, game, { prop, camera });
  }
  if (game.room.shrine !== null) {
    drawShrine(renderer, game, { shrine: game.room.shrine, camera });
  }
}
