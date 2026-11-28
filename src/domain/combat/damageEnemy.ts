import { ATTACK, EFFECTS, ENEMY_TYPES } from '../shared/constants';
import { say } from '../shared/messages';
import type { Enemy, Facing, Game } from '../shared/types';

function defeatBoss(game: Game): void {
  game.isBossDefeated = true;
  game.shakeSeconds = EFFECTS.bossShakeSeconds;
  game.hitStopSeconds = EFFECTS.bossStopSeconds;
  game.winDelaySeconds = EFFECTS.winDelaySeconds;
  say(game.message, '종소리가 멎었습니다.', { seconds: 3 });
}

function defeatEnemy(game: Game, enemy: Enemy): void {
  const type = ENEMY_TYPES[enemy.kind];
  enemy.isDead = true;
  game.effects.push({
    kind: 'burst',
    sheet: type.burstSheet,
    firstFrame: type.burstFirstFrame,
    ageSeconds: 0,
    x: enemy.x + enemy.width / 2,
    y: enemy.y + enemy.height,
  });
  if (type.isBoss) {
    defeatBoss(game);
  }
}

function pushBack(enemy: Enemy, direction: Facing): void {
  if (!ENEMY_TYPES[enemy.kind].isBoss) {
    enemy.knockbackSeconds = ATTACK.enemyKnockbackSeconds;
    enemy.knockbackSpeed = direction * ATTACK.enemyKnockbackSpeed;
  }
}

function rememberBossHp(game: Game, enemy: Enemy): void {
  if (ENEMY_TYPES[enemy.kind].isBoss) {
    game.bossHp = enemy.hp;
  }
}

export function damageEnemy(game: Game, enemy: Enemy, direction: Facing): void {
  enemy.hp -= 1;
  enemy.flashSeconds = ATTACK.enemyFlashSeconds;
  pushBack(enemy, direction);
  rememberBossHp(game, enemy);
  reactToHit(game, enemy);
}

function reactToHit(game: Game, enemy: Enemy): void {
  game.hitStopSeconds = ATTACK.hitStopSeconds;
  game.shakeSeconds = Math.max(game.shakeSeconds, EFFECTS.hitShakeSeconds);
  enemy.state = enemy.state === 'hidden' ? 'rise' : enemy.state;
  if (enemy.hp <= 0) {
    defeatEnemy(game, enemy);
  }
}
