import { FIXED_STEP_SECONDS, MILLISECONDS_PER_SECOND } from '../../domain/shared/constants';
import { itemAt } from '../../domain/shared/itemAt';
import type { Game } from '../../domain/shared/types';
import type { ScreenLayout } from '../canvas/screenLayout';

const SAMPLE_FRAMES = 61;
const DECIMALS = 1;
const TIME_DECIMALS = 2;

export interface FrameStats {
  times: number[];
  updates: number;
  drawMilliseconds: number;
}

export function createFrameStats(): FrameStats {
  return { times: [], updates: 0, drawMilliseconds: 0 };
}

export function recordFrame(
  stats: FrameStats,
  frame: { time: number; updates: number; drawMilliseconds: number },
): void {
  stats.times.push(frame.time);
  stats.times.splice(0, Math.max(0, stats.times.length - SAMPLE_FRAMES));
  stats.updates = frame.updates;
  stats.drawMilliseconds = frame.drawMilliseconds;
}

function frameMilliseconds(stats: FrameStats): number {
  const gaps = stats.times.length - 1;
  if (gaps < 1) {
    return 0;
  }
  return (itemAt(stats.times, gaps) - itemAt(stats.times, 0)) / gaps;
}

function describeTiming(stats: FrameStats): string {
  const milliseconds = frameMilliseconds(stats);
  const fps = milliseconds > 0 ? MILLISECONDS_PER_SECOND / milliseconds : 0;
  const step = (FIXED_STEP_SECONDS * MILLISECONDS_PER_SECOND).toFixed(TIME_DECIMALS);
  return `FPS ${fps.toFixed(DECIMALS)}  frame ${milliseconds.toFixed(TIME_DECIMALS)}ms  draw ${stats.drawMilliseconds.toFixed(TIME_DECIMALS)}ms  update ${String(stats.updates)}x${step}ms`;
}

function describeScreen(layout: ScreenLayout, pixelRatio: number): string {
  const view = `${layout.view.width.toFixed(DECIMALS)}x${layout.view.height.toFixed(DECIMALS)}`;
  return `canvas ${String(layout.pixelWidth)}x${String(layout.pixelHeight)}  zoom ${String(layout.zoom)}x  view ${view}  pixel ratio ${String(pixelRatio)}`;
}

function describePlayer(game: Game): string {
  const { player } = game;
  const position = `x ${player.x.toFixed(DECIMALS)} y ${player.y.toFixed(DECIMALS)}`;
  const velocity = `velocity ${player.velocityX.toFixed(DECIMALS)}, ${player.velocityY.toFixed(DECIMALS)}`;
  return `player ${position}  ${velocity}  ground ${String(player.isOnGround)}  hp ${String(player.hp)}`;
}

export function describeDeveloperInformation({
  game,
  stats,
  screen,
}: {
  game: Game;
  stats: FrameStats;
  screen: { layout: ScreenLayout; pixelRatio: number };
}): string {
  const alive = game.enemies.filter((enemy) => !enemy.isDead).length;
  const world = `scene ${game.scene}  room ${game.room.id}  enemies ${String(alive)}  shots ${String(game.shots.length)}`;
  return [
    describeTiming(stats),
    describeScreen(screen.layout, screen.pixelRatio),
    world,
    describePlayer(game),
  ].join('\n');
}
