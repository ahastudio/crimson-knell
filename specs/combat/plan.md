# Implementation Plan: 전투

## Summary

Domain의 `updateAttack`이 공격을, `damageEnemy`와 `hitWall`이 맞은 결과를, `updateEnemies`와 종류별 행동이 적을, `updateAngel`이 보스를 맡는다. Infrastructure가 공격 궤적, 적, 체력 막대를 그린다.

## Requirements

1. 공격 시작(버퍼, 쿨다운, 다침).
2. 맞는 구간의 적, 불덩이, 벽 맞히기.
3. 맞은 뒤 결과(피해, 번쩍임, 밀림, 히트 스톱, 튀어 오르기).
4. 공격 궤적 그리기.
5. 적 만들기(위치, 체력, 처음 상태).
6. 종류별 행동.
7. 닿음 판정과 피격.
8. 적 그리기.
9. 보스의 상태별 행동.
10. 보스 체력 기억.
11. 끝 화면.
12. 체력 막대.

## Critical Files

### New Files

- `src/domain/combat/attack.ts`
- `src/domain/combat/damageEnemy.ts`
- `src/infrastructure/canvas/drawHero.ts`
- `src/domain/enemies/createEnemy.ts`
- `src/domain/enemies/updateEnemy.ts`
- `src/domain/enemies/walker.ts`
- `src/domain/enemies/skeleton.ts`
- `src/domain/enemies/ghost.ts`
- `src/domain/enemies/cat.ts`
- `src/domain/enemies/ghoul.ts`
- `src/domain/enemies/wizard.ts`
- `src/domain/game/actors.ts`
- `src/infrastructure/canvas/drawEnemies.ts`
- `src/domain/enemies/angel.ts`

### Modified Files

- `src/domain/combat/damageEnemy.ts`
- `src/domain/game/scenes.ts`
- `src/infrastructure/canvas/drawHud.ts`

### Reference Files

- `src/domain/combat/breakWall.ts`
- `src/domain/shared/boxes.ts`
- `src/domain/enemies/relation.ts`
- `src/domain/enemies/turning.ts`
- `src/domain/enemies/behavior.ts`
- `src/domain/game/enterRoom.ts`
- `src/ui/keyboard.ts`
- `src/application/handleKeys.ts`
- `src/application/advanceGame.ts`

## Architecture

### User Flow

```text
Z 키 누름 → 공격 시작 → 맞는 구간 → 적 맞힘 → 히트 스톱, 적 밀림 → 공격 끝
방에 들어감 → 적 등장 → 적이 움직임 → 몸에 닿으면 주인공이 다침 / 공격하면 적이 다침
보스 방 들어감 → 경고 문구 → 맴돌기 / 젖히기 / 내리꽂기 → 공격 → 쓰러뜨림 → 끝 화면
```

### Event Flow

```text
1. Domain updateInputBuffers: 공격 버퍼
       ↓
2. Domain updateAttack: 시작 또는 진행
       ↓
3. attackBox와 겹치는 적, 불덩이, 벽
       ↓
4. damageEnemy / hitWall

1. Domain updatePlay
       ↓
2. Domain updateEnemies: 적마다
       ↓
3. Domain updateEnemy → 종류별 행동
       ↓
4. touchesPlayer → hurtPlayer

1. Domain enterRoom(D): createEnemy(bossHp)
       ↓
2. Domain updateAngel: hover → wind → swoop → return
       ↓
3. Domain damageEnemy: game.bossHp 갱신
       ↓
4. 쓰러짐 → winDelaySeconds → showEnding
```

### Domain Model

```text
Attack
├── direction       side / down
├── elapsedSeconds  지난 시간
├── hitEnemies      이미 맞힌 적
├── hasHitWall      벽을 쳤는가
└── hasBounced      튀어 올랐는가
Enemy
├── kind     skeleton / ghost / cat / ghoul / wizard / angel
├── state    hidden / rise / walk / idle / cast / ...
├── hp, isDead
└── facing, velocityX, velocityY
Game
├── bossHp          깎은 보스 체력(없으면 null)
├── isBossDefeated
└── winDelaySeconds
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/combat.spec.ts`의 「해골의 몸에 닿으면 주인공이 다치고 해골은 다치지 않는다」, 「Z로 세 번 베면 해골이 쓰러진다」, 「적을 맞히는 동안 주인공은 제자리에 있다」, 「부서지는 벽을 치는 동안 주인공은 제자리에 있다」, `tests/e2e/boss.spec.ts`의 「보스 방을 나갔다 와도 깎은 보스 체력이 그대로다」, 「천사를 공격으로 쓰러뜨리면 끝 화면이 나온다」, `tests/e2e/touchControls.spec.ts`의 「Z 버튼을 누르면 주인공이 칼을 휘두른다」, 「엔딩에서는 스틱과 버튼 대신 타이틀로 버튼이 보이고, 누르면 타이틀로 간다」. 가장 먼저 쓰고, 실패하는 것을 본다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 키보드

