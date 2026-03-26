# Palantir Cinematic Effects - Three.js 기법 분석

> Source: `/mnt/c/Users/daniel/Desktop/Remote/src/palantir/cinematic/effects/`

## 요약 테이블

| Effect | 렌더링 방식 | 주요 Geometry | 핵심 기법 |
|--------|-------------|--------------|-----------|
| DataStream | R3F 3D | boxGeometry | 매트릭스 스트림, 그래디언트 opacity 트레일 |
| ShockWave | R3F 3D | ringGeometry, circleGeometry | 확장 링 + 페이드, triggerFrame 기반 |
| LightBeam | R3F 3D | cylinderGeometry (open), circleGeometry | 이중 실린더 빔 + sin 펄스 |
| HexGrid | R3F 3D | circleGeometry(6면=헥사곤) | 와이어프레임 헥스 그리드 + sin 웨이브 |
| EnergyRing | R3F 3D | torusGeometry, sphereGeometry | 다중 틸트 토러스 회전 + 궤도 포인트 |
| FloatingDebris | R3F 3D | box/tetrahedron/octahedronGeometry | 랜덤 프리미티브 + sin 부유 + 회전 |
| GlitchTransition | **2D CSS** | (없음) | CSS 글리치바 + 스캔라인 + RGB분리 + SVG 노이즈 |
| SparkBurst | R3F 3D | sphereGeometry | 방사형 폭발 + 중력(2차함수 Y) + 페이드 |
| StarField | R3F 3D | sphereGeometry | 깊이 기반 패럴랙스 + sin 트윙클 + Z축 이동 |
| OrbitPath | R3F 3D | torusGeometry, sphereGeometry | 틸트 궤도 링 + 공전 포인트 |

---

## 상세 분석

### 1. DataStream (매트릭스 스타일 데이터 스트림)

- **Geometry**: `boxGeometry` (0.1 x 0.4 x 0.1 박스)
- **Material**: `meshBasicMaterial` (transparent, 그래디언트 opacity)
- **기법**:
  - 컬럼별로 여러 박스를 수직 배열하여 "떨어지는 문자" 트레일 구현
  - `time * stream.speed + offset` 모듈로 연산으로 무한 루프 이동
  - 트레일 끝으로 갈수록 opacity 감소 (`0.8 - j/length * 0.7`)
  - `useMemo`로 스트림 배열 캐싱 (x, z, offset, speed, length)

### 2. ShockWave (충격파)

- **Geometry**: `ringGeometry` (메인 링), `circleGeometry` (내부 글로우)
- **Material**: `meshBasicMaterial` (side=2 양면 렌더링)
- **기법**:
  - `triggerFrame` 기반 이벤트 트리거 패턴 (localFrame < 0이면 렌더링 안함)
  - `interpolate`로 반지름 확장 + opacity 감쇠
  - 링 두께도 `interpolate`로 점차 얇아짐 (0.5 → 0.1)
  - `-Math.PI/2` 회전으로 수평면 배치

### 3. LightBeam (수직 빛줄기)

- **Geometry**: `cylinderGeometry` (open-ended, `true` 파라미터), `circleGeometry`
- **Material**: `meshBasicMaterial`
- **기법**:
  - 이중 실린더 구조: 외부 셸(반투명) + 내부 코어(밝음)
  - 외부는 `side=2` 양면, 상단이 좁은 원뿔형 (`width` → `width*2`)
  - `Math.sin(time * 4)` 기반 펄스 애니메이션
  - `triggerFrame` + `fadeIn` 프레임 기반 등장 제어
  - 바닥에 원형 글로우 (`width * 4` 반지름)

### 4. HexGrid (육각형 그리드)

- **Geometry**: `circleGeometry args={[size * 0.45, 6]}` — 6각형 근사
- **Material**: `meshBasicMaterial` (wireframe: true)
- **기법**:
  - 행/열 루프로 육각형 패턴 생성 (홀수 열 Y 오프셋: `col % 2 * 0.866`)
  - `Math.sin(time * 2 + delay)` 웨이브로 opacity 물결 애니메이션
  - `Math.PI / 6` 회전으로 정육각형 배치
  - 배경 평면으로 사용 (z=-10 기본 위치)

### 5. EnergyRing (에너지 링)

- **Geometry**: `torusGeometry` (3개 링), `sphereGeometry` (세그먼트 포인트 + 중심)
- **Material**: `meshBasicMaterial`
- **기법**:
  - 3개 토러스를 서로 다른 틸트 각도 (`Math.PI/4 * i`)로 배치
  - 각 링이 다른 속도로 회전 (`rotationSpeed * (i+1) * 0.5`)
  - 세그먼트 포인트: `cos/sin`으로 링 위 궤도 이동
  - `interpolate(localFrame, [0,20], [0,1])`로 스케일 인 애니메이션
  - 중심 구체 `sin(time*4)` 펄스 글로우

