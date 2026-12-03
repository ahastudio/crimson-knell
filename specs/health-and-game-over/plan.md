# Implementation Plan: 체력과 게임 오버

## Summary

Domain의 `hurtPlayer`가 피해를, `hazards.ts`가 가시를, `scenes.ts`가 게임 오버와 다시 시작을 맡는다. Infrastructure가 게임 오버 overlay를 보인다.

## Requirements

1. 피해, 무적, knockback.
2. 가시 튕김.
3. 게임 오버와 다시 시작.
4. 게임 오버 overlay.

## Critical Files

### New Files

- `src/domain/game/hurtPlayer.ts`
- `src/domain/game/hazards.ts`

### Modified Files

- `src/domain/game/scenes.ts`
- `src/domain/game/enterRoom.ts`
- `src/infrastructure/html/userInterface.ts`

### Reference Files

- `src/infrastructure/canvas/heroPose.ts`
- `src/domain/world/cellsInBox.ts`
- `src/ui/keyboard.ts`
- `src/application/handleKeys.ts`
- `src/application/advanceGame.ts`

## Architecture

### User Flow

```text
적에 닿음 → 체력 감소, 무적, knockback / 가시에 닿음 → 그 자리에서 튕김, 무적
체력 0 → 게임 오버 → 0.8초 뒤 Z 키 → 시작 방
```

### Event Flow

```text
1. Domain touchesPlayer / touchSpikes
       ↓
2. Domain hurtPlayer: 체력, 무적, knockback, 히트 스톱
       ↓
3. 가시도 같은 피해와 knockback

1. Domain hurtPlayer: 체력 0 → gameover scene
       ↓
2. Domain updateGameOver: 0.8초 뒤 Z 키 → respawn
       ↓
3. Infrastructure updateUserInterface: 게임 오버 overlay
```

### Domain Model

```text
Player
└── hp, invincibleSeconds, hurtSeconds
Game.scene  play → gameover → play
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/gameOver.spec.ts`의 「체력이 0이면 게임 오버가 되고, 잠깐 뒤 Z로 묘지 입구에서 다시 시작한다」, `tests/e2e/touchControls.spec.ts`의 「게임 오버에서는 스틱과 버튼 대신 다시 시작 버튼이 보이고, 누르면 다시 시작한다」, `tests/e2e/spikes.spec.ts`의 「가시에 찔리면 그 자리에서 한 번 튕기고 잠깐 무적이며 방 밖으로 나오지 않는다」, `tests/e2e/presentation.spec.ts`의 「게임 오버는 흐려진 화면 위에 글이 차례로 나타난다」. 가장 먼저 쓰고, 실패하는 것을 본다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 키보드

**Red:** `src/ui/keyboard.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. E2E 테스트에서 Z 키를 누르면 게임 오버 뒤 시작 방에서 다시 시작해야 한다. UI는 키 이벤트를 Application에 넘겨 입력에 모으게 해야 한다.

**Green:** `src/ui/keyboard.ts` - `bindKeyboard`. 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`의 키 듣기를 가짜로 막는다. 키를 눌러도 아무 일도 일어나지 않지만 화면은 보인다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 3: Application Layer - 키 입력

**Red:** `src/application/handleKeys.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. UI가 넘긴 Z 키를 입력 상태에 담고, 게임이 쓰는 키인지 UI에 알려 줘야 한다. 

**Green:** `src/application/handleKeys.ts` - `pressGameKey`. 안쪽 Layer: Domain `Input`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `pressGameKey`.

**Refactoring:** 필요 없음

### Step 4: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. Z 키를 누른 프레임을 Application이 Domain에 한 step으로 넘겨 게임 오버에서 다시 시작되어야 한다. 누른 키는 한 번만 써야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 5: Domain Layer - 피해

**Red:** `src/domain/game/hurtPlayer.test.ts` - 「체력을 하나 잃고 무적이 되며 맞은 반대쪽으로 튕긴다」. 적이나 불덩이에 닿으면 Domain이 체력을 하나 줄이고, 무적과 knockback을 걸어야 한다.

**Green:** `src/domain/game/hurtPlayer.ts` - `hurtPlayer`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: Application이 쓰던 가짜 `updateGame`의 피해 부분.

**Refactoring:** 필요 없음

### Step 6: Domain Layer - 가시

**Red:** `src/domain/game/hazards.test.ts` - 「가시에 닿으면 다치고 그 자리에서 한 번 튕기며 무적이 된다」. 가시에 닿으면 Domain이 적에게 맞았을 때와 같이 체력을 깎고 그 자리에서 한 번 튕기며 무적으로 만들어야 한다.

**Green:** `src/domain/game/hazards.ts` - `touchSpikes`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 앞 Step이 쓰던 가짜 가시 판정.

**Refactoring:** 필요 없음

### Step 7: Domain Layer - 게임 오버

**Red:** `src/domain/game/scenes.test.ts` - 「게임 오버에서 잠깐 기다린 뒤 Z로 묘지 입구에서 다시 시작한다」. E2E 테스트에서 체력이 0이 되면 게임 오버가 되고, 잠깐 뒤 Z 키로 시작 방에서 다시 시작해야 한다. Domain이 scene을 바꾸고 되살려야 한다.

**Green:** `src/domain/game/scenes.ts` - `updateGameOver`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 게임 오버 처리.

**Refactoring:** 필요 없음

### Step 8: Infrastructure Layer - 게임 오버 overlay

**Red:** `src/infrastructure/html/userInterface.test.ts` - 「타이틀과 게임 오버를 장면에 맞춰 보이고, 게임 오버 안내는 잠깐 뒤에 보인다」. E2E 테스트에서 게임 오버 화면과 안내가 보이도록, Infrastructure가 scene에 맞춰 overlay를 보여야 한다.

**Green:** `src/infrastructure/html/userInterface.ts` - `updateSceneLayers`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `GameScreen`의 게임 오버 부분.

**Refactoring:** 필요 없음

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

1. 가시에 닿아 그 자리에서 튕기고 방이 바뀌지 않는지 본다.
2. 체력을 모두 잃어 게임 오버 화면을 보고 Z 키로 다시 시작한다.

## Considerations

### 기존 코드 재사용

가시 칸 찾기는 `hasCellInBox`를 쓴다.

### 호환성

없음
