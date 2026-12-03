import { overlaps, shrinkBox } from '../shared/boxes';
import { ENEMY_BEHAVIOR } from '../shared/constants';
import type { Enemy, EnemyKind, Game } from '../shared/types';
import { updateAngel } from './angel';
import type { Behavior } from './behavior';
import { updateCat } from './cat';
import { updateGhost } from './ghost';
import { updateGhoul } from './ghoul';
import { relationToPlayer } from './relation';
import { updateSkeleton } from './skeleton';
import { updateSpider } from './spider';
import { updateWizard } from './wizard';

const BEHAVIORS: Readonly<Record<EnemyKind, Behavior>> = {
  skeleton: updateSkeleton,
  ghost: updateGhost,
  cat: updateCat,
  spider: updateSpider,
  ghoul: updateGhoul,
  wizard: updateWizard,
  angel: updateAngel,
};

function advanceTimers(enemy: Enemy, deltaSeconds: number): void {
  enemy.ageSeconds += deltaSeconds;
  enemy.stateSeconds += deltaSeconds;
  enemy.flashSeconds = Math.max(0, enemy.flashSeconds - deltaSeconds);
}

export function updateEnemy({
  game,
  enemy,
  deltaSeconds,
}: {
  game: Game;
  enemy: Enemy;
  deltaSeconds: number;
}): void {
  const frame = { deltaSeconds, relation: relationToPlayer(game, enemy) };
  advanceTimers(enemy, deltaSeconds);
  BEHAVIORS[enemy.kind]({ game, enemy, frame });
}

export function isTouchable(enemy: Enemy): boolean {
  const isUnderground = enemy.state === 'hidden';
  const isStillRising =
    enemy.state === 'rise' && enemy.stateSeconds < ENEMY_BEHAVIOR.skeletonTouchAfterSeconds;
  return !isUnderground && !isStillRising;
}

export function touchesPlayer(game: Game, enemy: Enemy): boolean {
  return (
    isTouchable(enemy) && overlaps(game.player, shrinkBox(enemy, ENEMY_BEHAVIOR.contactInsetPixels))
  );
}
