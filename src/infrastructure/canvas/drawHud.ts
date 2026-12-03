import type { Game } from '../../domain/shared/types';
import { drawBossBar } from './drawBossBar';
import { drawHealth } from './drawHealth';
import { drawMinimap } from './drawMinimap';
import type { Renderer } from './surface';

export function drawHud(renderer: Renderer, game: Game): void {
  drawHealth(renderer, game);
  drawMinimap(renderer, game);
  drawBossBar(renderer, game);
}
