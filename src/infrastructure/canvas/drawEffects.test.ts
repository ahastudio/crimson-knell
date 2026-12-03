// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import type { Effect } from '../../domain/shared/types';
import { drawEffects } from './drawEffects';

const SPARK_DOTS = 6;
const LATE = 5;

function drawEffect(effect: Partial<Effect>): ReturnType<typeof createTestRenderer> {
  const renderer = createTestRenderer();
  const game = createTestGame();
  game.effects.push({
    kind: 'burst',
    sheet: 'effects/flame-burst',
    firstFrame: 0,
    ageSeconds: 0,
    x: 0,
    y: 0,
    ...effect,
  });
  drawEffects({ renderer, game, camera: { x: 0, y: 0 } });
  return renderer;
}

describe('drawEffects', () => {
  it('불꽃 튐은 점 여섯 개, 고리는 타원 하나를 그린다', () => {
    const spark = drawEffect({ kind: 'spark' });
    const ring = drawEffect({ kind: 'ring' });
    expect([
      vi.mocked(spark.surface.fillRect).mock.calls.length,
      vi.mocked(ring.surface.ellipse).mock.calls.length,
    ]).toEqual([SPARK_DOTS, 1]);
  });

  it('처치 불꽃은 칸이 남아 있을 때만 그린다', () => {
    const fresh = drawEffect({});
    const finished = drawEffect({ ageSeconds: LATE });
    const unknown = drawEffect({ sheet: '없는 이미지' });
    expect(
      [fresh, finished, unknown].map(
        (renderer) => vi.mocked(renderer.surface.drawImage).mock.calls.length,
      ),
    ).toEqual([1, 0, 0]);
  });

  it('벽 파편을 작은 사각형으로 그린다', () => {
    const renderer = createTestRenderer();
    const game = createTestGame();
    game.debris.push({ x: 0, y: 0, velocityX: 0, velocityY: 0, ageSeconds: 0 });
    drawEffects({ renderer, game, camera: { x: 0, y: 0 } });
    expect(vi.mocked(renderer.surface.fillRect).mock.calls.length).toBe(1);
  });
});
