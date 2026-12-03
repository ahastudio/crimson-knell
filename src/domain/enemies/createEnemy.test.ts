import { describe, expect, it } from 'vitest';
import { ENEMY_BEHAVIOR, ENEMY_TYPES, GUARDIAN_HP } from '../shared/constants';
import { createEnemy } from './createEnemy';

const SPAWN = { centerX: 100, feetY: 200 };
const RANDOM = 0.5;

describe('createEnemy', () => {
  it('걷는 적은 발이 등장 위치에 닿게 서고 종류의 체력으로 시작한다', () => {
    const enemy = createEnemy({ kind: 'ghoul', ...SPAWN }, { bossHp: null, random: () => RANDOM });
    const type = ENEMY_TYPES.ghoul;
    expect([enemy.x, enemy.y, enemy.hp, enemy.state, enemy.ageSeconds]).toEqual([
      SPAWN.centerX - type.width / 2,
      SPAWN.feetY - type.height,
      type.hp,
      'walk',
      RANDOM * ENEMY_BEHAVIOR.startAgeRangeSeconds,
    ]);
  });

  it('해골은 땅속에 숨어서 시작하고 유령은 떠서 시작한다', () => {
    const context = { bossHp: null, random: () => 0 };
    const skeleton = createEnemy({ kind: 'skeleton', ...SPAWN }, context);
    const ghost = createEnemy({ kind: 'ghost', ...SPAWN }, context);
    expect([skeleton.state, ghost.y, ghost.homeY]).toEqual([
      'hidden',
      SPAWN.feetY - ENEMY_BEHAVIOR.ghostStartLiftPixels,
      SPAWN.feetY - ENEMY_BEHAVIOR.ghostStartLiftPixels,
    ]);
  });

  it('보스는 기억한 체력이 있으면 그 체력으로 시작한다', () => {
    const remembered = ENEMY_TYPES.angel.hp - 2;
    const fresh = createEnemy({ kind: 'angel', ...SPAWN }, { bossHp: null, random: () => 0 });
    const returning = createEnemy(
      { kind: 'angel', ...SPAWN },
      { bossHp: remembered, random: () => 0 },
    );
    expect([fresh.hp, returning.hp, fresh.state]).toEqual([
      ENEMY_TYPES.angel.hp,
      remembered,
      'hover',
    ]);
  });

  it('보스가 아니면 기억한 보스 체력을 쓰지 않는다', () => {
    const enemy = createEnemy({ kind: 'cat', ...SPAWN }, { bossHp: 1, random: () => 0 });
    expect(enemy.hp).toBe(ENEMY_TYPES.cat.hp);
  });

  it('중간 보스는 보통 적보다 체력이 훨씬 많고 중간 보스로 표시된다', () => {
    const guardian = createEnemy(
      { kind: 'ghoul', isGuardian: true, ...SPAWN },
      { bossHp: null, random: () => 0 },
    );
    const plain = createEnemy({ kind: 'ghoul', ...SPAWN }, { bossHp: null, random: () => 0 });
    expect([guardian.hp, guardian.isGuardian, plain.hp, plain.isGuardian]).toEqual([
      GUARDIAN_HP,
      true,
      ENEMY_TYPES.ghoul.hp,
      false,
    ]);
  });
});
