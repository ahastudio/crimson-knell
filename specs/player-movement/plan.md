# Implementation Plan: 플레이어 이동

## Summary

UI의 키보드 Controller가 Application의 `handleKeys`로 입력을 모으고, `advanceGame`이 Domain의 달리기, 점프, 충돌 규칙을 고정 간격으로 돌린다. 모바일에서는 `Platform`의 터치 조작이 스틱과 버튼의 입력을 같은 입력에 모은다.

## Requirements

1. 키 입력을 모은다.
2. 달리기 가속과 마찰.
3. 타일 충돌과 한쪽 발판.
4. 점프, 코요테 타임, 입력 버퍼, 점프 끊기.
5. 공중에서 한 번 더 뛰기.
6. 터치로 누른 키를 키보드와 같은 입력에 모은다.
7. 눌린 키를 입력에 넣고 뗀 키를 뺀다.
8. 스틱이 민 방향을 키로 바꾼다.
9. 화면의 스틱과 버튼에서 손가락을 따라가 키를 누르고 뗀다.
10. 브라우저 Platform이 터치 조작을 UI에 넘긴다.

## Critical Files

### New Files

- `src/ui/keyboard.ts`
- `src/application/handleKeys.ts`
- `src/application/advanceGame.ts`
- `src/domain/player/running.ts`
- `src/domain/player/collision.ts`
- `src/domain/input/input.ts`
- `src/domain/input/keyBindings.ts`
- `src/infrastructure/browser/browserPlatform.ts`
- `src/domain/player/jumping.ts`
- `src/domain/input/stick.ts`
- `src/infrastructure/html/touchControls.ts`
- `public/styles/touch.css`

### Modified Files

- 없음

### Reference Files

- `src/domain/world/cells.ts`
- `src/domain/game/updatePlay.ts`
- `src/domain/player/collision.ts`

## Architecture

### User Flow

```text
← → / X 키 누름 → 입력에 담김 → 프레임마다 고정 간격 갱신 → 달리기, 점프, 충돌
X 키 누름 → 점프 입력 버퍼 → 땅에 있으면 뜀 → X 키를 떼면 낮게 끊김
공중에서 X 키를 한 번 더 누름 → 이단 점프 능력이 있으면 다시 뜀
터치 화면 → 스틱과 버튼 두 개 → 달리기, 점프
```

### Event Flow

```text
1. Infrastructure browserPlatform: keydown
       ↓
2. UI bindKeyboard → Application pressGameKey
       ↓
3. UI startGame 프레임 → Application advanceGame
       ↓
4. Domain updatePlay: running → jumping → collision

1. UI keyboard: X 키 누름
       ↓
2. Application handleKeys → Input.pressed
       ↓
3. Domain updateInputBuffers: 점프 버퍼
       ↓
4. Domain updateJumping: 코요테 타임 안이면 뜀, 공중이면 이단 점프 능력이 있을 때 한 번 더 뜀
```

### Domain Model

```text
Input
├── held     누르고 있는 키
└── pressed  이번 갱신에 누른 키
Player
├── x, y, width, height, velocityX, velocityY
└── isOnGround, coyoteSeconds, jumpBufferSeconds, jumpCount
Player
├── velocityY
├── coyoteSeconds, jumpBufferSeconds
└── jumpCount
Game.hasDoubleJump  이단 점프 능력을 얻었는가
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/controls.spec.ts`의 「키마다 점프하는지 확인한다(`${key.code}는 점프한다` 또는 `${key.code}는 점프하지 않는다`)」, `tests/e2e/world.spec.ts`의 「이단 점프가 없으면 벼랑의 첫 발판에 오르지 못한다」, 「이단 점프로 벼랑을 키 입력만으로 올라 종탑에 들어간다」, `tests/e2e/touchControls.spec.ts`의 「스틱을 오른쪽으로 밀면 주인공이 오른쪽으로 걷고, 떼면 멈춘다」, 「스틱을 왼쪽으로 밀면 주인공이 왼쪽으로 걷는다」, 「X 버튼을 누르면 주인공이 뛰어오른다」, 「터치 화면에서는 스틱과 버튼 두 개가 보인다」, 「가로 해상도가 좁으면 X 버튼이 Z 버튼 바로 위에 놓인다」, 「방향이 아니라 가로 해상도로 배치를 정한다」, 「가로 해상도가 좁으면 버튼이 더 작다」, 「타이틀에서는 스틱과 버튼이 보이지 않는다」. 가장 먼저 쓰고, 실패하는 것을 본다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 키보드

