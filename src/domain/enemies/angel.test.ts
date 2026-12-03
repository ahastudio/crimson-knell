import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { ENEMY_BEHAVIOR, TILE_SIZE } from '../shared/constants';
import type { Enemy, Game, RoomDefinition } from '../shared/types';
import { updateAngel } from './angel';
import type { EnemyFrame } from './behavior';

const ARENA: RoomDefinition = {
  id: 'D',
  name: '종탑',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: [
    '#..........#',
    '#..........#',
    '#..........#',
    '#..........#',
    '#..P.......#',
    '############',
    '############',
    '############',
  ],
};
const DELTA = 0.1;
const NEAR = 40;
const FLOOR_ROWS = 3;
const RIGHT_COLUMN = 10;

function frameOf(offsetX: number, offsetY = 0): EnemyFrame {
  return {
    deltaSeconds: DELTA,
    relation: { toPlayer: { x: offsetX, y: offsetY }, distance: Math.hypot(offsetX, offsetY) },
  };
}

function updatedAngel({
  game,
  overrides,
  frame,
}: {
  game: Game;
  overrides: Partial<Enemy>;
  frame: EnemyFrame;
}): Enemy {
  const angel = addEnemy({ game, kind: 'angel', overrides });
  updateAngel({ game, enemy: angel, frame });
  return angel;
}

describe('천사가 맴돌기', () => {
  it('맴돌며 주인공 오른쪽으로 다가가고, 맴돈 시간이 지나면 몸을 젖힌다', () => {
    const angel = updatedAngel({
      game: createTestGame([ARENA]),
      overrides: { x: TILE_SIZE * 2, stateSeconds: ENEMY_BEHAVIOR.angelHoverSeconds * 2 },
      frame: frameOf(NEAR),
    });
    expect([angel.x, angel.state, angel.facing]).toEqual([
      TILE_SIZE * 2 + ENEMY_BEHAVIOR.angelHoverSpeed * DELTA,
      'wind',
      1,
    ]);
  });

  it('주인공이 방 오른쪽에 있으면 주인공 왼쪽으로 맴돈다', () => {
    const game = createTestGame([ARENA]);
    standAt({ game, column: RIGHT_COLUMN, row: 2 });
    const angel = updatedAngel({
      game,
      overrides: { x: TILE_SIZE * RIGHT_COLUMN },
      frame: frameOf(0),
    });
    expect(angel.x).toBe(TILE_SIZE * RIGHT_COLUMN - ENEMY_BEHAVIOR.angelHoverSpeed * DELTA);
  });
});

describe('천사의 공격', () => {
  it('몸을 젖히는 동안 떠오른다', () => {
    expect(
      updatedAngel({
        game: createTestGame([ARENA]),
        overrides: { state: 'wind', y: NEAR },
        frame: frameOf(NEAR),
      }).y,
    ).toBe(NEAR - ENEMY_BEHAVIOR.angelWindRiseSpeed * DELTA);
  });

  it('다 젖히면 주인공 쪽으로 내리꽂는다', () => {
    const angel = updatedAngel({
      game: createTestGame([ARENA]),
      overrides: { state: 'wind', stateSeconds: ENEMY_BEHAVIOR.angelWindSeconds * 2 },
      frame: frameOf(NEAR),
    });
    expect([angel.state, angel.velocityX]).toEqual(['swoop', ENEMY_BEHAVIOR.angelSwoopSpeed]);
  });

  it('주인공과 같은 자리에서 젖혀도 내리꽂는 속도가 0이다', () => {
    const angel = updatedAngel({
      game: createTestGame([ARENA]),
      overrides: { state: 'wind', stateSeconds: ENEMY_BEHAVIOR.angelWindSeconds * 2 },
      frame: frameOf(0),
    });
    expect([angel.velocityX, angel.velocityY]).toEqual([0, 0]);
  });

  it('내리꽂다가 바닥과 벽 안에 머물고 시간이 지나면 돌아간다', () => {
    const floorY = (ARENA.map.length - FLOOR_ROWS) * TILE_SIZE;
    const angel = updatedAngel({
      game: createTestGame([ARENA]),
      overrides: {
        state: 'swoop',
        x: 0,
        y: floorY,
        velocityX: -NEAR,
        velocityY: NEAR,
        stateSeconds: ENEMY_BEHAVIOR.angelSwoopSeconds * 2,
      },
      frame: frameOf(0),
    });
    expect([angel.x, angel.y + angel.height, angel.velocityY, angel.state]).toEqual([
      TILE_SIZE,
      floorY,
      0,
      'back',
    ]);
  });

  it('공중에서 내리꽂는 동안에는 그대로 날아간다', () => {
    const angel = updatedAngel({
      game: createTestGame([ARENA]),
      overrides: { state: 'swoop', x: TILE_SIZE * 2, y: 0, velocityX: NEAR, velocityY: 0 },
      frame: frameOf(0),
    });
    expect([angel.x, angel.state]).toEqual([TILE_SIZE * 2 + NEAR * DELTA, 'swoop']);
  });
});

describe('천사가 돌아가기', () => {
  it('돌아가는 동안 맴돌 높이로 다가간다', () => {
    const angel = updatedAngel({
      game: createTestGame([ARENA]),
      overrides: { state: 'back', y: 0 },
      frame: frameOf(0),
    });
    expect([angel.y > 0, angel.state]).toEqual([true, 'back']);
  });

  it('돌아가는 시간이 지나면 다시 맴돈다', () => {
    expect(
      updatedAngel({
        game: createTestGame([ARENA]),
        overrides: { state: 'back', stateSeconds: ENEMY_BEHAVIOR.angelBackSeconds * 2 },
        frame: frameOf(0),
      }).state,
    ).toBe('hover');
  });
});
