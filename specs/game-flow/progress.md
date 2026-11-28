# Progress Log

> **각 단계를 완료하거나 문제가 발생하면 업데이트하세요.**

## Session 2026-11-28

### Phase 1: Requirements & Discovery ✅

**작업 내역**:

1. 로딩, 타이틀, 시작 키, 링크를 정했다.
2. 열고 닫기와 멈추기를 정했다.

**생성/수정 파일**:

- `specs/game-flow/spec.md` (새로 생성)

### Phase 2: Planning & Structure ✅

**작업 내역**:

1. UI, Application, Domain, Infrastructure로 나눠 계획했다.
2. 도움말 상태와 overlay로 나눠 계획했다.

**생성/수정 파일**:

- `specs/game-flow/plan.md` (새로 생성)

### Phase 3: Implementation ✅

**작업 내역**:

1. Outside-in 순서로 시작 버튼, 불러오기와 시작 기능, scene 규칙, asset loading와 overlay를 만들었다.
2. 도움말 키, 멈춤, 도움말 overlay를 만들었다.

**생성/수정 파일**:

- `src/ui/startGame.ts` (새로 생성)
- `src/application/loadGame.ts` (새로 생성)
- `src/application/startPlay.ts` (새로 생성)
- `src/domain/game/scenes.ts` (새로 생성)
- `src/infrastructure/images/pictureStore.ts` (새로 생성)
- `src/infrastructure/html/userInterface.ts` (새로 생성)
- `index.html` (새로 생성)
- `src/domain/game/updatePlay.ts` (수정)

### Phase 4: Testing ✅

**작업 내역**:

1. 단위 테스트와 E2E 테스트를 썼다.
2. `pnpm run check`와 `pnpm run test:e2e`가 통과했다.

**생성/수정 파일**:

- `src/ui/startGame.test.ts` (새로 생성)
- `src/application/loadGame.test.ts` (새로 생성)
- `src/application/startPlay.test.ts` (새로 생성)
- `src/domain/game/scenes.test.ts` (새로 생성)
- `src/infrastructure/images/pictureStore.test.ts` (새로 생성)
- `src/infrastructure/html/userInterface.test.ts` (새로 생성)
- `tests/e2e/gameEntry.spec.ts` (새로 생성)
- `src/application/advanceGame.test.ts` (새로 생성)
- `src/domain/game/updatePlay.test.ts` (새로 생성)
- `tests/e2e/controls.spec.ts` (새로 생성)

## Test Results

| Test    | Input                                | Expected                                   | Actual                                     | Status |
| ------- | ------------------------------------ | ------------------------------------------ | ------------------------------------------ | ------ |
| 첫 화면 | script 응답을 늦춤                   | CSS가 적용된 로딩 화면과 「불러오는 중」만 | CSS가 적용된 로딩 화면과 「불러오는 중」만 | ✅     |
| 로딩 중 | prop asset 응답을 늦춤               | loading scene, 받은 수 < 전체              | loading scene, 받은 수 < 전체              | ✅     |
| 시작    | 타이틀에서 Z 키                      | 시작 방에서 플레이                         | 시작 방에서 플레이                         | ✅     |
| retry   | 첫 load 실패                         | 잠깐 뒤 retry해 모두 받음                  | 잠깐 뒤 retry해 모두 받음                  | ✅     |
| 열기    | Space Bar를 누른 뒤 → 키를 누름      | 도움말이 열리고 주인공이 움직이지 않음     | 도움말이 열리고 주인공이 움직이지 않음     | ✅     |
| 닫기    | 다시 Space Bar를 누른 뒤 → 키를 누름 | 도움말이 닫히고 주인공이 움직임            | 도움말이 닫히고 주인공이 움직임            | ✅     |

## Error Log

| Timestamp  | Error                                 | Attempt | Resolution                       |
| ---------- | ------------------------------------- | ------- | -------------------------------- |
| 2026-11-28 | script 전 첫 화면에 CSS가 없는 텍스트 | 1       | CSS를 `<head>`의 `<link>`로 load |

## 5-Question Reboot Check

작업 재개 시 이 질문들로 컨텍스트 복구:

| Question               | Answer                                          |
| ---------------------- | ----------------------------------------------- |
| 1. 현재 어느 단계인가? | Phase 4 (100%)                                  |
| 2. 다음에 할 일은?     | 없음 (모두 끝남)                                |
| 3. 목표는?             | 로딩, 타이틀, 시작, 도움말이 끊김 없이 이어진다 |
| 4. 지금까지 배운 것?   | findings.md 참고                                |
| 5. 완료한 작업은?      | 위 내용 참고                                    |
