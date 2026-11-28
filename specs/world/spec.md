# Feature Specification: 월드

## Overview

플레이어는 방 끝을 넘어 이웃 방으로 가고, 미니맵에서 다녀간 방과 지금 위치를 보며, 금 간 벽을 베어 부순다.

## User Scenarios & Testing (mandatory)

### User Story 1: 방을 넘나든다

- As: 플레이어는
- I: 방 끝을 넘어 이웃 방으로 갈 수 있다
- So: 세계를 탐험하기 위해

#### Acceptance Scenarios

Scenario 1: **넘어가기**

- Given: 방 끝에서
- When: 끝을 넘으면
- Then: 이웃 방의 이어진 위치로 옮긴다

Scenario 2: **멈춤**

- Given: 이웃 방이 없는 끝에서
- When: 끝을 넘으려 하면
- Then: 방 끝에서 멈춘다

Scenario 3: **방 이름**

- Given: 처음 들어가는 방 앞에서
- When: 방에 들어가면
- Then: 방 이름이 잠깐 보인다

### User Story 2: 다녀간 곳을 본다

- As: 플레이어는
- I: 미니맵에서 다녀간 방과 지금 위치를 볼 수 있다
- So: 길을 잃지 않기 위해

#### Acceptance Scenarios

Scenario 1: **미니맵**

- Given: 두 방을 다녀갔을 때
- When: 미니맵을 보면
- Then: 두 방을 그리고 지금 방에 점을 찍는다

### User Story 3: 벽을 부순다

- As: 플레이어는
- I: 금 간 벽을 베어 부술 수 있다
- So: 숨은 길을 열기 위해

#### Acceptance Scenarios

Scenario 1: **부수기**

- Given: 금 간 벽 앞에서
- When: Z 키로 세 번 베면
- Then: 벽이 무너진다

## Functional Requirements (mandatory)

- FR-1: MUST 방 끝을 넘으면 같은 월드 위치를 가진 이웃 방으로 옮긴다.
- FR-2: MUST 이웃 방이 없으면 방 끝에서 멈춘다.
- FR-3: MUST 처음 들어간 방은 이름을 2.2초 보이고 다녀간 방으로 기록한다.
- FR-4: MUST 방에 들어가면 적을 새로 만들고 불덩이, 효과, 파편을 지운다.
- FR-5: MUST 미니맵은 다녀간 방만 그리고 지금 위치에 점을 찍는다.
- FR-6: MUST 미니맵 크기는 모든 방의 월드 범위로 계산한다.
- FR-7: MUST 금 간 벽은 체력 3이다.
- FR-8: MUST 벽을 칠 때마다 0.18초 흔들리고 0.06초 멈추며 파편 8개가 흩어진다.
- FR-9: MUST 벽 체력이 0이면 방의 모든 금 간 벽 칸이 빈 칸이 된다.
- FR-10: MUST 게임 오버 뒤 다시 시작해도 부순 벽은 그대로다.

## Constraints (mandatory)

- CON-1: MUST 방 지도는 문자열 데이터로 정의한다.
- CON-2: MUST 미니맵은 게임 상태를 읽기만 한다.
- CON-3: MUST 한 번의 공격은 벽을 한 번만 친다.

## Success Criteria (mandatory)

- SC-1: 방 끝을 넘으면 이웃 방에서 이어서 움직인다.
- SC-2: 처음 들어간 방은 이름이 잠깐 보인다.
- SC-3: 다녀간 방만 미니맵에 나오고, 지금 방에 위치 점이 찍힌다.
- SC-4: Z 키로 세 번 베어 벽이 무너진다.
