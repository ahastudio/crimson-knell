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

describe('시작 버튼 글자', () => {
  it('저장이 있으면 이어하기, 없으면 시작이라고 쓴다', () => {
    const saved = gameWith({ scene: 'title' });
    saved.checkpoint = { room: saved.room, placement: saved.startPlacement };
    expect([
      render(saved)['start-button'].textContent,
      render(gameWith({ scene: 'title' }))['start-button'].textContent,
    ]).toEqual(['이어하기 (Z 또는 Enter)', '시작 (Z 또는 Enter)']);
  });
});

describe('새로 시작 버튼', () => {
  it('저장이 있는 타이틀에서만 보인다', () => {
    const saved = gameWith({ scene: 'title' });
    saved.checkpoint = { room: saved.room, placement: saved.startPlacement };
    expect([
      isShown(render(saved), 'new-game-button'),
      isShown(render(gameWith({ scene: 'title' })), 'new-game-button'),
      isShown(render(gameWith({ scene: 'play', checkpoint: saved.checkpoint })), 'new-game-button'),
    ]).toEqual([true, false, false]);
  });
});

describe('수집 표시', () => {
  it('플레이 중에만 유물 수와 생명 조각 수를 보인다', () => {
    const play = gameWith({
      scene: 'play',
      collection: collection({ relics: 3, total: 12, fragments: 5 }),
    });
    const title = gameWith({ scene: 'title' });
    const ui = render(play);
    expect([ui['collection-status'].textContent, isShown(ui, 'collection-status')]).toEqual([
      '유물 3/12 (25%) · 생명 조각 1/4',
      true,
    ]);
    expect(isShown(render(title), 'collection-status')).toBe(false);
  });

  it('봉인이 있으면 봉인 수도 함께 보인다', () => {
    const game = gameWith({ scene: 'play', collection: collection({ total: 1 }) });
    game.seals.add('red');
    game.seals.add('gold');
    expect(render(game)['collection-status'].textContent).toBe(
      '유물 0/1 (0%) · 생명 조각 0/4 · 봉인 2/3',
    );
  });
});

describe('엔딩 수집 표시', () => {
  it('엔딩에서 모은 유물 수를 보이고, 엔딩이 아니면 비운다', () => {
    const won = gameWith({
      scene: 'play',
      isWon: true,
      collection: collection({ relics: 5, total: 8 }),
    });
    const playing = gameWith({ scene: 'play', collection: collection({ relics: 5, total: 8 }) });
    expect([
      render(won)['ending-collection'].textContent,
      render(playing)['ending-collection'].textContent,
    ]).toEqual(['유물 5/8 (62%) · 생명 조각 0/4', '']);
  });

  it('엔딩에서는 위쪽 수집 표시를 숨겨 같은 수가 두 번 보이지 않게 한다', () => {
    const won = gameWith({ scene: 'play', isWon: true });
    const playing = gameWith({ scene: 'play' });
    expect([
      render(won)['collection-status'].hidden,
      render(playing)['collection-status'].hidden,
    ]).toEqual([true, false]);
  });
});

describe('능력 표시', () => {
  it('얻은 능력 수가 수집 표시에 보이고, 대시를 얻으면 대시 버튼이 보인다', () => {
    const game = gameWith({
      scene: 'play',
      collection: collection({ total: 1 }),
      abilities: { ...createTestGame().abilities, hasDoubleJump: true, hasDash: true },
    });
    const ui = render(game);
    expect([ui['collection-status'].textContent, isShown(ui, 'touch-dash')]).toEqual([
      '유물 0/1 (0%) · 생명 조각 0/4 · 능력 2/3',
      true,
    ]);
  });

  it('대시가 없으면 대시 버튼이 숨겨진다', () => {
    expect(isShown(render(gameWith({ scene: 'play' })), 'touch-dash')).toBe(false);
  });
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

  it('이미지를 받지 못했을 때만 로딩 화면에 실패 알림을 보인다', () => {
    expect([
      isShown(render(gameWith({ scene: 'loading' })), 'loading-error'),
      isShown(render(gameWith({ scene: 'loading', hasLoadFailed: true })), 'loading-error'),
    ]).toEqual([false, true]);
  });

  it('필요한 화면 요소가 없으면 알려 준다', () => {
    document.body.innerHTML = '';
    expect(() => findUserInterface(document)).toThrow('화면 요소가 없다: #loading-screen');
  });
});
