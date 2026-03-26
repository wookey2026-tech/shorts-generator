# Shorts Generator - Template Quality Guide

> Remotion v4.0.438 기준. 20개 템플릿의 퀄리티를 캡컷/캔바 수준으로 끌어올리기 위한 공식 문서 기반 레퍼런스.

---

## 1. @remotion/transitions 공식 지원 효과

### 빌트인 프레젠테이션 (6개 + none)

| 프레젠테이션 | import 경로 | 주요 Props | 설명 |
|---|---|---|---|
| `fade()` | `@remotion/transitions/fade` | `enterStyle?`, `exitStyle?`, `shouldFadeOutExitingScene?` | 진입 장면이 퇴장 장면 위로 페이드인 |
| `slide()` | `@remotion/transitions/slide` | `direction`: `from-left/right/top/bottom` | 진입 장면이 퇴장 장면을 밀어냄 |
| `wipe()` | `@remotion/transitions/wipe` | `direction`: 8방향 (대각선 포함) | 진입 장면이 퇴장 장면 위로 슬라이드 |
| `flip()` | `@remotion/transitions/flip` | `direction`: 4방향, `perspective?` (기본 1000) | 퇴장 장면이 180도 뒤집히며 다음 장면 노출 |
| `clockWipe()` | `@remotion/transitions/clock-wipe` | `width`, `height` **필수** | 시계 바늘 방식 원형 와이프 |
| `iris()` | `@remotion/transitions/iris` | `width`, `height` **필수** | 아이리스(원형 확대) 와이프 |
| `none()` | `@remotion/transitions/none` | 없음 | 시각 효과 없음. `useTransitionProgress()`로 커스텀 애니메이션용 |

### 서드파티 프레젠테이션

| 프레젠테이션 | 패키지 | Props |
|---|---|---|
| `cube()` | `@remotion-dev/cube-presentation` (별도 설치) | `direction`: 4방향, `perspective?` |

### wipe() 8방향 전체 목록

```
from-left, from-top-left, from-top, from-top-right,
from-right, from-bottom-right, from-bottom, from-bottom-left
```

### 올바른 import 방법

```typescript
// 프레젠테이션 — 각각 별도 subpath import
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { flip } from "@remotion/transitions/flip";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { iris } from "@remotion/transitions/iris";
import { none } from "@remotion/transitions/none";

// 타이밍 함수 — 메인 패키지에서 import
import { TransitionSeries, springTiming, linearTiming } from "@remotion/transitions";

// 커스텀 애니메이션용
import { useTransitionProgress } from "@remotion/transitions";
```

### 타이밍 함수

#### springTiming()

```typescript
springTiming({
  config: { damping: 200 },        // spring 물리 설정
  durationInFrames: 30,             // 고정 프레임 수
  durationRestThreshold: 0.001,     // 완료 판정 임계값 (기본 0.005)
  reverse: false,                   // v4.0.144+ 커브 반전
})
```

#### linearTiming()

```typescript
import { Easing } from "remotion";

linearTiming({
  durationInFrames: 30,                    // 필수
  easing: Easing.inOut(Easing.ease),       // 선택: Remotion Easing 함수
})
```

### TransitionSeries 사용 예제

```typescript
import { TransitionSeries, springTiming, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import { useVideoConfig } from "remotion";

export const MyVideo = () => {
  const { width, height } = useVideoConfig();

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={40}>
        <SceneA />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 20 })}
      />

      <TransitionSeries.Sequence durationInFrames={60}>
        <SceneB />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 30,
          durationRestThreshold: 0.001,
        })}
      />

      <TransitionSeries.Sequence durationInFrames={80}>
        <SceneC />
      </TransitionSeries.Sequence>

      {/* clockWipe, iris는 width/height 필수 */}
      <TransitionSeries.Transition
        presentation={clockWipe({ width, height })}
        timing={linearTiming({ durationInFrames: 30 })}
      />

      <TransitionSeries.Sequence durationInFrames={60}>
        <SceneD />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
```

