// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { TILE_SIZE } from '../../domain/shared/constants';
import type { RoomDefinition } from '../../domain/shared/types';
import { drawTiles } from './drawTiles';

const CEMETERY: RoomDefinition = {
  id: 'G',
  name: '묘지',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['P..==.^.', '########', '########', '########'],
};
const CHURCH: RoomDefinition = {
  id: 'H',
  name: '교회',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['P.==.=X.', '########', '########', '########'],
};
const CEMETERY_COLUMNS = 28;
const CHURCH_COLUMNS = 21;
const SPIKES = 120;
const GRASS_TUFT = 88;
const SLAB_TOP_LEFT = 210;
const SLAB_TOP_RIGHT = 212;
const CRACKS = { upperLeft: 151, upperRight: 152, lowerLeft: 172, lowerRight: 173 };
const STONES = { upperLeft: 148, upperRight: 149, lowerLeft: 169, lowerRight: 170 };
const GRASS_VARIANTS = 4;

function tileIds(
  renderer: ReturnType<typeof createTestRenderer>,
  picture: string,
  columns: number,
): number[] {
  return vi
    .mocked(renderer.surface.drawImage)
    .mock.calls.filter((call) => call[0] === renderer.pictures.get(picture))
    .map((call) => Number(call[1]) / TILE_SIZE + (Number(call[2]) / TILE_SIZE) * columns);
}

describe('drawTiles', () => {
  it('묘지는 풀 윗면, 흙, 가시, 풀 다발, 땅속 채움을 그린다', () => {
    const renderer = createTestRenderer();
    drawTiles(renderer, createTestGame([CEMETERY]), { x: 0, y: 0 });
    const ids = tileIds(renderer, 'tiles/cemetery', CEMETERY_COLUMNS);
    expect([
      ids.some((id) => id >= SPIKES && id < SPIKES + 2),
      ids.some((id) => id >= GRASS_TUFT && id < GRASS_TUFT + GRASS_VARIANTS),
      vi.mocked(renderer.surface.fillRect).mock.calls.length > 0,
    ]).toEqual([true, true, true]);
  });

  it('교회는 바닥 판, 발판 끝, 금 간 벽, 벽돌 가장자리를 그린다', () => {
    const renderer = createTestRenderer();
    drawTiles(renderer, createTestGame([CHURCH]), { x: 0, y: 0 });
    const ids = tileIds(renderer, 'tiles/church', CHURCH_COLUMNS);
    expect([
      ids.includes(SLAB_TOP_LEFT),
      ids.includes(SLAB_TOP_RIGHT),
      ids.some((id) => Object.values(CRACKS).includes(id)),
      ids.some((id) => Object.values(STONES).includes(id)),
    ]).toEqual([true, true, true, true]);
  });
});
