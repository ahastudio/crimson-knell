# Implementation Plan: 수집

## Summary

Domain의 `touchCollectibles`가 줍기를, `collectionPercent`가 수집률을 맡고 Infrastructure가 수집 표시를 갱신한다.

## Requirements

1. 유물 줍기.
2. 수집률 계산.
3. 수집 표시.

## Critical Files

### New Files

- `src/domain/game/collectibles.ts`
- `src/domain/game/collectionRate.ts`

### Modified Files

- `src/infrastructure/html/userInterface.ts`

### Reference Files

- `src/domain/world/cells.ts`

## Architecture

### User Flow

```text
유물 위에 섬 → 줍고 칸이 빔 → 모은 개수와 백분율이 늚
```

### Event Flow

```text
1. Domain updatePlay: touchCollectibles
       ↓
2. 칸을 비우고 모은 개수를 올림
       ↓
3. Infrastructure updateCollection: 표시 갱신
```

### Domain Model

```text
Game
└── collection
    └── relicCount, totalRelics  모은 개수, 전체 개수
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/collection.spec.ts`의 「유물을 주우면 개수가 늘고 화면에 유물 수가 보인다」. 가장 먼저 쓰고, 실패하는 것을 본다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 키보드

**Red:** `src/ui/keyboard.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. E2E 테스트에서 ← → 키로 걸어 물건 위에 서면 물건을 주워야 한다. UI는 키 이벤트를 Application에 넘겨 입력에 모으게 해야 한다.

**Green:** `src/ui/keyboard.ts` - `bindKeyboard`. 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`의 키 듣기를 가짜로 막는다. 키를 눌러도 아무 일도 일어나지 않지만 화면은 보인다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 3: Application Layer - 키 입력

**Red:** `src/application/handleKeys.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. UI가 넘긴 ← → 키를 입력 상태에 담고, 게임이 쓰는 키인지 UI에 알려 줘야 한다. 

**Green:** `src/application/handleKeys.ts` - `pressGameKey`. 안쪽 Layer: Domain `Input`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `pressGameKey`.

**Refactoring:** 필요 없음

### Step 4: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. 걷는 프레임을 Application이 Domain에 한 step으로 넘겨 물건을 줍게 해야 한다. 누른 키는 한 번만 써야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 5: Domain Layer - 유물 줍기

**Red:** `src/domain/game/collectibles.test.ts` - 「유물 위에 서면 줍고 칸이 비며 개수가 하나 는다」. 주인공이 유물 위에 서면 Domain이 줍고 칸을 비우고 모은 개수를 올려야 한다.

**Green:** `src/domain/game/collectibles.ts` - `touchCollectibles`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: Application이 쓰던 가짜 `updateGame`의 줍기 부분.

**Refactoring:** 필요 없음

### Step 6: Domain Layer - 수집률

**Red:** `src/domain/game/collectionRate.test.ts` - 「얻은 유물 수를 전체 유물 수로 나눈 백분율을 내림해 돌려준다」. 표시가 모은 정도를 보이려면 Domain이 모은 개수와 전체 개수로 백분율을 계산해야 한다.

**Green:** `src/domain/game/collectionRate.ts` - `collectionPercent`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 수집률.

**Refactoring:** 필요 없음

### Step 7: Infrastructure Layer - 수집 표시

**Red:** `src/infrastructure/html/userInterface.test.ts` - 「플레이 중에만 유물 수와 생명 조각 수를 보인다」. E2E 테스트에서 수집 표시에 모은 개수가 보이도록, Infrastructure가 게임 상태를 읽어 표시를 갱신해야 한다.

**Green:** `src/infrastructure/html/userInterface.ts` - `updateCollection`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `GameScreen`의 수집 표시 부분.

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

1. 유물을 주워 표시가 바뀌는지 본다.

## Considerations

### 기존 코드 재사용

칸 읽기와 지우기는 `cellAt`, `clearCell`을 쓴다.

### 호환성

없음
