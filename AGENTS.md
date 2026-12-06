# AGENTS.md — ESP32 3D 회로 실험실 & DeskMind 피지컬 AI 워크스페이스 안내

이 문서는 새로운 AI 에이전트(Antigravity, Claude Code, Codex, Hermes 등)가 `d:\projects\esp32` 워크스페이스에 진입했을 때 **프로젝트의 목적, 전체 파일의 역할, 하드웨어·로컬 AI 환경, 유지보수 규칙**을 한 번에 파악할 수 있도록 정리한 마스터 가이드입니다.

---

## 1. 프로젝트의 목적

전자기공학·임베디드 **완전 입문자**가 `DOIT ESP32 DEVKIT V1` 보드와 스타터 키트 부품으로 시작해, **로컬 GPU 추론(`llama.cpp`) 기반 피지컬 AI 프로젝트(`DeskMind`)**까지 스스로 이해하고 완성하도록 돕는 통합 학습 환경입니다.

핵심 축은 세 가지입니다.
1. **계단식 기초 실습 (`00`~`08`)**: 한 단계당 새 부품·개념이 딱 1~2개씩만 늘어나도록 쪼갠 Arduino IDE 스케치 9개(`INPUT` 플로팅, `INPUT_PULLUP`, `INPUT_PULLDOWN` 비교 포함).
2. **피지컬 AI 실전 트랙 (`deskmind/`, `09`~`13`)**: 보유 키트 센서 7종 + PC 로컬 `llama.cpp` 3개 모델(`Tev1-0.8B`, `LFM3-1.7B`, `Gemma 4 E2B`)을 결합한 3-두뇌 책상 환경 에이전트.
3. **3D 인터랙티브 회로 실험실 (`esp32-3d-lab/`)**: 텍스트로만 설명하면 이해하기 어려운 배선·전류 흐름·브레드보드 내부 구조를 Three.js 3D로 직접 만져 보고, 호버 용어 주석·책자형 용어 사전·실수 체험·복습/응용 과제·메타인지 약점 대시보드까지 제공하는 재사용 가능한 학습 웹앱.

---

## 2. 하드웨어 및 로컬 AI 환경 (실제 구축 완료 상태)

