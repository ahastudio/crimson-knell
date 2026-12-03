// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import { MOVERS, TILE_SIZE } from '../../domain/shared/constants';
import type { Area, Mover } from '../../domain/shared/types';
import { drawMovers } from './drawMovers';

const CAMERA = { x: 0, y: 0 };
const TOP_Y = 48;
const BODY_Y = TOP_Y + TILE_SIZE;

function mover(kind: Mover['kind']): Mover {
  const isFlame = kind === 'flame';
  return {
    kind,
    axis: 'x',
    x: 32,
    y: 48,
    width: isFlame ? MOVERS.flameSize : MOVERS.platformWidth,
    height: isFlame ? MOVERS.flameSize : MOVERS.platformHeight,
    origin: 32,
    range: 96,
    speed: 40,
    direction: 1,
  };
}

function drawn(kind: Mover['kind'], area: Area = 'cemetery') {
  const renderer = createTestRenderer();
  const game = { ...createTestGame(), movers: [mover(kind)] };
  game.room = { ...game.room, area };
  drawMovers({ renderer, game, camera: CAMERA });
  return { renderer, calls: vi.mocked(renderer.surface.drawImage).mock.calls };
}

describe('drawMovers', () => {
  it('움직이는 발판은 칸 폭마다 윗면 한 장과 몸통 한 장을 발판 위치에 그린다', () => {
    const { calls } = drawn('platformX');
    const columns = MOVERS.platformWidth / TILE_SIZE;
    expect([calls.length, calls.map((call) => Number(call[6]))]).toEqual([
      columns * 2,
      [TOP_Y, BODY_Y, TOP_Y, BODY_Y, TOP_Y, BODY_Y],
    ]);
  });

  it('늪의 움직이는 발판은 칸마다 뿌리 발판 한 장을 그리고 양 끝은 끝 이미지다', () => {
    const { renderer, calls } = drawn('platformX', 'swamp');
    const root = renderer.pictures.get('tiles/swamp-root');
    const columns = MOVERS.platformWidth / TILE_SIZE;
    expect([
      calls.every((call) => call[0] === root),
      calls.map((call) => Number(call[1]) / TILE_SIZE),
    ]).toEqual([true, [0, ...Array(columns - 2).fill(1), 2]]);
  });

  it('불덩이 함정은 불덩이 이미지를 함정 가운데에 그린다', () => {
    const { renderer, calls } = drawn('flame');
    expect([calls.length, calls[0]?.[0] === renderer.pictures.get('effects/fireball')]).toEqual([
      1,
      true,
    ]);
  });
});
