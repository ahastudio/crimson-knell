// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { PLAYER } from '../../domain/shared/constants';
import type { Game, RoomDefinition } from '../../domain/shared/types';
import { ROOM_DEFINITIONS } from '../../domain/world/roomDefinitions';
import { drawHud } from './drawHud';
import type { Renderer } from './surface';

const EYES = 2;
const MAP_PARTS = 3;
const BOSS_BAR_PARTS = 2;

function drawnHud(prepare: (game: Game) => void, rooms?: readonly RoomDefinition[]): Renderer {
  const renderer = createTestRenderer();
  const game = createTestGame(rooms);
  prepare(game);
  drawHud(renderer, game);
  return renderer;
}

describe('drawHud', () => {
  it('체력만큼 눈 있는 가면과 나머지 빈 가면, 미니맵을 그린다', () => {
    const renderer = drawnHud((game) => {
      game.player.hp = 2;
    });
    expect([
      vi.mocked(renderer.surface.fill).mock.calls.length,
      vi.mocked(renderer.surface.fillRect).mock.calls.length,
    ]).toEqual([PLAYER.maxHp, 2 * EYES + MAP_PARTS]);
  });

  it('다녀간 방만 미니맵에 그리고 지금 방에만 위치 점을 찍는다', () => {
    const renderer = drawnHud(
      (game) => {
        game.visitedRoomIds.add('B');
        game.player.hp = 0;
      },
      [...ROOM_DEFINITIONS],
    );
    expect(vi.mocked(renderer.surface.fillRect).mock.calls.length).toBe(1 + 2 + 1);
  });

  it('살아 있는 보스가 있으면 보스 체력 막대를 그린다', () => {
    const renderer = drawnHud((game) => {
      game.player.hp = 0;
      addEnemy(game, 'angel');
    });
    expect(vi.mocked(renderer.surface.fillRect).mock.calls.length).toBe(MAP_PARTS + BOSS_BAR_PARTS);
  });
});
