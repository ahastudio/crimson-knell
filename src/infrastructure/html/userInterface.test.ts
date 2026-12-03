// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import PAGE from '../../../index.html?raw';
import { createTestGame } from '../../../tests/fixtures/gameFixtures';
import type { Game } from '../../domain/shared/types';
import { update } from '../../domain/shared/update';
import { findUserInterface, type UserInterface, updateUserInterface } from './userInterface';

const LOADED = 3;
const TOTAL = 12;

function isShown(ui: UserInterface, id: keyof UserInterface): boolean {
  return !ui[id].hidden;
}

function gameWith(changes: Partial<Game>): Game {
  const game = createTestGame();
  update(game, changes);
  return game;
}

function collection({
  relics = 0,
  total = 0,
  fragments = 0,
}: {
  relics?: number;
  total?: number;
  fragments?: number;
}): Game['collection'] {
  return { relicCount: relics, totalRelics: total, healthFragments: fragments };
}

function render(game: Game): UserInterface {
  const ui = findUserInterface(document);
  updateUserInterface(ui, {
    game,
    progress: { loaded: LOADED, total: TOTAL },
    developerText: '개발 정보',
  });
  return ui;
}

beforeEach(() => {
  document.documentElement.innerHTML = PAGE.replace(/^<!doctype html>/i, '');
});

describe('터치 조작', () => {
  it('플레이 중에만 스틱과 버튼을 보인다', () => {
    const shown = (changes: Partial<Game>): boolean =>
      isShown(render(gameWith(changes)), 'touch-controls');
    const scenes = ['loading', 'title', 'gameover', 'play'] as const;
    expect(scenes.map((scene) => shown({ scene, sceneSeconds: 1 }))).toEqual([
      false,
      false,
      false,
      true,
    ]);
  });

  it('엔딩에서는 스틱과 버튼을 숨기고 타이틀로 버튼을 보인다', () => {
    const ui = render(gameWith({ scene: 'play', isWon: true }));
    expect([isShown(ui, 'touch-controls'), isShown(ui, 'ending-screen')]).toEqual([false, true]);
  });
});

describe('HTML overlay', () => {
  it('로딩 중에는 로딩 화면과 받은 수, 진행 막대를 보인다', () => {
    const game = createTestGame();
    game.scene = 'loading';
    const ui = render(game);
    expect([
      isShown(ui, 'loading-screen'),
      ui['loading-count'].textContent,
      ui['loading-fill'].style.width,
      ui['developer-information'].textContent,
    ]).toEqual([true, '3/12', '25%', '개발 정보']);
  });

  it('타이틀과 게임 오버를 장면에 맞춰 보이고, 게임 오버 안내는 잠깐 뒤에 보인다', () => {
    const title = createTestGame();
    title.scene = 'title';
    const over = createTestGame();
    update(over, { scene: 'gameover', sceneSeconds: 1 });
    expect([
      isShown(render(title), 'title-screen'),
      isShown(render(over), 'game-over-screen'),
      isShown(render(over), 'game-over-prompt'),
    ]).toEqual([true, true, true]);
  });

  it('플레이 중에는 message, 도움말, 끝 화면을 상태에 맞춰 보인다', () => {
    const talking = gameWith({ message: { text: '묘지 입구', remainingSeconds: 1, queue: [] } });
    const helping = gameWith({ isHelpOpen: true });
    const ended = gameWith({ isWon: true });
    expect([
      render(talking).message.textContent,
      isShown(render(talking), 'message-layer'),
      isShown(render(helping), 'help-panel'),
      isShown(render(ended), 'ending-screen'),
      isShown(render(ended), 'message-layer'),
    ]).toEqual(['묘지 입구', true, true, true, false]);
  });

  it('받을 이미지가 없으면 진행 막대는 0이다', () => {
    const ui = findUserInterface(document);
    updateUserInterface(ui, {
      game: createTestGame(),
      progress: { loaded: 0, total: 0 },
      developerText: '',
    });
    expect(ui['loading-fill'].style.width).toBe('0%');
  });

  it('필요한 화면 요소가 없으면 알려 준다', () => {
    document.body.innerHTML = '';
    expect(() => findUserInterface(document)).toThrow('화면 요소가 없다: #loading-screen');
  });
});
