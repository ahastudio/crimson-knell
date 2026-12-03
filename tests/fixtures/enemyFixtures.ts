import { createEnemy } from '../../src/domain/enemies/createEnemy';
import type { Enemy, EnemyKind, Game } from '../../src/domain/shared/types';

export function addEnemy({
  game,
  kind,
  overrides = {},
}: {
  game: Game;
  kind: EnemyKind;
  overrides?: Partial<Enemy>;
}): Enemy {
  const enemy = Object.assign(
    createEnemy({ kind, centerX: 0, feetY: 0 }, { bossHp: null, random: () => 0 }),
    overrides,
  );
  game.enemies.push(enemy);
  return enemy;
}
