# Progress Log

> **각 단계를 완료하거나 문제가 발생하면 업데이트하세요.**

## Session 2026-11-28

### Phase 1: Requirements & Discovery ✅

**작업 내역**:

1. 달리기와 충돌 규칙과 수치를 정했다.
2. 점프와 이중 점프 규칙과 수치를 정했다.
3. 스틱과 버튼 두 개, 좁은 가로 해상도의 배치를 정했다.

**생성/수정 파일**:

- `specs/player-movement/spec.md` (새로 생성)

### Phase 2: Planning & Structure ✅

**작업 내역**:

1. 키 입력부터 충돌까지 Layer별로 계획했다.
2. 점프 규칙 하나로 계획했다.
3. UI, Application, Domain, Infrastructure로 나눠 계획했다.

**생성/수정 파일**:

- `specs/player-movement/plan.md` (새로 생성)

### Phase 3: Implementation ✅

**작업 내역**:

1. Outside-in 순서로 키보드, 키 입력과 프레임 진행 기능, 달리기, 충돌, 키 이벤트를 만들었다.
2. 점프와 이중 점프를 만들었다.
3. Outside-in 순서로 터치 조작 연결, 키 누르고 떼기, 스틱 방향, 스틱과 버튼, 브라우저 Platform을 만들었다.

**생성/수정 파일**:

- `src/ui/keyboard.ts` (새로 생성)
- `src/application/handleKeys.ts` (새로 생성)
- `src/application/advanceGame.ts` (새로 생성)
- `src/domain/player/running.ts` (새로 생성)
- `src/domain/player/collision.ts` (새로 생성)
- `src/infrastructure/browser/browserPlatform.ts` (새로 생성)
- `src/domain/player/jumping.ts` (새로 생성)
- `src/domain/input/stick.ts` (새로 생성)
- `src/infrastructure/html/touchControls.ts` (새로 생성)
- `public/styles/touch.css` (새로 생성)
- `index.html` (수정)

### Phase 4: Testing ✅

**작업 내역**:

1. 단위 테스트를 썼다.
2. `pnpm run check`가 통과했다.
3. 단위 테스트와 E2E 테스트를 썼다.
4. `pnpm run check`와 `pnpm run test:e2e`가 통과했다.

**생성/수정 파일**:

- `src/ui/keyboard.test.ts` (새로 생성)
- `src/application/handleKeys.test.ts` (새로 생성)
- `src/application/advanceGame.test.ts` (새로 생성)
- `src/domain/player/running.test.ts` (새로 생성)
- `src/domain/player/collision.test.ts` (새로 생성)
- `src/infrastructure/browser/browserPlatform.test.ts` (새로 생성)
- `src/domain/player/jumping.test.ts` (새로 생성)
- `tests/e2e/controls.spec.ts` (새로 생성)
- `tests/e2e/world.spec.ts` (새로 생성)
- `src/domain/input/stick.test.ts` (새로 생성)
- `src/ui/startGame.test.ts` (새로 생성)
- `src/infrastructure/html/touchControls.test.ts` (새로 생성)
- `tests/e2e/touchControls.spec.ts` (새로 생성)

## Test Results

| Test        | Input                        | Expected                       | Actual                         | Status |
| ----------- | ---------------------------- | ------------------------------ | ------------------------------ | ------ |
| 착지        | 바닥으로 떨어짐              | 바닥 위에 섬                   | 바닥 위에 섬                   | ✅     |
| 점프 키     | X 키                         | 오른다                         | 오른다                         | ✅     |
| 다른 키     | ↑ 키, Z 키, Space Bar        | 점프하지 않는다                | 점프하지 않는다                | ✅     |
| 이중 점프   | 능력을 얻은 뒤 공중에서 X 키 | 한 번 더 뛰고 고리 효과가 남음 | 한 번 더 뛰고 고리 효과가 남음 | ✅     |
| 스틱 오른쪽 | 스틱을 오른쪽으로 밂         | 오른쪽으로 걷고, 떼면 멈춤     | 오른쪽으로 걷고, 떼면 멈춤     | ✅     |
| 스틱 왼쪽   | 스틱을 왼쪽으로 밂           | 왼쪽으로 걸음                  | 왼쪽으로 걸음                  | ✅     |
| X 버튼      | X 버튼을 누름                | 뛰어오름                       | 뛰어오름                       | ✅     |
| 보임        | 터치 화면                    | 스틱과 버튼 두 개가 보임       | 스틱과 버튼 두 개가 보임       | ✅     |
| 좁은 배치   | 가로 해상도 좁음             | X 버튼이 Z 버튼 바로 위        | X 버튼이 Z 버튼 바로 위        | ✅     |
| 좁은 크기   | 가로 해상도 좁음             | 버튼이 더 작음                 | 버튼이 더 작음                 | ✅     |

## Error Log

| Timestamp  | Error                            | Attempt | Resolution                  |
| ---------- | -------------------------------- | ------- | --------------------------- |
| 2026-11-28 | 타일 경계에서 한쪽 발판을 지나침 | 1       | 발 바로 위 높이로 행을 구함 |

## 5-Question Reboot Check

작업 재개 시 이 질문들로 컨텍스트 복구:

| Question               | Answer                                                 |
| ---------------------- | ------------------------------------------------------ |
| 1. 현재 어느 단계인가? | Phase 4 (100%)                                         |
| 2. 다음에 할 일은?     | 없음 (모두 끝남)                                       |
| 3. 목표는?             | 키를 누른 만큼 달리고 뛰며 벽과 바닥에서 정확히 멈춘다 |
| 4. 지금까지 배운 것?   | findings.md 참고                                       |
| 5. 완료한 작업은?      | 위 내용 참고                                           |
