import type { Point } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import { type Anchor, type SpriteSheet, spriteSheetOf } from './sprites';
import { pictureOf, type Renderer, snapToPixel } from './surface';

export interface SpriteDrawing {
  sheet: string;
  frame: number;
  position: Point;
  anchor: Anchor;
  isMirrored: boolean;
  isFlashing: boolean;
}

function frameSource({
  renderer,
  drawing,
  sheet,
}: {
  renderer: Renderer;
  drawing: SpriteDrawing;
  sheet: SpriteSheet;
}): { image: CanvasImageSource; sourceX: number } {
  const frame = Math.max(0, Math.min(sheet.frameCount - 1, Math.floor(drawing.frame)));
  const image = pictureOf(renderer, drawing.sheet);
  if (!drawing.isFlashing) {
    return { image, sourceX: frame * sheet.frameWidth };
  }
  return {
    image: paintWhite({ renderer, source: { image, sourceX: frame * sheet.frameWidth }, sheet }),
    sourceX: 0,
  };
}

function paintWhite({
  renderer,
  source,
  sheet,
}: {
  renderer: Renderer;
  source: { image: CanvasImageSource; sourceX: number };
  sheet: SpriteSheet;
}): CanvasImageSource {
  const { canvas, surface } = renderer.flash;
  update(canvas, { width: sheet.frameWidth, height: sheet.frameHeight });
  surface.drawImage(
    source.image,
    source.sourceX,
    0,
    sheet.frameWidth,
    sheet.frameHeight,
    0,
    0,
    sheet.frameWidth,
    sheet.frameHeight,
  );
  fillWhiteOverDrawing(surface, sheet);
  return canvas;
}

function fillWhiteOverDrawing(surface: Renderer['surface'], sheet: SpriteSheet): void {
  surface.globalCompositeOperation = 'source-atop';
  surface.fillStyle = '#fff';
  surface.fillRect(0, 0, sheet.frameWidth, sheet.frameHeight);
  surface.globalCompositeOperation = 'source-over';
}

function topLeftOf({
  renderer,
  drawing,
  sheet,
}: {
  renderer: Renderer;
  drawing: SpriteDrawing;
  sheet: SpriteSheet;
}): Point {
  const anchorX = drawing.isMirrored ? sheet.frameWidth - drawing.anchor.x : drawing.anchor.x;
  return {
    x: snapToPixel(renderer, drawing.position.x - anchorX),
    y: snapToPixel(renderer, drawing.position.y - drawing.anchor.y),
  };
}

export function drawSprite(renderer: Renderer, drawing: SpriteDrawing): void {
  const sheet = spriteSheetOf(drawing.sheet);
  const source = frameSource({ renderer, drawing, sheet });
  const topLeft = topLeftOf({ renderer, drawing, sheet });
  const draw = drawing.isMirrored ? drawMirrored : drawPlain;
  draw(renderer, { ...source, topLeft, sheet });
}

interface Placed {
  image: CanvasImageSource;
  sourceX: number;
  topLeft: Point;
  sheet: SpriteSheet;
}

function drawPlain(renderer: Renderer, placed: Placed): void {
  const { image, sourceX, topLeft, sheet } = placed;
  renderer.surface.drawImage(
    image,
    sourceX,
    0,
    sheet.frameWidth,
    sheet.frameHeight,
    topLeft.x,
    topLeft.y,
    sheet.frameWidth,
    sheet.frameHeight,
  );
}

function drawMirrored(renderer: Renderer, placed: Placed): void {
  renderer.surface.save();
  renderer.surface.translate(placed.topLeft.x + placed.sheet.frameWidth, placed.topLeft.y);
  renderer.surface.scale(-1, 1);
  drawPlain(renderer, { ...placed, topLeft: { x: 0, y: 0 } });
  renderer.surface.restore();
}
