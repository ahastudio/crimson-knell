import type { FrameReport, GameScreen } from '../../application/ports';
import type { Game, View } from '../../domain/shared/types';
import { findCanvas, resizeCanvas } from '../canvas/canvas';
import { createRenderer } from '../canvas/createRenderer';
import { drawFrame } from '../canvas/drawFrame';
import { computeScreenLayout, type ScreenLayout } from '../canvas/screenLayout';
import type { Renderer } from '../canvas/surface';
import {
  createFrameStats,
  describeDeveloperInformation,
  type FrameStats,
  recordFrame,
} from '../html/developerInformation';
import { findUserInterface, type UserInterface, updateUserInterface } from '../html/userInterface';
import type { LoadingProgress } from '../images/images';

const SCREEN_CANVAS_ID = 'screen';

interface ScreenSetting {
  window: Window;
  progress: LoadingProgress;
  now: () => number;
  isDevelopment: boolean;
}

interface ScreenParts {
  setting: ScreenSetting;
  canvas: HTMLCanvasElement;
  renderer: Renderer;
  ui: UserInterface;
  stats: FrameStats;
  layout: ScreenLayout;
}

/**
 * canvas와 HTML overlay로 게임을 보이는 GameScreen Adapter다.
 */
export interface BrowserScreen extends GameScreen {
  renderer: Renderer;
  fit: () => View;
  onStart: (handler: () => void) => void;
  onNewGame: (handler: () => void) => void;
}

function showHtml(parts: ScreenParts, game: Game): void {
  const developerText = parts.setting.isDevelopment
    ? describeDeveloperInformation({
        game,
        stats: parts.stats,
        screen: {
          layout: parts.layout,
          pixelRatio: parts.setting.window.devicePixelRatio,
        },
      })
    : '';
  updateUserInterface(parts.ui, { game, progress: parts.setting.progress, developerText });
}

function showGame({
  parts,
  game,
  frame,
}: {
  parts: ScreenParts;
  game: Game;
  frame: FrameReport;
}): void {
  const drawStart = parts.setting.now();
  drawFrame(parts.renderer, game);
  recordFrame(parts.stats, { ...frame, drawMilliseconds: parts.setting.now() - drawStart });
  showHtml(parts, game);
}

function fitCanvas(parts: ScreenParts): View {
  parts.layout = computeScreenLayout(parts.setting.window);
  resizeCanvas(parts.canvas, parts.layout);
  parts.renderer.zoom = parts.layout.zoom;
  return parts.layout.view;
}

function findParts(setting: ScreenSetting): ScreenParts {
  const document = setting.window.document;
  const canvas = findCanvas(document, SCREEN_CANVAS_ID);
  return {
    setting,
    canvas,
    renderer: createRenderer(document, canvas),
    ui: findUserInterface(document),
    stats: createFrameStats(),
    layout: computeScreenLayout(setting.window),
  };
}

export function createGameScreen(setting: ScreenSetting): BrowserScreen {
  const parts = findParts(setting);
  return {
    renderer: parts.renderer,
    show: (game, frame) => showGame({ parts, game, frame }),
    fit: () => fitCanvas(parts),
    onStart: (handler) => parts.ui['start-button'].addEventListener('click', handler),
    onNewGame: (handler) => parts.ui['new-game-button'].addEventListener('click', handler),
  };
}
