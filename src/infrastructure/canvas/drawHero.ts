import { itemAt } from '../../domain/shared/itemAt';
import type { Game, Point } from '../../domain/shared/types';
import { bodyPushPixels, clipToAir } from './bodyClip';
import { drawSlash } from './drawSlash';
import { drawSprite } from './drawSprite';
import { chooseHeroPose, isBlinkedOut, isSlashVisible } from './heroPose';
import { HERO_FEET_Y, HERO_POSES } from './sprites';
import type { Renderer } from './surface';

function drawBody({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  const player = game.player;
  const pose = chooseHeroPose(player);
  const { anchorX, behind, ahead } = itemAt(HERO_POSES[pose.sheet], pose.frame);
  drawPushedBody({
    renderer,
    game,
    body: {
      pose,
      anchorX,
      extents: player.facing < 0 ? [ahead, behind] : [behind, ahead],
      camera,
    },
  });
}

interface BodyDrawing {
  pose: { sheet: string; frame: number };
  anchorX: number;
  extents: readonly [number, number];
  camera: Point;
}

function drawPushedBody({
  renderer,
  game,
  body,
}: {
  renderer: Renderer;
  game: Game;
  body: BodyDrawing;
}): void {
  const middle = game.player.x + game.player.width / 2;
  const push = bodyPushPixels(game, {
    left: middle - body.extents[0],
    right: middle + body.extents[1],
  });
  const position = {
    x: middle + push - body.camera.x,
    y: game.player.y + game.player.height - body.camera.y,
  };
  drawSprite(renderer, {
    ...body.pose,
    position,
    anchor: { x: body.anchorX, y: HERO_FEET_Y },
    isMirrored: game.player.facing < 0,
    isFlashing: false,
  });
  drawSlashWhenVisible({ renderer, game, offset: { x: push - body.camera.x, y: -body.camera.y } });
}

function drawSlashWhenVisible({
  renderer,
  game,
  offset,
}: {
  renderer: Renderer;
  game: Game;
  offset: Point;
}): void {
  const attack = game.player.attack;
  if (attack !== null && isSlashVisible(attack)) {
    drawSlash({ renderer, game, slash: { attack, offset } });
  }
}

function drawClippedBody({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  renderer.surface.save();
  clipToAir({ renderer, game, camera });
  drawBody({ renderer, game, camera });
  renderer.surface.restore();
}

export function drawHero({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  if (!isBlinkedOut(game.player)) {
    drawClippedBody({ renderer, game, camera });
  }
}
