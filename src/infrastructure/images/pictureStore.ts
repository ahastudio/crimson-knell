import type { AssetStore } from '../../application/ports';
import { PICTURE_NAMES, pictureUrl } from '../canvas/sprites';
import type { Renderer } from '../canvas/surface';
import { type LoadingProgress, loadImage, loadPictures, type PictureSource } from './images';

export function createLoadingProgress(): LoadingProgress {
  return { loaded: 0, total: PICTURE_NAMES.length };
}

/**
 * 게임 이미지를 받아 그리기 도구에 넣는 AssetStore Adapter다.
 */
export function createPictureStore(
  document: Document,
  target: { renderer: Renderer; progress: LoadingProgress },
): AssetStore {
  const source: PictureSource = {
    urlOf: pictureUrl,
    loadPicture: (url) => loadImage(url, () => document.createElement('img')),
    wait: (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds)),
  };
  return {
    loadAll: async () => {
      target.renderer.pictures = await loadPictures({
        names: PICTURE_NAMES,
        source,
        progress: target.progress,
      });
    },
  };
}
