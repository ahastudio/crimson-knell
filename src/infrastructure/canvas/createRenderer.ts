import { surfaceOf } from './canvas';
import type { Renderer } from './surface';

export function createRenderer(document: Document, screen: HTMLCanvasElement): Renderer {
  const flashCanvas = document.createElement('canvas');
  return {
    surface: surfaceOf(screen),
    pictures: new Map(),
    zoom: 1,
    flash: { canvas: flashCanvas, surface: surfaceOf(flashCanvas) },
  };
}
