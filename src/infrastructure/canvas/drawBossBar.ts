import { ENEMY_TYPES } from '../../domain/shared/constants';
import type { Game } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import type { Renderer } from './surface';

const BOSS_BAR = {
  halfWidth: 80,
  bottom: 12,
  height: 5,
  inset: 1,
  background: 'rgba(12,8,28,0.7)',
  fill: '#e8dcff',
};

export function drawBossBar(renderer: Renderer, game: Game): void {
  const boss = game.enemies.find((enemy) => ENEMY_TYPES[enemy.kind].isBoss && !enemy.isDead);
  if (boss === undefined) {
    return;
  }
  fillBossBar({ renderer, game, ratio: boss.hp / ENEMY_TYPES[boss.kind].hp });
}

function fillBossBar({
  renderer,
  game,
  ratio,
}: {
  renderer: Renderer;
  game: Game;
  ratio: number;
}): void {
  const left = game.view.width / 2 - BOSS_BAR.halfWidth;
  const top = game.view.height - BOSS_BAR.bottom;
  update(renderer.surface, { fillStyle: BOSS_BAR.background });
  renderer.surface.fillRect(left, top, BOSS_BAR.halfWidth * 2, BOSS_BAR.height);
  fillBossRemaining(renderer, { left, top, ratio });
}

function fillBossRemaining(
  renderer: Renderer,
  bar: { left: number; top: number; ratio: number },
): void {
  const inner = BOSS_BAR.halfWidth * 2 - BOSS_BAR.inset * 2;
  renderer.surface.fillStyle = BOSS_BAR.fill;
  renderer.surface.fillRect(
    bar.left + BOSS_BAR.inset,
    bar.top + BOSS_BAR.inset,
    inner * bar.ratio,
    BOSS_BAR.height - BOSS_BAR.inset * 2,
  );
}
