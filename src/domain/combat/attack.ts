import { isHeld } from '../input/input';
import { boxAround, overlaps } from '../shared/boxes';
import { BREAKABLE_CELL } from '../shared/cellKinds';
import { ATTACK } from '../shared/constants';
import type { Attack, Box, Enemy, Facing, Game, Input, Player } from '../shared/types';
import { update } from '../shared/update';
import { hasCellInBox } from '../world/cellsInBox';
import { hitWall } from './breakWall';
import { damageEnemy } from './damageEnemy';
import { pullLevers } from './levers';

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
  update(player, {
    attackCooldownSeconds: ATTACK.cooldownSeconds,
    attackBufferSeconds: 0,
  });
}

function hitDirection({
  player,
  attack,
  enemy,
}: {
  player: Player;
  attack: Attack;
  enemy: Enemy;
}): Facing {
  if (attack.direction === 'side') {
    return player.facing;
  }
  return enemy.x >= player.x ? 1 : -1;
}

function hitEnemies({ game, attack, box }: { game: Game; attack: Attack; box: Box }): boolean {
  const targets = game.enemies.filter(
    (enemy) => !enemy.isDead && enemy.state !== 'hidden' && !attack.hitEnemies.has(enemy),
  );
  const struck = targets.filter((enemy) => overlaps(box, enemy));
  for (const enemy of struck) {
    strikeEnemy({ game, attack, enemy });
  }
  return struck.length > 0;
}

function strikeEnemy({ game, attack, enemy }: { game: Game; attack: Attack; enemy: Enemy }): void {
  attack.hitEnemies.add(enemy);
  damageEnemy({ game, enemy, direction: hitDirection({ player: game.player, attack, enemy }) });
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

function canHitWall({ game, attack, box }: { game: Game; attack: Attack; box: Box }): boolean {
  return !attack.hasHitWall && hasCellInBox({ room: game.room, box, cell: BREAKABLE_CELL });
}

function hitWallOnce({ game, attack, box }: { game: Game; attack: Attack; box: Box }): boolean {
  if (!canHitWall({ game, attack, box })) {
    return false;
  }
  attack.hasHitWall = true;
  hitWall({ game, box, facing: game.player.facing });
  return true;
}

function bounce(player: Player, attack: Attack): void {
  if (attack.direction === 'down' && !attack.hasBounced) {
    attack.hasBounced = true;
    update(player, {
      velocityY: -ATTACK.bounceSpeed,
      jumpCount: 1,
    });
  }
}

function strike(game: Game, attack: Attack): void {
  const box = attackBox(game.player, attack);
  pullLevers(game, box);
  const results = [
    hitEnemies({ game, attack, box }),
    hitShots(game, box),
    hitWallOnce({ game, attack, box }),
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

function advanceAttack({
  game,
  attack,
  deltaSeconds,
}: {
  game: Game;
  attack: Attack;
  deltaSeconds: number;
}): void {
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

export function updateAttack({
  game,
  input,
  deltaSeconds,
}: {
  game: Game;
  input: Input;
  deltaSeconds: number;
}): void {
  game.player.attackCooldownSeconds -= deltaSeconds;
  startAttackWhenReady(game, input);
  if (game.player.attack !== null) {
    advanceAttack({ game, attack: game.player.attack, deltaSeconds });
  }
}

function startAttackWhenReady(game: Game, input: Input): void {
  if (isReadyToAttack(game.player)) {
    startAttack(game.player, input);
  }
}
