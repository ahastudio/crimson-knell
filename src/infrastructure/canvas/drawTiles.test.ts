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
const SWAMP: RoomDefinition = {
  id: 'W',
  name: '늪',
  area: 'swamp',
  worldColumn: 0,
  worldRow: 0,
  map: ['P..==.^.', '########', '########', '########'],
};
const FLOATING = (area: 'cemetery' | 'swamp'): RoomDefinition => ({
  id: 'F',
  name: '떠 있는 발판',
  area,
  worldColumn: 0,
  worldRow: 0,
  map: ['P......', '..==...', '.......', '.......', '#######', '#######'],
});
const HIDDEN_RELIC: RoomDefinition = {
  id: 'V',
  name: '밀실',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: ['P.....', '.Xo...', '######', '######'],
};
const OPEN_RELIC: RoomDefinition = {
  ...HIDDEN_RELIC,
  map: ['P.....', '..o...', '######', '######'],
};
const SWAMP_COLUMNS = 21;
const SWAMP_ROOT_COLUMNS = 3;
const SWAMP_TOP = 3;
const SWAMP_DIRT = 24;
const SWAMP_VARIANTS = 3;
const CEMETERY_COLUMNS = 28;
const CHURCH_COLUMNS = 21;
const SPIKES = 120;
const GRASS_TUFT = 88;
const SLAB_TOP_LEFT = 210;
const SLAB_TOP_RIGHT = 212;
const STONES = { upperLeft: 148, upperRight: 149, lowerLeft: 169, lowerRight: 170 };
const GRASS_VARIANTS = 4;
const CEMETERY_DIRT = 144;
const GRASS_TOP = 116;

function tileIds({
  renderer,
  picture,
  columns,
}: {
  renderer: ReturnType<typeof createTestRenderer>;
  picture: string;
  columns: number;
}): number[] {
  return vi
    .mocked(renderer.surface.drawImage)
    .mock.calls.filter((call) => call[0] === renderer.pictures.get(picture))
    .map((call) => Number(call[1]) / TILE_SIZE + (Number(call[2]) / TILE_SIZE) * columns);
}

const PLATFORM_COLUMN = 2;
const idOf = (call: unknown[], columns: number): number =>
  Number(call[1]) / TILE_SIZE + (Number(call[2]) / TILE_SIZE) * columns;

/**
 * 떠 있는 발판 첫 칸의 윗면 이미지(번호가 top 범위)을 찾고, 그 바로 아래 칸에 그려진 이미지의 번호를 돌려준다.
 */
function drawnBelowPlatform(
  area: 'cemetery' | 'swamp',
  sheet: { picture: string; columns: number; top: number },
): number[] {
  const renderer = createTestRenderer();
  drawTiles({ renderer, game: createTestGame([FLOATING(area)]), camera: { x: 0, y: 0 } });
  const column = vi
    .mocked(renderer.surface.drawImage)
    .mock.calls.filter(
      (call) =>
        call[0] === renderer.pictures.get(sheet.picture) &&
        Number(call[5]) === PLATFORM_COLUMN * TILE_SIZE,
    );
  const top = column.find((call) => {
    const id = idOf(call, sheet.columns);
    return id >= sheet.top && id < sheet.top + GRASS_VARIANTS;
  });
  return column
    .filter((call) => Number(call[6]) === Number(top?.[6]) + TILE_SIZE)
    .map((call) => idOf(call, sheet.columns));
}

