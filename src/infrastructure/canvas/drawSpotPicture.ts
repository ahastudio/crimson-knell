import { TILE_SIZE } from '../../domain/shared/constants';
import { pictureOf, type Renderer, snapToPixel } from './surface';
import type { TileSpot } from './tileSpot';

/**
 * 칸 가운데, 칸 아래쪽에 맞추어 이미지 한 장을 그리는 함수를 만든다. 칸보다 큰 이미지는 위로 솟는다.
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
