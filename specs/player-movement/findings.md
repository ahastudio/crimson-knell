# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 달리기는 ← → 키다.
- 점프는 X 키다.
- 이단 점프는 공중에서 한 번 더 뛴다.
- 스틱은 ← → ↓ 키, 버튼은 X 키(점프)와 Z 키(공격)와 같다.
- 가로 해상도(CSS 픽셀)가 440 이하이면 버튼이 작아지고 위아래로 놓이며, 화면 방향은 보지 않는다. 440은 스틱, 버튼 두 개, 양쪽 끝 여백이 가로로 차지하는 약 414px에 여유를 더한 값이다.
- 플레이 중인 터치 화면에서만 컨트롤이 보인다.

## Research Findings

### 코드베이스 구조

- `src/domain/player/`: 달리기와 충돌.
- `src/domain/input/`: 키 상태와 키 배치.
- `src/application/handleKeys.ts`: 키 입력 기능.
- `src/domain/player/jumping.ts`: 점프.
- `src/domain/input/stick.ts`: 스틱이 민 방향의 키.
- `src/infrastructure/html/touchControls.ts`: 스틱과 버튼의 손가락 추적.
- `src/ui/keyboard.ts`: 키보드와 터치를 같은 입력에 모음.
- `public/styles/touch.css`: 컨트롤 모양과 화면 방향별 배치.
- `index.html`: 스틱과 버튼 요소.

### 기존 패턴

- 상태는 `Player` 객체 하나에 두고 함수가 고친다.
- 수치는 `src/domain/shared/constants.ts`의 `PLAYER`에 모은다.
- 손가락마다 `pointerId`로 가르고 컨트롤 하나는 손가락 하나만 따라간다.
- `pointermove`, `pointerup`, `pointercancel`은 document에서 받아 컨트롤 밖으로 나가도 이어진다.
- 컨트롤의 모양은 CSS가 맡고 눌린 모양은 `is-pressed` class로 켠다.

## Resources

### 문서

- [README.md](../../README.md)
- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 달리기: `src/domain/player/running.ts:49`
- 가로 충돌: `src/domain/player/collision.ts:46`
- 세로 충돌: `src/domain/player/collision.ts:114`
- 점프: `src/domain/player/jumping.ts:83`
- 스틱 방향: `src/domain/input/stick.ts:28`
- 터치 조작: `src/infrastructure/html/touchControls.ts:210`
- 입력에 연결: `src/ui/keyboard.ts:20`
- 브라우저 Platform: `src/infrastructure/browser/browserPlatform.ts:50`

## Technical Decisions

| Decision                                                | Rationale                                                                                                                                             |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 가로 해상도 440 이하이면 배율을 한 번만 절반으로 줄인다 | 높이만 보고 배율을 정하면 폰 세로 화면에서 가로가 6칸밖에 보이지 않는다. 기준과 단계를 하나로 두어 단순하게 유지한다. 기준은 버튼 배치와 같은 값이다. |
| 가로와 세로를 따로 움직인다                             | 모서리에서 걸리지 않고 벽과 바닥을 각각 정확히 막는다.                                                                                                |
| 1/120초 고정 간격으로 갱신한다                          | 프레임 속도와 상관없이 같은 입력이 같은 결과를 낸다.                                                                                                  |
| 점프 입력을 버퍼에 담는다                               | 착지 직전에 누른 점프도 놓치지 않게 한다.                                                                                                             |
| 코요테 타임을 둔다                                      | 발판 끝에서 떨어지자마자 누른 점프도 인정해 조작이 너그럽다.                                                                                          |
| 이단 점프를 게임 상태(`hasDoubleJump`)에 둔다           | 어디서 얻든 같은 능력이고, 다시 시작해도 남는다.                                                                                                      |
| 스틱은 왼쪽, 오른쪽, 아래만 읽는다                      | 게임에 위 키는 없고 점프는 X 버튼이 맡는다.                                                                                                           |
| pointer 이벤트로 받는다                                 | 마우스, 터치, 펜을 한 코드로 다루고 `pointerId`로 손가락을 갈라 두 손가락을 함께 쓸 수 있다.                                                          |
| 손가락이 컨트롤 밖으로 나가도 뗄 때까지 따라간다        | `pointermove`와 `pointerup`을 document에서 받아 스틱 밖으로 끌어도 끊기지 않는다.                                                                     |
| 터치 화면(`pointer: coarse`)에서만 보인다               | 키보드로 하는 화면을 가리지 않는다.                                                                                                                   |

## Issues Encountered

### 1. 포커스를 잃으면 키가 눌린 채 남았다

**문제**:

오른쪽 키를 누른 채 다른 창으로 갔다 돌아오면 주인공이 계속 달렸다.

**원인**:

창이 포커스를 잃으면 keyup이 오지 않는데 keydown과 keyup만 듣고 있었다.

**해결**:

창의 blur와 문서가 숨겨지는 visibilitychange에서 모든 키를 뗀다.

**결과**:

돌아온 뒤에는 다시 누른 키만 움직임이 된다.

### 2. 타일 경계에서 한쪽 발판을 지나쳤다

**문제**:

발이 타일 경계에 정확히 닿으면 한쪽 발판을 지나쳐 떨어졌다.

**원인**:

아래 칸을 고를 때 경계값이 다음 행으로 넘어갔다.

**해결**:

발 바로 위 높이(`FOOT_PROBE_PIXELS`)로 행을 구한다.

**결과**:

한쪽 발판 위에 선다.

## Learnings

### 점프도 버퍼에 담는다 (2026-11-28)

점프를 버퍼에 담으면 착지 직전에 누른 점프도 사라지지 않는다.

### 점프 수치를 바꾸면 도달 범위가 달라진다 (2026-11-28)

이단 점프의 속도 배율을 바꾸면 닿던 곳에 못 닿을 수 있으므로 E2E 테스트로 지킨다.

### 플레이 중이 아니면 컨트롤을 숨긴다 (2026-11-28)

타이틀과 끝 화면에서는 컨트롤이 텍스트와 버튼을 가리지 않도록 장면에 맞춰 숨긴다.

### 터치는 `pointerId`로 손가락을 가른다 (2026-11-28)

컨트롤마다 손가락 하나를 기억하면 두 손가락 조작과 다른 손가락의 움직임 무시가 단순해진다.
