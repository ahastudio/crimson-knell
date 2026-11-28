# 테스트

코드를 쓰거나 고치기 전, 기능을 끝냈다고 보고하기 전에 읽는다. Layer와 테스트 환경은 [architecture.md](architecture.md)를 따른다.

## Outside-in TDD

순서는 늘 E2E 테스트 → UI Layer → Application Layer → Domain Layer → Infrastructure Layer이고 바뀌지 않는다. E2E 테스트가 UI Layer보다 먼저다. 각 단계에서 실패를 먼저 보고, 통과시키고, 리팩터링한다.

1. **E2E 테스트**(`tests/e2e/`): 사용자가 하는 일을 실제 브라우저에서 키 입력으로 확인하는 테스트를 가장 먼저 쓰고 실패를 본다.
2. **UI Layer 테스트**(`src/ui/*.test.ts`): UI Layer를 먼저 만든다. 안쪽 Layer(Application, Domain, Infrastructure)는 모두 stub으로 막아, 눌러도 아무 일도 하지 않지만 사용자가 쓸 수 있는 것처럼 보이게 시작한다. 가짜 `Platform`으로 입력이 어떤 Use Case를 부르는지 테스트한다.
3. **Application Layer 테스트**(`src/application/*.test.ts`): UI Layer가 막아 둔 Use Case stub을 진짜로 바꾼다. Domain을 어떤 순서로 부르고 Port에 무엇을 넘기는지 가짜 Port로 테스트한다. Port는 이 단계에서 정한다.
4. **Domain Layer 테스트**(`src/domain/**/*.test.ts`): 규칙 stub을 진짜로 바꾼다. 규칙을 브라우저 없이 TypeScript로 테스트한다.
5. **Infrastructure Layer 테스트**(`src/infrastructure/**/*.test.ts`): Port의 Adapter를 구현한다. Port는 앞선 단계에서 이미 정해져 있어야 하고, Port 없이 Adapter를 만들지 않는다. jsdom으로 테스트한다.
6. 아래 Layer를 바로 구현하지 못하면 stub을 다시 붙이고 다음 단계로 간다. Adapter까지 만들면 E2E 테스트가 통과하며 실제로 돌아간다.

FBPW 문서 plan.md의 Implementation Steps도 이 순서로 쓴다. 「E2E」만 쓰지 않고 항상 「E2E 테스트」라고 쓴다.

## 도구와 위치

| 도구 | 대상 | 위치 | 환경 |
| --- | --- | --- | --- |
| Vitest | UI Layer, Application Layer, Domain Layer 단위 테스트 | 코드 옆 `*.test.ts` | `node`(브라우저 없음) |
| Vitest | Infrastructure Layer 테스트 | 코드 옆 `*.test.ts` | 파일 맨 위 `// @vitest-environment jsdom` |
| Playwright | E2E 테스트 | `tests/e2e/*.spec.ts` | 실제 브라우저(Chromium) |

- 테스트 도우미는 `tests/fixtures/`에 둔다. 가짜 게임 상태(`gameFixtures.ts`), 가짜 적(`enemyFixtures.ts`), 가짜 Platform(`platformFixtures.ts`), 가짜 그리기 표면(`surfaceFixtures.ts`), 가짜 브라우저(`browserFixtures.ts`).
- DOM이 필요한 것은 Infrastructure Layer 테스트와 E2E 테스트뿐이다. 다른 Layer의 테스트에 jsdom을 붙이지 않는다. 붙여야 할 것 같으면 브라우저 의존이 안쪽으로 샌 것이므로 Port나 `Platform`으로 뺀다.

## 기준

- 커버리지는 문장, 분기, 함수, 줄 모두 100%다. `vite.config.ts`의 임계값을 낮추거나 파일을 측정에서 빼지 않는다. `scripts/checks/check_coverage_thresholds.cjs`가 막는다.
- 숫자만 채우는 테스트를 쓰지 않는다. 테스트는 동작을 확인한다.
- 테스트 이름은 동작을 한 문장으로 말한다. 게임이 하는 일을 쓰고, 하지 않는 일을 늘어놓지 않는다.
- `describe`, `it`, `test`는 테스트를 서술하는 DSL이다. Five Lines of Code는 프로시저가 커지는 것을 막는 규칙이라서 이 DSL의 콜백에는 적용하지 않는다. `describe` 하나에 담는 테스트의 수와 테스트 하나의 길이에는 제한이 없다.

## E2E 테스트

- `pnpm run test:e2e`로 돌린다. 설정은 `playwright.config.ts`이고 개발 서버(38751)가 없으면 띄운다. 폴더는 `tests/e2e/`다. 단독 `e2e` 폴더를 만들지 않는다.
- Development 환경에서만 있는 `window.crimsonKnell`(`src/ui/developerHooks.ts`)로 실제 시간을 멈추고 시간과 입력을 직접 돌린다.
- 브라우저에서 돌리는 스크립트는 문자열로 넘어가므로 바깥 변수를 쓰지 않고 값은 인자로 넘긴다(`tests/e2e/gamePage.ts`의 `runInGame`).

## 완료 전 검사

```bash
pnpm run check
pnpm run test:e2e
```

`check` 순서: TypeScript 버전과 커버리지 기준 검사(`guard`), 타입 검사, 린트(Biome, 코드 규칙, Layer 검사, text 그림 검사), 테스트와 커버리지, 품질 점수.
