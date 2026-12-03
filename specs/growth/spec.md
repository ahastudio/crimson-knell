# Feature Specification: 성장

## Overview

생명 조각 네 개를 모으면 최대 체력이 한 칸 늘고 체력이 가득 찬다.
늘어난 최대 체력은 다시 시작해도 남는다.

## User Scenarios & Testing (mandatory)

### User Story 1: 생명 조각을 모아 최대 체력을 늘린다

- As: 플레이어는
- I: 생명 조각을 모아 최대 체력을 늘릴 수 있다
- So: 더 오래 버티며 탐험하기 위해

#### Acceptance Scenarios

Scenario 1: **조각**

- Given: 조각을 하나 주웠을 때
- When: 체력을 보면
- Then: 조각 개수만 늘고 최대 체력은 그대로다

Scenario 2: **성장**

- Given: 조각을 네 개 모았을 때
- When: 마지막 조각을 주우면
- Then: 최대 체력이 한 칸 늘고 체력이 가득 찬다

Scenario 3: **최대 체력 유지**

- Given: 최대 체력이 늘어난 뒤
- When: 게임 오버에서 다시 시작하면
- Then: 늘어난 최대 체력으로 시작한다

## Functional Requirements (mandatory)

- FR-1: MUST 생명 조각을 줍는 대로 조각 개수가 늘고, 네 개마다 최대 체력이 한 칸 늘고 체력이 가득 찬다.
- FR-2: MUST 다시 시작하면 늘어난 최대 체력으로 시작한다.

## Constraints (mandatory)

- CON-1: MUST 늘어난 최대 체력은 다시 시작해도 남는다.

## Success Criteria (mandatory)

- SC-1: 조각 네 개를 모으면 최대 체력이 한 칸 늘고 체력이 가득 찬다.
- SC-2: 다시 시작해도 늘어난 최대 체력으로 시작한다.
