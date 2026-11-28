import { ATTACK } from '../../domain/shared/constants';
import type { Attack, Player } from '../../domain/shared/types';
import { HERO_POSES, type HeroSheet } from './sprites';

const BLINK_RATE = 16;
const RISING_SPEED = -150;
const RUN_SPEED_THRESHOLD = 12;
const RUN_FRAMES_PER_SECOND = 12;
const IDLE_FRAMES_PER_SECOND = 7;
const DOWN_SLASH_FRAMES_PER_SECOND = 20;
const DOWN_SLASH_FIRST_FRAME = 2;
const ATTACK_FRAME_SECONDS = 0.06;
const LAST_ATTACK_FRAME = 4;

interface HeroPoseChoice {
  sheet: HeroSheet;
  frame: number;
}

type PoseRule = (player: Player) => HeroPoseChoice | null;

function framesOf(sheet: HeroSheet): number {
  return HERO_POSES[sheet].length;
}

const POSE_RULES: readonly PoseRule[] = [
  (player) => (player.hurtSeconds > 0 ? { sheet: 'hero/hurt', frame: 0 } : null),
  (player) =>
    player.attack?.direction === 'down'
      ? {
          sheet: 'hero/jump',
          frame:
            DOWN_SLASH_FIRST_FRAME +
            (Math.floor(player.attack.elapsedSeconds * DOWN_SLASH_FRAMES_PER_SECOND) % 2),
        }
      : null,
  (player) =>
    player.attack !== null
      ? {
          sheet: 'hero/attack',
          frame: Math.min(
            LAST_ATTACK_FRAME,
            Math.floor(player.attack.elapsedSeconds / ATTACK_FRAME_SECONDS),
          ),
        }
      : null,
  (player) =>
    !player.isOnGround
      ? { sheet: 'hero/jump', frame: player.velocityY < RISING_SPEED ? 0 : 1 }
      : null,
  (player) =>
    Math.abs(player.velocityX) > RUN_SPEED_THRESHOLD
      ? {
          sheet: 'hero/run',
          frame: Math.floor(player.animationSeconds * RUN_FRAMES_PER_SECOND) % framesOf('hero/run'),
        }
      : null,
];

export function chooseHeroPose(player: Player): HeroPoseChoice {
  const chosen = POSE_RULES.map((rule) => rule(player)).find((pose) => pose !== null);
  return (
    chosen ?? {
      sheet: 'hero/idle',
      frame: Math.floor(player.animationSeconds * IDLE_FRAMES_PER_SECOND) % framesOf('hero/idle'),
    }
  );
}

export function isBlinkedOut(player: Player): boolean {
  const isBlinking = player.invincibleSeconds > 0 && player.hurtSeconds <= 0;
  return isBlinking && Math.floor(player.invincibleSeconds * BLINK_RATE) % 2 === 1;
}

export function isSlashVisible(attack: Attack): boolean {
  return (
    attack.elapsedSeconds >= ATTACK.activeFromSeconds &&
    attack.elapsedSeconds <= ATTACK.activeUntilSeconds
  );
}
