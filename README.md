# Crimson Knell

2D 메트로배니아 게임입니다.

## 실행

Node 26과 pnpm이 필요합니다(`.nvmrc`).

```sh
pnpm install
pnpm dev
```

브라우저에서 <http://localhost:38751>를 엽니다.

## 조작

| 입력 | 동작 |
| --- | --- |
| ← → | 이동 |
| X | 점프 |
| Z | 공격 |
| ↓ + Z | 공중에서 아래 베기 |
| Space Bar | 도움말 |

모바일 터치 화면에는 플레이하는 동안 왼쪽 아래에 스틱(← → ↓), 오른쪽 아래에 Z 버튼과 X 버튼이 나옵니다.
화면 가로 폭이 좁으면 버튼이 조금 작아지고 위아래로 놓이며, 그림도 한 단계 작게 그려 좌우를 더 볼 수 있습니다.
게임 오버와 엔딩 화면에는 다시 시작과 타이틀로 버튼이 있어 키보드 없이도 끝낼 수 있습니다.

## 확인

```sh
pnpm check
pnpm test:e2e
```

## 구성

```text
src/
├── ui/               UI Layer
├── application/      Application Layer
├── domain/           Domain Layer
└── infrastructure/   Infrastructure Layer
tests/
├── fixtures/
└── e2e/
specs/                FBPW
public/
├── assets/sprites/
└── styles/
```

## 라이선스

그래픽 애셋(`public/assets/sprites/`)을 제외하고 MIT 라이선스로 공개합니다(`LICENSE`).
