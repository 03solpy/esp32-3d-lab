# DeskMind — ESP32 + 로컬 `llama.cpp` 피지컬 AI 5단계 프로젝트 (`09`~`13`)

기초 9단계(`00`~`08`)를 마친 뒤, ESP32를 책상 위 **내 로컬 AI 비서(DeskMind)**로 발전시키는 5단계 피지컬 AI 실습 과정이에요.  
클라우드 API 키나 유료 결제 없이, 내 PC에서 실행 중인 **`llama.cpp` Router Mode (`D:\llama\start-server.bat`, `http://127.0.0.1:8080/v1`)**의 3가지 두뇌 모델과 Wi-Fi로 대화합니다.

## 3-두뇌 로컬 AI 역할 분담

| 모델 별칭 | 크기 | 역할 (쉬운 비유) | 언제 작동할까? |
|---|---|---|---|
| **`tev1`** | 0.8B (초고속) | **반사 신경 & 안전 검문소** — 센서 상황을 즉시 분류하고, 확신도 **75% 이상**일 때만 행동 허가 | 매 센서 주기(자동 감지) |
| **`lfm3`** | 1.7B (도구 호출) | **조작 손 & 장기 기억** — 최근 행동 이력을 기억해 PWM 밝기·OLED 문구·버저를 JSON Tool Call로 제어 | `tev1` 게이트 통과 또는 버튼 짧게 누름 |
| **`gemma4`** | E2B (멀티모달) | **눈 & 깊은 조언** — PC 웹캠 장면을 직접 보고 자세·휴식·조명 조언을 만들어 OLED에 출력 | 버튼을 **1.5초 이상 길게** 눌렀을 때 |

## 5단계 학습 로드맵

| 단계 | 폴더 | 새로 추가되는 부품 | 새로 배우는 피지컬 AI 개념 |
|---|---|---|---|
| 09 | `09_ai_wifi_led` | 없음 (`06_button_led` 배선 그대로!) | ESP32 Wi-Fi 연결 + HTTP JSON 통신 + `lfm3` PWM 밝기 제어 |
| 10 | `10_ai_sensor_router` | 광센서(`D34`), DHT11(`D32`), PIR(`D33`) | 다중 센서 읽기 + `tev1` 초고속 분류 라우터 + 75% 안전 게이트 |
| 11 | `11_ai_memory_oled` | 0.96" OLED(`D21/D22`), 버저(`D25`) | I2C 화면 출력 + 피에조 알림 + `lfm3` Tool Calling & 닫힌 루프 기억 |
| 12 | `12_ai_multimodal_gemma` | 없음 (PC 웹캠 연동) | 버튼 길게 누르기 → PC 웹캠 캡처 → `gemma4` 비전 해석 → OLED/LED 반영 |
| 13 | `13_ai_deskmind_full` | 7종 부품 전체 통합! | `tev1` → `lfm3` → `gemma4` 3-두뇌 풀 파이프라인 완성 |

## 충돌 없는 최종 완성 핀맵 (DOIT ESP32 DEVKIT V1, 30핀)

| 부품 | ESP32 핀 | 전원 | 메모 |
|---|---|---|---|
| 빨간 LED + 220Ω 저항 | `D26` (`OUTPUT`/`PWM`) | — | 06번과 동일 |
| 푸시 버튼 | `D27` (`INPUT_PULLUP`) | `GND` | 짧게 누름: `lfm3` / 길게 누름(1.5초): `gemma4` |
| 피에조 버저 | `D25` (`OUTPUT`/`tone`) | `GND` | 짧은 알림음 출력 |
| 광센서 모듈 (LDR) | `D34` (`ADC1_CH6`) | **`3V3`** | ADC1이라 Wi-Fi를 켜도 정상 읽기! |
| 온습도 센서 (DHT11) | `D32` (`DATA`) | **`3V3`** | `DHT sensor library` (Adafruit) 필요 |
| 인체감지 센서 (PIR) | `D33` (`INPUT`) | **`VIN (5V)`** | **반드시 5V(`VIN`)에 연결!** 출력 신호는 3.3V 안전 |
| 0.96" I2C OLED | `D21`(SDA), `D22`(SCL) | **`3V3`** | `Adafruit_SSD1306` + `Adafruit_GFX` 필요 (주소 `0x3C`) |

## 실행 방법 (`D:\llama\start-server.bat` + FastAPI 오케스트레이터)

1. **로컬 LLM 서버 켜기**:
   `D:\llama\start-server.bat`을 실행해 `http://127.0.0.1:8080/v1` (Router Mode: `tev1`, `lfm3`, `gemma4`)이 열려 있는지 확인해요.
2. **DeskMind 파이썬 중계 서버 실행**:
   ```powershell
   cd d:\projects\esp32\deskmind\server
   pip install -r requirements.txt
   uvicorn deskmind_server:app --host 0.0.0.0 --port 8000
   ```
   *(웹캠이 없거나 테스트 중이면 `DESKMIND_MOCK_VISION=1` 환경변수를 켜면 시뮬레이션 시나리오로 바로 테스트할 수 있어요.)*
3. **ESP32 업로드**:
   각 `.ino` 파일 상단의 `WIFI_SSID`, `WIFI_PASS`, `SERVER_URL` (`http://<내 PC IP>:8000/api/sensor`)을 내 공유기와 PC IP로 바꾼 뒤 Arduino IDE에서 업로드해요.
4. **3D 회로 실험실로 먼저 연습하기**:
   `esp32-3d-lab` 웹앱 왼쪽 **피지컬 AI (DeskMind)** 메뉴(`09`~`13`)에서 실제 부품을 꽂기 전에 배선, 전류 흐름, `tev1`/`lfm3`/`gemma4` 동작과 OLED 화면을 미리 체험해 볼 수 있어요!
