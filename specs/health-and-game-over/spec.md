# Feature Specification: 체력과 게임 오버

## Overview

주인공은 적, 불덩이, 가시에 닿으면 다치고 잠깐 무적이 된다.
체력을 모두 잃으면 게임 오버이고, 시작 방에서 다시 시작한다.

## User Scenarios & Testing (mandatory)

### User Story 1: 다친 뒤 잠깐 피할 수 있다

- As: 플레이어는
- I: 다친 뒤 잠깐 무적으로 피할 수 있다
- So: 연달아 다치지 않기 위해

#### Acceptance Scenarios

Scenario 1: **무적**

- Given: 적에 닿았을 때
- When: 다치면
- Then: 체력 하나를 잃고 1초 동안 무적이다

Scenario 2: **가시**

- Given: 가시에 닿았을 때
- When: 체력이 남으면
- Then: 안전한 위치로 돌아간다

### User Story 2: 쓰러져도 다시 한다

- As: 플레이어는
- I: 쓰러진 뒤 시작 방에서 다시 시작할 수 있다
- So: 얻은 것을 그대로 두고 다시 도전하기 위해

#### Acceptance Scenarios

Scenario 1: **게임 오버**

- Given: 체력이 1일 때
- When: 적에 닿으면
- Then: 게임 오버 화면이 되고 0.8초 동안은 시작 키를 받지 않는다

Scenario 2: **다시 시작**

- Given: 게임 오버에서 0.8초 뒤
- When: Z 키를 누르면
- Then: 시작 방에서 체력 5로 시작한다

## Functional Requirements (mandatory)

- FR-1: MUST 최대 체력은 5이고, 체력은 왼쪽 위에 그림으로 보인다.
- FR-2: MUST 다치면 체력 하나를 잃고 1초 무적이 되며, 0.28초 동안 조작할 수 없다.
- FR-3: MUST 무적인 동안 주인공이 깜빡인다.
- FR-4: MUST 다치면 맞은 반대쪽으로 가로 170 px/s, 위 260 px/s로 밀려난다(knockback).
- FR-5: MUST 땅에 서 있고 가시에서 20px 넘게 떨어져 있으면 그 위치를 안전한 위치로 기억한다.
- FR-6: MUST 가시에 닿아 다치고도 살아 있으면 안전한 위치로 돌아간다.
- FR-7: MUST 체력이 0이면 게임 오버이고 0.8초 뒤부터 Z 키나 Enter 키로 다시 시작한다.
- FR-8: MUST 게임 오버 화면에 다시 시작 버튼이 있고, 누르면 Z 키와 같이 다시 시작한다.
- FR-9: MUST 다시 시작하면 시작 방에서 체력을 채우고 1초 무적이다.
- FR-10: MUST 다시 시작하면 다친 모습과 점프 횟수를 처음으로 돌리고, 방을 옮기면 이전 방의 안전한 위치를 지운다.

## Constraints (mandatory)

- CON-1: MUST 가시 판정은 몸보다 조금 작은 상자로 한다.
- CON-2: MUST 다시 시작해도 얻은 능력, 부순 벽, 깎은 보스 체력은 남는다.

## Success Criteria (mandatory)

- SC-1: 다치면 체력이 하나 줄고 1초 동안 무적이다.
- SC-2: 가시에 닿아 다치고 살아 있으면 안전한 위치로 돌아간다.
- SC-3: 체력 0이면 게임 오버이고 0.8초 뒤 Z 키로 시작 방에서 체력 5로 시작한다.
- SC-4: 게임 오버에서 스틱과 버튼 대신 다시 시작 버튼이 보이고, 누르면 다시 시작한다.
- SC-5: 방을 옮긴 뒤 가시에 닿아도 이전 방의 좌표로 옮겨지지 않는다.
