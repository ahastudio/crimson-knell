# Implementation Plan: 월드

## Summary

Domain의 `world` 모듈이 방 지도를 parsing하고, `game` 모듈의 `changeRoomWhenOutside`가 방을 옮기며, `hitWall`이 벽을 무너뜨린다. Infrastructure가 미니맵을 그린다.

## Requirements

1. 방 지도 parsing.
2. 방 이동.
3. 방을 바로 옮기는 개발 기능.
4. 미니맵.
5. 벽 치기와 무너뜨리기.

## Critical Files

### New Files

- `src/domain/world/roomDefinitions.ts`
- `src/domain/world/rooms.ts`
- `src/domain/game/changeRoom.ts`
- `src/domain/game/enterRoom.ts`
- `src/application/warpPlayer.ts`
- `src/domain/combat/breakWall.ts`

### Modified Files

- `src/infrastructure/canvas/drawHud.ts`

### Reference Files

- `src/domain/world/cells.ts`
- `src/domain/game/camera.ts`
- `src/domain/game/enterRoom.ts`
- `src/domain/world/rooms.ts`
- `src/domain/combat/attack.ts`
- `src/domain/world/roomDefinitions.ts`
- `src/ui/keyboard.ts`
- `src/application/handleKeys.ts`
- `src/application/advanceGame.ts`

## Architecture

### User Flow

```text
방 끝으로 걸어감 → 이웃 방으로 옮김 → 방 이름 → 미니맵에 방 추가
방을 다녀감 → 미니맵에 방 추가 → 지금 위치에 점
금 간 벽 앞 → Z 키로 여러 번 벰 → 벽이 무너짐
```

### Event Flow

```text
1. Domain updatePlay: changeRoomWhenOutside
       ↓
2. 월드 위치로 이웃 방 찾기
       ↓
3. Domain enterRoom: 이름, 적, 기록
       ↓
4. Infrastructure drawHud: 미니맵

1. Domain enterRoom: visitedRoomIds에 방 추가
       ↓
2. Infrastructure drawHud: 다녀간 방만 그리기
       ↓
3. 지금 방에 위치 점

1. Domain updateAttack: 벽과 겹침 → hitWall
       ↓
2. wallHp 감소, 흔들림, 파편
       ↓
3. wallHp 0 → collapseWall
```

### Domain Model

```text
Room
├── id, name, area
├── worldColumn, worldRow  월드 좌표(칸)
├── grid                  칸 문자
└── spawns, props, statue, start
Game.visitedRoomIds  다녀간 방
Room.wallHp  금 간 벽 체력
```

## Implementation Steps

### Step 1: E2E 테스트

**Red:** `tests/e2e/world.spec.ts`의 「Z로 예배당 벽을 부수고 석상에 닿으면 이단 점프를 얻는다」. 가장 먼저 쓰고, 실패하는 것을 본다.

**Green:** `pnpm run test:e2e` - 아래 Step에서 가장 바깥 Layer부터 안쪽 Layer를 stub으로 막아 만들고, 안쪽으로 들어가며 stub을 진짜 구현으로 교체한다. 바로 구현하지 못하는 아래 Layer에는 stub을 다시 붙인다. 마지막 Infrastructure Layer의 Adapter까지 만들면 통과한다.

**Refactoring:** 필요 없음

### Step 2: UI Layer - 키보드

