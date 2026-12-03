# Progress Log

> **각 단계를 완료하거나 문제가 발생하면 업데이트하세요.**

## Session 2026-11-28

### Phase 1: Requirements & Discovery ✅

**작업 내역**:

1. 수집의 규칙을 정했다.

**생성/수정 파일**:

- `specs/collection/spec.md` (새로 생성)

### Phase 2: Planning & Structure ✅

**작업 내역**:

1. 수집 구현을 Layer별로 계획했다.

**생성/수정 파일**:

- `specs/collection/plan.md` (새로 생성)

### Phase 3: Implementation ✅

**작업 내역**:

1. 수집을 만들었다.

**생성/수정 파일**:

- `src/ui/keyboard.ts` (수정)
- `src/application/handleKeys.ts` (수정)
- `src/application/advanceGame.ts` (수정)
- `src/domain/game/collectibles.ts` (새로 생성)
- `src/domain/game/collectionRate.ts` (새로 생성)
- `src/infrastructure/html/userInterface.ts` (수정)

### Phase 4: Testing ✅

**작업 내역**:

1. 단위 테스트와 E2E 테스트를 썼다.
2. `pnpm run check`와 `pnpm run test:e2e`가 통과했다.

**생성/수정 파일**:

- `src/ui/keyboard.test.ts` (새로 생성)
- `src/application/handleKeys.test.ts` (새로 생성)
- `src/application/advanceGame.test.ts` (새로 생성)
- `src/domain/game/collectibles.test.ts` (새로 생성)
- `src/domain/game/collectionRate.test.ts` (새로 생성)
- `src/infrastructure/html/userInterface.test.ts` (새로 생성)
- `tests/e2e/collection.spec.ts` (새로 생성)

## Test Results

| Test | Input        | Expected                    | Actual                      | Status |
| ---- | ------------ | --------------------------- | --------------------------- | ------ |
| 줍기 | 유물 위에 섬 | 칸이 비고 모은 개수 하나 늚 | 칸이 비고 모은 개수 하나 늚 | ✅     |
| 표시 | 플레이 중    | 모은 개수와 백분율이 보임   | 모은 개수와 백분율이 보임   | ✅     |

## Error Log

| Timestamp  | Error | Attempt | Resolution |
| ---------- | ----- | ------- | ---------- |
| 2026-11-28 | 없음  | 0       | 없음       |

## 5-Question Reboot Check

작업 재개 시 이 질문들로 컨텍스트 복구:

| Question               | Answer                       |
| ---------------------- | ---------------------------- |
| 1. 현재 어느 단계인가? | Phase 4 (100%)               |
| 2. 다음에 할 일은?     | 없음 (모두 끝남)             |
| 3. 목표는?             | 유물을 줍고 모은 정도를 본다 |
| 4. 지금까지 배운 것?   | findings.md 참고             |
| 5. 완료한 작업은?      | 위 내용 참고                 |
