# Implementation Plan: 게임 진행

## Summary

UI의 `startGame`이 Application의 `loadGame`과 `startPlay`를 부르고, Infrastructure의 `AssetStore`와 `GameScreen`이 asset loading과 overlay를 맡는다. 도움말은 Domain의 `updatePlay`가 멈춤을 맡는다.

## Requirements

1. asset을 다 받으면 타이틀로 넘긴다.
2. 타이틀에서 시작하면 플레이로 넘긴다.
3. 로딩과 타이틀 overlay를 scene에 맞춰 보인다.
4. 열고 닫기.
5. 열린 동안 멈추기.
6. 도움말 overlay.

## Critical Files

### New Files

- `src/ui/startGame.ts`
- `src/application/loadGame.ts`
- `src/application/startPlay.ts`
- `src/application/ports.ts`
- `src/domain/game/scenes.ts`
- `src/infrastructure/images/images.ts`
- `src/infrastructure/images/pictureStore.ts`
- `src/infrastructure/html/userInterface.ts`
- `index.html`
- `public/styles/base.css`
- `public/styles/loading.css`
- `public/styles/title.css`
- `public/styles/help.css`

### Modified Files

- `src/domain/game/updatePlay.ts`
- `src/infrastructure/html/userInterface.ts`

### Reference Files

- `src/infrastructure/canvas/sprites.ts`
- `src/infrastructure/screen/gameScreen.ts`
- `src/domain/input/keyBindings.ts`

## Architecture

### User Flow

```text
페이지 열기 → 로딩 화면 → asset을 다 받음 → 타이틀 → Z 키 / Enter 키 / 시작 버튼 → 플레이
Space Bar → 도움말 열림, 게임 멈춤 → Space Bar → 닫힘, 게임 진행
```

### Event Flow

```text
1. UI startGame: createNewGame, loadGame(AssetStore)
       ↓
2. Infrastructure pictureStore: 4개씩 받기, 받은 수 세기
       ↓
3. Application loadGame → Domain showTitle
       ↓
4. 시작 버튼 / Z 키 → Application startPlay → Domain beginPlay

1. Domain updatePlay: help 눌림이면 isHelpOpen 뒤집기
       ↓
2. 열려 있으면 advance를 건너뜀
       ↓
3. Infrastructure updateUserInterface: help-panel 보이기
```

### Domain Model

```text
Game.scene: loading → title → play → gameover
AssetStore (Port)
└── loadAll()  바깥 자원을 모두 받는다
Game.isHelpOpen  도움말이 열려 있는가
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/gameEntry.spec.ts`의 「스크립트가 오기 전에도 꾸민 로딩 화면만 보이고 다른 텍스트는 없다」, 「이미지를 받는 동안 로딩 화면과 받은 수를 보인다」, 「이미지를 다 받으면 타이틀이 나오고 Z로 묘지 입구에서 시작한다」, 「타이틀에 제목과 디스코드, GitHub 링크가 있다」, `tests/e2e/controls.spec.ts`의 「Space로 도움말을 열면 게임이 멈추고, 다시 누르면 닫히고 움직인다」, `tests/e2e/presentation.spec.ts`의 「엔딩은 새벽빛 위에 제목, 이야기, 모은 수, 안내가 차례로 나타난다」. 가장 먼저 쓰고, 실패하는 것을 본다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 시작 버튼

**Red:** `src/ui/startGame.test.ts` - 「바깥 자원을 다 받으면 타이틀이 되고, 시작을 누르면 플레이한다」. E2E 테스트가 타이틀에서 Z 키를 누르면 시작 방에서 플레이가 시작되어야 한다. UI는 시작 입력을 Application의 `startPlay`에 이어 줘야 한다.

**Green:** `src/ui/startGame.ts` - `bindPlatform`. 안쪽 Layer: Application `loadGame`, `startPlay`와 `Platform`을 가짜로 막는다. 시작 버튼이 있는 화면은 보이지만 눌러도 실제로는 아무 일도 하지 않는다. 교체하는 바깥 stub: 없다.

**Refactoring:** 입력마다 부를 기능을 한곳(`bindPlatform`)에서 잇는다.

### Step 3: Application Layer - 불러오기

**Red:** `src/application/loadGame.test.ts` - 「바깥 자원을 모두 받은 뒤에 타이틀 장면이 된다」. UI의 `startGame`이 `loadGame`을 부르면, 이미지를 다 받은 뒤 타이틀로 넘어가야 한다. Application은 `AssetStore` Port만 안다.

**Green:** `src/application/loadGame.ts` - `loadGame`. 이 Step이 정하는 Port: `AssetStore`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `showTitle`과 `AssetStore`를 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `loadGame`.

**Refactoring:** 필요 없음

### Step 4: Application Layer - 시작

