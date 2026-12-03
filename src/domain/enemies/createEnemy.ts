import { ENEMY_BEHAVIOR, ENEMY_TYPES, GUARDIAN_HP } from '../shared/constants';
import type { Enemy, EnemyKind, EnemyState, Spawn } from '../shared/types';

interface EnemyContext {
  bossHp: number | null;
  random: () => number;
}

const START_STATES: Readonly<Record<EnemyKind, EnemyState>> = {
  skeleton: 'hidden',
  ghost: 'idle',
  cat: 'walk',
  spider: 'walk',
  ghoul: 'walk',
  wizard: 'idle',
  angel: 'hover',
};

const START_LIFT_PIXELS: Readonly<Record<EnemyKind, number>> = {
  skeleton: 0,
  ghost: ENEMY_BEHAVIOR.ghostStartLiftPixels,
  cat: 0,
  spider: 0,
  ghoul: 0,
  wizard: 0,
  angel: ENEMY_BEHAVIOR.angelStartLiftPixels,
};

function startHp(spawn: Spawn, context: EnemyContext): number {
  const { kind } = spawn;
  if (spawn.isGuardian === true) {
    return GUARDIAN_HP;
  }
  const isBoss = ENEMY_TYPES[kind].isBoss;
  return isBoss && context.bossHp !== null ? context.bossHp : ENEMY_TYPES[kind].hp;
}

function startY(spawn: Spawn): number {
  const { height, isFlying } = ENEMY_TYPES[spawn.kind];
  return isFlying ? spawn.feetY - START_LIFT_PIXELS[spawn.kind] : spawn.feetY - height;
}

export function createEnemy(spawn: Spawn, context: EnemyContext): Enemy {
  const { width, height } = ENEMY_TYPES[spawn.kind];
  const y = startY(spawn);
  const motion = {
    velocityX: 0,
    velocityY: 0,
    knockbackSeconds: 0,
    knockbackSpeed: 0,
    flashSeconds: 0,
  };
  const timing = {
    ageSeconds: context.random() * ENEMY_BEHAVIOR.startAgeRangeSeconds,
    stateSeconds: 0,
    hasFired: false,
  };
  return {
    kind: spawn.kind,
    hp: startHp(spawn, context),
    isGuardian: spawn.isGuardian === true,
    x: spawn.centerX - width / 2,
    y,
    width,
    height,
    facing: -1,
    state: START_STATES[spawn.kind],
    homeY: y,
    isDead: false,
    ...motion,
    ...timing,
  };
}
