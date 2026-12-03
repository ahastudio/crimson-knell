import { attackBox } from '../../domain/combat/attack';
import { ATTACK } from '../../domain/shared/constants';
import type { Attack, Game, Point } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';

import type { Renderer } from './surface';

const SLASH = {
  color: '#f4eefc',
  alpha: 0.55,
  lineWidth: 2,
  downLift: 6,
  downRadiusX: 16,
  downRadiusY: 18,
  sideLift: 9,
  sideRadiusY: 10,
};

const DEGREES_PER_HALF_TURN = 180;

const SLASH_ARCS_IN_DEGREES = {
  down: { start: 27, end: 153 },
  right: { start: -81, end: 81 },
  left: { start: 99, end: 261 },
};

function radiansOf(degrees: number): number {
  return (degrees * Math.PI) / DEGREES_PER_HALF_TURN;
}

export function drawSlash({
  renderer,
  game,
  slash,
}: {
  renderer: Renderer;
  game: Game;
  slash: { attack: Attack; offset: Point };
}): void {
  const { attack, offset } = slash;
  const fade =
    1 -
    (attack.elapsedSeconds - ATTACK.activeFromSeconds) /
      (ATTACK.activeUntilSeconds - ATTACK.activeFromSeconds);
  strokeSlash(renderer, {
    box: attackBox(game.player, attack),
    fade,
    offset,
    direction: attack.direction,
    facing: game.player.facing,
  });
}

interface SlashStroke {
  box: { x: number; y: number; width: number };
  fade: number;
  offset: Point;
  direction: Attack['direction'];
  facing: number;
}

function strokeSlash(renderer: Renderer, stroke: SlashStroke): void {
  const surface = renderer.surface;
  update(surface, {
    globalAlpha: SLASH.alpha * stroke.fade,
    strokeStyle: SLASH.color,
    lineWidth: SLASH.lineWidth,
  });
  surface.beginPath();
  traceSlash(renderer, stroke);
  surface.stroke();
}

function traceDownSlash(renderer: Renderer, stroke: SlashStroke): void {
  const { box, offset } = stroke;
  renderer.surface.ellipse(
    box.x + box.width / 2 + offset.x,
    box.y + SLASH.downLift + offset.y,
    SLASH.downRadiusX,
    SLASH.downRadiusY,
    0,
    radiansOf(SLASH_ARCS_IN_DEGREES.down.start),
    radiansOf(SLASH_ARCS_IN_DEGREES.down.end),
  );
}

function traceSideSlash(renderer: Renderer, stroke: SlashStroke): void {
  const { box, offset } = stroke;
  const arc = stroke.facing > 0 ? SLASH_ARCS_IN_DEGREES.right : SLASH_ARCS_IN_DEGREES.left;
  renderer.surface.ellipse(
    box.x + (stroke.facing > 0 ? 0 : box.width) + offset.x,
    box.y + SLASH.sideLift + offset.y,
    box.width,
    SLASH.sideRadiusY,
    0,
    radiansOf(arc.start),
    radiansOf(arc.end),
  );
}

function traceSlash(renderer: Renderer, stroke: SlashStroke): void {
  (stroke.direction === 'down' ? traceDownSlash : traceSideSlash)(renderer, stroke);
}
