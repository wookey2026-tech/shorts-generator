# @remotion/three 및 Three.js 사용 검증

## 개요

프로젝트에 `@remotion/three@^4.0.438`, `@react-three/fiber@^9.5.0`, `three@^0.183.2`가 의존성으로 설치되어 있다(`package.json`).

3D 관련 템플릿 3개가 존재한다:
- `starwars-crawl.tsx` — 스타워즈 크롤 효과
- `cube-3d.tsx` — 3D 큐브 회전
- `particle-text.tsx` — 파티클 텍스트 수렴

## @remotion/three 공식 API

| 컴포넌트/훅 | 설명 |
|---|---|
| `<ThreeCanvas>` | Remotion에서 R3F(React Three Fiber)를 사용하기 위한 래퍼. `<Canvas>`를 Remotion 컨텍스트와 통합 |
| `useVideoTexture()` | Remotion `<Video>` 소스를 Three.js 텍스처로 변환 |
| `useOffthreadVideoTexture()` | 오프스레드 비디오 텍스처 (성능 최적화) |

> `ThreeCanvas`는 R3F의 `<Canvas>`를 감싸며, Remotion의 `useCurrentFrame()`, `useVideoConfig()` 등이 Three.js 씬 내에서 작동하도록 한다.

## 템플릿별 검증 결과

### 1. starwars-crawl.tsx

**파일**: `src/remotion/templates/starwars-crawl.tsx`

| 항목 | 검증 결과 |
|---|---|
| Three.js 사용 여부 | **미사용** |
| @remotion/three 사용 여부 | **미사용** |
| 실제 구현 방식 | CSS 3D Transform (`perspective`, `rotateX`) |

**Import 분석**:
```typescript
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
// Three.js 관련 import 없음
```

**3D 효과 구현 방식**:
- `perspective: 350` + `rotateX(25deg)` — CSS로 원근감 표현
- 200개 별 배경은 `div` 엘리먼트로 생성 (Canvas/WebGL 아님)
- `interpolate()`로 텍스트 크롤 Y 위치 애니메이션

**상태**: **작동확인** — CSS 3D로 충분히 구현됨. Three.js 불필요.

---

### 2. cube-3d.tsx

**파일**: `src/remotion/templates/cube-3d.tsx`

| 항목 | 검증 결과 |
|---|---|
| Three.js 사용 여부 | **미사용** |
| @remotion/three 사용 여부 | **미사용** |
| 실제 구현 방식 | CSS 3D Transform (`preserve-3d`, `rotateX/Y`, `translateZ`) |

**Import 분석**:
```typescript
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
// Three.js 관련 import 없음
```

**3D 효과 구현 방식**:
- 6개 면을 `div`로 생성, 각 면에 CSS `rotateY/X` + `translateZ(280px)` 적용
- `transformStyle: "preserve-3d"` + `perspective: 1200`로 3D 공간 생성
- `interpolate()`로 `rotateX(-15→25°)`, `rotateY(0→360°)` 애니메이션
- 각 면에 이미지 또는 그라디언트 배경 표시

**상태**: **작동확인** — CSS 3D로 잘 구현됨. 6면체 큐브가 정상적으로 회전한다.

---

### 3. particle-text.tsx

**파일**: `src/remotion/templates/particle-text.tsx`

| 항목 | 검증 결과 |
|---|---|
| Three.js 사용 여부 | **미사용** |
| @remotion/three 사용 여부 | **미사용** |
| 실제 구현 방식 | DOM 기반 파티클 시스템 (350개 `div` 엘리먼트) |

**Import 분석**:
```typescript
import { AbsoluteFill, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SubtitleRenderer } from "../subtitles/SubtitleRenderer";
// Three.js 관련 import 없음
```

**파티클 시스템 구현 방식**:
- 350개 파티클을 `useMemo()`로 결정론적 위치 생성 (해시 기반)
- 각 파티클이 랜덤 시작점 → 자막 영역으로 수렴 (`cubic easing: 1 - (1-t)^3`)
- 수렴 완료 후 `sin/cos` 기반 부유 애니메이션
- `hsl()` 색상 + `box-shadow` glow 효과
- 텍스트는 `fps * 0.8` ~ `fps * 1.5` 프레임에서 페이드인

**상태**: **작동확인** — DOM 기반으로 잘 구현됨. 파티클 수가 350개로 렌더링 성능 주의 필요.

## 미사용 의존성 분석

| 패키지 | 설치됨 | 실제 사용 |
|---|---|---|
| `@remotion/three` | ^4.0.438 | **미사용** — 코드 어디에서도 import 없음 |
| `@react-three/fiber` | ^9.5.0 | **미사용** — 코드 어디에서도 import 없음 |
| `three` | ^0.183.2 | **미사용** — 코드 어디에서도 import 없음 |

**검증 방법**: 프로젝트 전체 소스에서 `@remotion/three`, `@react-three/fiber`, `from "three"` import가 하나도 없음.

## 권장 사항

1. **미사용 의존성 제거 고려**: `@remotion/three`, `@react-three/fiber`, `three`는 번들 크기만 증가시킴. 현재 기능에는 필요 없음.
2. **CSS 3D 방식 유지**: 현재 구현이 간결하고 WebGL 컨텍스트 없이도 작동함. 서버사이드 렌더링에 유리.
3. **성능**: `particle-text.tsx`의 350개 DOM 파티클은 렌더링 시 부하가 있을 수 있음. 성능 이슈 발생 시 Canvas/WebGL 전환 검토.

## 요약

| 템플릿 | Three.js 사용 | 실제 구현 | 상태 |
|---|---|---|---|
| `starwars-crawl` | 미사용 | CSS perspective + rotateX | **작동확인** |
| `cube-3d` | 미사용 | CSS preserve-3d + 6면 transform | **작동확인** |
| `particle-text` | 미사용 | DOM div 파티클 350개 | **작동확인** |

> **결론**: 3개 템플릿 모두 Three.js를 사용하지 않으며, CSS 3D Transform과 Remotion의 `interpolate()`만으로 구현되어 있다. `@remotion/three`, `@react-three/fiber`, `three` 패키지는 설치만 되어 있고 실제로 사용되지 않는다.
