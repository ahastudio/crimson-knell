# Implementation Plan: 막힌 길

## Summary

Domain의 `touchDoors`가 막힌 벽 열기를, `pullLevers`가 장치 당기기를 맡고 Infrastructure가 막힌 벽과 장치를 그린다.

## Requirements

1. 막힌 벽 열기.
2. 장치로 막힌 벽 열기.
3. 능력 세 개로 마지막 문 열기.

## Critical Files

### New Files

- `src/domain/game/doors.ts`
- `src/domain/combat/levers.ts`

### Modified Files

- 없음

### Reference Files

- `src/domain/world/cells.ts`
- `src/domain/combat/attack.ts`

## Architecture

### User Flow

```text
필요한 아이템을 얻음 → 같은 종류의 막힌 벽에 닿음 → 길이 열림
능력 세 개를 모두 얻음 → 마지막 문에 닿음 → 길이 열림
장치를 공격으로 당김 → 다른 방의 짝 벽이 열림
```

### Event Flow

```text
1. Domain touchDoors: 조건을 만족하고 막힌 벽에 닿음
       ↓
2. clearAllCells로 그 방의 같은 막힌 벽 칸을 비움

1. Domain pullLevers: 공격 상자와 장치가 겹침
       ↓
2. clearCellEverywhere로 짝 벽을 모든 방에서 비움
```

### Domain Model

```text
Room.map  열린 막힌 벽 칸은 빈 칸이 된다
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/gates.spec.ts`의 「붉은 봉인이 있으면 붉은 문이 열린다」, 「레버를 공격으로 당기면 다른 방의 레버 문이 열린다」, `tests/e2e/world.spec.ts`의 「능력 세 개를 모두 모으면 벼랑을 키 입력만으로 올라 종탑에 들어간다」, 「능력이 모자라면 벼랑 위 종탑 문이 닫혀 있어 종탑에 들어가지 못한다」. 가장 먼저 쓰고, 실패하는 것을 본다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 키보드

**Red:** `src/ui/keyboard.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. E2E 테스트에서 ← → 키와 X 키로 걸어가 막힌 벽에 닿고 장치를 공격으로 당겨야 한다. UI는 키 이벤트를 Application에 넘겨 입력에 모으게 해야 한다.

**Green:** `src/ui/keyboard.ts` - `bindKeyboard`. 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`의 키 듣기를 가짜로 막는다. 키를 눌러도 아무 일도 일어나지 않지만 화면은 보인다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 3: Application Layer - 키 입력

**Red:** `src/application/handleKeys.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. UI가 넘긴 ← → 키와 공격 키를 입력 상태에 담고, 게임이 쓰는 키인지 UI에 알려 줘야 한다.

**Green:** `src/application/handleKeys.ts` - `pressGameKey`. 안쪽 Layer: Domain `Input`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `pressGameKey`.

**Refactoring:** 필요 없음

### Step 4: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. 공격을 누른 프레임을 Application이 Domain에 한 step으로 넘겨 길이 열리게 해야 한다. 누른 키는 한 번만 써야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 5: Domain Layer - 막힌 벽 열기

**Red:** `src/domain/game/doors.test.ts` - 「같은 색 봉인이 있으면 문에 닿을 때 문 칸이 모두 열린다」, 「능력 세 개를 모두 모았으면 닿을 때 열린다」, 「능력이 모자라면 닫혀 있고 몇 개를 모았는지 알려 준다」. 벽과 같은 종류의 아이템이 있거나 능력을 모두 얻고 막힌 벽에 닿으면 Domain이 그 방의 같은 벽 칸을 비워야 한다.

**Green:** `src/domain/game/doors.ts` - `touchDoors`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 문 열기.

**Refactoring:** 필요 없음

### Step 6: Domain Layer - 장치 당기기

**Red:** `src/domain/combat/levers.test.ts` - 「레버를 당기면 다른 방의 짝 문이 모두 열린다」. 공격이 장치에 닿으면 Domain이 장치를 켜고 다른 방의 짝 벽을 모두 비워야 한다.

**Green:** `src/domain/combat/levers.ts` - `pullLevers`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 레버.

**Refactoring:** 필요 없음

### Step 7: Infrastructure Layer - 막힌 벽과 장치 그리기

**Red:** `src/infrastructure/canvas/drawGates.test.ts` - 「레버 여섯 모양 모두 그리는 함수가 있다」. E2E 테스트에서 문과 레버가 보이도록, Infrastructure가 칸 종류에 맞게 그려야 한다.

**Green:** `src/infrastructure/canvas/drawGates.ts` - `GATE_CELL_DRAWERS`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `GameScreen`의 문과 레버 그리기.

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

1. 조건을 만족해 막힌 길이 열리는지 본다. 마지막 문은 능력이 세 개일 때만 열린다.
2. 장치를 당겨 다른 방의 막힌 길이 열리는지 본다.

## Considerations

### 기존 코드 재사용

칸 비우기는 `clearAllCells`, `clearCellEverywhere`를 쓴다.

### 호환성

없음
