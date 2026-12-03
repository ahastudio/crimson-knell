import { updatePlay } from '../../src/domain/game/updatePlay';
import { createInput, pressKey, releaseKey } from '../../src/domain/input/input';
import { TILE_SIZE } from '../../src/domain/shared/constants';
import type { Game, Input } from '../../src/domain/shared/types';

/**
 * 실제 물리(updatePlay)로 입력 조합을 테스트해 보는 봇이다. 방을 걸어서 지날 수 있는지 확인하는 데 쓴다.
 */
export interface Plan {
  direction: string | null;
  moveFrames: number;
  jumpFrames: number;
  jumpAt: number;
  doubleJumpAt: number | null;
  dashAt: number | null;
}

export interface Target {
  feetRow: number;
  columns: readonly number[];
}

const STEPS_PER_SECOND = 120;
const STEP_SECONDS = 1 / STEPS_PER_SECOND;
const LANDING_TOLERANCE_ROWS = 0.05;
const DIRECTIONS: readonly (string | null)[] = ['ArrowLeft', 'ArrowRight', null];
const MOVE_OPTIONS = 5;
const MOVE_STEP_FRAMES = 30;
const JUMP_FRAMES = 40;
const DOUBLE_JUMP_OPTIONS = 3;
const DOUBLE_JUMP_STEP_FRAMES = 10;
const DASH_OPTIONS = 2;
const DASH_STEP_FRAMES = 15;

function steps({ count, size, first }: { count: number; size: number; first: number }): number[] {
  return Array.from({ length: count }, (_value, index) => first + index * size);
}

const MOVE_FRAMES: readonly number[] = steps({
  count: MOVE_OPTIONS,
  size: MOVE_STEP_FRAMES,
  first: 0,
});
const DOUBLE_JUMP_AT: readonly (number | null)[] = [
  null,
  ...steps({
    count: DOUBLE_JUMP_OPTIONS,
    size: DOUBLE_JUMP_STEP_FRAMES,
    first: JUMP_FRAMES + DOUBLE_JUMP_STEP_FRAMES,
  }),
];
const DASH_AT: readonly (number | null)[] = [
  null,
  ...steps({ count: DASH_OPTIONS, size: DASH_STEP_FRAMES, first: DASH_STEP_FRAMES }),
];

function isDown(frame: number, plan: Plan): boolean {
  const since = frame - plan.jumpAt;
  const first = since >= 0 && since < plan.jumpFrames;
  const second =
    plan.doubleJumpAt !== null &&
    since >= plan.doubleJumpAt &&
    since < plan.doubleJumpAt + plan.jumpFrames;
  return first || second;
}

function moveKeys(frame: number, plan: Plan): string[] {
  return plan.direction !== null && frame < plan.moveFrames ? [plan.direction] : [];
}

function jumpKeys(frame: number, plan: Plan): string[] {
  return isDown(frame, plan) ? ['KeyX'] : [];
}

function dashKeys(frame: number, plan: Plan): string[] {
  return plan.dashAt !== null && frame === plan.dashAt ? ['KeyC'] : [];
}

function keysAt(frame: number, plan: Plan): string[] {
  return [...moveKeys(frame, plan), ...jumpKeys(frame, plan), ...dashKeys(frame, plan)];
}

function applyKeys(input: Input, keys: readonly string[]): void {
  for (const code of [...input.held]) {
    if (!keys.includes(code)) {
      releaseKey(input, code);
    }
  }
  for (const code of keys) {
    pressKey(input, code);
  }
}

/**
 * 계획대로 입력을 넣어 정해진 프레임 수만큼 게임을 돌린다.
 */
export function simulate({ game, plan, frames }: { game: Game; plan: Plan; frames: number }): void {
  const input = createInput();
  for (let frame = 0; frame < frames; frame += 1) {
    applyKeys(input, keysAt(frame, plan));
    updatePlay({ game, input, deltaSeconds: STEP_SECONDS });
    input.pressed.clear();
  }
}

/**
 * 세계 좌표로 본 주인공의 발 높이(칸 단위)와 가운데 칸이다.
 */
export function worldFeet(game: Game): { row: number; column: number } {
  const { player, room } = game;
  return {
    row: room.worldRow + (player.y + player.height) / TILE_SIZE,
    column: room.worldColumn + Math.floor((player.x + player.width / 2) / TILE_SIZE),
  };
}

