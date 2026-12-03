import type { Game } from '../../domain/shared/types';
import type { LoadingProgress } from '../images/images';

const ELEMENT_IDS = [
  'loading-screen',
  'loading-count',
  'loading-fill',
  'title-screen',
  'start-button',
  'message-layer',
  'message',
  'help-panel',
  'game-over-screen',
  'game-over-prompt',
  'ending-screen',
  'touch-controls',
  'touch-dash',
  'developer-information',
] as const;

const GAME_OVER_PROMPT_SECONDS = 0.8;
const PERCENT = 100;

type ElementId = (typeof ELEMENT_IDS)[number];
export type UserInterface = Readonly<Record<ElementId, HTMLElement>>;

interface ScreenState {
  game: Game;
  progress: LoadingProgress;
  developerText: string;
}

function findElement(document: Document, id: ElementId): HTMLElement {
  const element = document.getElementById(id);
  if (element === null) {
    throw new Error(`화면 요소가 없다: #${id}`);
  }
  return element;
}

export function findUserInterface(document: Document): UserInterface {
  // Object.fromEntries는 키를 string으로 넓힌다. 키는 ELEMENT_IDS 전부이고 빠진 요소는 findElement가 막는다.
  return Object.fromEntries(
    ELEMENT_IDS.map((id) => [id, findElement(document, id)]),
  ) as UserInterface;
}

type Visibility = Partial<Record<ElementId, boolean>>;

function showOnly(ui: UserInterface, visibility: Visibility): void {
  for (const id of ELEMENT_IDS) {
    const isVisible = visibility[id];
    if (isVisible !== undefined) {
      ui[id].hidden = !isVisible;
    }
  }
}

function setText({ ui, id, text }: { ui: UserInterface; id: ElementId; text: string }): void {
  if (ui[id].textContent !== text) {
    ui[id].textContent = text;
  }
}

function updateLoading(ui: UserInterface, state: ScreenState): void {
  const { loaded, total } = state.progress;
  showOnly(ui, { 'loading-screen': state.game.scene === 'loading' });
  setText({ ui, id: 'loading-count', text: `${String(loaded)}/${String(total)}` });
  ui['loading-fill'].style.width = `${String(total > 0 ? (PERCENT * loaded) / total : 0)}%`;
}

function isMessageShown(game: Game): boolean {
  const isCovered = game.isHelpOpen || game.isWon;
  return game.message.remainingSeconds > 0 && !isCovered;
}

}

}

}

}

function updatePlayLayers(ui: UserInterface, game: Game): void {
  const isPlaying = game.scene === 'play';
  showOnly(ui, {
    'message-layer': isPlaying && isMessageShown(game),
    'help-panel': isPlaying && game.isHelpOpen,
    'ending-screen': isPlaying && game.isWon,
  });
  setText({ ui, id: 'message', text: game.message.text });
}

function updateTouchControls(ui: UserInterface, game: Game): void {
  showOnly(ui, {
    'touch-controls': game.scene === 'play' && !game.isWon,
    'touch-dash': game.abilities.hasDash,
  });
}

}

function updateSceneLayers(ui: UserInterface, game: Game): void {
  showOnly(ui, {
    'title-screen': game.scene === 'title',
    'game-over-screen': game.scene === 'gameover',
    'game-over-prompt': game.sceneSeconds > GAME_OVER_PROMPT_SECONDS,
  });
}

export function updateUserInterface(ui: UserInterface, state: ScreenState): void {
  updateLoading(ui, state);
  updateSceneLayers(ui, state.game);
  updatePlayLayers(ui, state.game);
  updateTouchControls(ui, state.game);
  setText({ ui, id: 'developer-information', text: state.developerText });
}