**Red:** `src/application/startPlay.test.ts` - 「타이틀에서만 플레이를 시작한다」. UI가 부르는 `startPlay`는 타이틀일 때만 플레이를 시작해야 한다.

**Green:** `src/application/startPlay.ts` - `startPlay`. 안쪽 Layer: Domain `beginPlay`를 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `startPlay`.

**Refactoring:** 필요 없음

### Step 5: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. Space Bar를 누른 프레임을 Application이 Domain에 한 step으로 넘기고, 누른 키는 한 번만 써야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 6: Domain Layer - 장면 넘기기

**Red:** `src/domain/game/scenes.test.ts` - 「타이틀에서 Z나 Enter를 누르면 시작하고 이야기 뒤에 조작 안내를 이어 보인다」. `startPlay`가 부르는 Domain의 `beginPlay`가 장면을 play로 바꾸고, 도입 텍스트 뒤에 조작 안내를 이어야 한다.

**Green:** `src/domain/game/scenes.ts` - `beginPlay`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: Application이 쓰던 가짜 `showTitle`과 `beginPlay`.

**Refactoring:** 장면 바꾸기와 장면 시간 초기화는 `changeScene` 하나로 모은다.

### Step 7: Domain Layer - 열고 닫기

**Red:** `src/domain/game/updatePlay.test.ts` - 「Space로 열면 게임이 멈춘다」. E2E 테스트에서 Space Bar로 도움말을 열면 게임이 멈춰야 한다. Domain이 도움말 상태를 뒤집고 열려 있으면 갱신을 건너뛰어야 한다.

**Green:** `src/domain/game/updatePlay.ts` - `updatePlay`. 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: Application이 쓰던 가짜 `updateGame`의 도움말 부분.

**Refactoring:** 필요 없음

### Step 8: Infrastructure Layer - 이미지 로딩

**Red:** `src/infrastructure/images/pictureStore.test.ts` - 「게임 이미지를 모두 받아 그리기 도구에 넣고 받은 수를 센다」. `loadGame`이 기다리는 `AssetStore` Port의 구현이 이미지를 4개씩 받고, 실패하면 다시 받고, 받은 수를 세어야 한다.

**Green:** `src/infrastructure/images/pictureStore.ts` - `createPictureStore`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `AssetStore`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: Application `loadGame`이 쓰던 가짜 `AssetStore`.

**Refactoring:** 다시 받기는 `images.ts`의 `loadWithRetry`와 `retryOrFail`로 나눈다.

### Step 9: Infrastructure Layer - 로딩 overlay

**Red:** `src/infrastructure/html/userInterface.test.ts` - 「로딩 중에는 로딩 화면과 받은 수, 진행 막대를 보인다」. E2E 테스트가 로딩 중에 받은 수와 진행 막대를 보려면, Infrastructure가 scene에 맞춰 로딩 overlay를 보여야 한다.

**Green:** `src/infrastructure/html/userInterface.ts` - `updateUserInterface`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `GameScreen`의 로딩 부분.

**Refactoring:** 보이기와 숨기기는 요소 이름과 참거짓의 표(`showOnly`)로 한 번에 정한다.

### Step 10: Infrastructure Layer - 도움말 overlay

**Red:** `src/infrastructure/html/userInterface.test.ts` - 「플레이 중에는 message, 도움말, 끝 화면을 상태에 맞춰 보인다」. 도움말이 열렸는지에 따라 Infrastructure가 도움말을 보이고 숨겨야 한다.

**Green:** `src/infrastructure/html/userInterface.ts` - `updatePlayLayers`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `GameScreen`의 도움말 부분.

**Refactoring:** message를 보일지는 `isMessageShown`으로 뺀다.

## Verification

### Build

```bash
pnpm run typecheck
```

### Test

```bash
pnpm run check
pnpm run test:e2e
```

### Manual Test

1. `pnpm dev`로 개발 서버를 켜고 <http://localhost:38751>을 연다.
2. 로딩 화면에 받은 수와 막대가 보이는지 본다.
3. 타이틀에서 링크 두 개를 확인하고 Z 키로 시작한다.
4. 플레이 중 Space Bar를 눌러 도움말이 열리고 게임이 멈추는지 본다.
5. 다시 눌러 닫히는지 본다.

## Considerations

### 기존 코드 재사용

asset 이름 목록은 `src/infrastructure/canvas/sprites.ts`의 `PICTURE_NAMES`를 쓴다.

키 배치는 `KEY_BINDINGS`의 `help`를 쓴다.

### 호환성

asset 주소는 `assets/sprites/<이름>.png`이고 배포에서도 같은 경로다.

Space Bar는 브라우저가 페이지를 내리지 않게 기본 동작을 막는다(`SCROLLING_KEYS`).
