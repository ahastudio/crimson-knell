import type { Game } from '../domain/shared/types';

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
 * 게임을 보이는 데 필요한 바깥 자원(그림)을 받아 두는 출구다.
 */
export interface AssetStore {
  loadAll: () => Promise<void>;
}

export type RandomSource = () => number;
