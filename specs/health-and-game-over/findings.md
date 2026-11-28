# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 다치면 잠깐 무적이다.
- 쓰러져도 얻은 능력과 부순 벽은 남는다.

## Research Findings

### 코드베이스 구조

- `src/domain/game/hurtPlayer.ts`: 피해.
- `src/domain/game/hazards.ts`: 가시와 안전한 위치.
- `src/domain/game/scenes.ts`: 게임 오버.

### 기존 패턴

- 가시 판정은 몸보다 조금 작은 상자로 한다.
- 되살아나도 남는 것은 게임 상태에 둔다.

## Resources

### 문서

- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 피해: `src/domain/game/hurtPlayer.ts:32`
- 안전한 위치: `src/domain/game/hazards.ts:29`
- 가시: `src/domain/game/hazards.ts:44`
- 게임 오버: `src/domain/game/scenes.ts:47`

## Technical Decisions

| Decision                                      | Rationale                                                      |
| --------------------------------------------- | -------------------------------------------------------------- |
| 가시에 닿으면 안전한 위치로 돌린다            | 가시 위에서 연달아 다치며 쓰러지지 않게 한다.                  |
| 게임 오버 뒤 0.8초 동안 시작 키를 받지 않는다 | 쓰러지는 순간 누르고 있던 Z 키로 바로 다시 시작되지 않게 한다. |

## Issues Encountered

### 1. 방을 옮긴 뒤 이전 방의 안전한 위치로 옮겨질 수 있었다

**문제**:

가시에 닿기 전에 바닥에 선 적이 없으면 이전 방의 좌표로 되돌아갔다.

**원인**:

안전한 위치를 방에 들어갈 때 지우지 않았고, 되살아날 때 다친 모습과 점프 횟수도 남았다.

**해결**:

방에 들어갈 때 안전한 위치를 지우고, 되살아날 때 다친 모습과 점프 횟수를 처음으로 돌린다.

**결과**:

가시에 닿으면 현재 방에서 서 있던 위치로만 돌아간다.

## Learnings

### 되살아날 때 남길 것을 정한다 (2026-11-28)

체력과 위치는 처음으로, 능력과 지형 변화는 그대로 두면 다시 하는 부담이 줄어든다.
