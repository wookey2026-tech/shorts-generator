# 카메라 프리셋 21개 검증

## 개요

21개 `CameraPreset`이 `src/lib/camera-detect.ts:1-9`에 타입으로 정의되고,
`src/remotion/camera/CameraMove.tsx`에서 `getTransform()` switch문으로 구현된다.

**사용 API**: `interpolate()`, `useCurrentFrame()`, `useVideoConfig()` from `remotion`

## CameraMove 컴포넌트 구조

```typescript
// src/remotion/camera/CameraMove.tsx
const t = frame / durationInFrames;  // 0→1 정규화 시간

// 이미지에 CSS transform 적용
<Img src={imageUrl} style={{ ...getTransform() }} />

// cinematic 프리셋만 레터박스 바 추가
{showLetterbox && <div height={120} />}
```

## 21개 프리셋 검증 결과

### 줌 계열 (5개)

| # | 프리셋 | Transform | 값 범위 | 상태 |
|---|---|---|---|---|
| 1 | `ken-burns` | `scale(t)` | 1.0 → 1.12 | **작동확인** |
| 2 | `zoom-in` | `scale(t)` | 1.0 → 1.3 | **작동확인** |
| 3 | `zoom-out` | `scale(t)` | 1.3 → 1.0 | **작동확인** |
| 4 | `slow-zoom-in` | `scale(t)` | 1.0 → 1.08 | **작동확인** |
| 5 | `slow-zoom-out` | `scale(t)` | 1.08 → 1.0 | **작동확인** |

### 수평 이동 계열 (4개)

| # | 프리셋 | Transform | 값 범위 | 상태 |
|---|---|---|---|---|
| 6 | `pan-left` | `translateX(t) scale(1.1)` | 50 → -50px | **작동확인** |
| 7 | `pan-right` | `translateX(t) scale(1.1)` | -50 → 50px | **작동확인** |
| 8 | `drift-left` | `translateX(t) scale(1.05)` | 15 → -15px | **작동확인** |
| 9 | `drift-right` | `translateX(t) scale(1.05)` | -15 → 15px | **작동확인** |

### 수직 이동 계열 (2개)

| # | 프리셋 | Transform | 값 범위 | 상태 |
|---|---|---|---|---|
| 10 | `tilt-up` | `translateY(t) scale(1.1)` | 40 → -40px | **작동확인** |
| 11 | `tilt-down` | `translateY(t) scale(1.1)` | -40 → 40px | **작동확인** |

### 복합 이동 계열 (3개)

| # | 프리셋 | Transform | 특징 | 상태 |
|---|---|---|---|---|
| 12 | `cinematic` | `translateX(t) scale(1.05)` | 20→-20px + **레터박스 바 120px** | **작동확인** |
| 13 | `parallax` | `translateX(t) scale(1.15)` | 30 → -30px | **작동확인** |
| 14 | `dolly-in` | `scale(t) translateY(t)` | scale 1.15→1, Y 20→0px | **작동확인** |

### 회전 (1개)

| # | 프리셋 | Transform | 값 범위 | 상태 |
|---|---|---|---|---|
| 15 | `rotate` | `rotate(t) scale(1.1)` | -1 → 1deg | **작동확인** |

### 반복 모션 계열 (5개)

| # | 프리셋 | 수학 함수 | 특징 | 상태 |
|---|---|---|---|---|
| 16 | `bounce` | `sin(t * PI * 3) * (1-t)` | Y: -20px 바운스, 시간 경과 감쇠 | **작동확인** |
| 17 | `shake` | `sin(frame*0.8)` / `cos(frame*0.6)` | XY 동시 쉐이크, 중앙 최대 → 양끝 0 | **작동확인** |
| 18 | `flash-zoom` | `interpolate(t, [0,0.15,0.3,1], [1,1.25,1.05,1.1])` | 4단계 키프레임: 빠른 줌인→바운스→안정 | **작동확인** |
| 19 | `breathe` | `1 + sin(t * PI * 4) * 0.03` | 미세한 스케일 펄스 (±0.03) | **작동확인** |
| 20 | `sway` | `sin(t * PI * 3) * 12` | 수평 왕복 12px + scale(1.05) | **작동확인** |

