# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 공격하는 동안 주인공의 위치는 바뀌지 않는다.
- 적의 몸에 닿으면 주인공이 다친다.
- 보스 방을 나갔다 와도 깎은 체력이 남는다.

## Research Findings

### 코드베이스 구조

- `src/domain/combat/attack.ts`: 공격의 시작, 진행, 맞히기.
- `src/domain/combat/damageEnemy.ts`: 적 피해.
- `src/infrastructure/canvas/drawHero.ts`: 주인공과 공격 궤적.
- `src/domain/enemies/`: 적 만들기와 종류별 행동.
- `src/domain/game/actors.ts`: 적과 불덩이가 주인공과 만나는 규칙.
- `src/infrastructure/canvas/drawEnemies.ts`: 적 그리기.
- `src/domain/enemies/angel.ts`: 보스 행동.
- `src/domain/enemies/createEnemy.ts`: 보스 체력 기억.
- `src/domain/game/scenes.ts`: 끝 화면.

### 기존 패턴

- 한 번의 공격이 맞힌 적은 `hitEnemies`에 담아 두 번 맞히지 않는다.
- 종류별 행동은 `Behavior` 타입의 함수다.
- 수치는 `ENEMY_TYPES`와 `ENEMY_BEHAVIOR`에 모은다.
- 방에 들어갈 때마다 적을 새로 만들고, 남겨야 할 것만 게임 상태에 둔다.

## Resources

### 문서

- [README.md](../../README.md)
- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 공격 갱신: `src/domain/combat/attack.ts:172`
- 공격 범위: `src/domain/combat/attack.ts:31`
- 적 피해: `src/domain/combat/damageEnemy.ts:63`
- 적 갱신: `src/domain/enemies/updateEnemy.ts:30`
- 닿음: `src/domain/enemies/updateEnemy.ts:51`
- 걷기: `src/domain/enemies/walker.ts:43`
- 보스 행동: `src/domain/enemies/angel.ts:99`
- 적 만들기: `src/domain/enemies/createEnemy.ts:43`
- 끝 화면: `src/domain/game/scenes.ts:71`

## Technical Decisions

| Decision                                       | Rationale                                                                         |
| ---------------------------------------------- | --------------------------------------------------------------------------------- |
| 공격 입력을 버퍼에 담는다                      | 히트 스톱 중에 누른 공격도 끝나는 순간 나가게 한다.                               |
| 맞힌 느낌은 멈춤과 흔들림으로 전한다           | 주인공을 움직이지 않아도 타격감이 난다.                                           |
| 적과 주인공이 만나는 규칙을 `game` 모듈에 둔다 | `enemies`와 `player` 모듈이 서로 모르게 해 한쪽을 고쳐도 다른 쪽이 깨지지 않는다. |
| 막 일어나는 적에는 닿지 않는다                 | 땅에서 나오는 순간 피할 수 없이 다치는 일을 막는다.                               |
| 보스 체력을 게임 상태에 둔다                   | 방에 들어갈 때마다 적을 새로 만들므로, 방 밖에 둬야 깎은 체력이 남는다.           |

## Issues Encountered

### 1. 히트 스톱 중의 연타가 늦게 나갔다

**문제**:

체력이 3인 적을 쓰러뜨리는 데 Z 키를 세 번보다 많이 눌러야 했다.

**원인**:

히트 스톱 동안 쿨다운이 멈춰, 쿨다운이 조금 남은 순간에 누른 공격이 쓰이지 않았다.

**해결**:

공격에도 입력 버퍼를 두고 히트 스톱 중에도 버퍼를 받는다.

**결과**:

Z 키 세 번으로 적이 쓰러진다.

## Learnings

### 손맛은 멈춤과 흔들림으로 준다 (2026-11-28)

맞힐 때 짧게 멈추고 화면을 흔들면 주인공 위치를 바꾸지 않아도 타격감이 난다.

### 행동은 상태 표로 나눈다 (2026-11-28)

적의 상태마다 함수를 두면 조건문 없이 행동을 고를 수 있다.

### 방 밖에 남길 상태를 따로 둔다 (2026-11-28)

방마다 새로 만드는 적과 게임 전체에서 남는 기록을 나누면 방 이동 규칙이 단순해진다.