**Red:** `src/ui/keyboard.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. E2E 테스트에서 ← → 키를 누르면 주인공이 움직여야 한다. UI는 키 이벤트를 Application에 넘겨 입력에 모으게 해야 한다.

**Green:** `src/ui/keyboard.ts` - `bindKeyboard`. 이 Step이 정하는 Port: `Platform`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`의 키 듣기를 가짜로 막는다. 키를 눌러도 주인공은 움직이지 않는다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 3: UI Layer - 터치 조작 연결

**Red:** `src/ui/keyboard.test.ts` - 「스틱과 버튼이 누른 키는 키보드와 같은 입력에 들어간다」. E2E 테스트가 스틱을 밀면 주인공이 걷고 버튼을 누르면 뛰고 베야 한다. UI는 `Platform`의 터치 조작을 키보드와 같은 입력에 이어 줘야 한다.

**Green:** `src/ui/keyboard.ts` - `bindTouchControls`. 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`을 가짜로 막는다. 스틱과 버튼이 보이지만 눌러도 아무 일도 하지 않는다. 교체하는 바깥 stub: 없다.

**Refactoring:** 키보드와 터치가 같은 `createKeyListener`를 쓴다.

### Step 4: Application Layer - 키 입력

**Red:** `src/application/handleKeys.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. UI가 넘긴 키를 입력 상태에 담고, 게임이 쓰는 키인지 UI에 알려 줘야 한다.

**Green:** `src/application/handleKeys.ts` - `pressGameKey`. 안쪽 Layer: Domain `Input`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `pressGameKey`.

**Refactoring:** 필요 없음

### Step 5: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. 프레임마다 고정 간격으로 Domain을 돌리고, 누른 키는 한 번만 쓰고, 화면에 보여야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 6: Domain Layer - 달리기

**Red:** `src/domain/player/running.test.ts` - 「키를 떼면 마찰로 느려지고 마찰보다 느리면 멈춘다」. `advanceGame`이 돌리는 한 step에서 ← → 키는 가속하고, 키를 떼면 마찰로 멈춰야 한다.

**Green:** `src/domain/player/running.ts` - `updateRunning`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: Application이 쓰던 가짜 `updateGame`의 달리기 부분.

**Refactoring:** 방향과 시간은 `RunStep` 객체 하나로 넘긴다.

### Step 7: Domain Layer - 타일 충돌

**Red:** `src/domain/player/collision.test.ts` - 「땅에 떨어지면 땅 위에 서고 속도를 없앤다」. 달리고 떨어지는 주인공이 벽, 바닥, 천장에서 멈추려면 Domain이 타일 충돌을 처리해야 한다.

**Green:** `src/domain/player/collision.ts` - `moveVertically`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `updateGame`의 충돌 부분.

**Refactoring:** 칸 조회는 `cellAt(room, { x, y })`로 좌표 객체를 받는다.

### Step 8: Domain Layer - 점프

**Red:** `src/domain/player/jumping.test.ts` - 「점프 키를 떼면 오르는 속도를 줄인다」. E2E 테스트에서 X 키를 누르면 뛰어야 한다. Domain이 점프 입력 버퍼, 코요테 타임, 점프 끊기를 처리해야 한다.

**Green:** `src/domain/player/jumping.ts` - `updateJumping`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `updateGame`의 점프 부분.

**Refactoring:** 땅 점프와 이단 점프는 `chooseJump`가 고르는 함수로 나눈다.

### Step 9: Domain Layer - 이단 점프

