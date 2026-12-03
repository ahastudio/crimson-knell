# Feature Specification: 게임 진행

## Overview

게임을 열면 로딩 화면이 나오고, asset을 다 받으면 타이틀이 된다.
타이틀에서 시작하면 시작 방에서 플레이가 시작되고, 플레이 중 Space Bar로 도움말을 열고 닫는다.

## User Scenarios & Testing (mandatory)

### User Story 1: 받는 동안 진행을 본다

- As: 플레이어는
- I: asset을 받는 동안 진행 정도를 볼 수 있다
- So: 게임이 멈춘 것이 아님을 알기 위해

#### Acceptance Scenarios

Scenario 1: **로딩 화면**

- Given: asset을 받는 중일 때
- When: 화면을 보면
- Then: 「불러오는 중」과 받은 수, 진행 막대가 보인다

Scenario 2: **첫 화면**

- Given: 게임 script가 아직 오지 않았을 때
- When: 화면을 보면
- Then: CSS가 적용된 로딩 화면과 「불러오는 중」만 보인다

Scenario 3: **받기 실패**

- Given: asset을 끝내 받지 못했을 때
- When: 화면을 보면
- Then: 로딩 화면에 「이미지를 받지 못했습니다. 새로고침해 주세요.」가 보인다

### User Story 2: 타이틀에서 시작한다

- As: 플레이어는
- I: 타이틀에서 Z 키, Enter 키, 시작 버튼으로 시작할 수 있다
- So: 바로 게임을 하기 위해

#### Acceptance Scenarios

Scenario 1: **시작**

- Given: 타이틀일 때
- When: Z 키를 누르면
- Then: 시작 방에서 플레이가 시작된다

Scenario 2: **링크**

- Given: 타이틀일 때
- When: 오른쪽 위를 보면
- Then: 디스코드와 GitHub 링크가 있다

### User Story 3: 멈추고 조작을 본다

- As: 플레이어는
- I: Space Bar로 도움말을 열고 닫을 수 있다
- So: 게임 중에 조작을 확인하기 위해

#### Acceptance Scenarios

Scenario 1: **열기**

- Given: 플레이 중
- When: Space Bar를 누르면
- Then: 도움말이 열리고 게임이 멈춘다

Scenario 2: **닫기**

- Given: 도움말이 열려 있을 때
- When: Space Bar를 다시 누르면
- Then: 닫히고 다시 움직인다

### User Story 4: 엔딩을 연출로 맞는다

- As: 플레이어는
- I: 보스를 쓰러뜨린 뒤 새벽빛이 번지고 글이 차례로 나타나는 엔딩을 본다
- So: 긴 밤이 끝났음을 분명히 알기 위해

#### Acceptance Scenarios

Scenario 1: **엔딩**

- Given: 보스를 쓰러뜨렸을 때
- When: 엔딩 화면이 되면
- Then: 화면이 새벽빛으로 물들고, 「붉은 달이 졌습니다」, 「종소리가 그치고 죽은 이들이 다시 잠듭니다.」, 모은 개수 순서로 나타난 뒤 타이틀로 돌아가는 안내가 나타난다

## Functional Requirements (mandatory)

- FR-1: MUST 게임 script가 오기 전에도 로딩 화면만 보인다.
- FR-2: MUST asset load가 실패하면 retry한다.
- FR-3: MUST asset은 4개씩 나눠 받는다.
- FR-4: MUST 로딩 화면은 받은 수와 전체 개수, 진행 막대(받은 비율)를 보인다.
- FR-5: MUST asset을 다 받으면 시작 방에 들어가 title scene이 된다.
- FR-6: MUST 타이틀에서 Z 키, Enter 키, 시작 버튼으로 플레이를 시작한다.
- FR-7: MUST 플레이를 시작하면 도입 텍스트를 4초, 이어서 조작 안내를 6초 보인다.
- FR-8: MUST 플레이 중 Space Bar가 도움말을 열고 닫는다.
- FR-9: MUST 도움말이 열린 동안 세계를 갱신하지 않는다.
- FR-10: MUST 도움말이 열린 동안 message는 숨긴다.
- FR-11: MUST 도움말은 이동, 점프, 이단 점프, 공격, 아래 베기, 발판 내려가기, 도움말 키를 표로 보인다.
- FR-12: MUST 준비되기 전에 누른 키는 버려서 타이틀이 뜨자마자 시작되지 않는다.
- FR-13: MUST asset을 끝내 받지 못하면 로딩 화면에 「이미지를 받지 못했습니다. 새로고침해 주세요.」를 보인다.
- FR-14: MUST 엔딩 화면은 새벽빛 배경(어두운 보라에서 따뜻한 금빛으로 번지는 gradient)을 쓴다.
- FR-15: MUST 엔딩 글은 제목, 이야기 한 줄, 모은 개수, 안내 순서로 차례로 나타난다(CSS animation delay).
- FR-16: MUST 엔딩 연출 중에도 타이틀로 돌아가는 키는 0.5초 뒤부터 받는다.

## Constraints (mandatory)

- CON-1: MUST 페이지 `<title>`은 「Crimson Knell」이다.
- CON-2: MUST 타이틀의 링크는 새 창으로 열고 `noopener noreferrer`를 쓴다.
- CON-3: MUST 도움말 키는 Space Bar 하나다.

## Success Criteria (mandatory)

- SC-1: script 응답을 늦춘 첫 화면에 CSS가 적용된 로딩 화면과 「불러오는 중」만 보인다.
- SC-2: asset 응답을 늦추는 동안 loading scene이고 받은 수가 전체보다 작다.
- SC-3: 타이틀에서 Z 키로 시작 방에서 시작하고 콘솔 오류가 없다.
- SC-4: Space Bar로 열면 게임이 멈추고, 다시 누르면 닫혀 다시 움직인다.
- SC-5: 로딩 중에 Z 키를 눌러도 타이틀이 뜬 뒤 저절로 시작되지 않는다.
- SC-6: 이미지 요청을 모두 막으면 로딩 화면에 받기 실패 알림이 보인다.
- SC-7: 엔딩 화면에 이야기 한 줄이 보이고, 제목과 그 글에 animation이 걸려 있다.