**총 재생시간 공식**: `(모든 Sequence duration 합) - (모든 Transition duration 합)`

### none() + useTransitionProgress()로 커스텀 전환

```typescript
import { useTransitionProgress } from "@remotion/transitions";

const AnimatedScene: React.FC = () => {
  const { entering, exiting } = useTransitionProgress();
  // entering: 0→1 (장면 진입), exiting: 0→1 (장면 퇴장)

  return (
    <div style={{
      opacity: entering,
      transform: `scale(${exiting === 0 ? 1 : 1 - exiting * 0.3})`,
    }}>
      Content
    </div>
  );
};
```

### 현재 프로젝트 Fallback 6개 수정 우선순위

| TransitionId | 현재 | 수정 방안 | 우선순위 |
|---|---|---|---|
| `iris` | `fade()` fallback | `iris({ width: 1080, height: 1920 })` — 빌트인 사용 | **즉시** |
| `zoom-in` | `fade()` fallback | 커스텀: `none()` + `useTransitionProgress()` + scale | 높음 |
| `zoom-out` | `fade()` fallback | 커스텀: `none()` + `useTransitionProgress()` + scale | 높음 |
| `cube-right` | `slide()` fallback | `@remotion-dev/cube-presentation` 설치 또는 CSS 3D 커스텀 | 중간 |
| `cube-left` | `slide()` fallback | 위와 동일 | 중간 |
| `dissolve` | `fade()` fallback | `fade({ shouldFadeOutExitingScene: true })` — 크로스페이드 | 낮음 |

---

## 2. 이미지 처리 베스트 프랙티스

### Img vs img — 반드시 Remotion `<Img>` 사용

| 항목 | `<Img>` (remotion) | `<img>` (HTML) |
|---|---|---|
| 프레임 캡처 전 로딩 대기 | O | X |
| 실패 시 자동 재시도 | O (기본 2회) | X |
| 에러 시 cancelRender | O (v4.0+) | X |

```typescript
import { Img, staticFile } from "remotion";

// 로컬 이미지
<Img src={staticFile("hero.png")} />

// 리모트 이미지
<Img
  src="https://example.com/image.jpg"
  maxRetries={3}
  onError={(e) => {
    // 반드시 unmount하거나 src 변경 — 안 하면 렌더링 타임아웃
    console.error("Image failed", e);
  }}
/>
```

### staticFile() — 로컬 에셋 필수 사용

```typescript
import { staticFile } from "remotion";

// public/ 디렉토리의 파일 참조 (v4.0+에서 특수문자 자동 인코딩)
staticFile("hero.png")        // → "/static-xxxxx/hero.png"
staticFile("bg video.mp4")    // 공백 포함 OK

// !! 절대 사용 금지
// "/public/hero.png"   — 작동 안 함
// "./hero.png"         — 상대경로 작동 안 함
```

### 프리로딩 전략

| | `prefetch()` | `preloadImage()` |
|---|---|---|
| 메커니즘 | 인메모리 Blob URL | 브라우저 `<link rel="preload">` |
| 메모리 | 높음 (전체 에셋 RAM) | 낮음 (브라우저 캐시) |
| 보장 | 강함 (`waitUntilDone()`) | 브라우저 힌트 |
| 용도 | Player, 즉시 필요한 큰 에셋 | Studio 프리뷰, 작은 이미지 |

```typescript
import { prefetch } from "remotion";

const { free, waitUntilDone } = prefetch("https://example.com/hero.jpg");
await waitUntilDone();
// 사용 완료 후 메모리 해제
free();
```

### delayRender / continueRender — 비동기 데이터 로딩

