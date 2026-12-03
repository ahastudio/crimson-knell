# Implementation Plan: 성장

## Summary

Domain의 `touchCollectibles`가 조각 개수를 세고 네 개마다 최대 체력을 올린다.

## Requirements

1. 생명 조각과 최대 체력.

## Critical Files

### New Files

- `src/domain/game/collectibles.ts`

### Modified Files

- 없음

### Reference Files

- `src/domain/world/cells.ts`
- `src/ui/keyboard.ts`
- `src/application/handleKeys.ts`
- `src/application/advanceGame.ts`

## Architecture

### User Flow

```text
생명 조각 네 개 → 최대 체력이 한 칸 늚 → 체력이 가득 참
```

### Event Flow

```text
1. Domain touchCollectibles: 조각 개수가 네의 배수
       ↓
2. maxHp를 하나 올리고 체력을 채움
```

### Domain Model

```text
Game
├── collection.healthFragments  모은 생명 조각
└── maxHp                        최대 체력
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/collection.spec.ts`의 「생명 조각을 네 개 모으면 최대 체력이 한 칸 늘고 체력이 가득 찬다」. 가장 먼저 쓰고, 실패하는 것을 본다. 이 기능에서 바뀌지 않는 Layer(UI, Application, Infrastructure)는 기존 코드를 그대로 쓴다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: Domain Layer - 생명 조각

**Red:** `src/domain/game/collectibles.test.ts` - 「조각을 네 개 모으면 최대 체력이 한 칸 늘고 체력이 가득 찬다」. 생명 조각 네 개를 모으면 Domain이 최대 체력을 올리고 체력을 채워야 한다.

**Green:** `src/domain/game/collectibles.ts` - `touchCollectibles`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 앞 Step이 쓰던 가짜 성장 규칙.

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

1. 생명 조각을 네 개 모아 최대 체력이 느는지 본다.

## Considerations

### 기존 코드 재사용

없음

### 호환성

없음
