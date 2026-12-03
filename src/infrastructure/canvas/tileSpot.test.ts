// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { TILE_SIZE } from '../../domain/shared/constants';
import { createSpot, visibleSpots } from './tileSpot';

const EXTRA_TILES = 3;

describe('tileSpot', () => {
  it('칸의 화면 위치, 칸, 이웃을 알려 준다', () => {
    const game = createTestGame();
    const spot = createSpot({ game, camera: { x: TILE_SIZE, y: 0 }, cell: { x: 0, y: 1 } });
    expect([
      spot.screen,
      spot.here.cell,
      spot.cellAt({ x: 1, y: 0 }),
      spot.isAirAt({ x: 0, y: 0 }),
      spot.isAirAt({ x: 1, y: 0 }),
    ]).toEqual([{ x: -TILE_SIZE, y: TILE_SIZE }, '#', '.', false, true]);
  });

  it('화면을 덮는 칸을 여유를 두고 모두 고른다', () => {
    const game = createTestGame();
    const spots = visibleSpots(game, { x: 0, y: 0 });
    const columns = Math.ceil(game.view.width / TILE_SIZE) + EXTRA_TILES;
    const rows = Math.ceil(game.view.height / TILE_SIZE) + EXTRA_TILES;
    expect([spots.length, spots[0]?.column, spots[0]?.row]).toEqual([columns * rows, -1, -1]);
  });
});
