import { isHeld } from '../input/input';
import { boxAround, overlaps } from '../shared/boxes';
import { ATTACK, BREAKABLE_CELL } from '../shared/constants';
import type { Attack, Box, Enemy, Facing, Game, Input, Player } from '../shared/types';
import { hasCellInBox } from '../world/cellsInBox';
import { hitWall } from './breakWall';
import { damageEnemy } from './damageEnemy';

function downBox(player: Player, centerX: number): Box {
  const width = ATTACK.downWidthPixels;
  const y = player.y + player.height - ATTACK.downOverlapPixels;
  return { x: centerX - width / 2, y, width, height: ATTACK.downHeightPixels };
}

function sideBox(player: Player, centerX: number): Box {
  const x =
    player.facing > 0
      ? centerX + ATTACK.gapPixels
      : centerX - ATTACK.gapPixels - ATTACK.reachPixels;
  return {
    x,
    y: player.y + ATTACK.offsetYPixels,
    width: ATTACK.reachPixels,
    height: ATTACK.heightPixels,
  };
}

export function attackBox(player: Player, attack: Attack): Box {
  const centerX = player.x + player.width / 2;
  return attack.direction === 'down' ? downBox(player, centerX) : sideBox(player, centerX);
}

function isReadyToAttack(player: Player): boolean {
  return (
    player.attackBufferSeconds > 0 && player.attackCooldownSeconds <= 0 && player.hurtSeconds <= 0
  );
}

function startAttack(player: Player, input: Input): void {
  const direction = isHeld(input, 'down') && !player.isOnGround ? 'down' : 'side';
  player.attack = {
    elapsedSeconds: 0,
    direction,
    hitEnemies: new Set(),
    hasHitWall: false,
    hasBounced: false,
  };
  player.attackCooldownSeconds = ATTACK.cooldownSeconds;
  player.attackBufferSeconds = 0;
}

function hitDirection(player: Player, attack: Attack, enemy: Enemy): Facing {
  if (attack.direction === 'side') {
    return player.facing;
  }
  return enemy.x >= player.x ? 1 : -1;
}

function hitEnemies(game: Game, attack: Attack, box: Box): boolean {
  const targets = game.enemies.filter(
    (enemy) => !enemy.isDead && enemy.state !== 'hidden' && !attack.hitEnemies.has(enemy),
  );
  const struck = targets.filter((enemy) => overlaps(box, enemy));
  for (const enemy of struck) {
    strikeEnemy(game, attack, enemy);
  }
  return struck.length > 0;
}

function strikeEnemy(game: Game, attack: Attack, enemy: Enemy): void {
  attack.hitEnemies.add(enemy);
  damageEnemy(game, enemy, hitDirection(game.player, attack, enemy));
}

function hitShots(game: Game, box: Box): boolean {
  const struck = game.shots.filter(
    (shot) => !shot.isDead && overlaps(box, boxAround(shot, ATTACK.shotHalfSizePixels)),
  );
  for (const shot of struck) {
    shot.isDead = true;
    game.effects.push({
      kind: 'spark',
      sheet: '',
      firstFrame: 0,
      ageSeconds: 0,
      x: shot.x,
      y: shot.y,
    });
  }
  return struck.length > 0;
}

function hitWallOnce(game: Game, attack: Attack, box: Box): boolean {
  if (attack.hasHitWall || !hasCellInBox(game.room, box, BREAKABLE_CELL)) {
    return false;
  }
  attack.hasHitWall = true;
  hitWall(game, box, game.player.facing);
  return true;
}

function bounce(player: Player, attack: Attack): void {
  if (attack.direction === 'down' && !attack.hasBounced) {
    attack.hasBounced = true;
    player.velocityY = -ATTACK.bounceSpeed;
    player.jumpCount = 1;
  }
}

function strike(game: Game, attack: Attack): void {
  const box = attackBox(game.player, attack);
  const results = [
    hitEnemies(game, attack, box),
    hitShots(game, box),
    hitWallOnce(game, attack, box),
  ];
  if (results.includes(true)) {
    bounce(game.player, attack);
  }
}

function isActive(attack: Attack): boolean {
  return (
    attack.elapsedSeconds >= ATTACK.activeFromSeconds &&
    attack.elapsedSeconds <= ATTACK.activeUntilSeconds
  );
}

function advanceAttack(game: Game, attack: Attack, deltaSeconds: number): void {
  attack.elapsedSeconds += deltaSeconds;
  if (attack.elapsedSeconds >= ATTACK.durationSeconds) {
    game.player.attack = null;
    return;
  }
  strikeWhileActive(game, attack);
}

function strikeWhileActive(game: Game, attack: Attack): void {
  if (isActive(attack)) {
    strike(game, attack);
  }
}

export function updateAttack(game: Game, input: Input, deltaSeconds: number): void {
  game.player.attackCooldownSeconds -= deltaSeconds;
  startAttackWhenReady(game.player, input);
  if (game.player.attack !== null) {
    advanceAttack(game, game.player.attack, deltaSeconds);
  }
}

function startAttackWhenReady(player: Player, input: Input): void {
  if (isReadyToAttack(player)) {
    startAttack(player, input);
  }
}