| 항목 | 실제 사양 / 경로 | 주의할 하드웨어·소프트웨어 제약 |
|---|---|---|
| **MCU 보드** | `LAFVIN ESP32 Basic Starter Kit` (`DOIT ESP32 DEVKIT V1`, 30핀) | 로직 전압 **3.3V** (`VIN`은 5V 입력/출력). `GPIO 6~11` 사용 금지. `D34/D35/VP/VN`은 **입력 전용**(출력 및 내부 풀업/풀다운 없음). Wi-Fi 활성 시 **ADC2 불가**(아날로그 센서는 `D32~D39` 사용). Arduino ESP32 코어 3.x 기준 PWM은 `ledcAttach`/`ledcWrite` 사용. |
| **전원 구분** | `3V3` vs `VIN(5V)` | `OLED`, `DHT11`, `LDR(광센서)`, `가변저항`은 **`3V3`**; `PIR(HC-SR501)`과 `릴레이`는 **`VIN(5V)`**. |
| **PC GPU** | `NVIDIA GeForce RTX 3060 Ti (8GB VRAM)` | 8GB VRAM 예산 내에서 `llama-server` Router Mode(`--models-max 2`, KV 캐시 `q8_0`, 512 MiB 여유 마진)로 운용. |
| **`llama.cpp`** | `D:\llama\` (`b12728`, CUDA 12.4 + 런타임 DLL 포함, User `PATH` 등록됨) | `D:\llama\deskmind-models.ini` (모델 별칭: `tev1`, `lfm3`, `gemma4`), 원클릭 서버: `D:\llama\start-server.bat` (`http://localhost:8080/v1`). |
| **로컬 모델** | `D:\models\` | `tev1-Q8_0.gguf`(0.8B 디시전 모델), `LFM3-1.7B-Q8_0.gguf`(1.7B 툴콜링·256K 컨텍스트), `gemma-4-E2B-it-qat-GGUF\`(`gemma-4-E2B-it-qat-UD-Q4_K_XL.gguf` + `mmproj-BF16.gguf`). |

---

## 3. 전체 디렉토리 & 파일 역할 맵

### A. 워크스페이스 루트 (`d:\projects\esp32\`)
* `AGENTS.md`: 현재 문서 — 에이전트용 전체 프로젝트 구조 및 규칙 가이드.
* `CLAUDE.md`: Claude Code 등 자동 컨텍스트 로더용 진입 문서(`AGENTS.md` 참조).
* `README.md`: 사용자용 9단계 기초 로드맵, `INPUT`/`INPUT_PULLUP`/`INPUT_PULLDOWN` 비교표, 배선 요약, DeskMind 링크.
* `ESP32-3D-Lab.vbs`: **원클릭 데스크톱 앱 실행기**. 더블클릭 시 콘솔 창 없이 `esp32-3d-lab/launcher/launch-app.mjs`를 실행해 독립 앱 창(Edge/Chrome `--app`)을 띄우고 창을 닫으면 서버를 자동 종료.
* `legacy_backup/`: 9단계 재편 이전의 구 4단계 통합 폴더(`01_button_led`, `02_potentiometer`, `03_pwm_fade`) 백업.
* `site/esp32-pinmap.html`: 초기 정적 3D 핀맵 참고 페이지 (디자인 팔레트 원형, 수정 금지).
* `docs/research/`: 초기 기획 및 하드웨어 시뮬레이터 리서치 문서.

### B. 기초 9단계 Arduino 스케치 (`00`~`08`)
각 폴더는 Arduino IDE에서 바로 열 수 있도록 폴더명과 `.ino` 파일명이 일치하며, `esp32-3d-lab/src/data/presets.ts`와 1:1 동기화되어 있습니다.
* `00_blink/00_blink.ino`: 보드 내장 파란 LED(`GPIO 2`) 깜빡이기 (배선 없음, 업로드·시리얼 모니터 `115200` 입문).
* `01_led_always_on/01_led_always_on.ino`: `3V3 → LED(+) → LED(-) → 220Ω → GND` 상시 점등 (코드 제어 없이 브레드보드·극성·저항만 학습).
* `02_led_output_blink/02_led_output_blink.ino`: `3V3` 선 하나만 `D26`으로 옮겨 `OUTPUT` 제어 학습.
* `03_input_floating/03_input_floating.ino`: 점퍼선 1개만 `D27`에 꽂아 `INPUT` 플로팅 노이즈 체험.
* `04_input_pullup/04_input_pullup.ino`: LED 없이 버튼 1개(`D27 ↔ GND`)로 `INPUT_PULLUP` 학습 (뗌 `1/HIGH`, 누름 `0/LOW`).
* `05_input_pulldown/05_input_pulldown.ino`: 버튼 반대쪽만 `3V3`으로 옮겨 `INPUT_PULLDOWN` 비교 (뗌 `0/LOW`, 누름 `1/HIGH`).
* `06_button_led/06_button_led.ino`: `02`(LED) + `04`(버튼) 합체 — 누르는 동안 LED 점등.
* `07_potentiometer/07_potentiometer.ino`: 가변저항(`3V3`, `D34`, `GND`) 아날로그 `ADC1` (`0~4095`, `mV`) 읽기.
* `08_pwm_fade/08_pwm_fade.ino`: `ledcAttach` / `ledcWrite`로 `D26` LED 숨쉬기 밝기 제어.

### B-2. 키트 센서 · 모듈 실습 6종 (`d:\projects\esp32\sensors\`, `S1`~`S6`)
구매한 스타터 키트 구성품(광센서, 적외선 장애물 감지 센서, PIR, DHT11, OLED, 액티브/패시브 버저, RGB LED, 5V 2채널 릴레이)을 하나씩 단독·응용 실습하는 중간 트랙입니다.
* `sensors/README.md`: 키트 구성품 매핑표, `S1`~`S6` 로드맵, 220V 릴레이 금지·전원(`3V3` vs `VIN 5V`) 안전 수칙.
* `sensors/s1_light_nightlamp/s1_light_nightlamp.ino`: 광센서(`D34`, `3V3`) + 노란 LED(`D26`) 자동 무드등.
* `sensors/s2_obstacle_alarm/s2_obstacle_alarm.ino`: 적외선 장애물 감지 센서(`D33`, Active LOW) + 액티브 버저(`D25`) + 빨간 LED(`D26`) 근접 경보기.
* `sensors/s3_pir_motion_light/s3_pir_motion_light.ino`: PIR 모션 센서(`D33`, `VIN 5V`) + 초록 LED(`D26`) + 패시브 버저(`D25`, `tone()` 멜로디) 현관 센서등 & 차임벨.
* `sensors/s4_dht11_oled_monitor/s4_dht11_oled_monitor.ino`: DHT11(`D32`, `3V3`) + 0.96" I2C OLED(`D21/D22`, `3V3`) 실시간 온습도계.
* `sensors/s5_rgb_mood_lamp/s5_rgb_mood_lamp.ino`: 4핀 공통 음극 RGB LED(`D25/D26/D27` + 220Ω×3) + 가변저항(`D34`) 무지개 무드등.
* `sensors/s6_relay_smart_switch/s6_relay_smart_switch.ino`: 5V 2채널 릴레이(`D26/D27`, `VIN 5V`, 220V 금지) + 버튼(`D14`, `INPUT_PULLUP`) 스마트 스위치 체험.

### C. DeskMind 피지컬 AI 5단계 (`d:\projects\esp32\deskmind\`)
* `deskmind/README.md`: 3-두뇌 역할, 5단계 로드맵, 충돌 없는 7종 최종 핀맵(`D26` LED, `D27` 버튼, `D25` 버저, `D34` 광센서, `D32` DHT11, `D33` PIR, `D21/D22` OLED), 실행 가이드.
* `deskmind/09_ai_wifi_led/09_ai_wifi_led.ino`: `06` 배선 그대로 Wi-Fi HTTP + `lfm3` PWM 제어 개통.
* `deskmind/10_ai_sensor_router/10_ai_sensor_router.ino`: 광센서·DHT11·PIR 3종 센서 + `tev1` 0.8B 분류 및 75% 안전 게이트.
* `deskmind/11_ai_memory_oled/11_ai_memory_oled.ino`: OLED·버저 추가 + `lfm3` 장기 기억 Tool Calling 및 광센서 닫힌 루프.
* `deskmind/12_ai_multimodal_gemma/12_ai_multimodal_gemma.ino`: 버튼 길게 누르기 → PC 웹캠 + `gemma4` 멀티모달 비전 조언 → OLED/LED.
* `deskmind/13_ai_deskmind_full/13_ai_deskmind_full.ino`: 7종 부품 + `tev1` → `lfm3` → `gemma4` 3-두뇌 풀 파이프라인 완성.
* `deskmind/server/deskmind_server.py` & `requirements.txt`: `http://127.0.0.1:8080/v1`(`llama-server`)와 통신해 ESP32의 `POST /api/sensor` 요청에 액션 JSON을 반환하는 FastAPI 오케스트레이터.

