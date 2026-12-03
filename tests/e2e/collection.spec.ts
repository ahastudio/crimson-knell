import { expect, test } from '@playwright/test';
import { HEALTH_FRAGMENTS_PER_HEART, PLAYER, TILE_SIZE } from '../../src/domain/shared/constants';
import type { DeveloperHooks } from '../../src/ui/developerHooks';
import { openPlay, runInGame } from './gamePage';

const SPOT = { groundRow: 11, column: 8, settleSeconds: 0.3, tileSize: TILE_SIZE };

interface Pickup {
  spot: typeof SPOT;
  cell: string;
  before: { fragments: number; hp: number };
}

interface Status {
  relics: number;
  total: number;
  maxHp: number;
  hp: number;
}

/**
 * 지금 방의 땅 위 한 칸에 줍는 것을 놓고 그 위에 서서 잠깐 시간을 보낸 뒤 상태를 돌려준다.
 * 브라우저로 문자열로 넘어가므로 필요한 도우미는 모두 이 함수 안에 둔다.
 */
function standOnPickup(hooks: DeveloperHooks, pickup: Pickup): Status {
  const { spot, before } = pickup;
  function arrange(): void {
    const line = hooks.app.game.room.grid[spot.groundRow];
    if (line !== undefined) {
      line[spot.column] = pickup.cell;
    }
    Object.assign(hooks.app.game.collection, { healthFragments: before.fragments });
    hooks.app.game.player.hp = before.hp;
  }
  function standThere(): Status {
    const game = hooks.app.game;
    const centerX = spot.column * spot.tileSize + spot.tileSize / 2;
    hooks.placeAt(centerX, (spot.groundRow + 1) * spot.tileSize);
    hooks.step({ seconds: spot.settleSeconds });
    return {
      relics: game.collection.relicCount,
      total: game.collection.totalRelics,
      maxHp: game.maxHp,
      hp: game.player.hp,
    };
  }
  arrange();
  return standThere();
}

test.describe('수집', () => {
  test('유물을 주우면 개수가 늘고 화면에 유물 수가 보인다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: standOnPickup,
      argument: {
        spot: SPOT,
        cell: 'o',
        before: { fragments: 0, hp: PLAYER.maxHp },
      },
    });
    await page.evaluate('window.crimsonKnell.draw()');
    expect(result.relics).toBe(1);
    await expect(page.locator('#collection-status')).toContainText('유물 1/');
  });

  test('생명 조각을 네 개 모으면 최대 체력이 한 칸 늘고 체력이 가득 찬다', async ({ page }) => {
    await openPlay(page);
    const result = await runInGame({
      page,
      script: standOnPickup,
      argument: {
        spot: SPOT,
        cell: 'h',
        before: { fragments: HEALTH_FRAGMENTS_PER_HEART - 1, hp: 1 },
      },
    });
    expect([result.maxHp, result.hp]).toEqual([PLAYER.maxHp + 1, PLAYER.maxHp + 1]);
  });
});
