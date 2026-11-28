# 프로젝트 규칙

이 프로젝트의 기술 선택과 표기 규칙이다.

## 기술 선택

- TypeScript는 5.x를 쓴다. 7은 안정화되기 전까지 쓰지 않는다. `package.json`의 `typescript` 범위가 `^5`인지 확인하고, `@typescript/native-preview` 같은 7 계열 패키지를 설치하지 않는다(`pnpm run guard`가 검사한다).
- 패키지 관리자는 pnpm만 쓴다. `npm`, `yarn` 명령과 `package-lock.json`, `yarn.lock`은 문서, 스크립트, 오류 안내 문구에도 쓰지 않는다.
- `package.json`에 `packageManager`와 `engines.node`를 적고 `pnpm-lock.yaml`을 커밋한다.
- Node 버전은 `.nvmrc`로 고정한다. `engines.node`와 `@types/node`의 주 버전을 `.nvmrc`와 맞춘다.

## 이름

- 폴더, 파일, 변수, 함수, 타입, 문서 안의 이름은 단어를 줄이지 않는다. `message`를 `msg`로, `button`을 `btn`으로 쓰지 않는다.
- 업계 표준 약어(URL, ID, API, HTTP, JSON, CSS, HTML, DOM, UI)와 문서에 뜻을 적은 게임 용어(HP)만 허용한다. 외부 라이브러리가 정한 이름은 그대로 둔다(`pnpm run lint`의 코드 규칙 검사가 읽는다).

## 문서

- 공유 미리보기 그림 `public/og.png`를 바꾸면 `index.html`의 `og:image` 주소 끝 해시(`shasum -a 256 public/og.png | cut -c1-8`)도 바꾼다. `node scripts/checks/check_og_image.cjs`가 맞는지 검사한다.
- 저장소 안의 모든 `README.md`는 코드와 설정이 바뀌면 같은 작업에서 고친다. `README.md`에 에이전트 규칙(`_agent/`)을 안내하는 글을 쓰지 않는다.
- 문서의 경로는 상대 경로로 쓴다. 개발 컴퓨터의 절대 경로는 쓰지 않는다.
- 문서의 주소(URL)는 `<...>`로 감싸고 조사는 앞말에 붙여 쓴다. 링크 대상, 코드 블록, 인라인 코드, HTML 속성은 예외다.
- 스킬 파일은 `_agent/skills/` 안에만 만든다.

## .gitignore

- 의존성 폴더, 빌드 결과, 검사 결과, 로그, 편집기 파일, 비밀값을 제외한다. 설치, 빌드, 검사, 개발 서버를 실행한 뒤 `git status --short --ignored`에서 생성된 파일이 `??`로 남지 않아야 한다.
