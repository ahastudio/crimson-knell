import { TILE_SIZE } from '../../domain/shared/constants';
import { itemAt } from '../../domain/shared/itemAt';
import type { Game, Point } from '../../domain/shared/types';
import { drawBackground } from './drawBackground';
import { drawEffects } from './drawEffects';
import { drawEnemies } from './drawEnemies';
import { drawHero } from './drawHero';
import { drawHud } from './drawHud';
import { drawMovers } from './drawMovers';
import { drawProps } from './drawProps';
import { drawSprite } from './drawSprite';
import { drawTiles } from './drawTiles';
import { HERO_FEET_Y, HERO_POSES } from './sprites';
import { type Renderer, snapToPixel } from './surface';

const LOADING_COLOR = '#07041a';
const TITLE_SHADE = 'rgba(8,4,20,0.35)';
const TITLE_SCROLL_SPEED = 12;
const TITLE_HERO_HEIGHT_RATIO = 0.84;
const TITLE_IDLE_FRAMES_PER_SECOND = 7;
const SHAKE_PIXELS = 6;
const SHAKE_RAMP = 5;

function fill({ renderer, game, color }: { renderer: Renderer; game: Game; color: string }): void {
  renderer.surface.fillStyle = color;
  renderer.surface.fillRect(0, 0, game.view.width, game.view.height);
}

function drawTitleBackdrop(renderer: Renderer, game: Game): void {
  const room = game.startRoom;
  const camera = {
    x: (game.timeSeconds * TITLE_SCROLL_SPEED) % (room.columns * TILE_SIZE),
    y: room.rows * TILE_SIZE - game.view.height,
  };
  drawBackground({ renderer, game: { ...game, room }, camera });
  fill({ renderer, game, color: TITLE_SHADE });
  drawTitleHero(renderer, game);
}

function drawTitleHero(renderer: Renderer, game: Game): void {
  const idle = HERO_POSES['hero/idle'];
  const frame = Math.floor(game.timeSeconds * TITLE_IDLE_FRAMES_PER_SECOND) % idle.length;
  const anchor = { x: itemAt(idle, 0).anchorX, y: HERO_FEET_Y };
  drawSprite(renderer, {
    sheet: 'hero/idle',
    frame,
    position: { x: game.view.width / 2, y: game.view.height * TITLE_HERO_HEIGHT_RATIO },
    anchor,
    isMirrored: false,
    isFlashing: false,
  });
}

function shakenCamera(renderer: Renderer, game: Game): Point {
  const strength = SHAKE_PIXELS * Math.min(1, game.screenEffects.shakeSeconds * SHAKE_RAMP);
  const shake = (): number =>
    game.screenEffects.shakeSeconds > 0 ? Math.round((game.random() - 1 / 2) * strength) : 0;
  return {
    x: snapToPixel(renderer, game.camera.x) + shake(),
    y: snapToPixel(renderer, game.camera.y) + shake(),
  };
}

function drawWorld(renderer: Renderer, game: Game): void {
  const camera = shakenCamera(renderer, game);
  drawBackground({ renderer, game, camera });
  drawProps({ renderer, game, camera });
  drawTiles({ renderer, game, camera });
  drawActors({ renderer, game, camera });
}

function drawActors({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  drawMovers({ renderer, game, camera });
  drawEnemies({ renderer, game, camera });
  drawHero({ renderer, game, camera });
  drawEffects({ renderer, game, camera });
}

function drawPlay(renderer: Renderer, game: Game): void {
  drawWorld(renderer, game);
  drawHud(renderer, game);
  if (game.screenEffects.fadeLevel > 0) {
    fill({ renderer, game, color: `rgba(0,0,0,${Math.min(1, game.screenEffects.fadeLevel)})` });
  }
}

const SCENE_DRAWERS: Readonly<Record<Game['scene'], (renderer: Renderer, game: Game) => void>> = {
  loading: (renderer, game) => fill({ renderer, game, color: LOADING_COLOR }),
  title: drawTitleBackdrop,
  play: drawPlay,
  gameover: drawPlay,
};

export function drawFrame(renderer: Renderer, game: Game): void {
  renderer.surface.setTransform(renderer.zoom, 0, 0, renderer.zoom, 0, 0);
  renderer.surface.imageSmoothingEnabled = false;
  SCENE_DRAWERS[game.scene](renderer, game);
}
