# Feature Specification: 막힌 길

## Overview

길은 처음에 벽으로 막혀 있다가 조건을 만족하면 열린다.
조건은 막힌 곳마다 달라서 필요한 아이템을 얻고 닿거나, 다른 방의 장치를 당기거나, 능력 세 개를 모두 모아야 한다.
한번 열린 길은 열린 상태로 유지된다.

## User Scenarios & Testing (mandatory)

### User Story 1: 조건을 만족하면 막힌 길이 열린다

- As: 플레이어는
- I: 조건을 만족하고 막힌 벽에 닿으면 길이 열린다
- So: 막힌 길을 지나가기 위해

#### Acceptance Scenarios

Scenario 1: **열림**

- Given: 같은 종류의 아이템이 있을 때
- When: 막힌 벽에 닿으면
- Then: 그 방의 같은 막힌 벽이 모두 열린다

Scenario 2: **닫힘**

- Given: 필요한 아이템이 없을 때
- When: 막힌 벽에 닿아도
- Then: 벽은 막혀 있다

### User Story 2: 다른 방의 장치로 길을 연다

- As: 플레이어는
- I: 장치를 공격으로 당겨 다른 방의 막힌 벽을 열 수 있다
- So: 멀리 있는 막힌 길을 열기 위해

#### Acceptance Scenarios

Scenario 1: **당김**

- Given: 장치가 꺼져 있을 때
- When: 공격으로 당기면
- Then: 다른 방의 짝 벽이 모두 열린다

### User Story 3: 능력 세 개를 모아 마지막 문을 연다

- As: 플레이어는
- I: 능력 세 개를 모두 얻고 마지막 문에 닿으면 길이 열린다
- So: 마지막 길을 열기 위해

#### Acceptance Scenarios

Scenario 1: **열림**

- Given: 능력 세 개를 모두 얻었을 때
- When: 마지막 문에 닿으면
- Then: 길이 열린다

Scenario 2: **모자람**

- Given: 얻은 능력이 세 개에 모자랄 때
- When: 마지막 문에 닿으면
- Then: 문은 막혀 있고 몇 개를 얻었는지 알려 준다

## Functional Requirements (mandatory)

- FR-1: MUST 길은 처음에 벽으로 막혀 있다.
- FR-2: MUST 벽과 같은 종류의 아이템이 있고 막힌 벽에 닿으면 그 방의 같은 벽 칸이 모두 열린다.
- FR-3: MUST 장치를 공격으로 당기면 장치가 켜진 모양이 되고 짝 벽이 모든 방에서 열린다.
- FR-4: MUST 능력 세 개를 모두 얻고 마지막 문에 닿으면 길이 열린다. 모자라면 몇 개를 얻었는지 알려 준다.
- FR-5: MUST 한번 열린 길과 당긴 장치는 다시 시작해도 열린 상태로 유지된다.

## Constraints (mandatory)

- CON-1: MUST 길을 여는 조건과 어떤 길이 무엇으로 열리는지는 데이터로 정하고 규칙 코드는 그대로 둔다.

## Success Criteria (mandatory)

- SC-1: 벽과 같은 종류의 아이템이 있으면 길이 열리고 없으면 막혀 있다.
- SC-2: 장치를 당기면 다른 방의 짝 벽이 열린다.
- SC-3: 능력 세 개를 모두 얻으면 마지막 문이 열리고 모자라면 막혀 있다.