### D. 3D 인터랙티브 회로 실험실 웹앱 (`d:\projects\esp32\esp32-3d-lab\`)
Vite + TypeScript + Three.js 기반의 100% 클라이언트 정적 웹앱입니다.

* **빌드 · 런처**
  * `index.html`, `package.json`, `tsconfig.json`, `vite.config.ts`: 앱 진입점 및 빌드 설정.
  * `launcher/launch-app.mjs`: `dist/`를 고정 포트 `127.0.0.1:41753`으로 서빙하고 전용 프로필(`.app-profile`)의 Edge/Chrome 앱 창(`--app`)을 띄운 뒤 창 종료 시 서버를 자동 정리하는 런처.
  * `rebuild-and-launch.bat`: 코드 수정 후 `npm run build` → `ESP32-3D-Lab.vbs`를 한 번에 실행하는 스크립트.
  * `public/images/glossary/`: 나노바나나로 생성한 용어 사전 대표 일러스트 PNG 3종(`gnd.png`, `resistance.png`, `adc.png`).
* **타입 계약 (`src/types/`)**
  * `src/types/circuit.ts`: ESP32 30핀/부품, 브레드보드 30행 좌표·내부 스트립 헬퍼, 부품 9종(`led`, `resistor`, `button`, `potentiometer`, `ldr`, `dht11`, `pir`, `buzzer`, `oled`), 점퍼선, 프리셋, 시뮬레이션 상태(`ActiveCurrentPath`, `OledDisplayState`, `AiPipelineState`) 타입.
  * `src/types/challenge.ts`: 4종 과제(`code-fill`, `circuit-build`, `circuit-fix`, `predict-quiz`), 확신도·숙달도·메타인지 판정(`mastered`/`illusion`/`lucky`/`known-weakness`) 및 `localStorage` 진행도 스키마.
