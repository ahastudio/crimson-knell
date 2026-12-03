import { ATTACK, EFFECTS, ENEMY_TYPES } from '../shared/constants';
import { takeHeart } from '../shared/growth';
import { say } from '../shared/messages';
import type { Enemy, Facing, Game } from '../shared/types';
import { update } from '../shared/update';

function defeatBoss(game: Game): void {
  update(game, { isBossDefeated: true, winDelaySeconds: EFFECTS.winDelaySeconds });
  update(game.screenEffects, {
    shakeSeconds: EFFECTS.bossShakeSeconds,
    hitStopSeconds: EFFECTS.bossStopSeconds,
  });
  say({ message: game.message, text: '종소리가 멎었습니다.', options: { seconds: 3 } });
}

function defeatGuardian(game: Game): void {
  game.defeatedGuardians.add(game.room.id);
  takeHeart(game);
}

function leaveBurst(game: Game, enemy: Enemy): void {
  const type = ENEMY_TYPES[enemy.kind];
  game.effects.push({
    kind: 'burst',
    sheet: type.burstSheet,
    firstFrame: type.burstFirstFrame,
    ageSeconds: 0,
    x: enemy.x + enemy.width / 2,
    y: enemy.y + enemy.height,
  });
}

function reward(game: Game, enemy: Enemy): void {
  if (ENEMY_TYPES[enemy.kind].isBoss) {
    defeatBoss(game);
  }
  if (enemy.isGuardian) {
    defeatGuardian(game);
  }
}

function defeatEnemy(game: Game, enemy: Enemy): void {
  enemy.isDead = true;
  leaveBurst(game, enemy);
  reward(game, enemy);
}

function pushBack(enemy: Enemy, direction: Facing): void {
  if (!ENEMY_TYPES[enemy.kind].isBoss) {
    update(enemy, {
      knockbackSeconds: ATTACK.enemyKnockbackSeconds,
      knockbackSpeed: direction * ATTACK.enemyKnockbackSpeed,
    });
  }
}

function rememberBossHp(game: Game, enemy: Enemy): void {
  if (ENEMY_TYPES[enemy.kind].isBoss) {
    game.bossHp = enemy.hp;
  }
}

export function damageEnemy({
  game,
  enemy,
  direction,
}: {
  game: Game;
  enemy: Enemy;
  direction: Facing;
}): void {
  enemy.hp -= 1;
  enemy.flashSeconds = ATTACK.enemyFlashSeconds;
  pushBack(enemy, direction);
  rememberBossHp(game, enemy);
  reactToHit(game, enemy);
}

function reactToHit(game: Game, enemy: Enemy): void {
  update(game.screenEffects, {
    hitStopSeconds: ATTACK.hitStopSeconds,
    shakeSeconds: Math.max(game.screenEffects.shakeSeconds, EFFECTS.hitShakeSeconds),
  });
  enemy.state = enemy.state === 'hidden' ? 'rise' : enemy.state;
  if (enemy.hp <= 0) {
    defeatEnemy(game, enemy);
  }
}
