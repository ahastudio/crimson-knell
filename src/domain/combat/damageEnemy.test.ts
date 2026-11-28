import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import { ATTACK, EFFECTS, ENEMY_TYPES } from '../shared/constants';
import { damageEnemy } from './damageEnemy';

describe('damageEnemy', () => {
  it('체력을 하나 깎고 번쩍이며 맞은 쪽으로 밀려난다', () => {
    const game = createTestGame();
    const enemy = addEnemy(game, 'ghoul');
    damageEnemy(game, enemy, -1);
    expect([enemy.hp, enemy.flashSeconds, enemy.knockbackSpeed, game.hitStopSeconds]).toEqual([
      ENEMY_TYPES.ghoul.hp - 1,
      ATTACK.enemyFlashSeconds,
      -ATTACK.enemyKnockbackSpeed,
      ATTACK.hitStopSeconds,
    ]);
  });

  it('땅속의 해골을 치면 일어나기 시작한다', () => {
    const game = createTestGame();
    const enemy = addEnemy(game, 'skeleton');
    damageEnemy(game, enemy, 1);
    expect(enemy.state).toBe('rise');
  });

  it('체력이 다하면 쓰러지고 처치 효과를 남긴다', () => {
    const game = createTestGame();
    const enemy = addEnemy(game, 'ghost', { hp: 1 });
    damageEnemy(game, enemy, 1);
    expect([enemy.isDead, game.effects.map((effect) => effect.sheet)]).toEqual([
      true,
      [ENEMY_TYPES.ghost.burstSheet],
    ]);
  });

  it('보스는 밀려나지 않고 깎인 체력을 게임에 기억한다', () => {
    const game = createTestGame();
    const boss = addEnemy(game, 'angel');
    damageEnemy(game, boss, 1);
    expect([boss.knockbackSeconds, game.bossHp]).toEqual([0, ENEMY_TYPES.angel.hp - 1]);
  });

  it('보스를 쓰러뜨리면 종소리가 멎고 끝 화면을 기다린다', () => {
    const game = createTestGame();
    const boss = addEnemy(game, 'angel', { hp: 1 });
    damageEnemy(game, boss, 1);
    expect([game.isBossDefeated, game.winDelaySeconds, game.message.text]).toEqual([
      true,
      EFFECTS.winDelaySeconds,
      '종소리가 멎었습니다.',
    ]);
  });
});
