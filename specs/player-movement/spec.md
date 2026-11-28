# Feature Specification: 플레이어 이동

## Overview

플레이어는 ← → 키로 달리고 X 키로 뛴다.
벽, 바닥, 천장에 막히고, 이중 점프 능력을 얻으면 공중에서 한 번 더 뛴다.

## User Scenarios & Testing (mandatory)

### User Story 1: 키를 누른 만큼 움직인다

- As: 플레이어는
- I: ← → 키로 달리고 떼면 멈출 수 있다
- So: 정확히 위치를 잡기 위해

#### Acceptance Scenarios

Scenario 1: **달리기**

- Given: 서 있을 때
- When: → 키를 누르면
- Then: 오른쪽으로 가속해 최고 속도까지 달린다

Scenario 2: **멈추기**

- Given: 달릴 때
- When: 키를 떼면
- Then: 마찰로 느려져 멈춘다

### User Story 2: 벽과 바닥에 막힌다

- As: 플레이어는
- I: 벽, 바닥, 천장에 정확히 막힌다
- So: 지형을 믿고 움직이기 위해

#### Acceptance Scenarios

Scenario 1: **착지**

- Given: 떨어질 때
- When: 바닥에 닿으면
- Then: 바닥 위에 서고 세로 속도가 0이다

Scenario 2: **천장**

- Given: 뛰어오를 때
- When: 천장에 닿으면
- Then: 천장 아래에 멈춘다

### User Story 3: X 키로 뛴다

- As: 플레이어는
- I: X 키로 뛰고 누르는 시간으로 높이를 고를 수 있다
- So: 발판을 골라 오르기 위해

#### Acceptance Scenarios

Scenario 1: **점프**

- Given: 땅에 서 있을 때
- When: X 키를 누르면
- Then: 뛴다

Scenario 2: **짧게 누름**

- Given: 뛰어오를 때
- When: X 키를 일찍 떼면
- Then: 오르는 속도가 줄어 낮게 뛴다

### User Story 4: 공중에서 한 번 더 뛴다

- As: 플레이어는
- I: 공중에서 X 키를 한 번 더 눌러 다시 뛸 수 있다
- So: 일반 점프로 닿지 않는 발판에 오르기 위해

#### Acceptance Scenarios

Scenario 1: **이중 점프**

- Given: 이중 점프를 얻고 공중에 있을 때
- When: X 키를 한 번 더 누르면
- Then: 다시 뛰어오른다

Scenario 2: **한 번만**

- Given: 이중 점프로 이미 한 번 더 뛰었을 때
- When: X 키를 또 누르면
- Then: 더 뛰지 않는다

### User Story 5: 능력이 남는다

- As: 플레이어는
- I: 게임 오버 뒤 다시 시작해도 이중 점프를 그대로 쓸 수 있다
- So: 얻은 것을 그대로 두고 다시 도전하기 위해

#### Acceptance Scenarios

Scenario 1: **다시 시작**

- Given: 이중 점프를 얻고 게임 오버가 된 뒤
- When: 다시 시작하면
- Then: 이중 점프가 그대로 남아 있다

## Functional Requirements (mandatory)

- FR-1: MUST ← → 키로 가속하고 최고 속도는 140 px/s다.
- FR-2: MUST 키를 떼면 마찰로 멈춘다.
- FR-3: MUST 한쪽 발판은 위에서만 서고 ↓ 키를 누르고 있으면 내려간다.
- FR-4: MUST 화살표 키와 Space Bar를 눌러도 브라우저 화면이 스크롤되지 않는다.
- FR-5: MUST 갱신은 1/120초 고정 간격이고 한 프레임은 최대 0.1초만 따라잡는다.
- FR-6: MUST X 키가 점프이고 점프 속도는 480 px/s다.
- FR-7: MUST X 키를 떼면 오르는 속도를 160 px/s 이하로 줄인다(아래 베기로 튀어 오를 때는 줄이지 않는다).
- FR-8: MUST 코요테 타임은 0.1초, 점프 입력 버퍼는 0.12초다.
- FR-9: MUST 이중 점프는 공중에서 한 번, 점프 속도의 0.88배다.
- FR-10: MUST 이중 점프를 쓰면 고리 효과를 남긴다.
- FR-11: MUST 이중 점프는 얻은 뒤에만 쓸 수 있다.
- FR-12: MUST 얻은 능력은 게임 오버 뒤 다시 시작해도 남는다.
- FR-13: MUST 창이 포커스를 잃거나 숨겨지면 누르고 있던 키를 모두 뗀 것으로 본다.

## Constraints (mandatory)

- CON-1: MUST 충돌 상자는 24×36px이다.
- CON-2: MUST 점프는 X 키 하나다.
- CON-3: MUST 이중 점프를 얻는 방법은 이 기능이 정하지 않는다. 어디서 얻든 같은 능력이다.

## Success Criteria (mandatory)

- SC-1: 바닥에 떨어지면 바닥 위에 서고, 벽과 천장에서 멈춘다.
- SC-2: ← → 키를 누르면 달리고, 떼면 멈춘다.
- SC-3: X 키를 누르면 점프로 오르고, ↑ 키, Z 키, Space Bar는 점프가 아니다.
- SC-4: 이중 점프가 없으면 공중에서 X 키를 다시 눌러도 뛰지 않는다.
- SC-5: 이중 점프를 얻으면 공중에서 한 번 더 뛴다.
- SC-6: ← → 키를 누른 채 다른 창으로 갔다 돌아와도 주인공이 계속 달리지 않는다.