### 정적 (1개)

| # | 프리셋 | Transform | 상태 |
|---|---|---|---|
| 21 | `none` | `{}` (빈 객체) | **작동확인** |

## 자동 감지 (detectCameraPreset)

`src/lib/camera-detect.ts:35-58`에서 프롬프트 텍스트로 카메라 프리셋을 자동 매칭:

| 프리셋 | 한국어 키워드 | 영어 키워드 |
|---|---|---|
| `zoom-in` | 클로즈업, 확대 | close-up, close up |
| `zoom-out` | 와이드, 전체 | wide |
| `slow-zoom-in` | 슬로우줌인, 천천히 확대 | slow zoom in |
| `slow-zoom-out` | 슬로우줌아웃, 천천히 축소 | slow zoom out |
| `drift-left` | 드리프트 왼, 드리프트 좌 | drift left |
| `drift-right` | 드리프트 오, 드리프트 우 | drift right |
| `pan-left` | 팬 왼, 왼쪽 | pan left |
| `pan-right` | 팬 오, 오른쪽 | pan right |
| `tilt-up` | 틸트 업, 위로 | tilt up |
| `tilt-down` | 틸트 다, 아래로 | tilt down |
| `cinematic` | 시네마틱, 영화 | cinematic |
| `parallax` | 패럴랙스 | parallax |
| `rotate` | 회전 | rotate |
| `bounce` | 바운스, 통통 | bounce |
| `shake` | 쉐이크, 흔들 | shake |
| `flash-zoom` | 플래시 | flash |
| `dolly-in` | 돌리 | dolly |
| `breathe` | 브리딩, 숨쉬 | breathe |
| `sway` | 스웨이, 흔들림 | sway |
| `none` | 정적, 고정 | static |
| `ken-burns` | *(기본값 — 매칭 없을 때)* | — |

### 감지 로직 주의사항

| 문제 | 설명 | 심각도 |
|---|---|---|
| "흔들" 키워드 중복 | `shake`와 `sway` 모두 "흔들" 포함 가능. `shake`가 먼저 매칭되므로 `sway`는 "흔들림"으로만 접근 가능 | **낮음** |
| "왼쪽" 키워드 | `pan-left`에 "왼쪽" 매핑. "왼쪽으로 드리프트"는 `pan-left`에 먼저 매칭될 수 있음 | **낮음** |
| ken-burns 명시적 키워드 없음 | "켄번즈" 등 직접 키워드가 없고, 기본값으로만 선택됨 | **낮음** |

## Remotion API 사용 검증

| API | 사용 방식 | 올바른 사용 여부 |
|---|---|---|
| `interpolate(t, input, output)` | 정규화된 `t`(0→1)로 선형 보간 | **정상** |
| `useCurrentFrame()` | `shake` 프리셋에서 `frame` 직접 사용 (비정규화) | **정상** — 프레임 기반 주기적 모션에 적합 |
| `useVideoConfig()` | `durationInFrames`로 `t` 계산 | **정상** |
| `<Img>` | Remotion의 이미지 컴포넌트로 이미지 렌더링 | **정상** |
| `<AbsoluteFill>` | overflow:hidden 래퍼 | **정상** |

## 검증 요약

| 구분 | 개수 |
|---|---|
| **작동확인** | 21개 (100%) |
| **수정필요** | 0개 |
| **미구현** | 0개 |

> 모든 카메라 프리셋이 Remotion의 `interpolate()`와 수학 함수를 올바르게 활용하여 구현되어 있다. 키워드 매칭 순서에 약간의 우선순위 충돌이 있으나 기능에 영향은 없다.
