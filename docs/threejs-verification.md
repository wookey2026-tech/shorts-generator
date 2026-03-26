# Three.js 템플릿 검증 보고서

> 검증일: 2025-03-25
> 기준 문서: https://www.remotion.dev/docs/three, https://www.remotion.dev/docs/three-canvas

## 요약

**3개 템플릿 모두 `@remotion/three`를 사용하지 않습니다.** 전부 순수 CSS 3D 트랜스폼(`perspective`, `rotateX`, `preserve-3d` 등)으로 구현되어 있으며, Three.js/WebGL 렌더링과는 무관합니다.

| 템플릿 | ThreeCanvas 사용 | three.js import | 실제 기술 | 렌더링 가능 |
|--------|:-:|:-:|--------|:-:|
| starwars-crawl.tsx | X | X | CSS perspective + rotateX | O |
| cube-3d.tsx | X | X | CSS preserve-3d + rotateX/Y | O |
| particle-text.tsx | X | X | DOM absolute positioning | O |

---

## 패키지 현황

`package.json`에 Three.js 관련 패키지가 설치되어 있으나 **프로젝트 전체(`src/`)에서 단 한 번도 import하지 않습니다.**

```json
"@remotion/three": "^4.0.438",
"@react-three/fiber": "^9.5.0",
"three": "^0.183.2",
"@types/three": "^0.183.1"
```

> 사용하지 않는 4개 패키지는 제거 가능 (불필요한 dependency)

---

## @remotion/three 올바른 사용법 (문서 기준)

`@remotion/three`의 핵심은 `<ThreeCanvas>` 컴포넌트입니다:

```tsx
import { ThreeCanvas } from '@remotion/three';
import { useCurrentFrame, useVideoConfig } from 'remotion';

const MyScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <ThreeCanvas
      width={width}    // 필수
      height={height}  // 필수
      camera={{ fov: 75, position: [0, 0, 5] }}
    >
      <ambientLight intensity={0.5} />
      <mesh rotation={[0, frame * 0.02, 0]}>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial color="orange" />
      </mesh>
    </ThreeCanvas>
  );
};
```

핵심 규칙:
- `useCurrentFrame()`으로 애니메이션 (R3F의 `useFrame()` 사용 금지)
- `width`, `height` props 필수 지정
- `<Sequence>` 사용 시 반드시 `layout="none"` 추가
- 렌더링 시 `chromiumOptions: { gl: "angle" }` 설정 필요
- `frameloop`은 렌더링 시 자동으로 `'never'`로 오버라이드됨

---

## 템플릿별 상세 분석

### 1. starwars-crawl.tsx

**현재 구현 방식:** CSS 3D
- `perspective: 350` + `rotateX(25deg)`로 크롤링 텍스트의 원근감 표현
- `interpolate()`로 텍스트의 Y 위치를 프레임에 따라 이동
- 200개 별 입자를 `<div>`로 렌더링 (CSS `borderRadius: 50%`)

**@remotion/three 사용 여부:** X
- `ThreeCanvas` import 없음
- `three` import 없음
- 순수 CSS `perspective` + `transform: rotateX()` 사용

**useCurrentFrame() 작동:** O
- Remotion의 `useCurrentFrame()` + `interpolate()`를 정상적으로 사용
- CSS 값 애니메이션에 활용 (crawlY, fadeIn, 별 깜빡임)

**렌더링 가능:** O
- CSS만 사용하므로 특별한 설정 없이 Remotion에서 렌더링 가능
- `chromiumOptions: { gl: "angle" }` 불필요

**문제점:**
- "Three.js 템플릿"이라는 이름과 달리 Three.js를 전혀 사용하지 않음
- 명칭이 오해를 유발할 수 있음 (CSS 3D perspective를 사용할 뿐)

**수정 제안:**
- 이름을 명확하게 변경하거나, 진짜 Three.js로 전환 검토
- Three.js 전환 시: `<ThreeCanvas>` 안에 `<Stars />` (drei), 카메라 이동으로 크롤 효과 구현

---

### 2. cube-3d.tsx

**현재 구현 방식:** CSS 3D
- `perspective: 1200` + `transformStyle: "preserve-3d"`로 큐브 구현
- 6면체 각각 `rotateY/rotateX + translateZ`로 배치
- `interpolate()`로 프레임에 따라 회전 (rotX: -15~25, rotY: 0~360)
- 각 면에 이미지 또는 그라데이션 배경 적용

**@remotion/three 사용 여부:** X
- `ThreeCanvas` import 없음
- `three` import 없음
- CSS `preserve-3d` + `rotateX/Y` + `translateZ` 사용

**useCurrentFrame() 작동:** O
- `useCurrentFrame()` + `interpolate()`로 회전 각도 계산
- `Math.sin(frame * 0.08)`로 글로우 효과 애니메이션

