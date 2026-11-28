# 코딩 스타일

이 게임의 TypeScript 코드를 쓰거나 고치기 전에 읽는다.

## 모양

- 변수와 함수는 `camelCase`, 타입은 `PascalCase`, 상수는 `UPPER_SNAKE_CASE`.
- 모든 제어문은 중괄호를 쓰고 여는 중괄호 뒤에서 줄을 바꾼다(Biome `useBlockStatements`).
- `else`와 `else if`는 쓰지 않는다. 가드 절, 함수 추출, 객체 조회로 바꾼다. 삼항 연산자는 쓴다(`scripts/checks/check_code_rules.cjs`).
- 함수 본문은 문장 5개 이하다(Five Lines of Code, `check_code_rules.cjs`). 이 규칙은 프로시저가 커지는 것을 막으려는 것이지 DSL의 실용성을 해치려는 것이 아니다. `describe`, `it`, `test`는 DSL이라서 이 함수들에 넘기는 콜백에는 적용하지 않는다. 제어문의 머리도 한 문장으로 세고, 안쪽 함수의 문장은 세지 않는다.
- 함수 인자는 3개 이하다(`check_code_rules.cjs`). 인자가 많거나 호출하는 곳에서 뜻이 드러나지 않으면 이름 있는 객체로 받고 객체로 돌려준다(RORO 패턴, `createBrowserPlatform({ window, random, isDevelopment })`). 좌표처럼 순서가 곧 뜻인 값은 그대로 받는다. 그리기 표면과 게임 상태 같은 문맥은 첫 인자로 둔다.
- 매직 넘버는 이름 있는 상수로 둔다(Biome `noMagicNumbers`). 숫자 묶음은 숫자 배열이 아니라 이름 있는 속성의 객체로 둔다.
- 같은 모양의 코드는 세 번째에 추출한다.
- 조건식은 한 줄에 들어가는 짧은 식이다. 길어지면 이름 있는 함수로 뺀다.

## 이름 — 줄임말 금지

- 낱말을 풀어 쓴다(`deltaSeconds`, `context`, `index`, `velocityX`). 한 글자 이름은 좌표 `x`, `y`, `z`만 쓴다.
- 두 글자 이하 이름은 `id`, `ui`와 도메인 용어 `hp`(체력), `fx`(화면 효과)만 허용한다.
- `scripts/checks/check_code_rules.cjs`의 `DOMAIN_WORDS`, `SHORT_WORDS`, `BANNED_WORDS`가 오류로 막는다. 규칙을 끄거나 줄 단위로 막지 않는다.
- 함수는 동사로 시작하고, 불리언은 `is`, `has`, `can`, `should`로 시작한다. 단위가 있는 값은 이름에 단위를 드러낸다(`Seconds`, `Pixels`).

## 주석

- 주석은 가능하면 쓰지 않는다. 왜 그렇게 했는지, 코드만으로 드러나지 않는 설명만 단다.
- 문서 주석은 `/**`와 ` */`를 각각 한 줄에 두고 그 사이에 ` * 설명` 줄을 쓴다. 최소 세 줄이고 설명이 길면 ` *` 줄을 더 쓴다. 한 줄 JSDoc은 `check_code_rules.cjs`가 막는다.

## 기본 규칙

- `any`와 근거를 적지 않은 `as`를 쓰지 않는다. 빈 `catch`를 쓰지 않는다.
- 모듈을 불러오는 것만으로 부작용(이벤트 등록, DOM 접근, 타이머)이 일어나지 않게 한다. 부작용은 `main.ts`의 이름 있는 함수에서 일으킨다.
- 무작위 값은 게임 상태의 `random` 함수로만 얻는다. 테스트가 늘 같은 결과를 내게 한다.
- `export default`는 쓰지 않고 named export만 쓴다. 대표 함수 하나인 파일은 파일 이름을 그 함수 이름과 맞추고(`hurtPlayer.ts`), 여러 함수나 상수를 묶은 파일은 복수형 이름(`cells.ts`, `constants.ts`)으로 둔다.
- 다른 파일에서 쓰지 않는 것은 export하지 않는다(품질 점수의 「밖에서 쓰이는 export」).
- 폴더와 import 방향은 [architecture.md](architecture.md)를 따른다.
- 쓰이지 않는 코드, 주석 처리된 코드, 디버그 출력(`console.log`, `debugger`)을 남기지 않는다.
- 코드를 고친 뒤에는 품질 점수를 계산하고 보고한다([quality-score.md](quality-score.md)).
