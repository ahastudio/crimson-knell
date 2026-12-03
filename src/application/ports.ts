import type { SaveData } from '../domain/game/saveData';
import type { Game, View } from '../domain/shared/types';

/**
 * 한 프레임에 무엇이 일어났는지 화면에 알린다.
 * time은 프레임 시각(밀리초), updates는 이번 프레임에 돌린 고정 간격 갱신 수다.
 */
export interface FrameReport {
  time: number;
  updates: number;
}

/**
 * 게임 상태를 사람에게 보이는 출구다. Infrastructure가 캔버스와 HTML로 구현한다.
 */
export interface GameScreen {
  show: (game: Game, frame: FrameReport) => void;
}

/**
 * 게임을 보이는 데 필요한 바깥 자원(이미지)을 받아 두는 출구다.
 */
export interface AssetStore {
  loadAll: () => Promise<void>;
}

/**
 * 소리를 내는 출구다. Infrastructure가 WebAudio로 구현한다.
 */
export type RandomSource = () => number;

/**
 * 저장 데이터를 오래 보관하는 출구다. Infrastructure가 브라우저 저장소로 구현한다.
 */
export interface SaveStore {
  read: () => SaveData | null;
  write: (save: SaveData) => void;
  clear: () => void;
}

export interface KeyListener {
  press: (code: string) => boolean;
  release: (code: string) => void;
  releaseAll: () => void;
}

interface Screen extends GameScreen {
  fit: () => View;
  onStart: (handler: () => void) => void;
  onNewGame: (handler: () => void) => void;
}

/**
 * UI가 게임을 움직이려고 바깥에서 넘겨받는 Port 묶음이다. 브라우저에서는 Infrastructure가 만들고, 테스트에서는 가짜를 넣는다.
 */
export interface Platform {
  screen: Screen;
  assets: AssetStore;
  saves: SaveStore;
  random: RandomSource;
  requestFrames: (onFrame: (time: number) => void) => void;
  onResize: (handler: () => void) => void;
  listenKeys: (listener: KeyListener) => void;
  listenTouchControls: (listener: KeyListener) => void;
}
