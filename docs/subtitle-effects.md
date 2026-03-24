# 자막 효과 20개 검증

## 개요

20개 `SubtitleStyle`이 `src/remotion/types.ts:17-22`에 정의되어 있으며,
모든 효과가 `src/remotion/subtitles/SubtitleRenderer.tsx`의 단일 switch문으로 구현되어 있다.

**사용 API**: `interpolate()`, `spring()`, `useCurrentFrame()`, `useVideoConfig()` from `remotion`

## 공통 기반 스타일

```typescript
fontSize: 72 (기본값, 커스터마이징 가능)
fontWeight: 900
fontFamily: "'Noto Sans KR', 'Inter', sans-serif"
textAlign: "center"
lineHeight: 1.25
color: "#fff" (기본값)
WebkitTextStroke: "{strokeWidth}px {strokeColor}"
paintOrder: "stroke"
textTransform: "uppercase"
wordBreak: "keep-all"
```

**위치 옵션**: `bottom`(하단 200px), `top`(상단 200px), `center`(수직 중앙)

## 헬퍼 함수

```typescript
// spring 래퍼
sp(delay = 5, damp = 200, dur = 5) → spring({ frame: frame - delay, fps, config: { damping: damp }, durationInFrames: dur })

// opacity 래퍼
op(start = 3, end = 12) → interpolate(frame, [start, end], [0, 1], { clamp })
```

## 20개 효과 검증 결과

### 1. snap — 즉시 등장

| 항목 | 내용 |
|---|---|
| 구현 | `spring` 기반 translateY(50→0) + scale(0.8→1) |
| opacity | `op()` (3~12프레임) |
| 상태 | **작동확인** |

### 2. typing — 타자기

| 항목 | 내용 |
|---|---|
| 구현 | `interpolate`로 표시 글자 수 점진 증가, 커서(`\|`) 깜빡임 (15프레임 주기) |
| 타이핑 속도 | 글자당 2프레임 (8프레임부터 시작) |
| 상태 | **작동확인** |

### 3. bounce — 단어별 바운스

| 항목 | 내용 |
|---|---|
| 구현 | 단어 분리 후 각 단어에 `spring(damping:10, mass:0.5, stiffness:200)` 적용 |
| 효과 | translateY(60→0) + scale(0→1), 단어간 4프레임 딜레이 |
| 상태 | **작동확인** |

### 4. highlight — 단어별 하이라이트

| 항목 | 내용 |
|---|---|
| 구현 | 단어를 순서대로 초록색(`#39E508`) 하이라이트 + 배경색 |
| 타이밍 | 전체 60프레임을 단어 수로 균등 분할 |
| 상태 | **작동확인** |

### 5. fade — 부드러운 페이드

| 항목 | 내용 |
|---|---|
| 구현 | `interpolate`로 opacity(0→1) + translateY(30→0) |
| 구간 | 10~30프레임 |
| 상태 | **작동확인** |

### 6. glow — 글로우 효과

