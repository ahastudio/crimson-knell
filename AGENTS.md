# AGENTS.md

Crimson Knell. 2D 메트로배니아 게임.
모든 규칙은 `_agent/rules/` 안의 파일에서 관리한다.

## 세션 시작 시 반드시 읽는다

작업 종류와 무관하게 아래 파일을 먼저 읽는다.

| 파일 | 적용 범위 |
| --- | --- |
| `project-conventions.md` | 기술 선택(TypeScript 5, pnpm, Node), 이름, 문서, `.gitignore` |
| `performance-security.md` | 코드를 고친 뒤, 작업을 끝냈다고 보고하기 전 성능과 보안 점검 |
| `korean-writing.md` | 커밋 메시지, 문서, 규칙 파일, 주석, 응답을 쓰기 전 한국어 문장 점검 |

## 작업 전에 읽는다

| 파일 | 언제 |
| --- | --- |
| `architecture.md` | 코드를 둘 폴더를 정하거나 폴더 사이에 import를 더하기 전, FBPW 문서의 Layer를 적기 전 |
| `code-style.md` | TypeScript 코드를 쓰거나 고치기 전 |
| `testing.md` | 테스트를 쓰거나 고치기 전, 기능을 끝냈다고 보고하기 전 |
| `quality-score.md` | 코드를 고친 뒤, 품질을 보고하기 전 |

## 스킬

| 스킬 | 언제 |
| --- | --- |
| `check` (`_agent/skills/check/SKILL.md`) | 커밋하기 전, 품질이나 완료를 보고하기 전 |
| `git-commit` (`_agent/skills/git-commit/SKILL.md`) | 사용자가 커밋을 지시했을 때 |

## 읽기 원칙

- 규칙이 기억나지 않으면 추측하지 않고 해당 파일을 다시 읽는다.
- 규칙은 이 파일이 아니라 `_agent/rules/`에 쓴다.
