# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 모은 것은 다시 시작해도 남는다.

## Research Findings

### 코드베이스 구조

- `src/domain/game/collectibles.ts`: 줍기와 성장.
- `src/domain/game/collectionRate.ts`: 수집률.

### 기존 패턴

- 되살아나도 남는 것은 게임 상태와 방 지도에 둔다.

## Resources

### 문서

- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 줍기와 성장: `src/domain/game/collectibles.ts:88`

## Technical Decisions

| Decision | Rationale |
| -------- | --------- |

## Issues Encountered

### 1. 조각 개수를 표시할 때 네 개마다 처음으로 돌아가야 했다

**문제**:

조각 개수를 그대로 보이면 네 개를 넘겨 「5/4」가 된다.

**원인**:

조각은 계속 누적되고 최대 체력은 네 개마다 오른다.

**해결**:

표시는 네로 나눈 나머지를 쓴다.

**결과**:

조각이 다섯 개이면 「1/4」로 보인다.

## Learnings

### 누적과 표시를 나눈다 (2026-11-28)

누적한 값은 그대로 두고 표시할 때만 나머지를 쓰면 성장 규칙과 표시가 서로 얽히지 않는다.
