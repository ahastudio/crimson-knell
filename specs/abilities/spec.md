# Feature Specification: 능력

## Overview

능력을 주는 석상 앞에 서면 능력을 얻고 석상은 사라지지 않는다.
대시는 짧게 돌진하며 장벽을 부수고 벽 점프는 벽을 차고 오른다.

## User Scenarios & Testing (mandatory)

### User Story 1: 대시로 지나간다

- As: 플레이어는
- I: C 키로 바라보는 쪽으로 돌진할 수 있다
- So: 장벽을 부수고 먼 곳을 건너기 위해

#### Acceptance Scenarios

Scenario 1: **돌진**

- Given: 대시를 얻었을 때
- When: C 키를 누르면
- Then: 바라보는 쪽으로 빠르게 나가고 중력을 받지 않는다

Scenario 2: **능력 없음**

- Given: 대시를 얻지 못했을 때
- When: C 키를 눌러도
- Then: 나가지 않는다

Scenario 3: **장벽**

- Given: 돌진하며 장벽에 닿으면
- When: 장벽을 지나면
- Then: 장벽이 모두 부서진다

### User Story 2: 벽을 차고 오른다

- As: 플레이어는
- I: 벽에 붙어 미끄러지다 점프로 벽을 찰 수 있다
- So: 좁은 통로를 위로 오르기 위해

#### Acceptance Scenarios

Scenario 1: **미끄러짐**

- Given: 벽 점프를 얻고 벽 쪽을 누르면
- When: 공중에서 벽에 붙으면
- Then: 낙하 속도가 느려진다

Scenario 2: **벽 차기**

- Given: 벽에 붙어 있을 때
- When: 점프를 누르면
- Then: 벽 반대쪽 위로 튀어 오르고 잠깐 조작이 잠긴다

## Functional Requirements (mandatory)

- FR-1: MUST 대시는 C 키로 바라보는 쪽으로 짧게 돌진하고, 돌진하는 동안 중력을 받지 않는다.
- FR-2: MUST 대시는 쿨다운이 있고, 공중에서는 착지하기 전에 한 번만 쓴다.
- FR-3: MUST 돌진하며 장벽에 닿으면 장벽 칸이 모두 부서진다.
- FR-4: MUST 벽 점프는 공중에서 벽 쪽을 누르면 낙하 속도를 제한하고, 그때 점프를 누르면 벽 반대쪽 위로 튀어 오르며 잠깐 조작이 잠긴다.
- FR-5: MUST 능력은 얻기 전에는 해당 입력이 아무 일도 하지 않는다.
- FR-6: MUST 능력을 주는 석상은 능력을 얻은 뒤에도 방에서 사라지지 않고, 아우라는 능력을 얻기 전에만 보인다.

## Constraints (mandatory)

- CON-1: MUST 입력 키는 한 곳에서 정한다.

## Success Criteria (mandatory)

- SC-1: 대시를 얻고 C 키를 누르면 돌진해 장벽을 부순다.
- SC-2: 벽에 붙어 점프하면 벽을 차고 위로 오른다.