* **초심자 데이터 & 콘텐츠 (`src/data/`)**
  * `src/data/presets.ts`: 기초 9단계(`00`~`08`) + 피지컬 AI 5단계(`09`~`13`) + 초심자 실수 체험 3종(`mistake_no_button_gnd`, `mistake_led_reversed`, `mistake_no_resistor`) = 총 17개 프리셋 및 JSON 내보내기/불러오기.
  * `src/data/challenges.ts`: 전체 14개 실습(`00`~`13`)의 복습·응용·예측 과제 42개 및 메타인지 셀프 체크 42개.
  * `src/data/esp32Guide.ts`: DOIT ESP32 DEVKIT V1 30핀 전체(7단계 안전 등급) 및 보드 주요 구조물 10종 해설.
  * `src/data/componentGuide.ts`: 브레드보드 영역 및 9종 전자 부품의 역할·비유·주의점·오배선 영향 해설.
  * `src/data/glossary.ts` & `src/data/glossaryVisuals.ts`: 36개 초심자 용어 사전과 전 항목 시각자료(PNG 3종 + 라이트/다크 호환 맞춤형 SVG 도해 33종).
* **시뮬레이션 & 채점 엔진 (`src/engine/`)**
  * `src/engine/circuitSimulator.ts`: 브레드보드 내부 금속 스트립(A-E / F-J / L± / R±)과 부품 극성·저항·합선·90° 회전 버튼·PIR 5V 전원·3-두뇌 AI 파이프라인을 계산하는 전기 네트리스트 솔버 및 시리얼 로그 세션.
  * `src/engine/challengeGrader.ts`: 구멍 좌표 하드코딩 없이 `simulateCircuit` 다중 입력 검증으로 3D 회로를 자동 채점하고, 코드 빈칸 채점 및 메타인지 약점(`computeMetacognitionSummary`)을 집계.
* **3D 씬 & 프로시저럴 모델 (`src/scene/`)**
  * `src/scene/sceneManager.ts`: Three.js 렌더러, OrbitControls, 카메라 프리셋·포커스 트윈, Raycaster 호버/클릭, 부품·점퍼선 끄트머리 3D 마우스 드래그 이동, 고스트 미리보기 총괄.
  * `src/scene/models/esp32Board.ts`: DOIT ESP32 DEVKIT V1 30핀 보드 3D 모델(금속 실드, Wi-Fi 안테나, USB, CP2102, AMS1117, EN/BOOT, 내장 LED, 핀 안전 링).
  * `src/scene/models/breadboard.ts`: 30행 브레드보드 3D 모델 및 내부 5홀 금속 클립·전원 레일 투시 **X-ray 모드**.
  * `src/scene/models/components.ts`: 9종 부품 3D 모델(LED 발광/과전류 스파크, 5색띠 저항, 눌리는 버튼, 회전 노브 가변저항, LDR, DHT11, PIR 감지 LED, 버저 음파 링, 실시간 `CanvasTexture` OLED), DuPont 점퍼선, 전류 흐름 입자 애니메이션, 4방향 90° 회전 및 고스트 미리보기.
