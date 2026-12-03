// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { HEALTH_FRAGMENT_CELL, RELIC_CELL, REST_CELL } from '../../domain/shared/cellKinds';
import type { Game } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import { PICKUP_DRAWERS } from './drawPickups';
import { createSpot } from './tileSpot';

const ORIGIN = { x: 0, y: 0 };
const CELL = { x: 1, y: 1 };

function gameOwning(isOwned: boolean): Game {
  const game = createTestGame();
  update(game.abilities, { hasDash: isOwned, hasWallJump: isOwned });
  return game;
}

function drawStatues(isOwned: boolean): number[] {
  const renderer = createTestRenderer();
  const game = gameOwning(isOwned);
  for (const cell of ['E', 'W']) {
    PICKUP_DRAWERS[cell]?.(renderer, createSpot({ game, camera: ORIGIN, cell: CELL }));
  }
  return [
    vi.mocked(renderer.surface.fillRect).mock.calls.length,
    vi.mocked(renderer.surface.drawImage).mock.calls.length,
  ];
}

describe('줍는 칸 그리기', () => {
  it('유물과 생명 조각은 마름모가 아니라 이미지(보석, 하트)을 그린다', () => {
    const drawn = [RELIC_CELL, HEALTH_FRAGMENT_CELL].map((cell) => {
      const renderer = createTestRenderer();
      PICKUP_DRAWERS[cell]?.(
        renderer,
        createSpot({ game: createTestGame(), camera: ORIGIN, cell: CELL }),
      );
      return [
        vi.mocked(renderer.surface.drawImage).mock.calls.length,
        vi.mocked(renderer.surface.beginPath).mock.calls.length,
      ];
    });
    expect(drawn).toEqual([
      [1, 0],
      [1, 0],
    ]);
  });

  it('봉인은 같은 색 봉인 이미지를 그린다', () => {
    const names = ['&', '%', '$'].map((cell) => {
      const renderer = createTestRenderer();
      PICKUP_DRAWERS[cell]?.(
        renderer,
        createSpot({ game: createTestGame(), camera: ORIGIN, cell: CELL }),
      );
      const call = vi.mocked(renderer.surface.drawImage).mock.calls[0];
      return [...renderer.pictures].find(([, picture]) => picture === call?.[0])?.[0];
    });
    expect(names).toEqual(['items/seal-red', 'items/seal-blue', 'items/seal-gold']);
  });

  it('대시 석상, 벽 점프 석상, 쉼터는 마름모가 아니라 이미지를 그린다', () => {
    const drawn = ['E', 'W', REST_CELL].map((cell) => {
      const renderer = createTestRenderer();
      PICKUP_DRAWERS[cell]?.(
        renderer,
        createSpot({ game: createTestGame(), camera: ORIGIN, cell: CELL }),
      );
      return [
        vi.mocked(renderer.surface.drawImage).mock.calls.length,
        vi.mocked(renderer.surface.beginPath).mock.calls.length,
      ];
    });
    expect(drawn).toEqual([
      [1, 0],
      [1, 0],
      [1, 0],
    ]);
  });

  it('능력 석상은 능력을 얻기 전에만 아우라를 그리고 석상 이미지는 항상 그린다', () => {
    expect([false, true].map(drawStatues)).toEqual([
      [2, 2],
      [0, 2],
    ]);
  });
});
