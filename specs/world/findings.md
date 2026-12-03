# Findings & Decisions

> **기술적 발견, 중요한 결정이 있을 때마다 이 파일을 즉시 업데이트하세요.**

## Requirements

- 방 끝을 넘으면 이웃 방으로 간다.
- 다녀간 방을 미니맵에 보인다.
- 금 간 벽은 여러 번 쳐야 무너진다.

## Research Findings

### 코드베이스 구조

- `src/domain/world/`: 방 정의, 지도 parsing, 칸 조회.
- `src/domain/game/changeRoom.ts`, `enterRoom.ts`: 방 이동과 방 들어가기.
- `src/infrastructure/canvas/drawHud.ts`: 미니맵.
- `src/domain/combat/breakWall.ts`: 벽 치기.

### 기존 패턴

- 방은 월드 좌표(칸)로 이어진다.
- 방과 칸은 월드 좌표(칸)로 이어진다.
- 부순 벽은 되살아나도 남는 게임 상태다.

## Resources

### 문서

- [architecture.md](../../_agent/rules/architecture.md)

### 코드 참조

- 방 parsing: `src/domain/world/rooms.ts:175`
- 방 이동: `src/domain/game/changeRoom.ts:58`
- 방 들어가기: `src/domain/game/enterRoom.ts:37`
- 이웃 칸 조회: `src/domain/world/cells.ts:48`
- 벽 치기: `src/domain/combat/breakWall.ts:37`

## Technical Decisions

| Decision                                     | Rationale                                                       |
| -------------------------------------------- | --------------------------------------------------------------- |
| 방마다 월드 좌표를 가진다                    | 이웃 방을 위치로 찾을 수 있어 방 끝을 넘으면 바로 옮길 수 있다. |
| 미니맵 크기는 모든 방의 월드 범위로 계산한다 | 어느 방에 있어도 미니맵이 화면 안에 들어온다.                   |
| 금 간 벽의 결과를 방에 둔다                  | 방을 나갔다 와도 부순 벽이 그대로 남는다.                       |

## Issues Encountered

없음

## Learnings

### 월드 좌표 하나로 방을 잇는다 (2026-11-28)

방마다 월드 좌표를 가지면 이웃 방을 위치로 찾을 수 있다.

### 벽은 공격마다 한 번만 센다 (2026-11-28)

맞는 구간이 길어도 한 번의 공격이 벽을 여러 번 깎지 않는다.
