# 성능과 보안 점검

기능을 끝냈다고 보고하기 전에 확인한다. 이 프로젝트는 서버가 없는 브라우저 게임이고 Vercel에 정적 파일로 배포한다.

## 원칙

- 점검했다는 말은 실행한 명령과 결과로 뒷받침한다. 실행하지 못했으면 그렇다고 적는다.
- 걸린 것은 고치는 것이 기본이다. 고치지 않는 것은 이유를 보고에 적는다.
- 작업의 크기에 맞게 한다. 작은 수정에 큰 점검을 붙이지 않는다.

## 보안

- 의존성 취약점은 `pnpm audit`로 본다. 심각도가 높은 것은 고치고, 낮거나 수정판이 없는 것은 이름, 심각도, 사유를 보고에 적는다.
- `vercel.json`의 보안 헤더(CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`)를 줄이지 않는다. 새 외부 주소가 필요하면 CSP에 그 주소만 더한다.
- `index.html`과 코드에 인라인 script와 인라인 style을 두지 않는다. CSP의 `script-src`는 `'self'`와 방문 통계 Clicky(`static.getclicky.com`)뿐이고, Clicky 전송은 `in.getclicky.com`만 `img-src`와 `connect-src`로 허용한다.
- FPS 같은 개발 정보는 Development 환경(`isDevelopment`가 true)에서만 만들어 보여 주고, Production 환경에서는 만들지 않고 화면에서도 숨긴다.
- 새 링크는 `rel="noopener noreferrer"`로 새 창에서 연다.
- 비밀값(키, 토큰, 비밀번호)과 개인 정보를 저장소, 로그, 화면에 넣지 않는다. `.env` 파일은 제외 목록에 있다.

## 성능

- 갱신은 1/120초 고정 간격이고 한 frame은 최대 0.1초만 따라잡는다. 이 구조를 바꾸지 않는다.
- 매 step 또는 매 frame 호출되는 코드(`updateEnemies`, 그리기 함수)에서 배열과 객체를 새로 만드는 것을 늘리지 않는다. 늘려야 하면 측정한 숫자를 보고에 적는다.
- 도트 그림은 정수 배율로 그려 흐려지지 않게 한다(`screenLayout.ts`).
- 성능을 고쳤다고 보고할 때는 고치기 전후 숫자를 함께 적는다. 짐작만으로 최적화하지 않는다.

## 보고

완료 보고에 한 줄로 적는다.

```text
보안·성능: 취약점 <건수>, 정적 분석 경고 <건수>, 측정한 숫자 <숫자 또는 해당 없음>
```
