# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 수집률은 게임 상태만 읽는다.

## Research Findings

### 코드베이스 구조

- `src/domain/game/collectibles.ts`: 줍기와 성장.
- `src/domain/game/collectionRate.ts`: 수집률.

### 기존 패턴

- 표시는 게임 상태를 읽기만 한다.

## Resources

### 문서

- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 줍기와 성장: `src/domain/game/collectibles.ts:88`
- 수집률: `src/domain/game/collectionRate.ts:8`
- 수집 표시: `src/infrastructure/html/userInterface.ts:106`

## Technical Decisions

| Decision                               | Rationale                                                        |
| -------------------------------------- | ---------------------------------------------------------------- |
| 주운 유물은 방 지도의 칸을 비워 지운다 | 다시 시작하거나 방을 오가도 같은 유물이 다시 나타나지 않게 한다. |
| 수집률은 도메인 함수로 계산한다        | 표시 방식이 바뀌어도 계산이 그대로이고 따로 테스트할 수 있다.    |

## Issues Encountered

없음

## Learnings
