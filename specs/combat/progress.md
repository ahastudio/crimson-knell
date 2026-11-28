# Progress Log

> **각 단계를 완료하거나 문제가 발생하면 업데이트하세요.**

## Session 2026-11-28

### Phase 1: Requirements & Discovery ✅

**작업 내역**:

1. 찌르기, 아래 베기, 맞힌 뒤의 결과를 정했다.
2. 적 종류와 행동을 정했다.
3. 보스 패턴과 체력 기억을 정했다.

**생성/수정 파일**:

- `specs/combat/spec.md` (새로 생성)

### Phase 2: Planning & Structure ✅

**작업 내역**:

1. 공격 규칙과 그리기로 나눠 계획했다.
2. 종류별 행동과 만나는 규칙으로 나눠 계획했다.
3. 패턴, 체력 기억, 체력 막대로 나눠 계획했다.

**생성/수정 파일**:

- `specs/combat/plan.md` (새로 생성)

### Phase 3: Implementation ✅

**작업 내역**:

1. 공격 범위, 적 피해, 공격 궤적을 만들었다.
2. 종류별 행동, 닿음, 적 그리기를 만들었다.
3. 보스 행동, 체력 기억, 체력 막대를 만들었다.

**생성/수정 파일**:

- `src/ui/keyboard.ts` (수정)
- `src/application/handleKeys.ts` (수정)
- `src/application/advanceGame.ts` (수정)
- `src/domain/combat/attack.ts` (새로 생성)
- `src/domain/combat/damageEnemy.ts` (새로 생성)
- `src/infrastructure/canvas/drawHero.ts` (새로 생성)
- `src/domain/game/actors.ts` (새로 생성)
- `src/domain/enemies/updateEnemy.ts` (새로 생성)
- `src/domain/enemies/skeleton.ts` (새로 생성)
- `src/domain/enemies/wizard.ts` (새로 생성)
- `src/infrastructure/canvas/drawEnemies.ts` (새로 생성)
- `src/domain/enemies/angel.ts` (새로 생성)
- `src/domain/enemies/createEnemy.ts` (새로 생성)
- `src/infrastructure/canvas/drawHud.ts` (수정)

### Phase 4: Testing ✅

**작업 내역**:

1. 단위 테스트와 E2E 테스트를 썼다.
2. `pnpm run check`와 `pnpm run test:e2e`가 통과했다.

**생성/수정 파일**:

- `src/ui/keyboard.test.ts` (새로 생성)
- `src/application/handleKeys.test.ts` (새로 생성)
- `src/application/advanceGame.test.ts` (새로 생성)
- `src/domain/combat/attack.test.ts` (새로 생성)
- `src/domain/combat/damageEnemy.test.ts` (새로 생성)
- `src/infrastructure/canvas/drawHero.test.ts` (새로 생성)
- `tests/e2e/combat.spec.ts` (새로 생성)
- `src/domain/game/actors.test.ts` (새로 생성)
- `src/domain/enemies/skeleton.test.ts` (새로 생성)
- `src/domain/enemies/wizard.test.ts` (새로 생성)
- `src/domain/enemies/updateEnemy.test.ts` (새로 생성)
- `src/infrastructure/canvas/drawEnemies.test.ts` (새로 생성)
- `src/domain/enemies/angel.test.ts` (새로 생성)
- `src/domain/enemies/createEnemy.test.ts` (새로 생성)
- `src/infrastructure/canvas/drawHud.test.ts` (새로 생성)
- `tests/e2e/boss.spec.ts` (새로 생성)
- `tests/e2e/touchControls.spec.ts` (새로 생성)

## Test Results

| Test         | Input                      | Expected                    | Actual                      | Status |
| ------------ | -------------------------- | --------------------------- | --------------------------- | ------ |
| 세 번 찌르기 | 적 앞에서 Z 키             | 세 번째에 쓰러짐            | 세 번째에 쓰러짐            | ✅     |
| 적을 맞힘    | Z 키                       | 주인공 위치 그대로          | 주인공 위치 그대로          | ✅     |
| 아래 베기    | ↓ + Z 키로 적 맞힘         | 튀어 오름                   | 튀어 오름                   | ✅     |
| 몸 닿음      | 걷는 적과 몸이 겹침        | 주인공 다침, 적 체력 그대로 | 주인공 다침, 적 체력 그대로 | ✅     |
| 일어나기     | 숨어 있던 적에게 가까이 감 | 일어나기 시작               | 일어나기 시작               | ✅     |
| 불덩이       | 사정거리 안                | 한 번 던짐                  | 한 번 던짐                  | ✅     |
| 체력 기억    | 깎고 나갔다 옴             | 깎은 체력 그대로            | 깎은 체력 그대로            | ✅     |
| 쓰러뜨림     | 공격                       | 끝 화면                     | 끝 화면                     | ✅     |

## Error Log

| Timestamp  | Error                         | Attempt | Resolution     |
| ---------- | ----------------------------- | ------- | -------------- |
| 2026-11-28 | 히트 스톱 중 연타가 늦게 나감 | 1       | 공격 입력 버퍼 |

## 5-Question Reboot Check

작업 재개 시 이 질문들로 컨텍스트 복구:

| Question               | Answer                                                             |
| ---------------------- | ------------------------------------------------------------------ |
| 1. 현재 어느 단계인가? | Phase 4 (100%)                                                     |
| 2. 다음에 할 일은?     | 없음 (모두 끝남)                                                   |
| 3. 목표는?             | 적을 베고, 적은 종류마다 다르게 움직이며, 보스를 쓰러뜨리면 끝난다 |
| 4. 지금까지 배운 것?   | findings.md 참고                                                   |
| 5. 완료한 작업은?      | 위 내용 참고                                                       |
