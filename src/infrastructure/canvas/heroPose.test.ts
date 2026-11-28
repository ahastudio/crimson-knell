// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { createPlayer } from '../../domain/player/player';
import { ATTACK } from '../../domain/shared/constants';
import type { Attack, Player } from '../../domain/shared/types';
import { chooseHeroPose, isBlinkedOut, isSlashVisible } from './heroPose';

const RUN_SPEED = 100;
const RISING = -300;
const ATTACK_SECONDS = 0.13;
const DOWN_SECONDS = 0.06;
const BLINK_ON = 0.95;
const BLINK_OFF = 0.9;

function attackOf(direction: Attack['direction'], elapsedSeconds: number): Attack {
  return { elapsedSeconds, direction, hitEnemies: new Set(), hasHitWall: false, hasBounced: false };
}

function poseOf(overrides: Partial<Player>): string {
  const pose = chooseHeroPose({ ...createPlayer(), isOnGround: true, ...overrides });
  return `${pose.sheet}:${String(pose.frame)}`;
}

describe('chooseHeroPose', () => {
  it('다침, 아래 베기, 옆 공격, 공중, 달리기, 서기 순서로 고른다', () => {
    const poses = [
      poseOf({ hurtSeconds: 1, attack: attackOf('side', 0) }),
      poseOf({ attack: attackOf('down', DOWN_SECONDS) }),
      poseOf({ attack: attackOf('side', ATTACK_SECONDS) }),
      poseOf({ isOnGround: false, velocityY: RISING }),
      poseOf({ isOnGround: false }),
      poseOf({ velocityX: RUN_SPEED }),
      poseOf({}),
    ];
    expect(poses).toEqual([
      'hero/hurt:0',
      'hero/jump:3',
      'hero/attack:2',
      'hero/jump:0',
      'hero/jump:1',
      'hero/run:0',
      'hero/idle:0',
    ]);
  });
});

describe('깜빡임과 궤적', () => {
  it('피격 무적 동안에만 깜빡이고 다쳐서 밀리는 동안에는 보인다', () => {
    const blink = { ...createPlayer(), invincibleSeconds: BLINK_ON };
    expect([
      isBlinkedOut(blink),
      isBlinkedOut({ ...blink, invincibleSeconds: BLINK_OFF }),
      isBlinkedOut({ ...blink, hurtSeconds: 1 }),
      isBlinkedOut(createPlayer()),
    ]).toEqual([true, false, false, false]);
  });

  it('베기 궤적은 맞는 구간에서만 보인다', () => {
    expect([
      isSlashVisible(attackOf('side', ATTACK.activeFromSeconds)),
      isSlashVisible(attackOf('side', 0)),
      isSlashVisible(attackOf('side', ATTACK.durationSeconds)),
    ]).toEqual([true, false, false]);
  });
});