**렌더링 가능:** O
- CSS 3D 트랜스폼은 Chromium에서 완벽히 지원
- `chromiumOptions: { gl: "angle" }` 불필요

**문제점:**
- CSS `preserve-3d`는 조명, 그림자, 반사 등 진짜 3D 효과가 불가
- `backfaceVisibility: "visible"`로 설정되어 뒷면이 보임 (큐브 회전 시 의도와 다를 수 있음)
- 큐브 면의 크기가 `CUBE_SIZE * 2` (560px)인데 `translateZ`는 `CUBE_SIZE` (280px) — 정상적인 큐브 비율

**수정 제안:**
- Three.js 전환 시: `<ThreeCanvas>` 안에 `<Box>` mesh + `<meshStandardMaterial map={texture}>` 사용
- `useVideoTexture()`로 각 면에 비디오 텍스처 적용 가능
- 조명(`<ambientLight>`, `<directionalLight>`)으로 현실감 향상 가능

---

### 3. particle-text.tsx

**현재 구현 방식:** DOM 파티클
- 350개 `<div>` 요소를 절대 위치로 배치
- 결정론적 의사난수로 시작/목표 위치 생성 (`i * 7919 + 1337` 등)
- `interpolate()`로 파티클이 시작점에서 목표점으로 수렴
- 이징 함수 `1 - Math.pow(1 - progress, 3)`으로 부드러운 수렴
- 수렴 후 `Math.sin/cos`로 미세한 부유 효과

**@remotion/three 사용 여부:** X
- `ThreeCanvas` import 없음
- `three` import 없음
- 3D 효과 없음 (순수 2D DOM 파티클)

**useCurrentFrame() 작동:** O
- `useCurrentFrame()` + `interpolate()`로 파티클 진행도 및 텍스트 투명도 계산
- `fps` 기반으로 타이밍 계산 (적절한 방식)

**렌더링 가능:** O (단, 성능 주의)
- 350개 `<div>` 요소가 매 프레임 스타일 재계산
- `boxShadow` (glow 효과)가 모든 파티클에 적용되어 렌더링 부하 큼
- Remotion 렌더링은 프레임 단위이므로 실시간 성능은 무관하지만, preview 시 느릴 수 있음

**문제점:**
- 350개 DOM 요소 + boxShadow는 성능 비효율적
- 수렴 목표 위치가 `subtitlePosition`에 따라 달라지나, 텍스트의 실제 글리프와 매핑되지 않음
  (파티클이 텍스트 모양을 만들지 않고, 텍스트 영역 근처에 모이기만 함)

**수정 제안:**
- Three.js 전환 시: `<ThreeCanvas>` + `<Points>` (drei)로 GPU 파티클 구현
- `PointsMaterial`로 수천 개 파티클도 60fps 가능
- Canvas 2D로 텍스트를 렌더링한 뒤 픽셀 좌표를 추출하면 진짜 "텍스트 형태" 파티클 가능

---

## 종합 권고사항

### 1. 현재 상태는 동작함
3개 템플릿 모두 순수 CSS/DOM으로 구현되어 있어 Remotion에서 정상 렌더링됩니다. `@remotion/three` 관련 오류는 발생하지 않습니다.

### 2. 이름과 실체의 불일치
"Three.js 템플릿"이라 불리지만 Three.js를 전혀 사용하지 않습니다. 이는 다음 선택지 중 하나로 해결해야 합니다:
- **A.** 이름을 "CSS 3D 템플릿"으로 변경 (현상 유지)
- **B.** 실제 `@remotion/three` + `ThreeCanvas`로 마이그레이션 (품질 향상)

### 3. 미사용 패키지 정리
`@remotion/three`, `three`, `@react-three/fiber`, `@types/three` 4개 패키지가 설치만 되어 있고 사용되지 않습니다. 옵션 A를 선택하면 제거하여 번들 크기를 줄일 수 있습니다.

### 4. Three.js 마이그레이션 시 필요사항
옵션 B를 선택하는 경우:
- `ThreeCanvas`에 반드시 `width`, `height` props 전달
- `useCurrentFrame()` 사용 (이미 사용 중이므로 호환)
- Remotion config에 `chromiumOptions: { gl: "angle" }` 추가 필요
- `<Sequence>` 내부 사용 시 `layout="none"` 필수
- React Three Fiber의 `useFrame()` 대신 선언적 애니메이션 사용

### 5. 성능 고려
- particle-text.tsx의 350개 DOM 파티클은 Three.js `Points`로 전환하면 GPU 가속으로 수천 개까지 확장 가능
- cube-3d.tsx는 Three.js로 전환하면 조명/그림자/PBR 재질 등 진짜 3D 효과 적용 가능
- starwars-crawl.tsx는 CSS 방식이 충분히 효과적이며 Three.js 전환의 이점이 적음
