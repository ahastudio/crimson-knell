import { VIEW_HEIGHT_PIXELS } from '../../domain/shared/constants';
import type { View } from '../../domain/shared/types';

interface WindowSize {
  innerWidth: number;
  innerHeight: number;
  devicePixelRatio: number;
}

export interface ScreenLayout {
  pixelWidth: number;
  pixelHeight: number;
  zoom: number;
  view: View;
  cssWidth: number;
  cssHeight: number;
}

export function computeScreenLayout(size: WindowSize): ScreenLayout {
  const ratio = size.devicePixelRatio > 0 ? size.devicePixelRatio : 1;
  const pixelWidth = Math.round(size.innerWidth * ratio);
  const pixelHeight = Math.round(size.innerHeight * ratio);
  const zoom = Math.max(1, Math.round(pixelHeight / VIEW_HEIGHT_PIXELS));
  return {
    pixelWidth,
    pixelHeight,
    zoom,
    view: { width: pixelWidth / zoom, height: pixelHeight / zoom },
    cssWidth: size.innerWidth,
    cssHeight: size.innerHeight,
  };
}