**Red:** `src/ui/keyboard.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. E2E 테스트에서 Z 키와 ↓ 키를 누르면 주인공이 베어야 한다. UI는 키 이벤트를 Application에 넘겨 입력에 모으게 해야 한다.

**Green:** `src/ui/keyboard.ts` - `bindKeyboard`. 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`의 키 듣기를 가짜로 막는다. 키를 눌러도 아무 일도 일어나지 않지만 화면은 보인다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 3: Application Layer - 키 입력

**Red:** `src/application/handleKeys.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. UI가 넘긴 Z 키와 ↓ 키를 입력 상태에 담고, 게임이 쓰는 키인지 UI에 알려 줘야 한다. 

**Green:** `src/application/handleKeys.ts` - `pressGameKey`. 안쪽 Layer: Domain `Input`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `pressGameKey`.

**Refactoring:** 필요 없음

### Step 4: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. Z 키를 누른 프레임을 Application이 Domain에 한 step으로 넘겨 공격이 시작되어야 한다. 누른 키는 한 번만 써야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 5: Domain Layer - 공격 범위

**Red:** `src/domain/combat/attack.test.ts` - 「옆 공격은 보는 쪽으로 찌르는 거리만큼 뻗는다」. E2E 테스트에서 Z 키를 세 번 누르면 적이 쓰러져야 한다. Domain이 공격이 닿는 범위(`attackBox`)를 정해야 한다.

**Green:** `src/domain/combat/attack.ts` - `attackBox`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 공격 궤적은 아직 그려지지 않는다. 교체하는 바깥 stub: Application이 쓰던 가짜 `updateGame`의 공격 부분.

**Refactoring:** 방향별 상자는 함수 표로 고른다.

### Step 6: Domain Layer - 맞힌 뒤

**Red:** `src/domain/combat/damageEnemy.test.ts` - 「체력을 하나 깎고 번쩍이며 맞은 쪽으로 밀려난다」. 공격 범위에 든 적에게 피해, 번쩍임, 밀림, 히트 스톱이 일어나야 한다.

**Green:** `src/domain/combat/damageEnemy.ts` - `damageEnemy`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 앞 Step이 쓰던 가짜 피해 처리.

**Refactoring:** 쓰러짐 처리(불꽃, 보스 기록)는 따로 나눈다.

### Step 7: Domain Layer - 적과 닿음

**Red:** `src/domain/game/actors.test.ts` - 「닿은 적은 움직이고 주인공을 다치게 한다」. E2E 테스트에서 적의 몸에 닿으면 주인공이 다쳐야 한다. Domain `game` 모듈이 적마다 갱신하고 닿음을 `hurtPlayer`로 이어야 한다.

**Green:** `src/domain/game/actors.ts` - `updateEnemies`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 적 갱신과 가짜 닿음.

**Refactoring:** 필요 없음

### Step 8: Domain Layer - 숨어 있던 적 일어나기

**Red:** `src/domain/enemies/skeleton.test.ts` - 「주인공이 가까이 오면 땅에서 일어나기 시작한다」. `updateEnemies`가 부르는 숨어 있던 적 행동이 가까이 온 주인공을 알아채고 땅에서 일어나야 한다.

**Green:** `src/domain/enemies/skeleton.ts` - `updateSkeleton`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 적 행동 가운데 숨어 있던 적.

**Refactoring:** 상태별 행동을 표로 고른다.

### Step 9: Domain Layer - 불덩이 던지기

**Red:** `src/domain/enemies/wizard.test.ts` - 「모으는 중 한 번만 주인공을 향해 정한 속도로 던진다」. `updateEnemies`가 부르는 불덩이를 던지는 적 행동이 모으는 중 한 번만 주인공을 향해 불덩이를 던져야 한다.

**Green:** `src/domain/enemies/wizard.ts` - `updateWizard`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 적 행동 가운데 불덩이를 던지는 적.

**Refactoring:** 쉬기와 모으기를 함수 둘로 나눈다.

### Step 10: Domain Layer - 닿을 수 있는 적

**Red:** `src/domain/enemies/updateEnemy.test.ts` - 「땅속이거나 막 일어나는 해골에는 닿지 않는다」. `touchesPlayer`가 땅속에 있거나 막 일어나는 적은 닿음에서 빼야 한다.

**Green:** `src/domain/enemies/updateEnemy.ts` - `isTouchable`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 닿음 판정.

**Refactoring:** 필요 없음

### Step 11: Domain Layer - 보스 패턴

**Red:** `src/domain/enemies/angel.test.ts` - 「다 젖히면 주인공 쪽으로 내리꽂는다」. 보스 방에서 보스가 맴돌고, 젖히고, 내리꽂는 순서를 되풀이해야 한다. Domain의 `updateAngel`이 상태별로 움직인다.

**Green:** `src/domain/enemies/angel.ts` - `updateAngel`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 보스 행동.

**Refactoring:** 상태별 행동을 표로 고른다.

### Step 12: Domain Layer - 체력 기억

**Red:** `src/domain/enemies/createEnemy.test.ts` - 「보스는 기억한 체력이 있으면 그 체력으로 시작한다」. 방을 나갔다 와도 깎은 체력이 남으려면, `createEnemy`가 게임 상태의 보스 체력으로 보스를 만들어야 한다.

**Green:** `src/domain/enemies/createEnemy.ts` - `createEnemy`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 보스 체력.

**Refactoring:** 필요 없음

### Step 13: Infrastructure Layer - 공격 궤적

**Red:** `src/infrastructure/canvas/drawHero.test.ts` - 「맞는 구간의 공격은 아래 베기, 오른쪽 찌르기, 왼쪽 찌르기 궤적을 그린다」. E2E 테스트에서 공격이 맞는 구간을 눈으로 볼 수 있게, Infrastructure가 공격 궤적을 그려야 한다.

**Green:** `src/infrastructure/canvas/drawHero.ts` - `drawHero`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 그리기의 공격 궤적 부분.

**Refactoring:** 궤적 각도는 이름 있는 도(degree) 값으로 둔다.

### Step 14: Infrastructure Layer - 적 그리기

**Red:** `src/infrastructure/canvas/drawEnemies.test.ts` - 「해골은 숨으면 일어나기 첫 칸, 일어나는 중이면 일어나기, 걸으면 걷기 이미지다」. E2E 테스트에서 적의 상태가 화면에 보이도록, Infrastructure가 종류와 상태에 맞는 이미지를 골라 그려야 한다.

**Green:** `src/infrastructure/canvas/drawEnemies.ts` - `drawEnemies`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 그리기의 적 부분.

**Refactoring:** 이미지 고르기는 종류별 함수 표(`POSES`)로 둔다.

### Step 15: Infrastructure Layer - 체력 막대

**Red:** `src/infrastructure/canvas/drawHud.test.ts` - 「살아 있는 보스가 있으면 보스 체력 막대를 그린다」. E2E 테스트에서 체력을 깎으면 막대가 줄어드는 것을 보도록, Infrastructure가 살아 있는 보스의 체력 막대를 그려야 한다.

**Green:** `src/infrastructure/canvas/drawHud.ts` - `drawHud`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 그리기의 체력 막대 부분.

**Refactoring:** 막대의 바탕과 남은 체력을 함수 둘로 나눈다.

## Verification

### Build

```bash
pnpm run typecheck
```

### Test

```bash
pnpm run check
pnpm run test:e2e
```

### Manual Test

1. 적 앞에서 Z 키를 세 번 누른다.
2. 공중에서 ↓ + Z 키로 적을 맞혀 튀어 오르는지 본다.
3. 숨어 있는 적에게 다가가 일어나는지 본다.
4. 불덩이를 던지는 적의 사정거리 안에 들어가 불덩이가 날아오는지 본다.
5. 보스 방에 들어가 보스의 패턴을 본다.
6. 체력을 깎은 뒤 방을 나갔다 와서 체력 막대가 그대로인지 본다.
7. 쓰러뜨려 끝 화면을 본다.

## Considerations

### 기존 코드 재사용

상자 겹침은 `src/domain/shared/boxes.ts`의 `overlaps`를 쓴다.

주인공과의 거리는 `relationToPlayer`, 돌기는 `turnTowardEvery`와 `faceToward`를 같이 쓴다.

상태 바꾸기는 `changeState`를 쓴다.

### 호환성

없음
