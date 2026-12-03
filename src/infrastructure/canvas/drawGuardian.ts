import { GUARDIAN_HP } from '../../domain/shared/constants';
import type { Enemy, Point } from '../../domain/shared/types';
import type { Renderer } from './surface';

const GUARDIAN_BAR = { width: 24, height: 3, gap: 4, back: '#1a0f24', fill: '#ff6b88' };

function fillBar({
  renderer,
  bar,
  color,
}: {
  renderer: Renderer;
  bar: { left: number; top: number; width: number };
  color: string;
}): void {
  renderer.surface.fillStyle = color;
  renderer.surface.fillRect(bar.left, bar.top, bar.width, GUARDIAN_BAR.height);
}

export function drawGuardianBar({
  renderer,
  enemy,
  camera,
}: {
  renderer: Renderer;
  enemy: Enemy;
  camera: Point;
}): void {
  const left = enemy.x + enemy.width / 2 - GUARDIAN_BAR.width / 2 - camera.x;
  const top = enemy.y - GUARDIAN_BAR.gap - camera.y;
  const ratio = Math.max(0, enemy.hp) / GUARDIAN_HP;
  fillBar({ renderer, bar: { left, top, width: GUARDIAN_BAR.width }, color: GUARDIAN_BAR.back });
  fillBar({
    renderer,
    bar: { left, top, width: GUARDIAN_BAR.width * ratio },
    color: GUARDIAN_BAR.fill,
  });
}

const AURA = { color: 'rgba(255,60,90,0.28)', extraWidth: 10, extraHeight: 8 };
const FULL_TURN = Math.PI * 2;

export function drawGuardianAura({
  renderer,
  enemy,
  camera,
}: {
  renderer: Renderer;
  enemy: Enemy;
  camera: Point;
}): void {
  renderer.surface.fillStyle = AURA.color;
  renderer.surface.beginPath();
  renderer.surface.ellipse(
    enemy.x + enemy.width / 2 - camera.x,
    enemy.y + enemy.height / 2 - camera.y,
    enemy.width / 2 + AURA.extraWidth,
    enemy.height / 2 + AURA.extraHeight,
    0,
    0,
    FULL_TURN,
  );
  renderer.surface.fill();
}
