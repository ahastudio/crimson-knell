import type { EnemyKind } from './types';

export const TILE_SIZE = 16;
export const VIEW_HEIGHT_PIXELS = 216;
// 가로 해상도(CSS 픽셀)가 이 값 이하이면 컨트롤이 가로를 거의 다 채울 만큼 좁은 화면이다. `public/styles/touch.css`의 기준과 같다.
export const NARROW_SCREEN_MAX_WIDTH = 440;
export const NARROW_ZOOM_DIVISOR = 2;
const FIXED_STEPS_PER_SECOND = 120;
export const FIXED_STEP_SECONDS = 1 / FIXED_STEPS_PER_SECOND;
export const MAX_FRAME_SECONDS = 0.1;
export const MILLISECONDS_PER_SECOND = 1000;

export const GUARDIAN_HP = 30;
export const GUARDIAN_SPEED_FACTOR = 1.7;
export const GUARDIAN_TOUCH_DAMAGE = 2;
export const BELL_DOOR_GUARDIANS = 5;
export const HEALTH_FRAGMENTS_PER_HEART = 4;

export const MOVERS = {
  platformWidth: 48,
  platformHeight: 6,
  platformSpeed: 40,
  platformRange: 96,
  liftRange: 80,
  flameSize: 14,
  flameSpeed: 55,
  flameRange: 112,
  ridingTolerancePixels: 1,
};

export const PLAYER = {
  width: 24,
  height: 36,
  maxHp: 5,
  runSpeed: 140,
  acceleration: 1600,
  friction: 1800,
  gravity: 1500,
  jumpSpeed: 480,
  jumpCutSpeed: -160,
  maxFallSpeed: 460,
  doubleJumpScale: 0.88,
  coyoteSeconds: 0.1,
  bufferSeconds: 0.12,
  invincibleSeconds: 1,
  respawnInvincibleSeconds: 1,
  hurtLockSeconds: 0.28,
  hurtSpeedX: 170,
  hurtSpeedY: -260,
  spikeInsetPixels: 2,
  spikeTopInsetPixels: 8,
  statueReachPixels: 20,
  statueFeetTolerancePixels: 8,
} as const;

export const DASH = {
  speed: 380,
  seconds: 0.16,
  cooldownSeconds: 0.45,
  barrierReachPixels: 3,
} as const;

export const WALL_JUMP = {
  slideSpeed: 70,
  jumpScale: 0.95,
  kickSpeed: 170,
  lockSeconds: 0.16,
  probePixels: 1,
} as const;

export const ATTACK = {
  durationSeconds: 0.3,
  cooldownSeconds: 0.34,
  activeFromSeconds: 0.05,
  activeUntilSeconds: 0.2,
  reachPixels: 52,
  heightPixels: 18,
  offsetYPixels: 6,
  gapPixels: 2,
  downWidthPixels: 32,
  downHeightPixels: 30,
  downOverlapPixels: 4,
  bounceSpeed: 430,
  hitStopSeconds: 0.06,
  hurtStopSeconds: 0.1,
  enemyKnockbackSeconds: 0.14,
  enemyKnockbackSpeed: 150,
  enemyFlashSeconds: 0.12,
  shotHalfSizePixels: 7,
} as const;

export const EFFECTS = {
  hitShakeSeconds: 0.12,
  hurtShakeSeconds: 0.25,
  wallShakeSeconds: 0.18,
  bossShakeSeconds: 0.6,
  bossStopSeconds: 0.25,
  statueStopSeconds: 0.2,
  statueShakeSeconds: 0.2,
  winDelaySeconds: 2.2,
  fadeOutPerSecond: 2.5,
  roomFadeLevel: 0.8,
  effectLifetimeSeconds: 1,
  debrisLifetimeSeconds: 0.8,
  debrisGravity: 600,
  debrisCount: 8,
  debrisOffsetPixels: 10,
  debrisMinimumSpeed: 30,
  debrisSpeedRange: 120,
  debrisLiftRange: 180,
  burstFramesPerSecond: 14,
} as const;

export const SHOT = {
  speed: 120,
  lifetimeSeconds: 4,
  hitHalfSizePixels: 5,
  castFireSeconds: 0.5,
  castDurationSeconds: 0.83,
  castIntervalSeconds: 2.4,
  castRangeXPixels: 240,
  castRangeYPixels: 120,
  handOffsetXPixels: 16,
  handOffsetYPixels: 14,
} as const;

interface EnemyType {
  hp: number;
  width: number;
  height: number;
  speed: number;
  isFlying: boolean;
  isBoss: boolean;
  burstSheet: string;
  burstFirstFrame: number;
}

const CEMETERY_BURST = { burstSheet: 'effects/flame-burst', burstFirstFrame: 0 };
const CHURCH_BURST = { burstSheet: 'effects/fire-explosion', burstFirstFrame: 1 };
const WALKER = { isFlying: false, isBoss: false };

export const ENEMY_TYPES: Readonly<Record<EnemyKind, EnemyType>> = {
  skeleton: { hp: 3, width: 16, height: 40, speed: 38, ...WALKER, ...CEMETERY_BURST },
  ghost: {
    hp: 2,
    width: 18,
    height: 30,
    speed: 30,
    isFlying: true,
    isBoss: false,
    ...CEMETERY_BURST,
  },
  cat: { hp: 4, width: 40, height: 22, speed: 60, ...WALKER, ...CEMETERY_BURST },
  spider: { hp: 2, width: 26, height: 16, speed: 70, ...WALKER, ...CEMETERY_BURST },
  ghoul: { hp: 3, width: 18, height: 38, speed: 45, ...WALKER, ...CHURCH_BURST },
  wizard: { hp: 3, width: 18, height: 40, speed: 0, ...WALKER, ...CHURCH_BURST },
  angel: { hp: 14, width: 36, height: 48, speed: 0, isFlying: true, isBoss: true, ...CHURCH_BURST },
};

export const ENEMY_BEHAVIOR = {
  skeletonWakeRangeXPixels: 110,
  skeletonWakeRangeYPixels: 60,
  skeletonRiseSeconds: 0.6,
  skeletonTouchAfterSeconds: 0.3,
  skeletonTurnSeconds: 1.2,
  turnDeadZonePixels: 10,
  ghoulTurnSeconds: 1,
  ghoulChaseRangeXPixels: 200,
  ghoulChaseRangeYPixels: 50,
  ghoulWanderSpeed: 22,
  ghostChaseRangePixels: 170,
  ghostVerticalScale: 0.6,
  ghostBobPixels: 6,
  ghostBobRate: 2.4,
  ghostStartLiftPixels: 40,
  angelStartLiftPixels: 20,
  angelHoverOffsetXPixels: 90,
  angelHoverSpeed: 80,
  angelHoverTopPixels: 42,
  angelHoverDropPixels: 24,
  angelBobPixels: 10,
  angelBobRate: 1.8,
  angelHoverSeconds: 2.4,
  angelWindSeconds: 0.5,
  angelWindRiseSpeed: 30,
  angelSwoopSpeed: 230,
  angelSwoopSeconds: 0.7,
  angelBackSeconds: 0.6,
  angelBackRate: 3,
  edgeProbePixels: 2,
  contactInsetPixels: 2,
  facingDeadZonePixels: 4,
  startAgeRangeSeconds: 3,
} as const;

export const CAMERA = {
  lookAheadPixels: 36,
  lookUpPixels: 16,
  followRemainPerSecond: 0.002,
} as const;