describe('떠 있는 발판의 몸통', () => {
  it('묘지의 떠 있는 발판은 풀 윗면 아래에 흙 몸통을 그린다', () => {
    const ids = drawnBelowPlatform('cemetery', {
      picture: 'tiles/cemetery',
      columns: CEMETERY_COLUMNS,
      top: GRASS_TOP,
    });
    expect(
      ids.length > 0 &&
        ids.every((id) => id >= CEMETERY_DIRT && id < CEMETERY_DIRT + GRASS_VARIANTS),
    ).toBe(true);
  });

  it('늪의 떠 있는 발판은 뿌리 발판 이미지로 그린다', () => {
    const renderer = createTestRenderer();
    drawTiles({ renderer, game: createTestGame([FLOATING('swamp')]), camera: { x: 0, y: 0 } });
    const ids = tileIds({ renderer, picture: 'tiles/swamp-root', columns: SWAMP_ROOT_COLUMNS });
    expect(ids.length > 0 && ids.every((id) => id < SWAMP_ROOT_COLUMNS)).toBe(true);
  });
});

describe('drawTiles', () => {
  it('묘지는 풀 윗면, 흙, 가시, 풀 다발, 땅속 채움을 그린다', () => {
    const renderer = createTestRenderer();
    drawTiles({ renderer, game: createTestGame([CEMETERY]), camera: { x: 0, y: 0 } });
    const ids = tileIds({ renderer, picture: 'tiles/cemetery', columns: CEMETERY_COLUMNS });
    expect([
      ids.some((id) => id >= SPIKES && id < SPIKES + 2),
      ids.some((id) => id >= GRASS_TUFT && id < GRASS_TUFT + GRASS_VARIANTS),
      vi.mocked(renderer.surface.fillRect).mock.calls.length > 0,
    ]).toEqual([true, true, true]);
  });

  it('금 간 벽에 둘러싸인 유물은 보석 대신 금 간 벽을 그리고 열린 유물은 보석을 그린다', () => {
    const counts = [HIDDEN_RELIC, OPEN_RELIC].map((room) => {
      const renderer = createTestRenderer();
      drawTiles({ renderer, game: createTestGame([room]), camera: { x: 0, y: 0 } });
      const calls = vi.mocked(renderer.surface.drawImage).mock.calls;
      return [
        calls.filter((call) => call[0] === renderer.pictures.get('items/relic-gem')).length,
        calls.filter((call) => call[0] === renderer.pictures.get('items/crack')).length,
      ];
    });
    expect(counts).toEqual([
      [0, 2],
      [1, 0],
    ]);
  });

  it('교회는 바닥 판, 발판 끝, 금 간 벽, 벽돌 가장자리를 그린다', () => {
    const renderer = createTestRenderer();
    drawTiles({ renderer, game: createTestGame([CHURCH]), camera: { x: 0, y: 0 } });
    const ids = tileIds({ renderer, picture: 'tiles/church', columns: CHURCH_COLUMNS });
    expect([
      ids.includes(SLAB_TOP_LEFT),
      ids.includes(SLAB_TOP_RIGHT),
      vi
        .mocked(renderer.surface.drawImage)
        .mock.calls.some((call) => call[0] === renderer.pictures.get('items/crack')),
      ids.some((id) => Object.values(STONES).includes(id)),
    ]).toEqual([true, true, true, true]);
  });

  it('늪은 늪 칸 이미지의 흙 윗면과 흙 가장자리를 그리고 묘지 풀은 그리지 않는다', () => {
    const renderer = createTestRenderer();
    drawTiles({ renderer, game: createTestGame([SWAMP]), camera: { x: 0, y: 0 } });
    const ids = tileIds({ renderer, picture: 'tiles/swamp', columns: SWAMP_COLUMNS });
    const grass = tileIds({
      renderer,
      picture: 'tiles/cemetery',
      columns: CEMETERY_COLUMNS,
    }).filter((id) => id >= GRASS_TUFT && id < GRASS_TUFT + GRASS_VARIANTS);
    expect([
      ids.some((id) => id >= SWAMP_TOP && id < SWAMP_TOP + SWAMP_VARIANTS),
      ids.some((id) => id >= SWAMP_DIRT && id < SWAMP_DIRT + SWAMP_VARIANTS),
      grass.length,
    ]).toEqual([true, true, 0]);
  });
});
