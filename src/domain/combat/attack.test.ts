import { describe, expect, it } from 'vitest';
import { addEnemy } from '../../../tests/fixtures/enemyFixtures';
import { createTestGame, standAt } from '../../../tests/fixtures/gameFixtures';
import { createInput, pressKey } from '../input/input';
import { ATTACK, ENEMY_TYPES, TILE_SIZE } from '../shared/constants';
import type { Attack, Enemy, EnemyKind, Game, Input, Player } from '../shared/types';
import { update } from '../shared/update';
import { attackBox, updateAttack } from './attack';

const ACTIVE_SECONDS = (ATTACK.activeFromSeconds + ATTACK.activeUntilSeconds) / 2;
const START_COLUMN = 3;
const START_ROW = 3;

function inputWith(codes: readonly string[]): Input {
  const input = createInput();
  for (const code of codes) {
    pressKey(input, code);
  }
  return input;
}

function attackOf(direction: Attack['direction'], elapsedSeconds = ACTIVE_SECONDS): Attack {
  return { elapsedSeconds, direction, hitEnemies: new Set(), hasHitWall: false, hasBounced: false };
}

function readyGame(playerChanges: Partial<Player> = {}): Game {
  const game = createTestGame();
  standAt({ game, column: START_COLUMN, row: START_ROW });
  update(game.player, { attackBufferSeconds: ATTACK.cooldownSeconds, ...playerChanges });
  return game;
}

function swingAt(game: Game, attack: Attack): Game {
  update(game.player, { attackBufferSeconds: 0, attack });
  updateAttack({ game, input: createInput(), deltaSeconds: 0 });
  return game;
}

function enemyAhead({
  game,
  kind,
  changes = {},
}: {
  game: Game;
  kind: EnemyKind;
  changes?: Partial<Enemy>;
}): Enemy {
  return addEnemy({
    game,
    kind,
    overrides: {
      x: game.player.x + game.player.width,
      y: game.player.y,
      ...changes,
    },
  });
}

describe('attackBox', () => {
  it('옆 공격은 보는 쪽으로 찌르는 거리만큼 뻗는다', () => {
    const right = attackBox(readyGame().player, attackOf('side'));
    const left = attackBox(readyGame({ facing: -1 }).player, attackOf('side'));
    expect([right.x - left.x, right.width]).toEqual([
      ATTACK.reachPixels + ATTACK.gapPixels * 2,
      ATTACK.reachPixels,
    ]);
  });

  it('아래 베기는 발밑을 덮는다', () => {
    const player = readyGame().player;
    const box = attackBox(player, attackOf('down'));
    expect([box.width, box.y]).toEqual([
      ATTACK.downWidthPixels,
      player.y + player.height - ATTACK.downOverlapPixels,
    ]);
  });
});

describe('공격 시작', () => {
  it('땅에서 Z를 누르면 옆 공격을 시작하고 쿨다운을 건다', () => {
    const game = readyGame();
    updateAttack({ game, input: inputWith([]), deltaSeconds: 0 });
    expect([game.player.attack?.direction, game.player.attackCooldownSeconds]).toEqual([
      'side',
      ATTACK.cooldownSeconds,
    ]);
  });

  it('공중에서 아래 키를 누른 채 공격하면 아래 베기다', () => {
    const game = readyGame({ isOnGround: false });
    updateAttack({ game, input: inputWith(['ArrowDown']), deltaSeconds: 0 });
    expect(game.player.attack?.direction).toBe('down');
  });

  it('다친 동안에는 공격하지 않는다', () => {
    const game = readyGame({ hurtSeconds: 1 });
    updateAttack({ game, input: inputWith([]), deltaSeconds: 0 });
    expect(game.player.attack).toBeNull();
  });

  it('쿨다운 중에는 공격하지 않는다', () => {
    const game = readyGame({ attackCooldownSeconds: 1 });
    updateAttack({ game, input: inputWith([]), deltaSeconds: 0 });
    expect(game.player.attack).toBeNull();
  });
});

