import type { Page } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';

export type GameScript<Argument, Result> = (hooks: DeveloperHooks, argument: Argument) => Result;

/**
 * 스크립트를 브라우저의 게임 훅으로 돌린다.
 * 스크립트는 문자열로 넘어가므로 바깥 변수를 쓰지 않고 필요한 값은 모두 argument로 받는다.
 */
export function runInGame<Argument, Result>({
  page,
  script,
  argument,
}: {
  page: Page;
  script: GameScript<Argument, Result>;
  argument: Argument;
}): Promise<Result> {
  return page.evaluate<Result>(
    `(${script.toString()})(window.crimsonKnell, ${JSON.stringify(argument)})`,
  );
}

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  return errors;
}

export async function waitForScene(page: Page, scene: string): Promise<void> {
  await page.waitForFunction((expected) => window.crimsonKnell?.app.game.scene === expected, scene);
}

function startPausedPlay(hooks: DeveloperHooks): void {
  hooks.pause(true);
  hooks.startPlay();
}

/**
 * 게임을 열고 타이틀을 건너뛰어 묘지 입구에서 시작한다.
 * 실제 시간 루프를 멈추고 테스트가 step으로만 시간을 돌린다.
 */
export async function openPlay(page: Page): Promise<string[]> {
  const errors = collectErrors(page);
  await page.goto('/');
  await waitForScene(page, 'title');
  await runInGame({ page, script: startPausedPlay, argument: null });
  return errors;
}
