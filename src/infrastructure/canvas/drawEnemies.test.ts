// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { createTestRenderer } from '../../../tests/fixtures/surfaceFixtures';
import type { Enemy, EnemyKind, Game } from '../../domain/shared/types';
import { drawEnemies } from './drawEnemies';
import { SPRITE_SHEETS } from './sprites';
import type { Renderer } from './surface';

interface Drawn {
  sheet: string;
  frame: number;
  isMirrored: boolean;
  isFlashing: boolean;
}

const SWOOP_SECONDS = 0.15;
const CAST_SECONDS = 0.25;
const WIZARD_CAST_FRAMES_PER_SECOND = 12;

function sourceCall(renderer: Renderer, isFlashing: boolean): unknown[] {
  const surface = isFlashing ? renderer.flash.surface : renderer.surface;
  return vi.mocked(surface.drawImage).mock.calls[0] ?? [];
}

function sheetNameOf(renderer: Renderer, picture: unknown): string {
  const named = [...renderer.pictures.entries()].find(([, candidate]) => candidate === picture);
  return named?.[0] ?? '';
}

function drawOne(kind: EnemyKind, overrides: Partial<Enemy>): Drawn {
  const renderer = drawnRenderer((game) => addEnemy({ game, kind, overrides }));
  const isFlashing =
    vi.mocked(renderer.surface.drawImage).mock.calls[0]?.[0] === renderer.flash.canvas;
  const source = sourceCall(renderer, isFlashing);
  const sheet = sheetNameOf(renderer, source[0]);
  return {
    sheet,
    frame: Number(source[1]) / (SPRITE_SHEETS[sheet]?.frameWidth ?? 1),
    isMirrored: vi.mocked(renderer.surface.scale).mock.calls.length > 0,
    isFlashing,
  };
}

function drawnRenderer(prepare: (game: Game) => void): Renderer {
  const renderer = createTestRenderer();
  const game = createTestGame();
  prepare(game);
  drawEnemies({ renderer, game, camera: { x: 0, y: 0 } });
  return renderer;
}

describe('drawEnemies 적 이미지', () => {
  it('해골은 숨으면 일어나기 첫 칸, 일어나는 중이면 일어나기, 걸으면 걷기 이미지다', () => {
    const shown = [
      drawOne('skeleton', {}),
      drawOne('skeleton', { state: 'rise', stateSeconds: 0.25 }),
      drawOne('skeleton', { state: 'walk' }),
    ];
    expect(shown.map((drawn) => [drawn.sheet, drawn.frame])).toEqual([
      ['enemies/skeleton-rise', 0],
      ['enemies/skeleton-rise', 2],
      ['enemies/skeleton-walk', 0],
    ]);
  });

  it('마법사는 쉬면 서 있는 이미지, 불을 모으면 모으는 이미지다', () => {
    const shown = [
      drawOne('wizard', {}),
      drawOne('wizard', { state: 'cast', stateSeconds: CAST_SECONDS }),
    ];
    expect(shown.map((drawn) => [drawn.sheet, drawn.frame])).toEqual([
      ['enemies/wizard-idle', 0],
      ['enemies/wizard-cast', Math.floor(CAST_SECONDS * WIZARD_CAST_FRAMES_PER_SECOND)],
    ]);
  });

  it('천사는 맴돌면 나는 이미지, 젖히면 공격 첫 칸, 내리꽂으면 공격 뒤 칸이다', () => {
    const shown = [
      drawOne('angel', {}),
      drawOne('angel', { state: 'wind' }),
      drawOne('angel', { state: 'swoop', stateSeconds: SWOOP_SECONDS }),
    ];
    expect(shown.map((drawn) => [drawn.sheet, drawn.frame])).toEqual([
      ['enemies/angel-fly', 0],
      ['enemies/angel-attack', 0],
      ['enemies/angel-attack', 2],
    ]);
  });
});

describe('drawEnemies 방향과 번쩍임', () => {
  it('다른 적은 종류의 이미지를 돌려 보이고, 이미지와 반대쪽을 보면 뒤집는다', () => {
    const [left, right] = [drawOne('ghoul', { facing: -1 }), drawOne('ghoul', { facing: 1 })];
    expect([left.sheet, left.isMirrored, right.isMirrored]).toEqual([
      'enemies/burning-ghoul',
      false,
      true,
    ]);
  });

  it('맞은 적은 하얗게 번쩍이지만 땅속 해골은 번쩍이지 않는다', () => {
    expect([
      drawOne('cat', { flashSeconds: 1 }).isFlashing,
      drawOne('skeleton', { flashSeconds: 1 }).isFlashing,
    ]).toEqual([true, false]);
  });

  it('쓰러진 적은 그리지 않고 불덩이는 날아가는 쪽에 맞춰 그린다', () => {
    const renderer = drawnRenderer((game) => {
      addEnemy({ game, kind: 'ghoul', overrides: { isDead: true } });
      game.shots.push({ x: 0, y: 0, velocityX: -1, velocityY: 0, ageSeconds: 0, isDead: false });
    });
    expect([
      vi.mocked(renderer.surface.drawImage).mock.calls.map((call) => call[0]),
      vi.mocked(renderer.surface.scale).mock.calls.length,
    ]).toEqual([[renderer.pictures.get('effects/fireball')], 1]);
  });

  it('중간 보스는 머리 위에 체력 막대를 그리고 다른 적은 그리지 않는다', () => {
    const guardian = drawnRenderer((game) =>
      addEnemy({ game, kind: 'ghoul', overrides: { isGuardian: true } }),
    );
    const plain = drawnRenderer((game) => addEnemy({ game, kind: 'ghoul', overrides: {} }));
    expect([
      vi.mocked(guardian.surface.fillRect).mock.calls.length,
      vi.mocked(plain.surface.fillRect).mock.calls.length,
    ]).toEqual([2, 0]);
  });

  it('중간 보스는 몸 뒤에 붉은 빛무리를 그리고 다른 적은 그리지 않는다', () => {
    const guardian = drawnRenderer((game) =>
      addEnemy({ game, kind: 'ghoul', overrides: { isGuardian: true } }),
    );
    const plain = drawnRenderer((game) => addEnemy({ game, kind: 'ghoul', overrides: {} }));
    expect([
      vi.mocked(guardian.surface.ellipse).mock.calls.length,
      vi.mocked(plain.surface.ellipse).mock.calls.length,
    ]).toEqual([1, 0]);
  });

  it('늪 거미는 거미 걷기 이미지 칸을 그린다', () => {
    expect(drawOne('spider', {}).sheet).toBe('enemies/spider-walk');
  });
});