describe('적 맞히기', () => {
  it('맞는 구간에서 앞의 적을 한 번만 맞힌다', () => {
    const game = readyGame();
    const enemy = enemyAhead({ game, kind: 'ghoul' });
    const attack = attackOf('side');
    swingAt(swingAt(game, attack), attack);
    expect(enemy.hp).toBe(ENEMY_TYPES.ghoul.hp - 1);
  });

  it('맞는 구간 전에는 맞히지 않는다', () => {
    const game = readyGame();
    const enemy = enemyAhead({ game, kind: 'ghoul' });
    swingAt(game, attackOf('side', 0));
    expect(enemy.hp).toBe(ENEMY_TYPES.ghoul.hp);
  });

  it('땅속에 숨은 적과 쓰러진 적은 맞히지 않는다', () => {
    const game = readyGame();
    const hidden = enemyAhead({ game, kind: 'skeleton' });
    const dead = enemyAhead({ game, kind: 'ghoul', changes: { isDead: true } });
    swingAt(game, attackOf('side'));
    expect([hidden.hp, dead.hp]).toEqual([ENEMY_TYPES.skeleton.hp, ENEMY_TYPES.ghoul.hp]);
  });

  it('옆 공격으로 적을 맞혀도 주인공의 속도는 그대로다', () => {
    const game = readyGame();
    enemyAhead({ game, kind: 'ghoul' });
    swingAt(game, attackOf('side'));
    expect([game.player.velocityX, game.player.velocityY]).toEqual([0, 0]);
  });
});

describe('공격 끝과 불덩이', () => {
  it('공격 시간이 지나면 끝난다', () => {
    expect(swingAt(readyGame(), attackOf('side', ATTACK.durationSeconds)).player.attack).toBeNull();
  });

  it('불덩이를 베면 사라지고 불꽃이 튄다', () => {
    const game = readyGame();
    game.shots.push({
      x: game.player.x + game.player.width + TILE_SIZE,
      y: game.player.y + TILE_SIZE,
      velocityX: 0,
      velocityY: 0,
      ageSeconds: 0,
      isDead: false,
    });
    swingAt(game, attackOf('side'));
    expect([game.shots[0]?.isDead, game.effects.map((effect) => effect.kind)]).toEqual([
      true,
      ['spark'],
    ]);
  });
});

describe('아래 베기', () => {
  it('적을 맞히면 위로 튀어 오르고 이단 점프를 다시 쓸 수 있다', () => {
    const game = readyGame();
    addEnemy({
      game,
      kind: 'ghoul',
      overrides: { x: game.player.x, y: game.player.y + game.player.height },
    });
    const attack = attackOf('down');
    swingAt(game, attack);
    expect([game.player.velocityY, game.player.jumpCount, attack.hasBounced]).toEqual([
      -ATTACK.bounceSpeed,
      1,
      true,
    ]);
  });

  it('왼쪽의 적을 맞히면 적은 왼쪽으로 밀려난다', () => {
    const game = readyGame();
    const enemy = addEnemy({
      game,
      kind: 'ghoul',
      overrides: {
        x: game.player.x - TILE_SIZE,
        y: game.player.y + game.player.height,
      },
    });
    swingAt(game, attackOf('down'));
    expect(enemy.knockbackSpeed).toBe(-ATTACK.enemyKnockbackSpeed);
  });
});

describe('부서지는 벽 치기', () => {
  const WALL_ROOM = {
    id: 'X',
    name: '벽',
    area: 'church' as const,
    worldColumn: 0,
    worldRow: 0,
    map: ['......', '.P.X..', '######'],
  };

  it('한 번의 공격은 벽을 한 번만 친다', () => {
    const game = createTestGame([WALL_ROOM]);
    standAt({ game, column: 2, row: 1 });
    const attack = attackOf('side');
    swingAt(swingAt(game, attack), attack);
    expect(game.room.wallHp).toBe(2);
  });
});
