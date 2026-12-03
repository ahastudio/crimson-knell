// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { ATTACK, TILE_SIZE } from '../../domain/shared/constants';
import type { Attack, Game } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import { bodyPushPixels } from './bodyClip';
import { drawHero } from './drawHero';

const ACTIVE = (ATTACK.activeFromSeconds + ATTACK.activeUntilSeconds) / 2;
const REACH = 12;
const COLUMNS = { open: 2, nextOpen: 3, besideRightWall: 10, rightWall: 11 };
const BESIDE_LEFT_WALL = { column: 1, row: 3 };
const BLINK = 0.95;

function attackOf(direction: Attack['direction']): Attack {
  return {
    elapsedSeconds: ACTIVE,
    direction,
    hitEnemies: new Set(),
    hasHitWall: false,
    hasBounced: false,
  };
}

function gameNextToWalls(): Game {
  const game = createTestGame();
  standAt({ game, column: BESIDE_LEFT_WALL.column, row: BESIDE_LEFT_WALL.row });
  return game;
}

describe('bodyPushPixels', () => {
  it('몸 끝이 왼쪽 벽에 들어가면 오른쪽으로 밀고 오른쪽 벽이면 왼쪽으로 민다', () => {
    const game = gameNextToWalls();
    const middle = game.player.x + game.player.width / 2;
    const fromLeft = bodyPushPixels(game, { left: middle - REACH, right: middle });
    const fromRight = bodyPushPixels(game, {
      left: TILE_SIZE * COLUMNS.besideRightWall,
      right: TILE_SIZE * COLUMNS.rightWall + 1,
    });
    expect([fromLeft, fromRight]).toEqual([TILE_SIZE - (middle - REACH), -1]);
  });

  it('벽에 닿지 않으면 그리는 위치를 옮기지 않는다', () => {
    const game = gameNextToWalls();
    expect(
      bodyPushPixels(game, {
        left: TILE_SIZE * COLUMNS.open,
        right: TILE_SIZE * COLUMNS.nextOpen,
      }),
    ).toBe(0);
  });
});

describe('drawHero', () => {
  it('빈 칸으로 잘라 몸을 그리고 이미지 상태를 되돌린다', () => {
    const renderer = createTestRenderer();
    drawHero({ renderer, game: gameNextToWalls(), camera: { x: 0, y: 0 } });
    expect([
      vi.mocked(renderer.surface.clip).mock.calls.length,
      vi.mocked(renderer.surface.rect).mock.calls.length > 0,
      vi.mocked(renderer.surface.restore).mock.calls.length,
    ]).toEqual([1, true, 1]);
  });

  it('왼쪽을 보면 뒤집어 그린다', () => {
    const renderer = createTestRenderer();
    const game = gameNextToWalls();
    game.player.facing = -1;
    drawHero({ renderer, game, camera: { x: 0, y: 0 } });
    expect(vi.mocked(renderer.surface.scale).mock.calls).toEqual([[-1, 1]]);
  });

  it('깜빡여 보이지 않는 순간에는 그리지 않는다', () => {
    const renderer = createTestRenderer();
    const game = gameNextToWalls();
    game.player.invincibleSeconds = BLINK;
    drawHero({ renderer, game, camera: { x: 0, y: 0 } });
    expect(vi.mocked(renderer.surface.drawImage).mock.calls.length).toBe(0);
  });

  it('맞는 구간의 공격은 아래 베기, 오른쪽 찌르기, 왼쪽 찌르기 궤적을 그린다', () => {
    const arcs = (['down', 'side', 'side'] as const).map((direction, index) => {
      const renderer = createTestRenderer();
      const game = gameNextToWalls();
      update(game.player, { attack: attackOf(direction), facing: index === 2 ? -1 : 1 });
      drawHero({ renderer, game, camera: { x: 0, y: 0 } });
      return vi.mocked(renderer.surface.ellipse).mock.calls.length;
    });
    expect(arcs).toEqual([1, 1, 1]);
  });

  it('맞는 구간이 아니면 궤적이 없다', () => {
    const renderer = createTestRenderer();
    const game = gameNextToWalls();
    game.player.attack = { ...attackOf('side'), elapsedSeconds: 0 };
    drawHero({ renderer, game, camera: { x: 0, y: 0 } });
    expect(vi.mocked(renderer.surface.ellipse).mock.calls.length).toBe(0);
  });
});
