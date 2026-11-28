import { TILE_SIZE } from '../../domain/shared/constants';
import type { Game, Point } from '../../domain/shared/types';
import { pictureOf, type Renderer, snapToPixel } from './surface';

const CEMETERY_SKY_COLOR = '#000022';
const CEMETERY_GROUND_COLOR = '#04021a';
const CHURCH_WALL_COLOR = '#161633';
const CHURCH_SHADE = 'rgba(10,6,28,0.35)';
const SKY_OFFSET_Y = -4;
const SKY_PARALLAX_Y = 0.02;
const MOUNTAINS = {
  picture: 'backgrounds/cemetery-mountains',
  width: 192,
  height: 179,
  liftPixels: 40,
  parallaxX: 0.12,
  parallaxY: 0.15,
};
const GRAVES = {
  picture: 'backgrounds/cemetery-graves',
  width: 384,
  height: 123,
  liftPixels: 24,
  parallaxX: 0.3,
  parallaxY: 0.35,
};
const CHURCH_PANEL_HEIGHT = 192;
const WALL_PANEL = { sourceX: 176, width: 128 };
const CHURCH_PANELS: readonly { sourceX: number; width: number }[] = [
  { sourceX: 0, width: 160 },
  WALL_PANEL,
  { sourceX: 320, width: 128 },
  WALL_PANEL,
  { sourceX: 464, width: 80 },
  WALL_PANEL,
  { sourceX: 560, width: 64 },
  WALL_PANEL,
];
const CHURCH_PARALLAX_X = 0.5;
const CHURCH_PARALLAX_Y = 0.6;
const CHURCH_FLOOR_ROWS = 3;
const CHURCH_PANEL_SINK = 6;

interface Layer {
  picture: string;
  width: number;
  height: number;
  liftPixels: number;
  parallaxX: number;
  parallaxY: number;
}

interface BackgroundView {
  camera: Point;
  worldCameraX: number;
  heightAboveBottom: number;
  view: Game['view'];
}

interface Strip {
  width: number;
  scrolledPixels: number;
}

function repeatAcross(viewWidth: number, strip: Strip, draw: (x: number) => void): void {
  for (
    let x = -(strip.scrolledPixels % strip.width) - strip.width;
    x < viewWidth;
    x += strip.width
  ) {
    draw(x);
  }
}

function drawLayer(renderer: Renderer, layer: Layer, view: BackgroundView): void {
  const y = snapToPixel(
    renderer,
    view.view.height - layer.height + layer.liftPixels + view.heightAboveBottom * layer.parallaxY,
  );
  const strip = { width: layer.width, scrolledPixels: view.worldCameraX * layer.parallaxX };
  repeatAcross(view.view.width, strip, (x) =>
    renderer.surface.drawImage(pictureOf(renderer, layer.picture), snapToPixel(renderer, x), y),
  );
  fillBelow(renderer, { color: CEMETERY_GROUND_COLOR, top: y + layer.height - 1, view: view.view });
}

function fillBelow(
  renderer: Renderer,
  area: { color: string; top: number; view: Game['view'] },
): void {
  renderer.surface.fillStyle = area.color;
  renderer.surface.fillRect(0, area.top, area.view.width, area.view.height);
}

function drawCemetery(renderer: Renderer, view: BackgroundView): void {
  fillBelow(renderer, { color: CEMETERY_SKY_COLOR, top: 0, view: view.view });
  renderer.surface.drawImage(
    pictureOf(renderer, 'backgrounds/cemetery-sky'),
    0,
    SKY_OFFSET_Y - view.heightAboveBottom * SKY_PARALLAX_Y,
  );
  drawLayer(renderer, MOUNTAINS, view);
  drawLayer(renderer, GRAVES, view);
}

function drawChurchPanels(renderer: Renderer, view: BackgroundView, top: number): void {
  const total = CHURCH_PANELS.reduce((sum, panel) => sum + panel.width, 0);
  const strip = { width: total, scrolledPixels: view.worldCameraX * CHURCH_PARALLAX_X };
  repeatAcross(view.view.width, strip, (x) => drawPanelRow(renderer, { x, y: top }));
}

function drawPanelRow(renderer: Renderer, origin: Point): void {
  let x = origin.x;
  for (const { sourceX, width } of CHURCH_PANELS) {
    renderer.surface.drawImage(
      pictureOf(renderer, 'backgrounds/church-walls'),
      sourceX,
      0,
      width,
      CHURCH_PANEL_HEIGHT,
      snapToPixel(renderer, x),
      origin.y,
      width,
      CHURCH_PANEL_HEIGHT,
    );
    x += width;
  }
}

function drawChurch(renderer: Renderer, view: BackgroundView): void {
  fillBelow(renderer, { color: CHURCH_WALL_COLOR, top: 0, view: view.view });
  const top =
    view.view.height - CHURCH_FLOOR_ROWS * TILE_SIZE + CHURCH_PANEL_SINK - CHURCH_PANEL_HEIGHT;
  drawChurchPanels(
    renderer,
    view,
    snapToPixel(renderer, top + view.heightAboveBottom * CHURCH_PARALLAX_Y),
  );
  renderer.surface.fillStyle = CHURCH_SHADE;
  renderer.surface.fillRect(0, 0, view.view.width, view.view.height);
}

export function drawBackground(renderer: Renderer, game: Game, camera: Point): void {
  const room = game.room;
  const view = {
    camera,
    worldCameraX: camera.x + room.worldColumn * TILE_SIZE,
    heightAboveBottom: room.rows * TILE_SIZE - game.view.height - camera.y,
    view: game.view,
  };
  const draw = room.area === 'cemetery' ? drawCemetery : drawChurch;
  draw(renderer, view);
}