```typescript
import { useDelayRender, Img } from "remotion";
import { useEffect, useState } from "react";

export const RemoteImageComp = () => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();

  const [handle] = useState(() =>
    delayRender("Fetching remote image URL", { timeoutInMilliseconds: 10_000 })
  );

  useEffect(() => {
    fetch("https://api.example.com/image-metadata")
      .then((r) => r.json())
      .then((data) => {
        setImageUrl(data.url);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));  // 반드시 실패 처리
  }, [handle]);

  if (!imageUrl) return null;
  return <Img src={imageUrl} />;
};
```

### OffthreadVideo — 서버사이드 렌더링용

| 상황 | 사용할 컴포넌트 |
|---|---|
| 서버사이드 렌더링 (MP4 출력) | `<OffthreadVideo>` |
| `<Player>` / Studio 프리뷰 | `<Video>` |
| 투명도(알파) 필요 | `<OffthreadVideo transparent>` (느림) |

```typescript
import { OffthreadVideo, staticFile } from "remotion";

<OffthreadVideo
  src={staticFile("background.mp4")}
  volume={0.5}
  // transparent={true}  — 알파 필요시만. 매우 느려짐
/>
```

### 이미지 성능 체크리스트

- [ ] 모든 `<img>` → `<Img>`로 교체
- [ ] 모든 로컬 에셋 `staticFile()` 사용
- [ ] 리모트 이미지에 `onError` + `maxRetries` 설정
- [ ] `delayRender` 호출에 라벨 추가 (디버깅용)
- [ ] `OffthreadVideo`의 `transparent` 불필요시 제거

---

## 3. spring + interpolate 캡컷 수준 애니메이션 패턴

### spring() 전체 파라미터

```typescript
import { spring } from "remotion";

spring({
  frame: number,               // 필수 — useCurrentFrame()
  fps: number,                 // 필수 — useVideoConfig().fps
  from?: number,               // 기본: 0
  to?: number,                 // 기본: 1
  config?: {
    mass?: number,             // 기본: 1    — 무게. 낮을수록 빠름
    damping?: number,          // 기본: 10   — 감쇠. 낮을수록 더 바운스
    stiffness?: number,        // 기본: 100  — 탄성. 높을수록 날카로움
    overshootClamping?: boolean, // 기본: false — true면 오버슈팅 방지
  },
  durationInFrames?: number,   // 커브를 정확한 프레임에 맞춤
  delay?: number,              // 시작 딜레이 (프레임)
  reverse?: boolean,           // 역방향
})
```

### Spring 성격별 프리셋 (핵심)

| 느낌 | mass | damping | stiffness | overshootClamping | 용도 |
|---|---|---|---|---|---|
| **Snappy** (캡컷 팝) | 0.5 | 12 | 200 | true | 텍스트 등장, UI 요소 |
| **Bouncy** (놀이) | 1 | 6 | 80 | false | 이모지, 강조 |
| **Smooth** (시네마) | 1 | 20 | 60 | true | 페이드, 카메라 |
| **Elastic** (고무밴드) | 1 | 4 | 120 | false | 주의 환기, 알림 |
| **Heavy** (묵직) | 3 | 15 | 80 | true | 로고, 타이틀 |

### interpolate() 전체 파라미터

```typescript
import { interpolate } from "remotion";

interpolate(
  inputValue: number,         // frame 등
  inputRange: number[],       // [0, 30]
  outputRange: number[],      // [0, 1]
  options?: {
    extrapolateLeft?: "extend" | "clamp" | "identity" | "wrap",  // 기본: "extend"
    extrapolateRight?: "extend" | "clamp" | "identity" | "wrap", // 기본: "extend"
    easing?: (t: number) => number,
  }
)
```

> **핵심**: 거의 항상 `extrapolateLeft: "clamp", extrapolateRight: "clamp"` 사용. 안 하면 범위 밖에서 값이 발산함.

### Easing 전체 목록

