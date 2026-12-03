import type { Enemy, Game, Point } from '../../domain/shared/types';
import { drawShot } from './drawFireball';
import { drawGuardianAura, drawGuardianBar } from './drawGuardian';
import { drawSprite } from './drawSprite';
import { loopFrame, type Pose } from './loopFrame';
import { ENEMY_LOOKS } from './sprites';
import type { Renderer } from './surface';

const WALK_FRAMES_PER_SECOND = 10;
const RISE_FRAMES_PER_SECOND = 10;
const WIZARD_IDLE_FRAMES_PER_SECOND = 8;
const WIZARD_CAST_FRAMES_PER_SECOND = 12;
const ANGEL_FLAP_FRAMES_PER_SECOND = 10;
const ANGEL_SWOOP_FRAMES = 2;

const POSES: Readonly<Partial<Record<Enemy['kind'], (enemy: Enemy) => Pose>>> = {
  skeleton: (enemy) => {
    if (enemy.state === 'hidden' || enemy.state === 'rise') {
      return {
        sheet: 'enemies/skeleton-rise',
        frame:
          enemy.state === 'hidden' ? 0 : Math.floor(enemy.stateSeconds * RISE_FRAMES_PER_SECOND),
      };
    }
    return loopFrame('enemies/skeleton-walk', {
      seconds: enemy.ageSeconds,
      framesPerSecond: WALK_FRAMES_PER_SECOND,
    });
  },
  wizard: (enemy) =>
    enemy.state === 'cast'
      ? {
          sheet: 'enemies/wizard-cast',
          frame: Math.floor(enemy.stateSeconds * WIZARD_CAST_FRAMES_PER_SECOND),
        }
      : loopFrame('enemies/wizard-idle', {
          seconds: enemy.ageSeconds,
          framesPerSecond: WIZARD_IDLE_FRAMES_PER_SECOND,
        }),
  angel: (enemy) => {
    if (enemy.state === 'wind' || enemy.state === 'swoop') {
      return {
        sheet: 'enemies/angel-attack',
        frame:
          enemy.state === 'wind'
            ? 0
            : 1 +
              (Math.floor(enemy.stateSeconds * ANGEL_FLAP_FRAMES_PER_SECOND) % ANGEL_SWOOP_FRAMES),
      };
    }
    return loopFrame('enemies/angel-fly', {
      seconds: enemy.ageSeconds,
      framesPerSecond: ANGEL_FLAP_FRAMES_PER_SECOND,
    });
  },
};

function poseOf(enemy: Enemy): Pose {
  const pose = POSES[enemy.kind];
  return pose === undefined
    ? loopFrame(ENEMY_LOOKS[enemy.kind].sheet, {
        seconds: enemy.ageSeconds,
        framesPerSecond: WALK_FRAMES_PER_SECOND,
      })
    : pose(enemy);
}

function drawEnemy({
  renderer,
  enemy,
  camera,
}: {
  renderer: Renderer;
  enemy: Enemy;
  camera: Point;
}): void {
  const look = ENEMY_LOOKS[enemy.kind];
  const pose = poseOf(enemy);
  const position = {
    x: enemy.x + enemy.width / 2 - camera.x,
    y: enemy.y + enemy.height - camera.y,
  };
  const isMirrored = enemy.facing > 0 !== look.isDrawnFacingRight;
  drawSprite(renderer, {
    ...pose,
    position,
    anchor: look.anchor,
    isMirrored,
    isFlashing: enemy.flashSeconds > 0 && enemy.state !== 'hidden',
  });
}

function drawEnemyWithBar({
  renderer,
  enemy,
  camera,
}: {
  renderer: Renderer;
  enemy: Enemy;
  camera: Point;
}): void {
  if (enemy.isGuardian) {
    drawGuardianAura({ renderer, enemy, camera });
  }
  drawEnemy({ renderer, enemy, camera });
  if (enemy.isGuardian) {
    drawGuardianBar({ renderer, enemy, camera });
  }
}

export function drawEnemies({
  renderer,
  game,
  camera,
}: {
  renderer: Renderer;
  game: Game;
  camera: Point;
}): void {
  for (const enemy of game.enemies.filter((candidate) => !candidate.isDead)) {
    drawEnemyWithBar({ renderer, enemy, camera });
  }
  for (const shot of game.shots) {
    drawShot({ renderer, shot, camera });
  }
}
