import { expect, test } from '@playwright/test';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame, waitForScene } from './gamePage';

const WALK = { roomId: 'E0', restRoomId: 'ER', tile: 16, seconds: 0.2 };

interface Walk {
  roomId: string;
  restRoomId: string;
  tile: number;
  seconds: number;
}

function collectThenRest(hooks: DeveloperHooks, walk: Walk): { relics: number; room: string } {
  const standOn = (roomId: string, cell: string): void => {
    hooks.enterRoom(roomId);
    const grid = hooks.app.game.room.grid;
    const row = grid.findIndex((line) => line.includes(cell));
    hooks.placeAt((grid[row]?.indexOf(cell) ?? 0) * walk.tile, (row + 1) * walk.tile);
    hooks.step({ seconds: walk.seconds, codes: [] });
  };
  standOn(walk.roomId, 'o');
  standOn(walk.restRoomId, 'R');
  return { relics: hooks.app.game.collection.relicCount, room: hooks.app.game.room.id };
}

function startAgain(hooks: DeveloperHooks): { relics: number; room: string; hp: number } {
  hooks.pause(true);
  hooks.startPlay();
  const game = hooks.app.game;
  return { relics: game.collection.relicCount, room: game.room.id, hp: game.player.hp };
}

test.describe('저장', () => {
  test('쉼터에서 쉬고 다시 열어 시작하면 쉼터에서 모은 것을 가지고 이어서 한다', async ({
    page,
  }) => {
    await openPlay(page);
    const before = await runInGame({ page, script: collectThenRest, argument: WALK });
    await page.reload();
    await waitForScene(page, 'title');
    const after = await runInGame({ page, script: startAgain, argument: null });
    expect([before.relics > 0, after.relics, after.room]).toEqual([
      true,
      before.relics,
      WALK.restRoomId,
    ]);
  });

  test('쉼터에서 쉬지 않았으면 다시 열어도 처음부터 시작한다', async ({ page }) => {
    await openPlay(page);
    await page.reload();
    await waitForScene(page, 'title');
    const after = await runInGame({ page, script: startAgain, argument: null });
    expect([after.relics, after.room]).toEqual([0, 'A']);
  });

  test('저장이 있으면 타이틀에 새로 시작 버튼이 있고, 누르면 처음 방에서 모은 것 없이 시작한다', async ({
    page,
  }) => {
    await openPlay(page);
    await runInGame({ page, script: collectThenRest, argument: WALK });
    await page.reload();
    await waitForScene(page, 'title');
    await page.locator('#new-game-button').click();
    await waitForScene(page, 'play');
    const fresh = await runInGame({ page, script: startAgain, argument: null });
    await page.reload();
    await waitForScene(page, 'title');
    await expect(page.locator('#new-game-button')).toBeHidden();
    expect([fresh.relics, fresh.room]).toEqual([0, 'A']);
  });

  test('저장이 없으면 타이틀에 새로 시작 버튼이 보이지 않는다', async ({ page }) => {
    await page.goto('/');
    await waitForScene(page, 'title');
    await expect(page.locator('#new-game-button')).toBeHidden();
  });
});