* **UI & 앱 통합 (`src/ui/`, `src/styles/`, `src/main.ts`)**
  * `src/main.ts`: 전체 상태 오케스트레이션(시뮬레이션 루프, 편집 세션, Undo/Redo 50단계, 키보드 단축키, 좌/우 드래그 패널 리사이저, 과제 모드 전환).
  * `src/ui/controlsPanel.ts`: 미니멀 아이콘 헤더, 좌측 사이드바, 1줄 상단 3D HUD, 중앙 하단 플로팅 독(부품 생성/이동/회전/점퍼선 편집/센서 조작/Undo·Redo), 대형 2쪽 책자형 용어 사전(상단 섹션 북마크 + 클릭 확대 라이트박스), JSON 공유 모달.
  * `src/ui/inspectorPanel.ts`: 우측 인스펙터 4탭(`[해설]`/`[코드]`/`[시리얼]`/`[과제]`), 3-두뇌 AI 파이프라인 모니터(확률 막대·게이트·툴콜 JSON), 증분 시리얼 모니터.
  * `src/ui/challengePanel.ts`: `[✓ 과제]` 탭 UI(코드 빈칸 입력, 3D 과제 진행 배너, 확신도 예측 퀴즈, 메타인지 셀프 체크) 및 `내 메타인지 현황 · 약점 대시보드` 모달.
  * `src/ui/tooltipManager.ts`: `[[termId|표시텍스트]]` 파서, 아두이노 코드 키워드 자동 주석, 시각자료 포함 Top-Layer `[popover]` 툴팁 및 3D 플로팅 호버 카드.
  * `src/styles/main.css`: 세이지-스톤(라이트)/솔더마스크(다크)+황동 악센트 테마, 모던 CSS(`light-dark()`, Top-Layer `@starting-style`, `dialog[open]`, 패널 리사이저).

---

## 4. 다른 에이전트가 작업할 때 꼭 지킬 규칙

1. **코드·프리셋·토큰 정합성 유지**
   * 기초(`00`~`08`) 또는 DeskMind(`09`~`13`) `.ino` 코드를 고치면 `esp32-3d-lab/src/data/presets.ts`의 `code`도 함께 동기화하세요.
   * 설명 텍스트에 `[[termId|표시텍스트]]`를 추가할 때는 반드시 `glossary.ts`와 `glossaryVisuals.ts`에 해당 `termId`가 존재해야 합니다.
2. **과제 채점 원칙**
   * `challengeGrader.ts`의 3D 회로 채점은 특정 브레드보드 구멍 번호를 강제하지 말고, 반드시 `simulateCircuit`의 전기적 동작 결과로 판정하세요.
3. **UI 회귀 방지 체크포인트**
   * 우측 인스펙터 탭은 `hidden="until-found"`를 사용하므로 `.inspector-panel[hidden]`에 `pointer-events: none; z-index: 0;`을 유지해야 활성 탭의 버튼 클릭과 텍스트 드래그가 막히지 않습니다.
   * 런처(`launcher/launch-app.mjs`)의 포트(`41753`)와 `localStorage` 키(`esp32_3d_lab_challenges_v1`, `esp32-3d-lab:sidebar-w`, `esp32-3d-lab:inspector-w`)는 사용자의 학습 기록 유지를 위해 함부로 바꾸지 마세요.
4. **초심자 친화 한국어 톤**
   * 전자기공학 사전 지식을 가정하지 말고 일상 비유(수도꼭지, 하수구, 브레이크, 용수철 등)로 원인과 결과를 자연스럽게 연결해 설명하세요.

---

## 5. 자주 쓰는 실행 · 검증 명령

```powershell
# 1) 3D 회로 실험실 앱 실행 (더블클릭 또는 명령)
wscript.exe d:\projects\esp32\ESP32-3D-Lab.vbs

# 2) 웹앱 개발 서버 / 타입체크 및 프로덕션 빌드
cd d:\projects\esp32\esp32-3d-lab
npm run dev
npx tsc --noEmit && npm run build

# 3) 로컬 llama.cpp 3모델 Router Mode 서버 실행 (포트 8080)
D:\llama\start-server.bat

# 4) DeskMind FastAPI 오케스트레이터 실행 (포트 8000)
cd d:\projects\esp32\deskmind\server
uvicorn deskmind_server:app --host 0.0.0.0 --port 8000
```
