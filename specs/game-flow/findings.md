# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- script와 font가 오기 전에도 CSS가 적용된 로딩 화면만 보인다.
- 시작 키는 Z 키, Enter 키, 시작 버튼이다.
- 도움말 키는 Space Bar다.

## Research Findings

### 코드베이스 구조

- `src/ui/startGame.ts`: 입력과 프레임을 기능에 잇는다.
- `src/application/loadGame.ts`, `startPlay.ts`: 불러오기와 시작 기능.
- `src/domain/game/scenes.ts`: scene 규칙.
- `src/infrastructure/images/`: asset loading와 `AssetStore` 구현.
- `src/domain/game/updatePlay.ts`: 도움말 키와 멈춤.
- `index.html`: 도움말 표.

### 기존 패턴

- HTML overlay는 `hidden` 속성으로 보이고 숨긴다.
- Application은 `AssetStore` Port만 알고, asset을 어떻게 받는지는 Infrastructure가 정한다.
- message는 HTML overlay로 그린다.

## Resources

### 문서

- [README.md](../../README.md)
- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 불러오기: `src/application/loadGame.ts:14`
- 시작: `src/application/startPlay.ts:4`
- asset loading: `src/infrastructure/images/images.ts:74`
- overlay: `src/infrastructure/html/userInterface.ts:144`
- 플레이 갱신: `src/domain/game/updatePlay.ts:192`
- 키 배치: `src/domain/input/keyBindings.ts:3`

## Technical Decisions

| Decision                                              | Rationale                                                                                                                            |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| asset을 4개씩 나눠 load한다                           | 작은 정적 서버는 한꺼번에 많은 요청을 받으면 연결 일부를 끊는다.                                                                     |
| CSS를 `<head>`의 `<link>`로 load한다                  | script가 import하는 CSS는 script가 오기 전까지 적용되지 않는다. 파일마다 `<link>`를 두어 `@import`처럼 차례로 받지 않고 함께 받는다. |
| font를 `display=block`으로 load한다                   | font를 받기 전에 다른 font로 텍스트를 먼저 그리지 않는다.                                                                            |
| 도움말을 HTML로 그린다                                | font로 그려 어떤 배율에서도 선명하다.                                                                                                |
| FPS 같은 개발 정보는 Development 환경에서만 보여 준다 | 플레이하는 사람에게 필요 없는 숫자이고 만드는 데 frame마다 비용이 든다. 그래서 Production 환경에서는 만들지 않고 화면에서도 숨긴다.  |

## Issues Encountered

### 1. 로딩 중에 누른 키가 타이틀에서 시작을 일으켰다

**문제**:

로딩 중에 Z 키나 Enter 키를 누르면 타이틀이 뜨자마자 플레이가 시작될 수 있었다.

**원인**:

준비 전 프레임은 갱신 횟수가 0이라 방금 누른 키를 비우는 곳이 없었다.

**해결**:

준비되기 전의 프레임마다 모든 키를 뗀 것으로 만든다.

**결과**:

타이틀은 로딩이 끝난 뒤 다시 누른 키로만 시작한다.

### 2. asset을 한꺼번에 요청하면 일부가 끊겼다

**문제**:

asset 33개를 한꺼번에 요청하면 일부 요청이 끊겨 게임이 시작하지 않았다.

**원인**:

작은 정적 서버가 동시 연결을 끊었다.

**해결**:

4개씩 나눠 받고, 실패하면 잠깐 뒤 retry한다.

**결과**:

모든 asset을 받고 title scene이 나온다.

### 3. script 전 첫 화면에 CSS가 없는 텍스트가 보였다

**문제**:

script가 늦게 오면 흰 바탕에 CSS가 없는 「불러오는 중」이 보였다.

**원인**:

CSS를 script에서 import해 script가 오기 전에는 적용되지 않았다.

**해결**:

CSS를 `<head>`의 `<link>`로 load하고, 받은 수의 기본 텍스트를 비우고, 비어 있는 developer information 상자를 숨긴다.

**결과**:

script 응답을 늦춰도 CSS가 적용된 로딩 화면만 보인다.

## Learnings

### 첫 화면은 script 응답을 늦춰 확인한다 (2026-11-28)

script 응답을 늦춘 채 첫 화면을 읽으면 script 전의 모습을 그대로 확인할 수 있다.

### 멈춤은 갱신을 건너뛰는 것으로 충분하다 (2026-11-28)

세계 갱신을 건너뛰면 적, 주인공, 시간이 함께 멈춘다.