### 6. FloatingDebris (떠다니는 파편)

- **Geometry**: `boxGeometry`, `tetrahedronGeometry`, `octahedronGeometry` (랜덤 선택)
- **Material**: `meshBasicMaterial` (wireframe 50% 확률)
- **기법**:
  - 3종류 기하 프리미티브 랜덤 배정 (`type: Math.floor(random * 3)`)
  - `Math.sin(time * floatSpeed + offset)` 부유 Y축 모션
  - XYZ 축 모두 `time * rotSpeed` 비율로 지속 회전
  - `spread` 범위 내 랜덤 초기 위치

### 7. GlitchTransition (글리치 전환) — **2D CSS 기반**

- **렌더링**: `AbsoluteFill` + CSS (Three.js 미사용)
- **기법**:
  - `remotion`의 `random()` 함수로 프레임별 결정적 랜덤 생성
  - **글리치 바**: 8개 수평 바, 랜덤 위치/높이/오프셋, `mixBlendMode: 'screen'`
  - **스캔라인**: `localFrame * 5 % 110` 수직 이동, `boxShadow` 글로우
  - **RGB 분리**: 빨강/초록 레이어 `translateX` ±5px, screen 블렌드
  - **플래시**: 0.4~0.6 구간 화이트 플래시
  - **노이즈**: SVG `feTurbulence` (fractalNoise) 인라인 data URI, overlay 블렌드

### 8. SparkBurst (스파크 폭발)

- **Import**: `import * as THREE from 'three'` (직접 import)
- **Geometry**: `sphereGeometry` (8x8 세그먼트, 저폴리)
- **Material**: `meshBasicMaterial`
- **기법**:
  - 방사형 폭발: `cos/sin(angle) * speed * radius * progress`
  - 중력 시뮬레이션: `y = ySpeed * progress * 3 - progress² * 2` (포물선)
  - 구체 크기 시간에 따라 축소: `size * (1 - progress * 0.5)`
  - 인덱스 기반 opacity 감쇠: 뒤쪽 파티클일수록 더 투명
  - `duration * 1.5`까지 가시 범위 확장 (여운 효과)

### 9. StarField (우주 별 배경)

- **Geometry**: `sphereGeometry` (8x8 저폴리 구)
- **Material**: `meshBasicMaterial` (white)
- **기법**:
  - **깊이 패럴랙스**: Z값으로 scale 계산 (`1 - z/depth`), 가까울수록 크고 밝음
  - **별 이동**: Z축 모듈로 연산 `(z - time*speed*5) % depth`로 무한 전진
  - **트윙클**: `sin(time * twinkleSpeed + offset)` 깜빡임
  - 최종 opacity: `scale * twinkle * 0.8` (거리 + 깜빡임 합성)

### 10. OrbitPath (궤도 경로)

- **Geometry**: `torusGeometry` (궤도 링), `sphereGeometry` (이동 포인트)
- **Material**: `meshBasicMaterial`
- **기법**:
  - 얇은 토러스 (`radius=0.01`)로 궤도 선 표현
  - 3개 포인트가 `time * 0.5` 속도로 `cos/sin` 궤도 이동
  - 전체 그룹을 `tilt` 각도로 기울여 3D 궤도감
  - `rotationSpeed`로 전체 궤도 느린 자전

---

## 공통 패턴

| 패턴 | 사용 효과 | 설명 |
|------|----------|------|
| `triggerFrame` 이벤트 | ShockWave, LightBeam, EnergyRing, SparkBurst | 특정 프레임에 효과 발동, `localFrame < 0`이면 미렌더링 |
| `sin` 기반 애니메이션 | LightBeam, HexGrid, EnergyRing, FloatingDebris, StarField | 펄스, 웨이브, 트윙클, 부유 모션 |
| 모듈로 무한 루프 | DataStream, StarField | `% depth`로 끊김 없는 반복 이동 |
| `meshBasicMaterial` 전용 | 전체 | 조명 불필요, transparent + opacity로 발광 표현 |
| `useMemo` 초기화 | DataStream, HexGrid, FloatingDebris, StarField, SparkBurst | 파티클/그리드 배열 캐싱, 프레임별 재생성 방지 |
| `interpolate` 보간 | ShockWave, LightBeam, EnergyRing, SparkBurst, GlitchTransition | Remotion 유틸로 clamp 보간 |