```typescript
import { Easing } from "remotion";

// 기본 커브
Easing.linear              // f(t) = t
Easing.ease                // CSS ease 등가
Easing.quad                // f(t) = t^2
Easing.cubic               // f(t) = t^3
Easing.poly(n)             // f(t) = t^n

// 수학 함수
Easing.sin                 // 사인
Easing.circle              // 원호
Easing.exp                 // 지수

// 특수 효과
Easing.bounce              // 끝에서 바운스
Easing.elastic(bounciness?) // 스프링 진동 (기본: 1)
Easing.back(s?)            // 뒤로 감았다 앞으로 (기본: 1.70158)

// 베지어 (CSS 호환)
Easing.bezier(x1, y1, x2, y2)
// 캡컷 스타일: Easing.bezier(0.16, 1, 0.3, 1)  — expo out 느낌

// 모디파이어 — 모든 이징에 적용 가능
Easing.in(Easing.quad)       // ease-in
Easing.out(Easing.cubic)     // ease-out
Easing.inOut(Easing.sin)     // ease-in-out
```

### 구체적 애니메이션 패턴

#### 줌인

```typescript
const scale = spring({
  frame, fps,
  from: 0.8, to: 1,
  config: { mass: 0.5, damping: 12, stiffness: 200, overshootClamping: true },
  durationInFrames: 20,
});
```

#### 바운스 진입 (캡컷 Pop)

```typescript
const scale = spring({
  frame, fps,
  from: 0, to: 1,
  config: { mass: 1, damping: 6, stiffness: 80 },  // 낮은 damping → 바운스
});
```

#### 슬라이드인 + 페이드

```typescript
const opacity = interpolate(frame, [0, 15], [0, 1], {
  extrapolateLeft: "clamp", extrapolateRight: "clamp",
});

const translateY = spring({
  frame, fps,
  from: 30, to: 0,
  config: { mass: 0.6, damping: 12, stiffness: 150, overshootClamping: true },
  durationInFrames: 20,
});

return <div style={{ opacity, transform: `translateY(${translateY}px)` }} />;
```

#### 진입 + 퇴장 (spring 조합)

```typescript
const enter = spring({ frame, fps, from: 0, to: 1, durationInFrames: 20 });
const exit = spring({
  frame, fps, from: 0, to: 1,
  delay: durationInFrames - 20,
  durationInFrames: 20,
});
const scale = enter - exit;  // 진입 시 1, 퇴장 시 0
```

#### spring → interpolate 리매핑 (파워 패턴)

spring으로 0→1 커브를 만들고, interpolate로 원하는 값 범위에 매핑:

```typescript
const springVal = spring({ frame, fps, config: { damping: 8, stiffness: 90 } });

const translateX = interpolate(springVal, [0, 1], [-300, 0]);
const opacity    = interpolate(springVal, [0, 1], [0, 1]);
const blur       = interpolate(springVal, [0, 1], [10, 0]);

return (
  <div style={{
    transform: `translateX(${translateX}px)`,
    opacity,
    filter: `blur(${blur}px)`,
  }} />
);
```

#### 페이드인 + 페이드아웃 (중간 유지)

```typescript
const opacity = interpolate(
  frame,
  [0, 15, durationInFrames - 15, durationInFrames],
  [0,  1,  1,                     0],
  { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
);
```

#### 스태거 (자식 순차 등장)

```typescript
const items = ["A", "B", "C", "D"];

return items.map((item, i) => {
  const scale = spring({
    frame, fps,
    from: 0, to: 1,
    delay: i * 5,  // 5프레임 간격
    config: { mass: 0.5, damping: 12, stiffness: 200, overshootClamping: true },
  });
  return <div key={item} style={{ transform: `scale(${scale})` }}>{item}</div>;
});
```

#### 카운터 애니메이션

```typescript
const value = Math.round(
  spring({
    frame, fps,
    from: 0, to: 1000,
    config: { mass: 1, damping: 20, stiffness: 80, overshootClamping: true },
    durationInFrames: 60,
  })
);
return <div>{value.toLocaleString()}</div>;
```

