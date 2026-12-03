// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import type { Game, RoomDefinition } from '../../domain/shared/types';
import { drawProps } from './drawProps';
import { pictureOf, type Renderer } from './surface';

const ROOM_COLUMNS = 80;
const ROOM: RoomDefinition = {
  id: 'P',
  name: '소품',
  area: 'cemetery',
  worldColumn: 0,
  worldRow: 0,
  map: [`${'P.r...S'.padEnd(ROOM_COLUMNS, '.')}t`, '#'.repeat(ROOM_COLUMNS + 1)],
};

function drawnProps(prepare: (game: Game) => void): Renderer {
  const renderer = createTestRenderer();
  const game = createTestGame([ROOM]);
  prepare(game);
  drawProps({ renderer, game, camera: { x: 0, y: 0 } });
  return renderer;
}

describe('drawProps', () => {
  it('화면 안의 소품만 그리고 석상에는 빛을 두른다', () => {
    const renderer = createTestRenderer();
    drawProps({ renderer, game: createTestGame([ROOM]), camera: { x: 0, y: 0 } });
    const drawn = vi.mocked(renderer.surface.drawImage).mock.calls.map((call) => call[0]);
    expect([
      drawn.includes(pictureOf(renderer, 'props/gravestone-3')),
      drawn.includes(pictureOf(renderer, 'props/dead-tree-1')),
      vi.mocked(renderer.surface.createRadialGradient).mock.calls.length,
    ]).toEqual([true, false, 1]);
  });

  it('이단 점프를 얻은 뒤에는 석상에 빛이 없다', () => {
    const renderer = drawnProps((game) => {
      game.abilities.hasDoubleJump = true;
    });
    expect(vi.mocked(renderer.surface.createRadialGradient).mock.calls.length).toBe(0);
  });

  it('왼쪽 밖으로 나간 소품도 그리지 않는다', () => {
    const renderer = drawnProps((game) => {
      game.room.props = [{ picture: 'props/bush-small', centerX: -100, feetY: 0 }];
      game.room.statue = null;
    });
    expect(vi.mocked(renderer.surface.drawImage).mock.calls.length).toBe(0);
  });
});
