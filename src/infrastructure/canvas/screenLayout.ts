import {
  NARROW_SCREEN_MAX_WIDTH,
  NARROW_ZOOM_DIVISOR,
  VIEW_HEIGHT_PIXELS,
} from '../../domain/shared/constants';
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

/**
 * 높이에 맞춘 정수 배율이다. 가로 해상도가 좁은 화면이면 한 단계만(절반으로) 줄여 좌우를 더 보인다.
 */
function chooseZoom(size: { cssWidth: number; pixelHeight: number }): number {
  const byHeight = Math.round(size.pixelHeight / VIEW_HEIGHT_PIXELS);
  const isNarrow = size.cssWidth <= NARROW_SCREEN_MAX_WIDTH;
  return Math.max(1, isNarrow ? Math.round(byHeight / NARROW_ZOOM_DIVISOR) : byHeight);
}

export function computeScreenLayout(size: WindowSize): ScreenLayout {
  const ratio = size.devicePixelRatio > 0 ? size.devicePixelRatio : 1;
  const pixelWidth = Math.round(size.innerWidth * ratio);
  const pixelHeight = Math.round(size.innerHeight * ratio);
  const zoom = chooseZoom({ cssWidth: size.innerWidth, pixelHeight });
  return {
    pixelWidth,
    pixelHeight,
    zoom,
    view: { width: pixelWidth / zoom, height: pixelHeight / zoom },
    cssWidth: size.innerWidth,
    cssHeight: size.innerHeight,
  };
}