#### 타자기 텍스트

```typescript
const text = "Hello World";
const charsToShow = Math.floor(
  interpolate(frame, [0, 40], [0, text.length], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  })
);
return <span>{text.slice(0, charsToShow)}</span>;
```

---

## 4. @remotion/three ThreeCanvas 올바른 사용법

### 현재 프로젝트 상태

- `@remotion/three`, `@react-three/fiber`, `three` 설치됨 — **실제 사용 없음**
- 3개 "3D" 템플릿 (`starwars-crawl`, `cube-3d`, `particle-text`) 모두 CSS 3D Transform 사용
- 미사용 의존성 제거 또는 실제 3D 활용 검토 필요

### ThreeCanvas 기본 설정

```typescript
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig, useCurrentFrame } from "remotion";

export const My3DScene: React.FC = () => {
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      width={width}        // 필수 — 안 넣으면 Studio 레이아웃 버그
      height={height}      // 필수
      camera={{ fov: 75, position: [0, 0, 470] }}
      style={{ backgroundColor: "#000" }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      <RotatingCube />
    </ThreeCanvas>
  );
};
```

### 3D 오브젝트 애니메이션 — useCurrentFrame 사용 (useFrame 아님!)

```typescript
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import * as THREE from "three";

const RotatingCube: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const rotation = (frame / 30) * Math.PI * 2;
  const scale = interpolate(frame, [0, durationInFrames / 2, durationInFrames], [0.5, 1.5, 0.5]);

  return (
    <mesh rotation={[rotation, rotation, 0]} scale={scale}>
      <boxGeometry args={[2, 2, 2]} />
      <meshStandardMaterial color={new THREE.Color(
        Math.sin(frame / 10) * 0.5 + 0.5,
        Math.cos(frame / 15) * 0.5 + 0.5,
        0.5
      )} />
    </mesh>
  );
};
```

### Sequence 사용 시 주의

```typescript
// ThreeCanvas 내에서 Sequence 사용 시 반드시 layout="none"
<ThreeCanvas width={width} height={height}>
  <Sequence layout="none" from={30} durationInFrames={60}>
    <MyObject />
  </Sequence>
</ThreeCanvas>
```

### 서버사이드 렌더링 설정 필수

```typescript
// remotion.config.ts
import { Config } from "@remotion/cli/config";
Config.setChromiumOpenGlRenderer("angle");

// renderMedia 호출 시
await renderMedia({
  chromiumOptions: { gl: "angle" },  // 필수!
});
```

### 비디오 텍스처 (현재 권장 방식)

> `useVideoTexture()`, `useOffthreadVideoTexture()` — **Deprecated**. `onVideoFrame` 콜백 방식 사용.

### @remotion/three 내보내기 요약

| Export | 상태 | 설명 |
|---|---|---|
| `ThreeCanvas` | 현행 | R3F Canvas 래퍼 — Remotion 훅 통합 |
| `useVideoTexture()` | Deprecated | HTML5 Video 텍스처 |
| `useOffthreadVideoTexture()` | Deprecated (v4.0.83) | 프레임별 이미지 텍스처 |

### 성능 가이드

- `frameloop`은 렌더링 시 `"never"`로 강제됨 — 오버라이드 시도 금지
- 매 프레임 `new THREE.Color()` 등 객체 생성 금지 → ref 사용
- geometry/material 언마운트 시 dispose 처리
- `useMemo`로 비싼 geometry 구성 캐싱
- `gl: "angle"` 없으면 headless 렌더링 실패

---

## 5. 캡컷/캔바 쇼츠 디자인 패턴

### 9:16 세이프 존 (1080x1920 기준)

플랫폼 UI가 덮는 영역을 피해야 콘텐츠가 보인다:

