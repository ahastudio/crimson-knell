# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 달리기는 ← → 키다.
- 점프는 X 키다.
- 이중 점프는 공중에서 한 번 더 뛴다.

## Research Findings

### 코드베이스 구조

- `src/domain/player/`: 달리기와 충돌.
- `src/domain/input/`: 키 상태와 키 배치.
- `src/application/handleKeys.ts`: 키 입력 기능.
- `src/domain/player/jumping.ts`: 점프.

### 기존 패턴

- 상태는 `Player` 객체 하나에 두고 함수가 고친다.
- 수치는 `src/domain/shared/constants.ts`의 `PLAYER`에 모은다.

## Resources

### 문서

- [README.md](../../README.md)
- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 달리기: `src/domain/player/running.ts:49`
- 가로 충돌: `src/domain/player/collision.ts:34`
- 세로 충돌: `src/domain/player/collision.ts:74`
- 점프: `src/domain/player/jumping.ts:67`

## Technical Decisions

| Decision                                      | Rationale                                                    |
| --------------------------------------------- | ------------------------------------------------------------ |
| 가로와 세로를 따로 움직인다                   | 모서리에서 걸리지 않고 벽과 바닥을 각각 정확히 막는다.       |
| 1/120초 고정 간격으로 갱신한다                | 프레임 속도와 상관없이 같은 입력이 같은 결과를 낸다.         |
| 점프 입력을 버퍼에 담는다                     | 착지 직전에 누른 점프도 놓치지 않게 한다.                    |
| 코요테 타임을 둔다                            | 발판 끝에서 떨어지자마자 누른 점프도 인정해 조작이 너그럽다. |
| 이중 점프를 게임 상태(`hasDoubleJump`)에 둔다 | 어디서 얻든 같은 능력이고, 다시 시작해도 남는다.             |

## Issues Encountered

### 1. 포커스를 잃으면 키가 눌린 채 남았다

**문제**:

오른쪽 키를 누른 채 다른 창으로 갔다 돌아오면 주인공이 계속 달렸다.

**원인**:

창이 포커스를 잃으면 keyup이 오지 않는데 keydown과 keyup만 듣고 있었다.

**해결**:

창의 blur와 문서가 숨겨지는 visibilitychange에서 모든 키를 뗀다.

**결과**:

돌아온 뒤에는 다시 누른 키만 움직임이 된다.

### 2. 타일 경계에서 한쪽 발판을 지나쳤다

**문제**:

발이 타일 경계에 정확히 닿으면 한쪽 발판을 지나쳐 떨어졌다.

**원인**:

아래 칸을 고를 때 경계값이 다음 행으로 넘어갔다.

**해결**:

발 바로 위 높이(`FOOT_PROBE_PIXELS`)로 행을 구한다.

**결과**:

한쪽 발판 위에 선다.

## Learnings

### 점프도 버퍼에 담는다 (2026-11-28)

점프를 버퍼에 담으면 착지 직전에 누른 점프도 사라지지 않는다.

### 점프 수치를 바꾸면 도달 범위가 달라진다 (2026-11-28)

이중 점프의 속도 배율을 바꾸면 닿던 곳에 못 닿을 수 있으므로 E2E 테스트로 지킨다.
