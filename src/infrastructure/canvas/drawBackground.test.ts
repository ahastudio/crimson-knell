// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import type { RoomDefinition } from '../../domain/shared/types';
import { drawBackground } from './drawBackground';

const CHURCH: RoomDefinition = {
  id: 'C',
  name: '예배당',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['P...', '####'],
};
const SWAMP: RoomDefinition = { ...CHURCH, id: 'W', area: 'swamp' };
const CHURCH_PANEL_COUNT = 8;

function drawnPictures(renderer: ReturnType<typeof createTestRenderer>): unknown[] {
  return vi.mocked(renderer.surface.drawImage).mock.calls.map((call) => call[0]);
}

const TINT = 'rgba(80,0,0,0.2)';

describe('drawBackground', () => {
  it('방에 색조가 있으면 배경 위에 그 색을 덮는다', () => {
    const renderer = createTestRenderer();
    drawBackground({
      renderer,
      game: createTestGame([{ ...CHURCH, tint: TINT }]),
      camera: { x: 0, y: 0 },
    });
    expect(renderer.surface.fillStyle).toBe(TINT);
  });

  it('묘지는 하늘, 산, 무덤 언덕을 그린다', () => {
    const renderer = createTestRenderer();
    drawBackground({ renderer, game: createTestGame(), camera: { x: 0, y: 0 } });
    const pictures = drawnPictures(renderer);
    const names = [
      'backgrounds/cemetery-sky',
      'backgrounds/cemetery-mountains',
      'backgrounds/cemetery-graves',
    ];
    expect(names.map((name) => pictures.includes(renderer.pictures.get(name)))).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('교회는 벽 패널을 이어 그리고 어둡게 덮는다', () => {
    const renderer = createTestRenderer();
    drawBackground({ renderer, game: createTestGame([CHURCH]), camera: { x: 0, y: 0 } });
    const panels = drawnPictures(renderer).filter(
      (picture) => picture === renderer.pictures.get('backgrounds/church-walls'),
    );
    expect([
      panels.length % CHURCH_PANEL_COUNT,
      panels.length > 0,
      renderer.surface.fillStyle,
    ]).toEqual([0, true, 'rgba(10,6,28,0.35)']);
  });

  it('늪은 하늘, 가까운 숲, 큰 나무 세 장을 그린다', () => {
    const renderer = createTestRenderer();
    drawBackground({ renderer, game: createTestGame([SWAMP]), camera: { x: 0, y: 0 } });
    const pictures = drawnPictures(renderer);
    const names = ['backgrounds/swamp-sky', 'backgrounds/swamp-mid-1', 'backgrounds/swamp-mid-2'];
    expect(names.map((name) => pictures.includes(renderer.pictures.get(name)))).toEqual([
      true,
      true,
      true,
    ]);
  });
});