**Red:** `src/domain/player/jumping.test.ts` - 「얻었으면 공중에서 한 번 더 뛰고 고리 효과를 남긴다」. 공중에서 X 키를 한 번 더 누르면 다시 뛰어야 한다. 이단 점프 능력을 얻은 뒤에만 Domain의 점프가 한 번 더 뛰게 해야 한다.

**Green:** `src/domain/player/jumping.ts` - `updateJumping`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `updateGame`의 이단 점프 부분.

**Refactoring:** 필요 없음

### Step 10: Domain Layer - 스틱 방향

**Red:** `src/domain/input/stick.test.ts` - 「비스듬히 밀면 두 방향 키를 함께 누른다」. 터치 조작이 스틱의 위치를 넘기면 민 방향의 키 목록을 돌려줘야 한다. 데드 존 안은 빈 목록이다.

**Green:** `src/domain/input/stick.ts` - `readStickKeys`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 없다.

**Refactoring:** 방향마다 조건을 표(`STICK_DIRECTIONS`)로 둔다.

### Step 11: Infrastructure Layer - 키 이벤트

**Red:** `src/infrastructure/browser/browserPlatform.test.ts` - 「게임이 쓰는 키는 브라우저 기본 동작을 막고, 뗀 키도 알린다」. UI가 넘기는 키 입력을 브라우저의 keydown과 keyup에서 받고, 게임이 쓰는 키의 기본 동작은 막아야 한다.

**Green:** `src/infrastructure/browser/browserPlatform.ts` - `listenKeys`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `Platform`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: UI가 쓰던 가짜 `Platform`의 키 듣기.

**Refactoring:** 필요 없음

### Step 12: Infrastructure Layer - 스틱과 버튼

**Red:** `src/infrastructure/html/touchControls.test.ts` - 「오른쪽 끝을 누르면 오른쪽 키를 누르고 나머지 방향 키는 뗀다」. UI가 넘긴 키 목록 받는 쪽에 스틱과 버튼의 pointer 이벤트가 키를 누르고 떼야 한다. 손가락 하나만 따라가고 밖으로 나가도 이어져야 한다.

**Green:** `src/infrastructure/html/touchControls.ts` - `listenTouchControls`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: UI가 쓰던 가짜 `Platform`의 터치 조작.

**Refactoring:** 필요 없음

### Step 13: Infrastructure Layer - 브라우저 Platform

**Red:** `src/infrastructure/browser/browserPlatform.test.ts` - 「화면의 점프 버튼을 누르면 터치 조작이 키를 누른다」. UI가 `Platform`의 터치 조작을 부르면 실제 화면의 버튼이 키를 눌러야 한다.

**Green:** `src/infrastructure/browser/browserPlatform.ts` - `createBrowserPlatform`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 없다.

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

1. 시작 방에서 ← → 키로 달린다.
2. 한쪽 발판 위에서 ↓ 키를 누르고 있어 내려가는지 본다.
3. X 키를 짧게, 길게 눌러 높이가 다른지 본다.
4. 공중에서 X 키를 한 번 더 눌러 다시 뛰는지 본다.
5. 모바일 화면에서 스틱을 밀어 달리고, X 버튼으로 뛴다.

## Considerations

### 기존 코드 재사용

칸 판정은 `src/domain/world/cells.ts`의 `isSolidCell`, `isFloorCell`을 쓴다.

점프 입력 버퍼는 `updateInputBuffers`를 같이 쓴다.

방향 키와 버튼 키는 `KEY_BINDINGS`의 `left`, `right`, `down`, `jump`, `attack`을 쓴다.

키를 누르고 떼는 일은 `pressGameKey`와 `releaseGameKey`를 쓴다.

### 호환성

키 이름은 `KeyboardEvent.code`(`KeyX`, `ArrowLeft`)를 쓴다.

`pointer: coarse` 화면에서만 컨트롤이 나오므로 마우스만 있는 화면에는 보이지 않는다.

컨트롤 위의 터치는 `touch-action: none`으로 화면 스크롤과 확대를 막는다.
