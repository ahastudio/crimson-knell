# 아키텍처

코드를 둘 폴더를 정하기 전, 폴더 사이에 import를 더하기 전, FBPW 문서의 Implementation Steps에 Layer를 적기 전에 읽는다.

## 구조

Ports & Adapters(Hexagonal Architecture)다.

- 안쪽: Domain Layer와 Application Layer. 브라우저를 모른다.
- 바깥: UI Layer와 Infrastructure Layer. 브라우저와 안쪽을 잇는다.
- UI Layer는 Driving Adapter(Controller)다. 입력을 받아 Application Layer의 Use Case를 부른다.
- Infrastructure Layer는 Driven Adapter와 기술 기반이다. Application Layer가 정한 Port의 Adapter를 만든다.
- `src/main.ts`는 Composition Root다. Infrastructure Layer로 브라우저 `Platform`을 만들어 UI Layer에 넘긴다.

```text
src/
├── main.ts                 Composition Root
├── ui/                     UI Layer (Controller)
│   ├── startGame.ts
│   ├── keyboard.ts             키보드와 터치 조작을 입력에 모음
│   ├── developerHooks.ts
│   ├── frameClock.ts
│   └── platform.ts
├── application/            Application Layer (Use Case, Port)
│   ├── ports.ts
│   ├── createNewGame.ts
│   ├── loadGame.ts
│   ├── startPlay.ts
│   ├── advanceGame.ts
│   ├── resizeView.ts
│   ├── handleKeys.ts
│   └── warpPlayer.ts
├── domain/                 Domain Layer (game rules)
│   ├── shared/
│   ├── world/
│   ├── input/
│   ├── player/
│   ├── combat/
│   ├── enemies/
│   └── game/
└── infrastructure/         Infrastructure Layer (Adapter, technical base)
    ├── canvas/
    ├── html/
    ├── images/
    ├── screen/
    └── browser/
tests/
├── fixtures/               test fixture
└── e2e/                    E2E 테스트
```

## Layer

| Layer | 폴더 | 하는 일 |
| --- | --- | --- |
| UI Layer | `src/ui` | Controller. 키 입력, 터치 조작(스틱과 버튼), animation frame, 시작 버튼, 개발용 hook을 받아 Use Case를 부른다. 브라우저는 `Platform`(`src/application/ports.ts`)으로 넘겨받는다 |
| Application Layer | `src/application` | Use Case가 드러나는 곳(Screaming Architecture). 파일 하나에 Use Case 하나이고, Domain Layer를 부르는 순서만 정한다. 바깥에 바라는 것은 Port(`ports.ts`)로 정한다 |
| Domain Layer | `src/domain` | 게임 규칙 전부. 이동, 공격, 적, 방, scene, 한 step의 갱신 순서까지 |
| Infrastructure Layer | `src/infrastructure` | Port의 Adapter(`GameScreen`, `AssetStore`)와 기술 기반(canvas, HTML overlay, image loading, browser event). UI Layer가 쓰는 브라우저 `Platform`도 만든다 |

## Port

Port는 Application Layer가 정한다.

| Port | 방향 | 정의 | Adapter |
| --- | --- | --- | --- |
| Use Case 함수 | 바깥 → 안 | `src/application/*.ts` | UI Layer가 부른다 |
| `GameScreen` | 안 → 바깥 | `src/application/ports.ts` | `src/infrastructure/screen/gameScreen.ts` |
| `AssetStore` | 안 → 바깥 | `src/application/ports.ts` | `src/infrastructure/images/pictureStore.ts` |
| `RandomSource` | 안 → 바깥 | `src/application/ports.ts` | `Math.random`(`src/main.ts`), 테스트는 고정 함수 |

- Use Case는 Port만 안다. 어떤 기술로 구현되는지 모른다.
- UI Layer가 바깥에서 받는 것도 같다. `Platform`(screen, assets, random, frames, resize, keys, touch controls)을 Application Layer의 `ports.ts`가 타입으로 정하고, 브라우저용은 `src/infrastructure/browser/browserPlatform.ts`가 같은 모양으로 만든다. 두 Layer는 서로 import하지 않고, 모양이 맞는지는 `src/main.ts`에서 TypeScript가 확인한다.

## Application Layer

| 파일 | Use Case |
| --- | --- |
| `createNewGame.ts` | 방 네 개로 새 게임을 만든다 |
| `loadGame.ts` | `AssetStore`로 asset을 다 받으면 title scene으로 넘긴다 |
| `startPlay.ts` | title scene에서 play를 시작한다 |
| `advanceGame.ts` | 한 frame 동안 고정 간격으로 게임을 돌리고 `GameScreen`에 보인다 |
| `resizeView.ts` | 창 크기가 바뀌면 view 크기를 바꾼다 |
| `handleKeys.ts` | 키를 누르고 떼고, 창이 포커스를 잃으면 모두 뗀다. 게임이 쓰는 키인지 알려 준다 |
| `warpPlayer.ts` | 개발과 E2E 테스트에서 방과 위치로 바로 옮긴다 |

- 준비되기 전의 frame에서는 UI Layer가 누른 키를 모두 버린다(`startGame.ts`). 타이틀이 뜨자마자 시작되지 않게 한다.
- Use Case에는 규칙을 쓰지 않는다. 조건과 계산은 Domain Layer에 함수로 두고 부른다. `startPlay`의 「title scene일 때만」 같은 guard 한 줄만 예외다.
- 새 Use Case는 파일 하나로 만들고 이름을 동사로 시작한다.

## Domain Layer