| 항목 | 내용 |
|---|---|
| 구현 | `spring` scale(0.9→1) + `sin(frame*0.15)` 기반 글로우 펄스 |
| textShadow | 3단계 (#fff, #6366f1, #6366f1) |
| 상태 | **작동확인** |

### 7. neon — 네온 사인

| 항목 | 내용 |
|---|---|
| 구현 | 초반 15프레임 플리커(4프레임 주기, 1↔0.3) + 네온 핑크(#ff6bff) |
| textShadow | 4단계 (#ff6bff → #ff00ff) |
| 상태 | **작동확인** |

### 8. shake — 흔들림

| 항목 | 내용 |
|---|---|
| 구현 | `sin(frame*2)` / `cos(frame*2.5)` 기반 XY 쉐이크, 20프레임 후 감쇠 |
| 진폭 | 초반 X:±8px Y:±5px → 이후 X:±2px Y:0px |
| 상태 | **작동확인** |

### 9. pop — 탄성 팝

| 항목 | 내용 |
|---|---|
| 구현 | `spring(damping:8, stiffness:200, mass:0.5)`로 scale(0→1) |
| 특징 | 낮은 damping으로 오버슈팅 발생 (탄성 느낌) |
| 상태 | **작동확인** |

### 10. slide-left — 좌측 슬라이드

| 항목 | 내용 |
|---|---|
| 구현 | `spring` 기반 translateX(-400→0) |
| 상태 | **작동확인** |

### 11. slide-right — 우측 슬라이드

| 항목 | 내용 |
|---|---|
| 구현 | `spring` 기반 translateX(400→0) |
| 상태 | **작동확인** |

### 12. slide-up — 상승 슬라이드

| 항목 | 내용 |
|---|---|
| 구현 | `spring` 기반 translateY(200→0) |
| 상태 | **작동확인** |

### 13. wave — 글자별 웨이브

| 항목 | 내용 |
|---|---|
| 구현 | 글자별 분리, `sin((frame - i*2) * 0.2) * 15` 기반 Y 웨이브 |
| 특징 | 공백은 `\u00A0`(non-breaking space)로 치환 |
| 상태 | **작동확인** |

### 14. blur-in — 블러 해제

| 항목 | 내용 |
|---|---|
| 구현 | `interpolate`로 `filter: blur(20→0px)` (5~25프레임) |
| 상태 | **작동확인** |

### 15. color-shift — 색상 전환

| 항목 | 내용 |
|---|---|
| 구현 | `interpolate`로 hue 0→360 (전체 duration), `hsl(hue, 80%, 65%)` |
| 특징 | 전체 재생 시간에 걸쳐 색상이 연속 변화 |
| 상태 | **작동확인** |

### 16. outline-pulse — 아웃라인 펄스

| 항목 | 내용 |
|---|---|
| 구현 | `sin(frame*0.2)` 기반 stroke 두께 0~16px 펄스 |
| 특징 | `color: transparent` + WebkitTextStroke로 아웃라인만 표시 |
| 상태 | **작동확인** |

### 17. rotate-in — 회전 등장

| 항목 | 내용 |
|---|---|
| 구현 | `spring(damping:100, dur:12)` 기반 rotate(-15→0deg) + scale(0.5→1) |
| 상태 | **작동확인** |

### 18. glitch — 글리치

| 항목 | 내용 |
|---|---|
| 구현 | 5프레임 주기 X 오프셋 + 8프레임 주기 RGB 분리 (빨강 #ff0040, 초록 #00ff40) |
| 특징 | `mixBlendMode: "screen"` 적용, **`Math.random()` 사용** |
| 상태 | **수정필요** — `Math.random()`은 Remotion에서 비결정론적 렌더링 유발. `frame` 기반 해시로 교체해야 함 |

### 19. karaoke — 노래방 채우기

| 항목 | 내용 |
|---|---|
| 구현 | `linear-gradient(90deg, #feca57 {fill}%, #fff {fill}%)` + WebkitBackgroundClip |
| 특징 | 좌→우 그라디언트 채우기 (5프레임 ~ durationInFrames-10프레임) |
| 상태 | **작동확인** |

### 20. split — 텍스트 분리 합체

| 항목 | 내용 |
|---|---|
| 구현 | 텍스트를 절반 분리, `spring` 기반 translateX(±200→0) |
| 상태 | **작동확인** |

## 문제점 요약

| 효과 | 문제 | 심각도 | 설명 |
|---|---|---|---|
| `glitch` (#18) | `Math.random()` 사용 | **높음** | Remotion은 결정론적 렌더링을 요구함. `Math.random()`은 프레임마다 다른 결과를 생성하여 렌더링 불일치 및 깨짐 발생 가능. `frame` 기반 해시 함수로 교체 필요 |

## 검증 요약

| 구분 | 개수 |
|---|---|
| **작동확인** | 19개 (95%) |
| **수정필요** | 1개 (5%) — `glitch`의 `Math.random()` |
| **미구현** | 0개 |

> 전체적으로 모든 효과가 Remotion의 `interpolate()`와 `spring()`을 올바르게 활용하여 구현되어 있다. `glitch` 효과의 `Math.random()` 사용만 수정이 필요하다.