export function isStandingOn(game: Game, target: Target): boolean {
  const feet = worldFeet(game);
  return (
    game.player.isOnGround &&
    Math.abs(feet.row - target.feetRow) < LANDING_TOLERANCE_ROWS &&
    target.columns.includes(feet.column)
  );
}

export function allPlans(runUps: readonly number[]): Plan[] {
  return runUps.flatMap((jumpAt) =>
    DIRECTIONS.flatMap((direction) =>
      MOVE_FRAMES.flatMap((moveFrames) =>
        DOUBLE_JUMP_AT.flatMap((doubleJumpAt) =>
          DASH_AT.map((dashAt) => ({
            direction,
            moveFrames,
            jumpFrames: JUMP_FRAMES,
            jumpAt,
            doubleJumpAt,
            dashAt,
          })),
        ),
      ),
    ),
  );
}

export interface Trial {
  makeGame: (startColumn: number) => Game;
  frames: number;
  target: Target;
  runUps?: readonly number[];
}

function usesOnlyAbilities(plan: Plan, game: Game): boolean {
  return (
    (plan.dashAt === null || game.abilities.hasDash) &&
    (plan.doubleJumpAt === null || game.abilities.hasDoubleJump)
  );
}

/**
 * 시작 칸과 입력 계획의 조합 중 하나라도 목표에 서게 하는지 찾는다. 없는 능력을 쓰는 계획은 건너뛴다.
 */
export function canReach(trial: Trial, startColumns: readonly number[]): boolean {
  const probe = trial.makeGame(startColumns[0] ?? 0);
  const plans = allPlans(trial.runUps ?? [0]).filter((plan) => usesOnlyAbilities(plan, probe));
  return startColumns.some((startColumn) =>
    plans.some((plan) => {
      const game = trial.makeGame(startColumn);
      simulate({ game, plan, frames: trial.frames });
      return isStandingOn(game, trial.target);
    }),
  );
}

const CLIMB_CENTER_X = 512;

const DRIFT_SPEED = 20;

function centerX(game: Game): number {
  return game.room.worldColumn * TILE_SIZE + game.player.x + game.player.width / 2;
}

function wantsRight(game: Game): boolean {
  const { velocityX } = game.player;
  return Math.abs(velocityX) > DRIFT_SPEED ? velocityX > 0 : centerX(game) >= CLIMB_CENTER_X;
}

function climbDirection(game: Game, exitRow: number): string {
  const exiting = worldFeet(game).row < exitRow;
  return exiting || wantsRight(game) ? 'ArrowRight' : 'ArrowLeft';
}

function climbKeys({
  game,
  frame,
  exitRow,
}: {
  game: Game;
  frame: number;
  exitRow: number;
}): string[] {
  const tapping = game.player.velocityY > 0 && frame % 2 === 1;
  return [climbDirection(game, exitRow), ...(tapping ? [] : ['KeyX'])];
}

/**
 * 좁은 통로에서 가까운 벽 쪽을 누르고 점프를 번갈아 눌러 벽 점프로 오르는 봇이다. 목표에 서면 참을 돌려준다.
 */
export function climbShaft({
  game,
  frames,
  target,
}: {
  game: Game;
  frames: number;
  target: Target;
}): boolean {
  const input = createInput();
  const exitRow = target.feetRow - 1;
  return Array.from({ length: frames }).some((_value, frame) => {
    applyKeys(input, climbKeys({ game, frame, exitRow }));
    updatePlay({ game, input, deltaSeconds: STEP_SECONDS });
    input.pressed.clear();
    return isStandingOn(game, target);
  });
}

/**
 * 정해진 키를 정해진 프레임 동안 누른 채 게임을 돌린다. 키를 새로 누른 것은 첫 프레임뿐이다.
 */
export function holdKeys({
  game,
  keys,
  frames,
}: {
  game: Game;
  keys: readonly string[];
  frames: number;
}): void {
  const input = createInput();
  for (let frame = 0; frame < frames; frame += 1) {
    applyKeys(input, keys);
    updatePlay({ game, input, deltaSeconds: STEP_SECONDS });
    input.pressed.clear();
  }
}
