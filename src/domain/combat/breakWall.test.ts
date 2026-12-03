import { describe, expect, it } from 'vitest';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { EFFECTS } from '../shared/constants';
import type { RoomDefinition } from '../shared/types';
import { hitWall } from './breakWall';

const WALL_ROOM: RoomDefinition = {
  id: 'B',
  name: '벽 방',
  area: 'church',
  worldColumn: 0,
  worldRow: 0,
  map: ['P.X.', '####'],
};
const BOX = { x: 0, y: 0, width: 16, height: 16 };

describe('hitWall', () => {
  it('벽 체력을 깎고 파편을 흩뿌린다', () => {
    const game = createTestGame([WALL_ROOM]);
    hitWall({ game, box: BOX, facing: -1 });
    expect([game.room.wallHp, game.debris.length, game.debris[0]?.velocityX ?? 0]).toEqual([
      2,
      EFFECTS.debrisCount,
      -EFFECTS.debrisMinimumSpeed,
    ]);
  });

  it('체력이 다하면 부서지는 벽 칸이 모두 비고 글이 나온다', () => {
    const game = createTestGame([WALL_ROOM]);
    game.room.wallHp = 1;
    hitWall({ game, box: BOX, facing: 1 });
    expect([game.room.grid[0]?.join(''), game.message.text]).toEqual([
      '....',
      '금 간 벽이 무너졌습니다.',
    ]);
  });
});