가운데 열은 import해도 되는 모듈, 오른쪽 열은 하는 일이다.

```text
src/domain/
├── shared/   (none)                            기초: 상수, 타입, box 계산, message queue
├── world/    shared                            기초: 방 정의, map parsing, cell 조회
├── input/    shared                            기초: 키 상태, key binding, 스틱이 민 방향의 키
├── player/   shared, world, input              규칙: 달리기, 점프, tile 충돌
├── combat/   shared, world, input              규칙: 공격 범위, 적 피해, 부서지는 벽
├── enemies/  shared, world                     규칙: 적 만들기와 종류별 행동
└── game/     all Domain Layer modules               묶음: game 상태, scene, 방, 피격, hazard, 한 step의 갱신 순서
```

- 규칙 모듈(`player`, `combat`, `enemies`)끼리는 서로 import하지 않는다. 둘이 만나는 규칙(적에 닿으면 주인공이 다친다)은 `game` 모듈에 둔다. 규칙 모듈 하나를 고쳐도 다른 규칙 모듈의 테스트는 깨지지 않는다.
- 새 갈래(예: item)는 새 규칙 모듈로 만들고, 다른 모듈과 만나는 규칙은 `game`에 둔다.
- Domain Layer는 브라우저 타입(`HTMLElement`, `CanvasImageSource`, `Window`)을 쓰지 않는다.

## Infrastructure Layer

```text
src/infrastructure/
├── canvas/    canvas 기술 기반(DrawingSurface, Picture, canvas 크기)과 게임 그리기
├── html/      HTML overlay(loading, title, message, help, game over, ending), 모바일 터치 조작(스틱과 버튼 두 개, 플레이 중에만 보임)과 game over와 ending의 시작 버튼, developer information(`isDevelopment`가 true일 때만 보인다)
├── images/    image loading과 retry, AssetStore 구현
├── screen/    canvas와 HTML overlay를 묶은 GameScreen 구현
└── browser/   animation frame, resize, key event, 터치 조작으로 만든 브라우저 Platform
```

## 의존 방향

| 모듈 | import해도 되는 곳 |
| --- | --- |
| `src/main.ts` | UI Layer, Infrastructure Layer |
| UI Layer | UI Layer, Application Layer, Domain Layer의 `shared`(타입과 상수) |
| Application Layer | Application Layer, Domain Layer |
| Domain Layer | 위 Domain Layer tree의 「import해도 되는 모듈」 |
| Infrastructure Layer | Infrastructure Layer, Domain Layer(읽기), Application Layer의 Port 타입(`import type`만) |

- 안쪽은 바깥을 모른다. Domain Layer는 다른 Layer를 import하지 않고, Application Layer는 UI Layer와 Infrastructure Layer를 import하지 않는다.
- 바깥끼리(UI Layer와 Infrastructure Layer)는 서로 import하지 않는다.
- 그리는 코드는 game 상태를 읽기만 한다. 상태를 바꾸는 것은 UI Layer가 부른 Use Case뿐이다.

## 상태와 시간

- game 상태는 `Game` 객체 하나다(`src/domain/shared/types.ts`).
- 방에 들어갈 때마다 적을 처음 값으로 새로 만든다. 방을 나가도 남는 것(깎은 boss 체력, 얻은 능력, 부순 벽, 다녀간 방)은 `Game`과 `Room`에 둔다.
- 갱신은 1/120초 고정 간격이다. UI Layer의 `frameClock.ts`가 frame 시각을 step 수로 바꾸고(한 frame은 최대 0.1초), Use Case `advanceGame`이 그만큼 돌린다.
- 입력은 `Input`에 모이고 갱신이 누름을 한 번 쓴 뒤 지운다. 점프와 공격은 buffer에 담는다.
- 무작위 값은 `game.random`(`RandomSource`)으로만 얻는다.

## 테스트와 Layer

- Domain Layer, Application Layer, UI Layer 테스트는 브라우저 없이 TypeScript로 돈다(Vitest 기본 환경 `node`).
- Application Layer 테스트는 가짜 Port를, UI Layer 테스트는 가짜 `Platform`(`tests/fixtures/platformFixtures.ts`)을 넣는다.
- DOM이 필요한 것은 Infrastructure Layer 테스트와 E2E 테스트뿐이다. Infrastructure Layer 테스트 파일은 맨 위에 `// @vitest-environment jsdom`을 쓴다.
- test fixture는 `tests/fixtures/`에 둔다. 게임 코드는 이 폴더를 import하지 않는다.

## 새 코드를 둘 곳

1. 게임 규칙이면 Domain Layer다. 한 갈래의 규칙이면 그 규칙 모듈, 갈래가 만나면 `game` 모듈이다.
2. 사용자가 할 수 있는 일이 새로 생기면 Application Layer에 Use Case 파일 하나를 더하고 Domain Layer를 부른다.
3. 바깥 기술이 필요하면 Application Layer에 Port를 정하고 Infrastructure Layer에 Adapter를 만든다.
4. 입력을 받는 새 방법이면 UI Layer에 Controller를 더한다. 브라우저가 필요하면 `Platform`에 항목을 더하고 `browserPlatform.ts`에 구현한다.

## 검사

`scripts/checks/check_layers.cjs`가 게임 코드의 import를 읽어 위 의존 방향과 Domain Layer 모듈 방향을 어기면 오류로 끝난다. Infrastructure Layer가 Application Layer에서 Port 타입이 아닌 값을 가져와도 오류다. `pnpm run lint`가 부른다. 규칙을 바꾸면 이 파일과 검사 스크립트를 함께 고친다.