| 플랫폼 | 상단 | 하단 | 좌측 | 우측 |
|---|---|---|---|---|
| TikTok | 14% (269px) | 45% (864px) | 11% (119px) | 22% (238px) |
| Instagram Reels | 14% (269px) | 35% (672px) | 6% (65px) | 6% (65px) |
| YouTube Shorts | 15% (288px) | 35% (672px) | 4% (43px) | 18% (194px) |
| **범용 세이프** | **15% (288px)** | **45% (864px)** | **11% (119px)** | **22% (238px)** |

```typescript
// 범용 세이프 존 상수
export const SAFE_ZONE = {
  top: 288,
  bottom: 1056,       // 1920 - 864
  left: 119,
  right: 842,         // 1080 - 238
  contentWidth: 723,  // right - left
  contentHeight: 768, // bottom - top
} as const;
```

### 타이밍/페이싱 원칙

| 구간 | 프레임 (30fps) | 역할 |
|---|---|---|
| 0-30 | 0-1초 | **Hook** — 전제 설정, 시청 이유 제시 |
| 30-60 | 1-2초 | 긴장/흥미 유발 |
| 60-90 | 2-3초 | 첫 번째 정보 전달 |
| 90+ | 3초+ | 본문 콘텐츠 |
| 마지막 45프레임 | 1.5초 | CTA, 로고, 팔로우 유도 |

**이징 가이드**:
- 진입: `spring({ damping: 12, stiffness: 200 })` — 날카롭고 약간의 오버슈팅
- 퇴장: `interpolate` + `Easing.in(Easing.cubic)` — 빠른 이탈
- 강조 펄스: `spring({ damping: 6, stiffness: 400 })` — 통통 팝

### 첫 3초 주의 끌기 패턴

1. **텍스트 훅**: 프레임 0에 큰 볼드 텍스트. "WAIT" 또는 도발적 질문
2. **플래시 컷**: 3-4개 빠른 컷 (8-10프레임씩) → 본 콘텐츠
3. **줌인 리빌**: scale 1.05에서 1.0으로 30프레임 동안 + 텍스트 페이드인
4. **카운터**: 큰 숫자 0에서 목표치까지 2초 내 카운팅

### 컬러 팔레트

#### 바이럴 다크 모드 (가장 흔한 캡컷 스타일)

```
Background:  #0A0A0A
Primary:     #FFFFFF
Accent 1:    #FF1744  (체리 레드)
Accent 2:    #FFD60A  (하이라이트 옐로)
Glow:        #FF6B35  (웜 오렌지)
```

#### 모카 프리미엄 (2025 팬톤)

```
Background:  #1A110E
Card:        #2D1F1A
Primary:     #F5E6D3
Accent:      #A47864  (Mocha Mousse — Pantone 2025)
CTA:         #FF6B35
```

#### 네오 파스텔 (라이프스타일/뷰티)

```
Gradient:    #C8E6FF → #FFD6E7 → #D4F5E0
Text:        #1A1A2E
Accent:      #FF6B9D
```

#### 네온 사이버 (테크/게이밍)

```
Background:  #050510
Neon 1:      #00F5FF  (시안)
Neon 2:      #FF00FF  (마젠타)
Neon 3:      #39FF14  (일렉트릭 그린)
```

### 그라디언트 CSS 패턴

```css
/* 크롬/메탈릭 */
background: linear-gradient(135deg, #C0C0C0 0%, #F8F8F8 30%, #A8A8A8 60%, #E8E8E8 100%);

/* 선셋 릴스 */
background: linear-gradient(180deg, #FF6B6B 0%, #FFD93D 40%, #FF8E53 70%, #FF4757 100%);

/* 네온 듀오톤 */
background: linear-gradient(135deg, #0F0C29 0%, #302B63 50%, #24243E 100%);

/* 다크 럭셔리 */
background: linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
```

### 텍스트 그림자/글로우

