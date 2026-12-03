# Feature Specification: 수집

## Overview

유물이나 생명 조각 위에 서면 줍고 칸이 비며 다시 나타나지 않는다.
화면에는 모은 개수와 전체 개수, 백분율이 보이고 엔딩에서도 한 번 보인다.

## User Scenarios & Testing (mandatory)

### User Story 1: 유물을 줍는다

- As: 플레이어는
- I: 유물이나 생명 조각 위에 서서 주울 수 있다
- So: 탐험한 보람을 얻기 위해

#### Acceptance Scenarios

Scenario 1: **줍기**

- Given: 유물 위에 섰을 때
- When: 유물을 주우면
- Then: 칸이 비고 모은 개수가 하나 는다

Scenario 2: **빈 곳**

- Given: 아무것도 없는 곳에서는
- When: 서 있어도
- Then: 아무것도 줍지 않는다

Scenario 3: **한 번만**

- Given: 이미 주운 자리에서
- When: 다시 서도
- Then: 같은 유물을 두 번 줍지 않는다

### User Story 2: 모은 정도를 본다

- As: 플레이어는
- I: 모은 개수와 전체 개수와 백분율을 화면에서 볼 수 있다
- So: 얼마나 남았는지 알고 계속 찾기 위해

#### Acceptance Scenarios

Scenario 1: **표시**

- Given: 플레이 중에
- When: 화면을 보면
- Then: 모은 개수, 전체 개수, 백분율이 보인다

Scenario 2: **타이틀**

- Given: 타이틀에서는
- When: 화면을 보면
- Then: 수집 표시가 보이지 않는다

## Functional Requirements (mandatory)

- FR-1: MUST 유물이나 생명 조각 위에 서면 줍고 칸이 빈 칸이 되며 모은 개수가 하나 는다.
- FR-2: MUST 처음에 세계 전체의 유물 개수를 센다.
- FR-3: MUST 같은 유물은 두 번 줍지 않는다.
- FR-4: MUST 수집률은 모은 개수를 전체 개수로 나눈 백분율을 내림한 정수다.
- FR-5: MUST 전체 개수가 0이면 수집률은 0이다.
- FR-6: MUST 수집 표시는 플레이 중에만 보이고, 엔딩 화면에는 모은 개수와 백분율을 한 번만 보인다(위쪽 수집 표시는 숨긴다).

## Constraints (mandatory)

- CON-1: MUST 주운 유물은 방 지도에서 지워 다시 시작해도 돌아오지 않는다.
- CON-2: MUST 수집률은 게임 상태를 읽기만 한다.

## Success Criteria (mandatory)

- SC-1: 유물을 주우면 칸이 비고 모은 개수가 하나 는다.
- SC-2: 수집 표시에 모은 개수와 전체 개수와 백분율이 보인다.
