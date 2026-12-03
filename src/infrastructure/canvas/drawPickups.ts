import {
  ABILITY_STATUES,
  HEALTH_FRAGMENT_CELL,
  RELIC_CELL,
  REST_CELL,
  SEAL_CELLS,
  type StatueAbility,
} from '../../domain/shared/cellKinds';
import { TILE_SIZE } from '../../domain/shared/constants';
import { drawSpotPicture } from './drawSpotPicture';
import { pictureOf, type Renderer, snapToPixel } from './surface';
import type { TileSpot } from './tileSpot';

const STATUE_GLOW = {
  lift: 40,
  innerRadius: 4,
  outerRadius: 56,
  size: 100,
  baseAlpha: 0.55,
  pulseAlpha: 0.15,
  pulseRate: 3,
};

interface StatueLook {
  picture: string;
  glowColor: string;
}

const STATUE_LOOKS: Readonly<Record<StatueAbility, StatueLook>> = {
  hasDash: { picture: 'items/statue-dash', glowColor: '255,90,110' },
  hasWallJump: { picture: 'items/statue-wall-jump', glowColor: '110,170,255' },
};

function statueGlowGradient({
  renderer,
  spot,
  color,
}: {
  renderer: Renderer;
  spot: TileSpot;
  color: string;
}): CanvasGradient {
  const center = glowCenter(spot);
  const gradient = renderer.surface.createRadialGradient(
    center.x,
    center.y,
    STATUE_GLOW.innerRadius,
    center.x,
    center.y,
    STATUE_GLOW.outerRadius,
  );
  gradient.addColorStop(0, `rgba(${color},${glowAlpha(spot)})`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  return gradient;
}

function glowAlpha(spot: TileSpot): number {
  return (
    STATUE_GLOW.baseAlpha +
    Math.sin(spot.game.timeSeconds * STATUE_GLOW.pulseRate) * STATUE_GLOW.pulseAlpha
  );
}

function glowCenter(spot: TileSpot): { x: number; y: number } {
  return { x: spot.screen.x + TILE_SIZE / 2, y: spot.screen.y + TILE_SIZE - STATUE_GLOW.lift };
}

function drawStatueGlow({
  renderer,
  spot,
  color,
}: {
  renderer: Renderer;
  spot: TileSpot;
  color: string;
}): void {
  const center = glowCenter(spot);
  renderer.surface.fillStyle = statueGlowGradient({ renderer, spot, color });
  renderer.surface.fillRect(
    center.x - STATUE_GLOW.size / 2,
    center.y - STATUE_GLOW.size / 2,
    STATUE_GLOW.size,
    STATUE_GLOW.size,
  );
}

/**
 * 능력 석상은 능력을 얻은 뒤에도 남고, 얻기 전에만 아우라가 있다.
 */
function drawAbilityStatue({
  ability,
  look,
}: {
  ability: StatueAbility;
  look: StatueLook;
}): (renderer: Renderer, spot: TileSpot) => void {
  const drawStatue = drawSpotPicture(look.picture);
  return (renderer, spot) => {
    if (!spot.game.abilities[ability]) {
      drawStatueGlow({ renderer, spot, color: look.glowColor });
    }
    drawStatue(renderer, spot);
  };
}

const RELIC_PICTURE = 'items/relic-gem';
const FRAGMENT_PICTURE = 'items/health-heart';

function drawIcon({
  renderer,
  spot,
  name,
}: {
  renderer: Renderer;
  spot: TileSpot;
  name: string;
}): void {
  const picture = pictureOf(renderer, name);
  renderer.surface.drawImage(
    picture,
    snapToPixel(renderer, spot.screen.x + (TILE_SIZE - picture.width) / 2),
    snapToPixel(renderer, spot.screen.y + (TILE_SIZE - picture.height) / 2),
  );
}

const STATUE_DRAWERS = [...ABILITY_STATUES].map(
  ([cell, ability]) => [cell, drawAbilityStatue({ ability, look: STATUE_LOOKS[ability] })] as const,
);
const SEAL_DRAWERS = [...SEAL_CELLS].map(
  ([cell, kind]) => [cell, drawSpotPicture(`items/seal-${kind}`)] as const,
);

/**
 * 유물, 생명 조각, 능력 석상, 쉼터 램프, 봉인 칸을 이미지로 그린다.
 */
export const PICKUP_DRAWERS: Readonly<
  Record<string, (renderer: Renderer, spot: TileSpot) => void>
> = {
  [RELIC_CELL]: (renderer, spot) => drawIcon({ renderer, spot, name: RELIC_PICTURE }),
  [HEALTH_FRAGMENT_CELL]: (renderer, spot) => drawIcon({ renderer, spot, name: FRAGMENT_PICTURE }),
  ...Object.fromEntries(STATUE_DRAWERS),
  [REST_CELL]: drawSpotPicture('items/rest-lamp'),
  ...Object.fromEntries(SEAL_DRAWERS),
};