```css
/* 네온 글로우 */
text-shadow: 0 0 20px #00F5FF, 0 0 40px #00F5FF, 0 0 80px #00F5FF;

/* 범용 가독성 그림자 (자막용) */
text-shadow: 0 2px 4px rgba(0,0,0,0.9), 0 4px 16px rgba(0,0,0,0.7);

/* 카드 글로우 보더 */
box-shadow: 0 0 0 2px #FF1744, 0 0 30px rgba(255,23,68,0.4), 0 8px 32px rgba(0,0,0,0.6);
```

### 폰트 페어링 (Google Fonts)

| 역할 | 폰트 | Weight | 용도 |
|---|---|---|---|
| 헤드라인/훅 | Inter | 900 | UPPERCASE |
| 헤드라인/훅 | Montserrat | 800 | Condensed |
| 레트로 바이럴 | Coiny | 400 | Display |
| 인용 출처 | EB Garamond | 400 Italic | 하위 텍스트 |
| 캡션/뱃지 | Space Grotesk | 700 | 정보 표시 |
| 테크/게이밍 | Orbitron | 700 | 미래지향 |

### 캡컷 인기 템플릿 카테고리별 패턴

#### 포토 슬라이드쇼
- Ken Burns 줌 + 비트 싱크 크로스 디졸브
- 슬라이드당 60-90프레임 (30fps 기준)
- 하단 1/3에 텍스트 오버레이

#### Before/After 리빌
- 수평 와이프 (좌→우), 15~45프레임에 와이프 진행
- "BEFORE" / "AFTER" 대비 색상 뱃지
- 60프레임 이상 홀드

#### 상품 쇼케이스
- 상품: 하단→중앙 spring 바운스 진입
- 배경: 솔리드 그라디언트 또는 블러 라이프스타일 사진
- 가격/CTA: 프레임 60에서 lower third 슬라이드업
- 얇은 링 하이라이트: `border` + `box-shadow: 0 0 0 4px accent`

#### 인용/동기부여
- 단어별 리빌, 다크 그라디언트 위 고대비 텍스트
- 수직 중앙에서 40% 위치 (정중앙 위)
- Extra-bold 그로테스크 + thin italic 세리프 어트리뷰션

#### 뉴스/정보 카드
- 풀블리드 배경 + 60% opacity 다크 오버레이
- 좌측 액센트 lower third
- 상단 프로그레스 바, 우상단 브랜드 로고

### 구현 가능한 Remotion 컴포넌트 패턴

#### 단어별 리빌 (가장 바이럴한 패턴)

```typescript
const WordReveal: React.FC<{ words: string[]; startFrame: number; wordDuration: number }> = ({
  words, startFrame, wordDuration
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
      {words.map((word, i) => {
        const wordStart = startFrame + i * wordDuration;
        const localFrame = Math.max(0, frame - wordStart);
        const scale = spring({ fps, frame: localFrame, config: { damping: 12, stiffness: 200 } });
        const opacity = interpolate(localFrame, [0, 6], [0, 1], { extrapolateRight: "clamp" });

        return (
          <span key={i} style={{
            opacity,
            transform: `scale(${scale})`,
            display: "inline-block",
            fontWeight: 800, fontSize: 64, color: "#FFFFFF",
            textShadow: "0 4px 20px rgba(0,0,0,0.8)",
          }}>
            {word}
          </span>
        );
      })}
    </div>
  );
};
```

#### 하이라이트 스와이프 (마커 밑줄)

```typescript
const HighlightSwipe: React.FC<{ text: string; startFrame: number; color?: string }> = ({
  text, startFrame, color = "#FFD60A"
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, startFrame + 20], [0, 100], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <span style={{ fontWeight: 800, fontSize: 64, color: "#FFFFFF" }}>{text}</span>
      <div style={{
        position: "absolute", bottom: -8, left: 0,
        height: 14, borderRadius: 7,
        backgroundColor: color, width: `${progress}%`, opacity: 0.75,
      }} />
    </div>
  );
};
```

