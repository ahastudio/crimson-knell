import {
  BREAKABLE_CELL,
  EMPTY_CELL,
  GROUND_CELL,
  ONE_WAY_CELL,
  RELIC_CELL,
  SPIKE_CELL,
} from '../../domain/shared/cellKinds';
import { TILE_SIZE } from '../../domain/shared/constants';
import type { Area, Game, Point } from '../../domain/shared/types';
import { GATE_CELL_DRAWERS } from './drawGates';
import { PICKUP_DRAWERS } from './drawPickups';
import type { Renderer } from './surface';
import { ABOVE, BELOW, isEdge, isTop, LEFT, RIGHT, TWO_ABOVE, variant } from './tileNeighbors';
import { blockTile, drawTile, fillCell } from './tilePrimitives';
import { CEMETERY, CHURCH, CRACK, SWAMP, SWAMP_ROOT, type TileSheet } from './tileSheets';
import { type TileSpot, visibleSpots } from './tileSpot';

const SWAMP_VARIANTS = 3;
const GRASS_VARIANTS = 4;
const SPIKE_VARIANTS = 2;
const SLAB_RISE_PIXELS = 8;
export const SLAB_RIGHT_END = 2;

function drawChurchGround(renderer: Renderer, spot: TileSpot): void {
  if (isEdge(spot) && !isTop(spot)) {
    drawTile({
      renderer,
      sheet: CHURCH,
      placement: {
        id: blockTile({ sheet: CHURCH, firstTile: CHURCH.stoneBlock, spot }),
        at: spot.screen,
      },
    });
    return;
  }
  fillCell({ renderer, spot, color: CHURCH.fill });
}

function cemeteryGroundTile(spot: TileSpot): number | null {
  if (isTop(spot)) {
    return CEMETERY.grassTop + variant(spot, GRASS_VARIANTS);
  }
  return isEdge(spot) || spot.isAirAt(TWO_ABOVE)
    ? CEMETERY.dirt + variant(spot, GRASS_VARIANTS)
    : null;
}

function drawCemeteryGround(renderer: Renderer, spot: TileSpot): void {
  const id = cemeteryGroundTile(spot);
  if (id === null) {
    fillCell({ renderer, spot, color: CEMETERY.fill });
    return;
  }
  drawTile({ renderer, sheet: CEMETERY, placement: { id, at: spot.screen } });
}

function swampGroundTile(spot: TileSpot): number | null {
  if (isTop(spot)) {
    return SWAMP.top + variant(spot, SWAMP_VARIANTS);
  }
  return isEdge(spot) || spot.isAirAt(TWO_ABOVE)
    ? SWAMP.dirt + variant(spot, SWAMP_VARIANTS)
    : null;
}

function drawSwampGround(renderer: Renderer, spot: TileSpot): void {
  const id = swampGroundTile(spot);
  if (id === null) {
    fillCell({ renderer, spot, color: SWAMP.fill });
    return;
  }
  drawTile({ renderer, sheet: SWAMP, placement: { id, at: spot.screen } });
}

/**
 * 떠 있는 발판 윗면 아래에 흙 한 겹을 더 그려 허공에 뜬 얇은 줄이 아니라 바위 턱처럼 보이게 한다.
 */
function drawLedgeBody({
  renderer,
  spot,
  body,
}: {
  renderer: Renderer;
  spot: TileSpot;
  body: { sheet: TileSheet; id: number };
}): void {
  if (spot.here.cell === ONE_WAY_CELL && spot.isAirAt({ x: 0, y: 1 })) {
    drawTile({
      renderer,
      sheet: body.sheet,
      placement: {
        id: body.id,
        at: { x: spot.screen.x, y: spot.screen.y + TILE_SIZE },
      },
    });
  }
}

function drawSwampTop(renderer: Renderer, spot: TileSpot): void {
  if (spot.here.cell === ONE_WAY_CELL) {
    drawTile({ renderer, sheet: SWAMP_ROOT, placement: { id: slabEnd(spot), at: spot.screen } });
  }
}

type SpotDrawer = (renderer: Renderer, spot: TileSpot) => void;

const GROUND_DRAWERS: Readonly<Record<Area, SpotDrawer>> = {
  cemetery: drawCemeteryGround,
  church: drawChurchGround,
  swamp: drawSwampGround,
};

/**
 * 금 간 벽으로 둘러싸인 유물은 벽이 무너지기 전까지 보이지 않고 금 간 벽으로 그린다.
 */
