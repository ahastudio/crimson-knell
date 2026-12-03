# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 연 길은 다시 시작해도 남는다.

## Research Findings

### 코드베이스 구조

- `src/domain/game/doors.ts`: 막힌 벽 열기.
- `src/domain/combat/levers.ts`: 장치 당기기.

### 기존 패턴

- 여러 방에 걸친 길 열기는 한 함수가 방들을 돌며 같은 칸을 비운다.

## Resources

### 문서

- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 막힌 벽 열기: `src/domain/game/doors.ts:64`
- 장치 당기기: `src/domain/combat/levers.ts:32`

## Technical Decisions

| Decision | Rationale |
| -------- | --------- |

## Issues Encountered

없음

## Learnings
