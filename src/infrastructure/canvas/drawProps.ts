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

function drawProp({
  renderer,
  game,
  placed,
}: {
  renderer: Renderer;
  game: Game;
  placed: { prop: Prop; camera: Point };
}): void {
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

function drawGlow({
  renderer,
  game,
  placed,
}: {
  renderer: Renderer;
  game: Game;
  placed: { statue: Placement; camera: Point };
}): void {
  const center = {
    x: placed.statue.centerX - placed.camera.x,
    y: placed.statue.feetY - GLOW.liftPixels - placed.camera.y,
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
  fillGlow({
    renderer,
    gradient,
    topLeft: {
      x: center.x - GLOW.halfSize,
      y: placed.statue.feetY - GLOW.topLift - placed.camera.y,
    },
  });
}

function fillGlow({
  renderer,
  gradient,
  topLeft,
}: {
  renderer: Renderer;
  gradient: CanvasGradient;
  topLeft: Point;
}): void {
  renderer.surface.fillStyle = gradient;
  renderer.surface.fillRect(topLeft.x, topLeft.y, GLOW.size, GLOW.size);
}

function drawStatue({
  renderer,
  game,
  placed,
}: {
  renderer: Renderer;
  game: Game;
  placed: { statue: Placement; camera: Point };
}): void {
  const picture = pictureOf(renderer, STATUE);
  if (!game.abilities.hasDoubleJump) {
    drawGlow({ renderer, game, placed });
  }
  const { statue, camera } = placed;
  renderer.surface.drawImage(
    picture,
    snapToPixel(renderer, statue.centerX - picture.width / 2 - camera.x),
    snapToPixel(renderer, statue.feetY - picture.height - camera.y),
  );
}

export function drawProps({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  for (const prop of game.room.props) {
    drawProp({ renderer, game, placed: { prop, camera } });
  }
  if (game.room.statue !== null) {
    drawStatue({ renderer, game, placed: { statue: game.room.statue, camera } });
  }
}
