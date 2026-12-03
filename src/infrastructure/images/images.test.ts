// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createFakePicture } from '../../../tests/fixtures/surfaceFixtures';
import { loadImage, loadPictures, type PictureSource } from './images';

const NAMES = ['가', '나', '다', '라', '마', '바'];
const MAX_ATTEMPTS = 4;

function sourceWith(loadPicture: PictureSource['loadPicture']): PictureSource {
  return { urlOf: (name) => `${name}.png`, loadPicture, wait: () => Promise.resolve() };
}

describe('loadPictures', () => {
  it('모든 이미지를 받아 이름으로 담고 받은 수를 센다', async () => {
    const progress = { loaded: 0, total: NAMES.length };
    const pictures = await loadPictures({
      names: NAMES,
      source: sourceWith(() => Promise.resolve(createFakePicture())),
      progress,
    });
    expect([pictures.size, progress.loaded]).toEqual([NAMES.length, NAMES.length]);
  });

  it('실패하면 다른 주소로 다시 받는다', async () => {
    const loadPicture = vi
      .fn<PictureSource['loadPicture']>()
      .mockRejectedValueOnce(new Error('끊김'))
      .mockResolvedValue(createFakePicture());
    await loadPictures({
      names: ['가'],
      source: sourceWith(loadPicture),
      progress: { loaded: 0, total: 1 },
    });
    expect(loadPicture.mock.calls.map((call) => call[0])).toEqual(['가.png', '가.png?retry=2']);
  });

  it('네 번 모두 실패하면 알려 준다', async () => {
    const loadPicture = vi.fn<PictureSource['loadPicture']>().mockRejectedValue(new Error('끊김'));
    await expect(
      loadPictures({
        names: ['가'],
        source: sourceWith(loadPicture),
        progress: { loaded: 0, total: 1 },
      }),
    ).rejects.toThrow('이미지를 받지 못했다: 가.png');
    expect(loadPicture).toHaveBeenCalledTimes(MAX_ATTEMPTS);
  });
});

describe('loadImage', () => {
  it('이미지가 읽히면 그 이미지를 돌려준다', async () => {
    const image = document.createElement('img');
    const loading = loadImage('이미지.png', () => image);
    image.dispatchEvent(new Event('load'));
    await expect(loading).resolves.toBe(image);
  });

  it('이미지를 읽지 못하면 알려 준다', async () => {
    const image = document.createElement('img');
    const loading = loadImage('이미지.png', () => image);
    image.dispatchEvent(new Event('error'));
    await expect(loading).rejects.toThrow('이미지를 읽지 못했다: 이미지.png');
  });
});