**Red:** `src/ui/keyboard.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. E2E 테스트에서 ← → 키와 Z 키를 누르면 주인공이 걷고 금 간 벽을 베어야 한다. UI는 키 이벤트를 Application에 넘겨 입력에 모으게 해야 한다.

**Green:** `src/ui/keyboard.ts` - `bindKeyboard`. 안쪽 Layer: Application `pressGameKey`, `releaseGameKey`와 `Platform`의 키 듣기를 가짜로 막는다. 키를 눌러도 아무 일도 일어나지 않지만 화면은 보인다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 3: Application Layer - 키 입력

**Red:** `src/application/handleKeys.test.ts` - 「누른 키는 입력에 들어가고, 화면을 움직이는 키인지 알려 준다」. UI가 넘긴 ← → 키와 Z 키를 입력 상태에 담고, 게임이 쓰는 키인지 UI에 알려 줘야 한다. 

**Green:** `src/application/handleKeys.ts` - `pressGameKey`. 안쪽 Layer: Domain `Input`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 `pressGameKey`.

**Refactoring:** 필요 없음

### Step 4: Application Layer - 한 프레임 진행

**Red:** `src/application/advanceGame.test.ts` - 「정한 횟수만큼 고정 간격으로 갱신하고, 누름은 한 번만 쓰고, 화면에 보인다」. ← → 키를 누른 프레임을 Application이 Domain에 한 step으로 넘겨 주인공이 걷고 방 끝을 넘어야 한다. 누른 키는 한 번만 써야 한다.

**Green:** `src/application/advanceGame.ts` - `advanceGame`. 이 Step이 정하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: Domain `updateGame`과 `GameScreen`을 가짜로 막는다. 교체하는 바깥 stub: UI가 쓰던 가짜 프레임 진행.

**Refactoring:** 필요 없음

### Step 5: Application Layer - 방 바로 옮기기

**Red:** `src/application/warpPlayer.test.ts` - 「정한 방으로 옮기고 정한 위치에 세운다」. E2E 테스트와 개발 기능이 방과 위치를 정해 바로 옮길 수 있어야 한다. Application의 `warpToRoom`이 Domain의 `enterRoom`을 부른다.

**Green:** `src/application/warpPlayer.ts` - `warpToRoom`. 안쪽 Layer: Domain `enterRoom`을 가짜로 막는다. 교체하는 바깥 stub: 없다.

**Refactoring:** 필요 없음

### Step 6: Domain Layer - 방 이동

**Red:** `src/domain/game/changeRoom.test.ts` - 「방 끝을 넘으면 이웃 방으로 옮기고 좌표를 바꾼다」. 주인공이 방 끝을 넘으면 Domain `game` 모듈이 이웃 방을 찾아 옮기고 좌표를 바꿔야 한다.

**Green:** `src/domain/game/changeRoom.ts` - `changeRoomWhenOutside`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: Application이 쓰던 가짜 `enterRoom`.

**Refactoring:** 필요 없음

### Step 7: Domain Layer - 방 지도 parsing

**Red:** `src/domain/world/rooms.test.ts` - 「적 표시를 적 등장 위치로 옮긴다」. 이웃 방을 찾으려면 방이 월드 좌표와 칸을 가져야 한다. Domain `world` 모듈이 지도 문자열을 방으로 parsing해야 한다.

**Green:** `src/domain/world/rooms.ts` - `parseRoom`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 방 지도.

**Refactoring:** 표시 읽기는 종류별 함수 표로 나눈다.

### Step 8: Domain Layer - 벽 치기

**Red:** `src/domain/combat/breakWall.test.ts` - 「벽 체력을 깎고 파편을 흩뿌린다」. E2E 테스트에서 Z 키로 금 간 벽을 여러 번 베면 벽이 무너져야 한다. Domain이 벽 체력을 깎고 파편을 흩뿌리고 무너뜨려야 한다.

**Green:** `src/domain/combat/breakWall.ts` - `hitWall`. 안쪽 Layer: `GameScreen`의 그리기를 가짜로 막는다. 교체하는 바깥 stub: 가짜 벽 처리.

**Refactoring:** 흔들기, 파편, 무너뜨리기를 함수 셋으로 나눈다.

### Step 9: Infrastructure Layer - 미니맵

**Red:** `src/infrastructure/canvas/drawHud.test.ts` - 「다녀간 방만 미니맵에 그리고 지금 방에만 위치 점을 찍는다」. 방에 들어갈 때 기록한 다녀간 방을 Infrastructure가 읽어, 다녀간 방만 그리고 지금 방에 위치 점을 찍어야 한다.

**Green:** `src/infrastructure/canvas/drawHud.ts` - `drawHud`. 이 Step은 앞선 Step에서 정한 Port의 Adapter 구현이다. 구현하는 Port: `GameScreen`(Application Layer, `src/application/ports.ts`). 안쪽 Layer: 막아 둘 stub이 없다. 교체하는 바깥 stub: 가짜 `GameScreen`의 미니맵 부분.

**Refactoring:** 미니맵 틀 계산(`mapFrame`)과 방 그리기를 나눈다.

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

1. 방 끝으로 걸어가 이웃 방으로 넘어가는지 본다.
2. 미니맵에 다녀간 방이 늘어나는지 본다.
3. 금 간 벽 앞에서 Z 키로 세 번 벤다.

## Considerations

### 기존 코드 재사용

벽 치기는 공격 상자(`attackBox`)를 그대로 쓴다.

### 호환성

없음
