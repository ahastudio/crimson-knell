# Feature Specification: 플레이어 이동

## Overview

플레이어는 ← → 키로 달리고 X 키로 뛴다.
벽, 바닥, 천장에 막히고, 이중 점프 능력을 얻으면 공중에서 한 번 더 뛴다.
터치 화면에는 스틱과 버튼 두 개(Z, X)가 나오고 키보드와 같은 입력을 만든다.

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

### User Story 6: 스틱으로 달린다

- As: 모바일 플레이어는
- I: 스틱을 밀어 달리고 아래로 내려갈 수 있다
- So: 키보드 없이 움직이기 위해

#### Acceptance Scenarios

Scenario 1: **오른쪽**

- Given: 플레이 중일 때
- When: 스틱을 오른쪽으로 밀면
- Then: 주인공이 오른쪽으로 걷는다

Scenario 2: **멈춤**

- Given: 스틱을 밀고 있을 때
- When: 손가락을 떼면
- Then: 주인공이 멈춘다

### User Story 7: 모바일에서 X 버튼으로 뛴다

- As: 모바일 플레이어는
- I: X 버튼으로 뛸 수 있다
- So: 키보드 없이 발판을 오르기 위해

#### Acceptance Scenarios

Scenario 1: **점프**

- Given: 플레이 중일 때
- When: X 버튼을 누르면
- Then: 주인공이 뛰어오른다

### User Story 8: 세로 화면에서도 쓴다

- As: 모바일 플레이어는
- I: 세로로 들고도 버튼을 누를 수 있다
- So: 한 손으로 들고도 하기 위해

#### Acceptance Scenarios

Scenario 1: **배치**

- Given: 화면이 세로일 때
- When: 버튼을 보면
- Then: X 버튼이 Z 버튼 바로 위에 있다

Scenario 2: **크기**

- Given: 화면이 세로일 때
- When: 버튼 크기를 보면
- Then: 가로 화면보다 작다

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
- FR-14: MUST 터치 화면에 스틱 하나와 버튼 두 개(Z, X)를 보인다.
- FR-15: MUST 스틱은 ← → ↓ 키, X 버튼은 X 키, Z 버튼은 Z 키와 같은 입력을 만든다.
- FR-16: MUST 스틱은 중심에서 반지름의 0.4배 안쪽(데드 존)에서는 아무 방향도 아니다.
- FR-17: MUST 손가락 하나만 따라가고, 같은 컨트롤을 다른 손가락이 눌러도 무시한다.
- FR-18: MUST 손가락이 컨트롤 밖으로 나가도 뗄 때까지 따라간다.
- FR-19: MUST 창이 포커스를 잃으면 키보드와 같은 입력에서 모든 키를 뗀다.
- FR-20: MUST 화면이 가려지면(다른 앱으로 넘어가면) 컨트롤을 누르던 손가락을 놓은 것으로 본다.
- FR-21: MUST 스틱의 크기가 0이어도 knob 위치가 유한한 값이다.
- FR-22: MUST 세로 화면에서는 버튼이 작아지고 위아래로 놓인다.

## Constraints (mandatory)

- CON-1: MUST 충돌 상자는 24×36px이다.
- CON-2: MUST 점프는 X 키 하나다.
- CON-3: MUST 이중 점프를 얻는 방법은 이 기능이 정하지 않는다. 어디서 얻든 같은 능력이다.
- CON-4: MUST 컨트롤은 터치 화면(`pointer: coarse`)에서만 보인다.
- CON-5: MUST 컨트롤 위의 터치는 화면을 스크롤하거나 확대하지 않는다(`touch-action: none`).
- CON-6: MUST 컨트롤은 키보드 focus를 받지 않는다(`tabindex="-1"`).

## Success Criteria (mandatory)

- SC-1: 바닥에 떨어지면 바닥 위에 서고, 벽과 천장에서 멈춘다.
- SC-2: ← → 키를 누르면 달리고, 떼면 멈춘다.
- SC-3: X 키를 누르면 점프로 오르고, ↑ 키, Z 키, Space Bar는 점프가 아니다.
- SC-4: 이중 점프가 없으면 공중에서 X 키를 다시 눌러도 뛰지 않는다.
- SC-5: 이중 점프를 얻으면 공중에서 한 번 더 뛴다.
- SC-6: ← → 키를 누른 채 다른 창으로 갔다 돌아와도 주인공이 계속 달리지 않는다.
- SC-7: 스틱을 오른쪽으로 밀면 주인공이 오른쪽으로 걷고, 떼면 멈춘다.
- SC-8: 스틱을 왼쪽으로 밀면 주인공이 왼쪽으로 걷는다.
- SC-9: X 버튼을 누르면 주인공이 뛰어오른다.
- SC-10: 터치 화면에서 스틱과 버튼 두 개가 보인다.
- SC-11: 세로 화면에서 X 버튼이 Z 버튼 바로 위에 있고 버튼이 가로 화면보다 작다.
