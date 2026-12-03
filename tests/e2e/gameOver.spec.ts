import { expect, test } from '@playwright/test';
import { PLAYER } from '../../src/domain/shared/constants';
import type { Enemy } from '../../src/domain/shared/types';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const DEFEAT = {
  feet: { x: 320, y: 192 },
  hitSeconds: 0.2,
  pressSeconds: 0.1,
  promptWaitSeconds: 1,
};

function loseLastHealth(
  hooks: DeveloperHooks,
  defeat: typeof DEFEAT,
): { sceneAfterHit: string; sceneAfterEarlyPress: string } {
  function findGhoul(): Enemy {
    const found = hooks.app.game.enemies.find((enemy) => enemy.kind === 'ghoul');
    if (found === undefined) {
      throw new Error('불타는 구울이 없다');
    }
    return found;
  }
  function touchGhoul(): void {
    const player = Object.assign(hooks.app.game.player, { hp: 1, invincibleSeconds: 0 });
    const ghoul = findGhoul();
    Object.assign(ghoul, { x: player.x, y: player.y + player.height - ghoul.height });
    hooks.step({ seconds: defeat.hitSeconds });
  }
  function pressEarly(): string {
    hooks.step({ seconds: defeat.pressSeconds, codes: ['KeyZ'] });
    return hooks.app.game.scene;
  }
  hooks.enterRoom('C');
  hooks.placeAt(defeat.feet.x, defeat.feet.y);
  touchGhoul();
  const sceneAfterHit = hooks.app.game.scene;
  return { sceneAfterHit, sceneAfterEarlyPress: pressEarly() };
}

function restartAfterPrompt(
  hooks: DeveloperHooks,
  defeat: typeof DEFEAT,
): { scene: string; roomId: string; hp: number } {
  hooks.step({ seconds: defeat.promptWaitSeconds });
  hooks.step({ seconds: defeat.pressSeconds, codes: ['KeyZ'] });
  const game = hooks.app.game;
  return { scene: game.scene, roomId: game.room.id, hp: game.player.hp };
}

test.describe('게임 오버', () => {
  test('체력이 0이면 게임 오버가 되고, 잠깐 뒤 Z로 묘지 입구에서 다시 시작한다', async ({
    page,
  }) => {
    const errors = await openPlay(page);
    const defeat = await runInGame({ page, script: loseLastHealth, argument: DEFEAT });
    const restart = await runInGame({ page, script: restartAfterPrompt, argument: DEFEAT });
    expect([defeat, restart, errors]).toEqual([
      { sceneAfterHit: 'gameover', sceneAfterEarlyPress: 'gameover' },
      { scene: 'play', roomId: 'A', hp: PLAYER.maxHp },
      [],
    ]);
  });
});
