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
const MAP_WINDOW = { width: 96, height: 56 };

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

  it('최대 체력이 늘면 그만큼 가면을 더 그린다', () => {
    const renderer = drawnHud((game) => {
      game.maxHp = PLAYER.maxHp + 1;
    });
    expect(vi.mocked(renderer.surface.fill).mock.calls.length).toBe(PLAYER.maxHp + 1);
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

  it('치트가 켜져 있으면 다녀가지 않은 방도 미니맵에 모두 그린다', () => {
    const renderer = drawnHud(
      (game) => {
        game.isCheating = true;
        game.player.hp = 0;
      },
      [...ROOM_DEFINITIONS],
    );
    expect(vi.mocked(renderer.surface.fillRect).mock.calls.length).toBe(
      1 + ROOM_DEFINITIONS.length + 1,
    );
  });

  it('살아 있는 보스가 있으면 보스 체력 막대를 그린다', () => {
    const renderer = drawnHud((game) => {
      game.player.hp = 0;
      addEnemy({ game, kind: 'angel' });
    });
    expect(vi.mocked(renderer.surface.fillRect).mock.calls.length).toBe(MAP_PARTS + BOSS_BAR_PARTS);
  });

  it('미니맵은 주인공 주변의 일정한 크기 창으로 그리고 창 밖은 잘라 낸다', () => {
    const renderer = drawnHud((game) => {
      game.player.hp = 0;
    });
    expect([
      vi.mocked(renderer.surface.clip).mock.calls.length,
      vi.mocked(renderer.surface.rect).mock.calls[0]?.slice(2),
    ]).toEqual([1, [MAP_WINDOW.width, MAP_WINDOW.height]]);
  });

  it('기억한 쉼터가 있으면 미니맵에 노란 점을 하나 더 찍는다', () => {
    const without = drawnHud((game) => {
      game.player.hp = 0;
    });
    const withRest = drawnHud((game) => {
      game.player.hp = 0;
      game.checkpoint = { room: game.room, placement: game.startPlacement };
    });
    expect(
      vi.mocked(withRest.surface.fillRect).mock.calls.length -
        vi.mocked(without.surface.fillRect).mock.calls.length,
    ).toBe(1);
  });
});
