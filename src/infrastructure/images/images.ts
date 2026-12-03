import type { Picture } from '../canvas/canvas';

const PARALLEL_DOWNLOADS = 4;
const MAX_ATTEMPTS = 4;
const RETRY_DELAY_MILLISECONDS = 150;

type LoadPicture = (url: string) => Promise<Picture>;

export interface LoadingProgress {
  loaded: number;
  total: number;
}

export interface PictureSource {
  urlOf: (name: string) => string;
  loadPicture: LoadPicture;
  wait: (milliseconds: number) => Promise<void>;
}

function attemptUrl(url: string, attempt: number): string {
  return attempt === 1 ? url : `${url}?retry=${String(attempt)}`;
}

async function loadWithRetry({
  source,
  url,
  attempt,
}: {
  source: PictureSource;
  url: string;
  attempt: number;
}): Promise<Picture> {
  try {
    return await source.loadPicture(attemptUrl(url, attempt));
  } catch (error) {
    return retryOrFail(source, { url, attempt, error });
  }
}

async function retryOrFail(
  source: PictureSource,
  failure: { url: string; attempt: number; error: unknown },
): Promise<Picture> {
  if (failure.attempt >= MAX_ATTEMPTS) {
    throw new Error(`이미지를 받지 못했다: ${failure.url}`, { cause: failure.error });
  }
  await source.wait(RETRY_DELAY_MILLISECONDS);
  return loadWithRetry({ source, url: failure.url, attempt: failure.attempt + 1 });
}

interface Downloads {
  source: PictureSource;
  pictures: Map<string, Picture>;
  progress: LoadingProgress;
}

async function downloadQueue(queue: string[], downloads: Downloads): Promise<void> {
  for (let name = queue.shift(); name !== undefined; name = queue.shift()) {
    downloads.pictures.set(
      name,
      await loadWithRetry({
        source: downloads.source,
        url: downloads.source.urlOf(name),
        attempt: 1,
      }),
    );
    downloads.progress.loaded += 1;
  }
}

/**
 * 이미지를 4개씩 나눠 받는다. 작은 정적 서버가 한꺼번에 많은 요청을 받으면 연결을 끊기 때문이고, 실패하면 다시 받는다.
 */
export async function loadPictures({
  names,
  source,
  progress,
}: {
  names: readonly string[];
  source: PictureSource;
  progress: LoadingProgress;
}): Promise<Map<string, Picture>> {
  const queue = [...names];
  const downloads = { source, pictures: new Map<string, Picture>(), progress };
  await Promise.all(
    Array.from({ length: PARALLEL_DOWNLOADS }, () => downloadQueue(queue, downloads)),
  );
  return downloads.pictures;
}

export function loadImage(url: string, createImage: () => HTMLImageElement): Promise<Picture> {
  return new Promise((resolve, reject) => {
    const image = createImage();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', () => reject(new Error(`이미지를 읽지 못했다: ${url}`)));
    image.src = url;
  });
}
