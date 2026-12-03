# Implementation Plan: 능력

## Summary

Domain의 `updateDashing`과 `updateWallJump`가 능력의 동작을 맡는다.

## Requirements

1. 대시와 장벽.
2. 벽 점프.

## Critical Files

### New Files

- `src/domain/player/dashing.ts`
- `src/domain/player/wallJump.ts`

### Modified Files

- 없음

### Reference Files

- `src/domain/world/cells.ts`
- `src/domain/combat/attack.ts`

## Architecture

### User Flow

```text
석상 앞에 섬 → 능력을 얻음 → 막혔던 길을 능력으로 지남
```

### Event Flow

```text
1. Domain updatePlay: steerPlayer
       ↓
2. updateWallJump → updateJumping → updateDashing 순서로 입력을 씀
       ↓
3. 돌진 중 장벽에 닿으면 clearAllCells
```

### Domain Model

```text
Game
└── hasDash, hasWallJump  얻은 능력
Player
├── dashSeconds, dashCooldownSeconds, hasAirDashed
└── wallLockSeconds
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/abilities.spec.ts`의 「대시로 돌진하면 수정 장벽이 부서지고 지나간다」, 「벽에 붙어 미끄러지다 점프하면 벽을 차고 위로 오른다」. 가장 먼저 쓰고, 실패하는 것을 본다. 이 기능에서 바뀌지 않는 Layer(Infrastructure)는 기존 코드를 그대로 쓴다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 키보드

**Red:** `src/ui/keyboard.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. E2E 테스트에서 ← → 키와 C 키와 X 키를 눌러 달리고 대시하고 벽을 차야 한다. UI는 키 이벤트를 Application에 넘겨 입력에 모으게 해야 한다.

**Green:** `src/ui/keyboard.ts` - `bindKeyboard`. 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`의 키 듣기를 가짜로 막는다. 키를 눌러도 아무 일도 일어나지 않지만 화면은 보인다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 3: Application Layer - 키 입력

**Red:** `src/application/handleKeys.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. UI가 넘긴 ← → 키와 C 키를 입력 상태에 담고, 게임이 쓰는 키인지 UI에 알려 줘야 한다. 

**Green:** `src/application/handleKeys.ts` - `pressGameKey`. 안쪽 Layer: Domain `Input`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `pressGameKey`.

**Refactoring:** 필요 없음

### Step 4: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. 누른 프레임을 Application이 Domain에 한 step으로 넘겨 대시와 벽 점프가 나가게 해야 한다. 누른 키는 한 번만 써야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 5: Domain Layer - 대시

**Red:** `src/domain/player/dashing.test.ts` - 「C를 누르면 바라보는 쪽으로 빠르게 나가고 중력을 받지 않는다」. C 키를 누르면 Domain이 바라보는 쪽으로 돌진시키고 중력을 끊어야 한다.

**Green:** `src/domain/player/dashing.ts` - `updateDashing`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: Application이 쓰던 가짜 `updateGame`의 대시 부분.

**Refactoring:** 필요 없음

### Step 6: Domain Layer - 벽 점프

**Red:** `src/domain/player/wallJump.test.ts` - 「벽에 붙어 점프를 누르면 벽 반대쪽 위로 튀어 오르고 잠깐 조작이 잠긴다」. 벽에 붙어 점프를 누르면 Domain이 벽 반대쪽 위로 튀어 오르게 해야 한다.

**Green:** `src/domain/player/wallJump.ts` - `updateWallJump`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 앞 Step이 쓰던 가짜 벽 점프.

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

1. 대시와 벽 점프를 써서 막힌 길을 지나는지 본다.

## Considerations

### 기존 코드 재사용

없음

### 호환성

없음
