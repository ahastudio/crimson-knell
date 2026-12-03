import type { DrawingSurface, Picture } from './canvas';

interface FlashCanvas {
  canvas: Picture;
  surface: DrawingSurface;
}

export interface Renderer {
  surface: DrawingSurface;
  pictures: ReadonlyMap<string, Picture>;
  zoom: number;
  flash: FlashCanvas;
}

export function snapToPixel(renderer: Renderer, value: number): number {
  return Math.round(value * renderer.zoom) / renderer.zoom;
}

export function pictureOf(renderer: Renderer, name: string): Picture {
  const picture = renderer.pictures.get(name);
  if (picture === undefined) {
    throw new Error(`이미지를 불러오지 않았다: ${name}`);
  }
  return picture;
}
