# @remotion/transitions 전환 효과 검증

## 개요

프로젝트에서 20개의 `TransitionId`를 정의하고 있으며(`src/remotion/types.ts:24-29`),
`ShortsVideo.tsx:37-61`의 `getTransitionPresentation()` 함수에서 각 ID를 @remotion/transitions 프레젠테이션에 매핑한다.

**사용 버전**: `@remotion/transitions@^4.0.438`

## @remotion/transitions 공식 지원 프레젠테이션

| 프레젠테이션 | import 경로 | 옵션 |
|---|---|---|
| `fade` | `@remotion/transitions/fade` | `enterStyle?`, `exitStyle?`, `shouldFadeOutExitingScene?` |
| `slide` | `@remotion/transitions/slide` | `direction`: `from-left/right/top/bottom` |
| `wipe` | `@remotion/transitions/wipe` | `direction`: `from-left/right/top/bottom` + 대각선 4방향 |
| `flip` | `@remotion/transitions/flip` | `direction`: `from-left/right/top/bottom`, `perspective?` |
| `clockWipe` | `@remotion/transitions/clock-wipe` | `width`, `height` **필수** |
| `iris` | `@remotion/transitions/iris` | `width`, `height` **필수** |
| `none` | `@remotion/transitions/none` | 없음 |

> Remotion은 위 **7개** 빌트인 프레젠테이션을 제공한다. `cube`, `dissolve`, `zoom` 등은 공식 라이브러리에 **존재하지 않는다**. 커스텀 프레젠테이션으로 구현 가능.

## TransitionId 20개 검증 결과

### 작동확인 — Remotion 네이티브 구현 (14개)

| # | TransitionId | 매핑된 프레젠테이션 | 코드 위치 | 상태 |
|---|---|---|---|---|
| 1 | `fade` | `fade()` | L39 | **작동확인** |
| 2 | `slide-right` | `slide({ direction: "from-right" })` | L40 | **작동확인** |
| 3 | `slide-left` | `slide({ direction: "from-left" })` | L41 | **작동확인** |
| 4 | `slide-up` | `slide({ direction: "from-top" })` | L42 | **작동확인** |
| 5 | `slide-down` | `slide({ direction: "from-bottom" })` | L43 | **작동확인** |
| 6 | `wipe-right` | `wipe({ direction: "from-right" })` | L44 | **작동확인** |
| 7 | `wipe-left` | `wipe({ direction: "from-left" })` | L45 | **작동확인** |
| 8 | `wipe-up` | `wipe({ direction: "from-top" })` | L46 | **작동확인** |
| 9 | `wipe-down` | `wipe({ direction: "from-bottom" })` | L47 | **작동확인** |
| 10 | `flip-right` | `flip({ direction: "from-right" })` | L48 | **작동확인** |
| 11 | `flip-left` | `flip({ direction: "from-left" })` | L49 | **작동확인** |
| 12 | `flip-up` | `flip({ direction: "from-top" })` | L50 | **작동확인** |
| 13 | `flip-down` | `flip({ direction: "from-bottom" })` | L51 | **작동확인** |
| 14 | `clock-wipe` | `clockWipe({ width: 1080, height: 1920 })` | L52 | **작동확인** |

### Fallback 처리 — 고유 효과 미구현 (6개)

| # | TransitionId | 실제 매핑 | Fallback 대상 | 코드 위치 | 상태 |
|---|---|---|---|---|---|
| 15 | `iris` | `fade()` | fade | L53 | **수정필요** — Remotion에 `iris()` 있음! `import { iris } from "@remotion/transitions/iris"` 후 `iris({ width: 1080, height: 1920 })` 사용 가능 |
| 16 | `cube-right` | `slide({ direction: "from-right" })` | slide-right | L54 | **수정필요** — 3D 큐브 회전 효과 아님, 단순 슬라이드로 대체됨 |
| 17 | `cube-left` | `slide({ direction: "from-left" })` | slide-left | L55 | **수정필요** — 위와 동일 |
| 18 | `dissolve` | `fade()` | fade | L56 | **수정필요** — dissolve는 fade와 유사하나, 크로스페이드 효과가 다름 |
| 19 | `zoom-in` | `fade()` | fade | L57 | **수정필요** — 줌인 효과 없이 단순 fade 처리됨 |
| 20 | `zoom-out` | `fade()` | fade | L58 | **수정필요** — 줌아웃 효과 없이 단순 fade 처리됨 |

## 타이밍 설정

모든 전환에 동일한 타이밍이 적용됨 (`ShortsVideo.tsx:162`):

```typescript
springTiming({
  config: { damping: 200, stiffness: 100 },
  durationInFrames: 15  // TRANSITION_FRAMES = 15 (0.5초 @ 30fps)
})
```

## Fallback 수정 방안

Remotion은 커스텀 프레젠테이션 작성을 지원한다. 6개 fallback 효과를 개선하려면:

1. **iris**: Remotion 빌트인 사용 가능 — `import { iris } from "@remotion/transitions/iris"` → `iris({ width: 1080, height: 1920 })` (즉시 수정 가능, 커스텀 불필요)
2. **dissolve**: `fade()`와 유사하므로 현재 상태 유지 가능 (우선순위 낮음)
3. **zoom-in / zoom-out**: `TransitionPresentation`을 커스텀 구현하여 scale 변환 추가
4. **cube-right / cube-left**: CSS 3D `perspective` + `rotateY`를 사용하는 커스텀 프레젠테이션

## 요약

| 구분 | 개수 |
|---|---|
| Remotion 네이티브 사용 | **14개** (70%) |
| Fallback 처리 (다른 효과로 대체) | **6개** (30%) |
| 즉시 수정 가능 (빌트인 존재) | **1개** — `iris` |
| 커스텀 구현 필요 | **5개** — cube-right/left, dissolve, zoom-in/out |
| 미사용 Remotion 프레젠테이션 | `none`, `iris` (코드에서 사용 안 함) |
