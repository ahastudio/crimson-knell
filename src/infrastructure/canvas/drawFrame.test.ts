// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import type { Game, Scene } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import { drawFrame } from './drawFrame';

const NO_EFFECTS = { hitStopSeconds: 0, shakeSeconds: 0, fadeLevel: 0 };

function drawScene(
  scene: Scene,
  overrides: Partial<Game> = {},
): ReturnType<typeof createTestRenderer> {
  const renderer = createTestRenderer();
  const game = createTestGame();
  update(game, { scene, ...overrides });
  drawFrame(renderer, game);
  return renderer;
}

describe('drawFrame', () => {
  it('배율로 변환을 맞추고 이미지를 부드럽게 하지 않는다', () => {
    const renderer = drawScene('loading');
    expect([
      vi.mocked(renderer.surface.setTransform).mock.calls[0],
      renderer.surface.imageSmoothingEnabled,
    ]).toEqual([[renderer.zoom, 0, 0, renderer.zoom, 0, 0], false]);
  });

  it('로딩은 바탕만 칠하고 타이틀은 묘지 배경과 주인공을 그린다', () => {
    const loading = drawScene('loading');
    const title = drawScene('title');
    expect([
      vi.mocked(loading.surface.drawImage).mock.calls.length,
      vi
        .mocked(title.surface.drawImage)
        .mock.calls.some((call) => call[0] === title.pictures.get('hero/idle')),
    ]).toEqual([0, true]);
  });

  it('플레이와 게임 오버는 세계와 HUD를 그리고, 어둡기가 남으면 덮는다', () => {
    const play = drawScene('play', { screenEffects: { ...NO_EFFECTS, fadeLevel: 1 } });
    const over = drawScene('gameover');
    expect([play.surface.fillStyle, vi.mocked(over.surface.fill).mock.calls.length > 0]).toEqual([
      'rgba(0,0,0,1)',
      true,
    ]);
  });

  it('흔들리는 동안 카메라가 흔들린다', () => {
    const renderer = drawScene('play', {
      screenEffects: { ...NO_EFFECTS, shakeSeconds: 1 },
      random: () => 1,
    });
    const still = drawScene('play');
    expect(vi.mocked(renderer.surface.drawImage).mock.calls[0]?.[2]).not.toEqual(
      vi.mocked(still.surface.drawImage).mock.calls[0]?.[2],
    );
  });
});