#### 모던 Lower Third

```typescript
const LowerThird: React.FC<{ title: string; subtitle?: string; startFrame: number; color?: string }> = ({
  title, subtitle, startFrame, color = "#FF1744"
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - startFrame);
  const slideUp = spring({ fps, frame: localFrame, config: { damping: 16, stiffness: 200 } });
  const translateY = interpolate(slideUp, [0, 1], [80, 0]);
  const opacity = interpolate(localFrame, [0, 8], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div style={{
      position: "absolute", bottom: 180, left: 32,
      transform: `translateY(${translateY}px)`, opacity,
    }}>
      <div style={{ backgroundColor: color, height: 6, width: 64, borderRadius: 3, marginBottom: 8 }} />
      <div style={{
        backgroundColor: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
        padding: "12px 20px", borderRadius: 8, borderLeft: `5px solid ${color}`,
      }}>
        <div style={{ color: "#FFFFFF", fontWeight: 800, fontSize: 42, lineHeight: 1.1 }}>{title}</div>
        {subtitle && <div style={{ color: "rgba(255,255,255,0.75)", fontWeight: 400, fontSize: 30, marginTop: 4 }}>{subtitle}</div>}
      </div>
    </div>
  );
};
```

#### 프로그레스 바 (스토리 스타일)

```typescript
const ProgressBar: React.FC<{ totalFrames: number; color?: string }> = ({
  totalFrames, color = "#FFFFFF"
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, totalFrames], [0, 100], { extrapolateRight: "clamp" });

  return (
    <div style={{
      position: "absolute", top: 48, left: 24, right: 24,
      height: 6, backgroundColor: "rgba(255,255,255,0.3)", borderRadius: 3,
    }}>
      <div style={{
        height: "100%", width: `${progress}%`,
        backgroundColor: color, borderRadius: 3,
      }} />
    </div>
  );
};
```

#### CSS 결정론적 파티클 (Math.random 금지!)

```typescript
const Particles: React.FC<{ count?: number }> = ({ count = 30 }) => {
  const frame = useCurrentFrame();

  const particles = Array.from({ length: count }, (_, i) => {
    const seedX = ((i * 137.5) % 100);   // 골든 앵글 분산
    const seedY = ((i * 97.3) % 100);
    const speed = 0.05 + (i % 5) * 0.02;
    const y = (seedY + frame * speed) % 110 - 5;
    const opacity = 0.3 + (Math.sin(frame * 0.05 + i) + 1) * 0.2;
    const size = 4 + (i % 6) * 3;
    return { x: seedX, y, opacity, size };
  });

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {particles.map((p, i) => (
        <div key={i} style={{
          position: "absolute",
          left: `${p.x}%`, top: `${p.y}%`,
          width: p.size, height: p.size, borderRadius: "50%",
          backgroundColor: "#FFFFFF", opacity: p.opacity,
        }} />
      ))}
    </div>
  );
};
```

> **중요**: Remotion은 결정론적 렌더링을 요구한다. `Math.random()` 사용 금지 — 프레임 기반 해시 또는 인덱스 기반 시드 사용.

---

## 부록: 알려진 이슈 및 수정 사항

### 즉시 수정 필요

| 파일 | 이슈 | 수정 |
|---|---|---|
| `SubtitleRenderer.tsx` glitch 효과 (#18) | `Math.random()` 사용 | frame 기반 해시로 교체 |
| `ShortsVideo.tsx` iris 매핑 | `fade()`로 fallback | `iris({ width: 1080, height: 1920 })` 사용 |

### 미사용 의존성

현재 `@remotion/three`, `@react-three/fiber`, `three`는 코드에서 import되지 않음. 실제 3D 활용 계획 없으면 제거 권장.