function drawRelic(renderer: Renderer, spot: TileSpot): void {
  const isHidden = [LEFT, RIGHT, ABOVE, BELOW].some(
    (offset) => spot.cellAt(offset) === BREAKABLE_CELL,
  );
  const draw = isHidden ? drawCrack : (PICKUP_DRAWERS[RELIC_CELL] as SpotDrawer);
  draw(renderer, spot);
}

function drawCrack(renderer: Renderer, spot: TileSpot): void {
  drawTile({ renderer, sheet: CRACK, placement: { id: 0, at: spot.screen } });
}

const BASE_DRAWERS: Readonly<Partial<Record<string, SpotDrawer>>> = {
  ...PICKUP_DRAWERS,
  [RELIC_CELL]: drawRelic,
  ...GATE_CELL_DRAWERS,
  [GROUND_CELL]: (renderer, spot) => GROUND_DRAWERS[spot.here.area](renderer, spot),
  [BREAKABLE_CELL]: drawCrack,
  [SPIKE_CELL]: (renderer, spot) =>
    drawTile({
      renderer,
      sheet: CEMETERY,
      placement: {
        id: CEMETERY.spikes + variant(spot, SPIKE_VARIANTS),
        at: spot.screen,
      },
    }),
};

function slabEnd(spot: TileSpot): number {
  const isOpenLeft = spot.isAirAt(LEFT) && spot.cellAt(LEFT) !== ONE_WAY_CELL;
  const isOpenRight = spot.isAirAt(RIGHT) && spot.cellAt(RIGHT) !== ONE_WAY_CELL;
  if (isOpenLeft) {
    return 0;
  }
  return isOpenRight ? SLAB_RIGHT_END : 1;
}

function drawChurchSlab(renderer: Renderer, spot: TileSpot): void {
  const end = slabEnd(spot);
  drawTile({
    renderer,
    sheet: CHURCH,
    placement: {
      id: CHURCH.slabTop + end,
      at: { x: spot.screen.x, y: spot.screen.y - SLAB_RISE_PIXELS },
    },
  });
  drawTile({
    renderer,
    sheet: CHURCH,
    placement: {
      id: CHURCH.slabMiddle + end,
      at: { x: spot.screen.x, y: spot.screen.y + SLAB_RISE_PIXELS },
    },
  });
  if (spot.here.cell !== ONE_WAY_CELL) {
    drawTile({
      renderer,
      sheet: CHURCH,
      placement: {
        id: CHURCH.slabBottom + end,
        at: { x: spot.screen.x, y: spot.screen.y + TILE_SIZE + SLAB_RISE_PIXELS },
      },
    });
  }
}

function drawCemeteryGrass(renderer: Renderer, spot: TileSpot): void {
  if (spot.here.cell === ONE_WAY_CELL) {
    drawTile({
      renderer,
      sheet: CEMETERY,
      placement: {
        id: CEMETERY.grassTop + variant(spot, GRASS_VARIANTS),
        at: spot.screen,
      },
    });
  }
  drawLedgeBody({
    renderer,
    spot,
    body: {
      sheet: CEMETERY,
      id: CEMETERY.dirt + variant(spot, GRASS_VARIANTS),
    },
  });
  if (spot.cellAt(ABOVE) === EMPTY_CELL) {
    drawTile({
      renderer,
      sheet: CEMETERY,
      placement: {
        id: CEMETERY.grassTuft + variant(spot, GRASS_VARIANTS),
        at: { x: spot.screen.x, y: spot.screen.y - TILE_SIZE },
      },
    });
  }
}

const TOP_DRAWERS: Readonly<Record<Area, SpotDrawer>> = {
  cemetery: drawCemeteryGrass,
  church: drawChurchSlab,
  swamp: drawSwampTop,
};

function hasTopSurface(spot: TileSpot): boolean {
  return spot.here.cell === ONE_WAY_CELL || (spot.here.cell === GROUND_CELL && isTop(spot));
}

function drawTop(renderer: Renderer, spot: TileSpot): void {
  if (hasTopSurface(spot)) {
    TOP_DRAWERS[spot.here.area](renderer, spot);
  }
}

export function drawTiles({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  const spots = visibleSpots(game, camera);
  for (const spot of spots) {
    BASE_DRAWERS[spot.here.cell]?.(renderer, spot);
  }
  for (const spot of spots) {
    drawTop(renderer, spot);
  }
}
