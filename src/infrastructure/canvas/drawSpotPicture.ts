import { TILE_SIZE } from '../../domain/shared/constants';
import { pictureOf, type Renderer, snapToPixel } from './surface';
import type { TileSpot } from './tileSpot';

/**
 * 칸 아래쪽 가운데에 맞춘 이미지 그리기 함수를 만든다.
 */
export function drawSpotPicture(name: string): (renderer: Renderer, spot: TileSpot) => void {
  return (renderer, spot) => {
    const picture = pictureOf(renderer, name);
    renderer.surface.drawImage(
      picture,
      snapToPixel(renderer, spot.screen.x + (TILE_SIZE - picture.width) / 2),
      snapToPixel(renderer, spot.screen.y + TILE_SIZE - picture.height),
    );
  };
}
