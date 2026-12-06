import {
  CircuitComponent,
  CircuitPreset,
  ProgramMode,
  SerializedCircuit,
  WireDef,
} from '../types/circuit';
import { isEn } from '../i18n/lang';
import { EN_PRESETS } from '../i18n/enPresets';

// ============================================================================
// Actual 9-Step Starter Sketches (1:1 synced with d:\projects\esp32\00..08\*.ino)
// ============================================================================

const CODE_00_BLINK = `// 00. 보드 LED 깜빡이기 — 배선 없음
// 보드에 붙어 있는 파란 LED(GPIO 2)를 0.5초마다 켜고 끈다.
// 시리얼 모니터를 115200으로 열면 켜짐/꺼짐이 글자로도 찍힌다.

const int LED_PIN = 2;  // DOIT DEVKIT V1의 내장 파란 LED

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  Serial.println("ESP32 시작!");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("LED 켜짐");
  delay(500);

  digitalWrite(LED_PIN, LOW);
  Serial.println("LED 꺼짐");
  delay(500);
}`;

const CODE_01_LED_ALWAYS_ON = `// 01. 브레드보드에 LED 상시 켜기 — 전원(3.3V)과 저항 익히기
// ESP32 핀을 코드로 껐다 켜지 않고, 보드의 3.3V 전원으로 LED에 불만 켜 본다.
// 브레드보드 가로 줄, LED 다리 방향(+/-), 220Ω 저항의 역할을 한 번에 익히는 단계!
//
// 배선 (부품을 꽂거나 뺄 때는 USB를 먼저 뽑아요)
//   ESP32 3V3   → 브레드보드 LED 긴 다리(+)
//                 LED 짧은 다리(-) → 220Ω 저항 → ESP32 GND
//
// 관찰해 보기
//   1) USB를 꽂으면 코드와 상관없이 LED가 바로 켜진다.
//   2) USB를 뽑고 LED 다리 방향만 180도 반대로 꽂아 보면 불이 안 켜진다.
//      (3.3V에서는 거꾸로 꽂아도 고장 나지 않으니 안심하고 확인해 보세요!)
//   3) 220Ω 저항은 전기가 너무 세게 쏟아지지 않게 잡아 주는 브레이크다.
//      저항 없이 3V3과 GND 사이에 LED만 바로 꽂지는 마세요!

void setup() {
  Serial.begin(115200);  // 시리얼 모니터 오른쪽 아래 속도를 115200으로 맞추세요
  delay(300);
  Serial.println("========================================");
  Serial.println("01. LED 상시 점등 실습 시작!");
  Serial.println("3V3 -> LED 긴 다리(+) -> 짧은 다리(-) -> 220옴 저항 -> GND");
  Serial.println("관찰 팁: LED가 안 켜지면 다리 긴 쪽(+)이 3V3 쪽인지 확인해 보세요.");
  Serial.println("========================================");
}

void loop() {
  // 3V3 핀은 USB가 꽂혀 있으면 코드가 아무것도 안 해도 계속 3.3V를 내보낸다.
  Serial.println("3.3V 전원이 LED와 220옴 저항을 거쳐 GND로 흐르는 중...");
  delay(3000);
}`;

const CODE_02_LED_OUTPUT_BLINK = `// 02. OUTPUT 핀(D26)으로 외부 LED 깜빡이기 — 전기를 내보내는 수도꼭지
// 01번 회로에서 3V3에 꽂았던 선 딱 하나만 D26으로 옮겨 꽂으면 끝!
// 이제 전기를 계속 흘리지 않고, 코드로 0.5초마다 수도꼭지를 열었다(HIGH) 잠갔다(LOW) 한다.
//
// 배선 (01번에서 선 1개만 이동!)
//   ESP32 D26   → LED 긴 다리(+)     ← 3V3에서 D26으로 딱 한 칸만 옮김!
//                 LED 짧은 다리(-) → 220Ω 저항 → ESP32 GND
//
// 핵심 개념
//   pinMode(26, OUTPUT)     : D26 핀을 전기를 내보내는 수도꼭지로 쓰겠다고 선언
//   digitalWrite(26, HIGH)  : 수도꼭지 열기 → D26에서 3.3V가 나와 LED가 켜짐
//   digitalWrite(26, LOW)   : 수도꼭지 잠그기 → D26이 0V가 되어 LED가 꺼짐

const int LED_PIN = 26;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  Serial.println("02. D26 OUTPUT으로 외부 LED 깜빡이기 시작!");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);  // 3.3V 내보내기 (켜짐)
  Serial.println("D26 = HIGH (3.3V) → LED 켜짐");
  delay(500);

  digitalWrite(LED_PIN, LOW);   // 0V 내보내기 (꺼짐)
  Serial.println("D26 = LOW  (0V)   → LED 꺼짐");
  delay(500);
}`;

const CODE_03_INPUT_FLOATING = `// 03. 그냥 INPUT과 플로팅(Floating) 체험 — 왜 풀업/풀다운이 필요할까?
// 부품은 아무것도 쓰지 않고, 점퍼선 딱 1개만 D27 핀에 꽂아 본다.
//
// 배선
//   ESP32 D27 → 점퍼선 1개 (반대쪽 끝은 허공에 두거나 빈 브레드보드 구멍에 꽂아 두기)
//
// 직접 해 보기 (시리얼 모니터 115200 열기!)
//   1) 선 끝을 허공에 두거나 손가락을 가까이 대 보세요:
//      아무것도 안 눌렀는데 0과 1이 제멋대로 마구 흔들린다!
//      전선이 안테나처럼 주변 정전기·전파를 주워 먹기 때문인데, 이를 '플로팅(붕 뜸)'이라 부른다.
//   2) 이제 그 선 끝을 ESP32의 3V3 핀에 살짝 대 보세요 → 1 (HIGH)로 딱 고정!
//   3) 이번엔 ESP32의 GND 핀에 살짝 대 보세요 → 0 (LOW)로 딱 고정!
//
// 다음 단계(04, 05번)에서 이 흔들림을 보드 안쪽 용수철(PULLUP/PULLDOWN)로 깔끔하게 잡는다.

const int PROBE_PIN = 27;

void setup() {
  pinMode(PROBE_PIN, INPUT);  // 풀업·풀다운 없이 순수 INPUT만 켜 둔 상태
  Serial.begin(115200);
  Serial.println("03. INPUT 플로팅 체험 시작!");
  Serial.println("D27 선 끝을 허공 / 3V3 / GND에 번갈아 대며 숫자를 보세요.");
}

void loop() {
  int val = digitalRead(PROBE_PIN);  // 1이면 HIGH(3.3V 쪽), 0이면 LOW(0V 쪽)

  Serial.print("D27 읽은 값: ");
  Serial.print(val);
  Serial.println(val == HIGH ? " (HIGH)" : " (LOW)");

  delay(200);
}`;

const CODE_04_INPUT_PULLUP = `// 04. INPUT_PULLUP + 푸시 버튼 단독 실습 — 위쪽 용수철로 흔들림 잡기
// LED 없이 버튼 딱 1개만 꽂아서 "눌림"과 "뗌"을 시리얼 모니터로 확인한다.
//
// 배선
//   ESP32 D27 → 푸시 버튼 한쪽 다리
//               푸시 버튼 대각선 반대쪽 다리 → ESP32 GND
//
// 왜 흔들리지 않을까?
//   INPUT_PULLUP을 켜면 ESP32 안쪽에서 약한 용수철(내부 풀업 저항)이 D27을 위로(3.3V = HIGH)
//   부드럽게 당겨 둔다. 그래서 손을 떼고 있어도 값이 1(HIGH)로 흔들림 없이 안정적이다.
//   버튼을 누르면 D27이 GND(0V)와 바로 이어지면서 값이 0(LOW)으로 뚝 떨어진다!
//   → 즉, 안 누르면 1(HIGH), 누르면 0(LOW)이 된다. (초심자가 가장 자주 쓰는 안전한 방식!)

const int BUTTON_PIN = 27;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  Serial.println("04. INPUT_PULLUP 버튼 읽기 시작! (안 누름=1 HIGH, 누름=0 LOW)");
}

void loop() {
  int raw = digitalRead(BUTTON_PIN);
  bool pressed = (raw == LOW);  // PULLUP에서는 0(LOW)일 때가 눌린 상태!

  static int lastRaw = -1;
  if (raw != lastRaw) {
    Serial.print("D27 값: ");
    Serial.print(raw);
    Serial.println(pressed ? " (LOW)  → 버튼 눌림!" : " (HIGH) → 버튼 뗌 (평소 상태)");
    lastRaw = raw;
  }
  delay(10);
}`;

const CODE_05_INPUT_PULLDOWN = `// 05. INPUT_PULLDOWN + 버튼으로 HIGH 만들기 — 아래쪽 용수철과 비교하기
// 04번과 정반대로, 버튼을 누르면 1(HIGH), 떼면 0(LOW)이 되도록 만들어 본다!
//
// 배선 (04번에서 버튼 반대쪽 선만 GND → 3V3으로 옮김!)
//   ESP32 D27 → 푸시 버튼 한쪽 다리
//               푸시 버튼 대각선 반대쪽 다리 → ESP32 3V3
//
// 04번(INPUT_PULLUP)과 무엇이 다를까?
//   INPUT_PULLDOWN을 켜면 ESP32 안쪽의 아래쪽 용수철(내부 풀다운 저항)이 D27을
//   바닥(0V = LOW)으로 붙들어 둔다.
//   버튼을 누르면 3V3(3.3V) 전기가 버튼을 건너 D27로 들어오면서 값이 1(HIGH)로 올라간다!
//   → 안 누르면 0(LOW), 누르면 1(HIGH)이라 직관적이지만,
//     실전에서는 3.3V 전선을 버튼까지 끌고 가야 해서 04번(INPUT_PULLUP)을 더 자주 쓴다.
//
// 주의: GPIO 34, 35, 36(VP), 39(VN)은 입력 전용 핀이라 내부 풀업/풀다운 용수철이 없다!
//       내부 풀업·풀다운을 쓰려면 D27, D32, D33 같은 일반 핀을 써야 한다.

const int BUTTON_PIN = 27;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLDOWN);
  Serial.begin(115200);
  Serial.println("05. INPUT_PULLDOWN 버튼 읽기 시작! (안 누름=0 LOW, 누름=1 HIGH)");
}

void loop() {
  int raw = digitalRead(BUTTON_PIN);
  bool pressed = (raw == HIGH);  // PULLDOWN에서는 1(HIGH)일 때가 눌린 상태!

  static int lastRaw = -1;
  if (raw != lastRaw) {
    Serial.print("D27 값: ");
    Serial.print(raw);
    Serial.println(pressed ? " (HIGH) → 버튼 눌림!" : " (LOW)  → 버튼 뗌 (평소 상태)");
    lastRaw = raw;
  }
  delay(10);
}`;

const CODE_06_BUTTON_LED = `// 06. 버튼으로 LED 켜기 — 02번(OUTPUT) + 04번(INPUT_PULLUP) 합치기
// 이제 배운 두 회로를 하나로 합쳐, 버튼을 누르는 동안만 LED가 켜지게 만든다!
//
// 배선
//   [LED 쪽 — 02번과 같음]
//     ESP32 D26 → LED 긴 다리(+)
//                 LED 짧은 다리(-) → 220Ω 저항 → ESP32 GND
//
//   [버튼 쪽 — 04번과 같음]
//     ESP32 D27 → 푸시 버튼 한쪽 다리
//                 푸시 버튼 대각선 반대쪽 다리 → ESP32 GND
//
// 원리 한눈에 보기
//   버튼 누름 → D27이 GND와 닿아 LOW가 됨 → ESP32가 감지 → D26을 HIGH(3.3V)로 열어 LED 점등!

const int LED_PIN = 26;
const int BUTTON_PIN = 27;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  Serial.println("06. 버튼으로 LED 켜기 시작!");
}

void loop() {
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);
  digitalWrite(LED_PIN, pressed ? HIGH : LOW);

  // 상태가 바뀔 때만 한 줄씩 출력한다.
  static bool lastPressed = false;
  if (pressed != lastPressed) {
    Serial.println(pressed ? "버튼 눌림 → LED 켜짐" : "버튼 뗌 → LED 꺼짐");
    lastPressed = pressed;
  }
  delay(10);
}`;

const CODE_07_POTENTIOMETER = `// 07. 가변저항으로 아날로그 값 읽기 (ADC) — 0과 1 사이의 중간 값 읽기
// 버튼은 0 아니면 1만 알려 주지만, 가변저항 손잡이를 돌리면 0~4095 사이의 부드러운 숫자가 나온다.
// 툴 → 시리얼 플로터를 열면 숫자가 실시간 그래프로 그려지는 것도 볼 수 있다!
//
// 배선 (가변저항 다리 3개, 손잡이를 내 쪽으로 두고 왼쪽부터)
//   왼쪽 다리   → ESP32 3V3   (주의: 5V인 VIN에는 꽂지 마세요!)
//   가운데 다리 → ESP32 D34   (ADC1 입력 전용 핀)
//   오른쪽 다리 → ESP32 GND
//
// 왜 D34를 쓸까?
//   GPIO 34는 ADC1 핀이라 나중에 Wi-Fi를 켜도 아날로그 값을 끊김 없이 읽을 수 있다.
//   (ADC2 핀인 4, 12~15, 25~27번은 Wi-Fi가 켜지면 아날로그 값을 못 읽는다.)
//   왼쪽과 오른쪽 다리를 바꿔 꽂아도 고장 나지 않고, 손잡이를 돌리는 방향만 반대가 된다.

const int POT_PIN = 34;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 12비트 → 0~4095 숫자로 잘게 나누어 읽기
  Serial.println("07. 가변저항 아날로그 읽기 시작!");
}

void loop() {
  int raw = analogRead(POT_PIN);
  int mv = analogReadMilliVolts(POT_PIN);

  Serial.print("값:");
  Serial.print(raw);
  Serial.print("\\t전압(mV):");
  Serial.println(mv);
  delay(100);
}`;

const CODE_08_PWM_FADE = `// 08. PWM으로 LED 밝기 서서히 조절하기 — 숨 쉬는 불빛 만들기
// 배선은 02번과 100% 똑같다! 코드만 바꿔서 LED가 숨 쉬듯 밝아졌다 어두워지게 만든다.
//
// 배선 (02번과 동일)
//   ESP32 D26 → LED 긴 다리(+)
//               LED 짧은 다리(-) → 220Ω 저항 → ESP32 GND
//
// 원리 한눈에 보기
//   디지털 핀은 원래 켜기(3.3V)와 끄기(0V) 두 가지밖에 못 하지만,
//   1초에 5,000번(5000Hz)씩 엄청나게 빠르게 껐다 켜면서 '켜져 있는 시간 비율(0~255)'을 바꾸면
//   우리 눈에는 LED가 부드럽게 밝아졌다 어두워지는 것처럼 보인다.
//
// 주의: 옛 매뉴얼의 ledcSetup()과 ledcAttachPin()은 ESP32 보드 패키지 3.x에서 사라졌다.
//       지금처럼 ledcAttach(핀, 주파수, 해상도)와 ledcWrite(핀, 값)을 쓰면 에러 없이 동작한다.

const int LED_PIN = 26;
const int FREQ = 5000;       // 5000Hz면 깜빡임이 눈에 전혀 보이지 않는다
const int RESOLUTION = 8;    // 8비트 → 밝기 단계 0~255

void setup() {
  ledcAttach(LED_PIN, FREQ, RESOLUTION);
  Serial.begin(115200);
  Serial.println("08. PWM LED 숨쉬기 밝기 조절 시작!");
}

void loop() {
  for (int duty = 0; duty <= 255; duty++) {   // 점점 밝게
    ledcWrite(LED_PIN, duty);
    delay(8);
  }
  for (int duty = 255; duty >= 0; duty--) {   // 점점 어둡게
    ledcWrite(LED_PIN, duty);
    delay(8);
  }
}`;

const CODE_S1_LIGHT_NIGHTLAMP = `// S1. 광센서 자동 무드등 — 어두워지면 노란 LED가 자동으로 켜져요
// 키트의 광센서 모듈(LDR)로 주변 밝기를 읽고, 기준보다 어두워지면 LED를 켠다.
//
// 배선 (USB를 먼저 뽑고 연결하세요)
//   광센서(LDR) : VCC → 3V3, SIG(AO) → D34 (ADC1), GND → GND
//   노란 LED    : 긴 다리(+) → D26, 짧은 다리(-) → 220Ω 저항 → GND
//
// 핵심 포인트
//   - D34는 ADC1 핀이라 나중에 Wi-Fi를 켜도 밝기 값을 문제없이 읽을 수 있다.
//   - 시리얼 모니터(115200)를 열면 밝기(%)와 자동 점등 상태가 실시간으로 출력된다.

const int LDR_PIN = 34;      // 광센서 아날로그 입력 (ADC1)
const int LED_PIN = 26;      // 노란 LED 출력
const int DARK_LIMIT = 40;   // 밝기 40% 이하이면 어둡다고 판단

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 0~4095
  pinMode(LED_PIN, OUTPUT);
  Serial.println("S1. 광센서 자동 무드등 시작! (밝기 40% 이하일 때 점등)");
}

void loop() {
  int raw = analogRead(LDR_PIN);
  int lightPct = map(raw, 0, 4095, 0, 100);
  bool isDark = (lightPct <= DARK_LIMIT);

  digitalWrite(LED_PIN, isDark ? HIGH : LOW);

  Serial.print("밝기: ");
  Serial.print(lightPct);
  Serial.print("% (ADC ");
  Serial.print(raw);
  Serial.println(isDark ? ") → 어두움! 무드등 켜짐" : ") → 밝음 · 무드등 꺼짐");
  delay(250);
}`;

const CODE_S2_OBSTACLE_ALARM = `// S2. 적외선 장애물 근접 경보기 — 손이나 물체가 다가오면 빨간 LED + 액티브 버저!
// 적외선(IR) 빛을 쏘고 물체에 반사되어 돌아오면 감지하는 비접촉 센서 실습이다.
//
// 배선
//   장애물 센서(IR) : VCC → 3V3, OUT → D33, GND → GND
//   빨간 LED        : 긴 다리(+) → D26, 짧은 다리(-) → 220Ω 저항 → GND
//   액티브 버저     : (+) 긴 다리 → D25, (-) → GND
//
// 주의: 이 장애물 센서는 물체를 감지하면 OUT이 LOW(0)가 되는 'Active LOW' 방식이다!
//       (센서 위 파란 십자 나사를 드라이버로 돌리면 감지 거리를 조절할 수 있다.)

const int OBSTACLE_PIN = 33;  // 장애물 감지 센서 OUT (감지 시 LOW!)
const int LED_PIN      = 26;  // 경고 빨간 LED
const int BUZZER_PIN   = 25;  // 액티브 버저 (HIGH를 주면 삑 울림)

void setup() {
  Serial.begin(115200);
  pinMode(OBSTACLE_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.println("S2. 적외선 장애물 경보기 시작! (감지 시 OUT = LOW)");
}

void loop() {
  // Active LOW: 장애물이 가까워지면 LOW(0)가 된다!
  bool detected = (digitalRead(OBSTACLE_PIN) == LOW);

  digitalWrite(LED_PIN, detected ? HIGH : LOW);
  digitalWrite(BUZZER_PIN, detected ? HIGH : LOW);

  static bool lastDetected = false;
  if (detected != lastDetected) {
    Serial.println(detected ? "⚠ 장애물 감지! (OUT=LOW) → LED + 버저 경보!" : "안전 · 장애물 없음 (OUT=HIGH)");
    lastDetected = detected;
  }
  delay(50);
}`;

const CODE_S3_PIR_MOTION_LIGHT = `// S3. PIR 현관 자동 센서등 & 도-미-솔 웰컴 차임벨
// 사람의 체온(적외선) 움직임을 감지하면 초록 LED가 켜지고 패시브 버저가 멜로디를 연주한다!
//
// 배선 (전원 주의!)
//   PIR 센서(HC-SR501) : VCC → VIN (5V 필수!!), OUT → D33 (신호는 3.3V 안전), GND → GND
//   초록 LED           : 긴 다리(+) → D26, 짧은 다리(-) → 220Ω 저항 → GND
//   패시브 버저        : (+) → D25, (-) → GND
//
// 액티브 버저 vs 패시브 버저
//   - 액티브(S2): HIGH만 주면 한 가지 삑 소리.
//   - 패시브(S3): tone(핀, 주파수Hz, 시간ms)으로 도(262)·미(330)·솔(392) 멜로디 연주 가능!

const int PIR_PIN    = 33;
const int LED_PIN    = 26;
const int BUZZER_PIN = 25;

// 도(C4), 미(E4), 솔(G4) 주파수(Hz)
const int CHIME_NOTES[3] = { 262, 330, 392 };

void playWelcomeChime() {
  for (int i = 0; i < 3; i++) {
    tone(BUZZER_PIN, CHIME_NOTES[i], 140);
    delay(170);
  }
  noTone(BUZZER_PIN);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.println("S3. PIR 현관 자동 센서등 시작! (PIR 전원 = VIN 5V 확인)");
}

void loop() {
  bool motion = (digitalRead(PIR_PIN) == HIGH);
  digitalWrite(LED_PIN, motion ? HIGH : LOW);

  static bool lastMotion = false;
  if (motion && !lastMotion) {
    Serial.println("움직임 감지! (PIR=HIGH) → 초록 LED 점등 + 도-미-솔 웰컴 차임!");
    playWelcomeChime();
  } else if (!motion && lastMotion) {
    Serial.println("움직임 없음 (PIR=LOW) → 현관등 소등");
  }
  lastMotion = motion;
  delay(80);
}`;

const CODE_S4_DHT11_OLED_MONITOR = `// S4. DHT11 + 0.96" I2C OLED 실시간 책상 온습도계 대시보드
// 하늘색 DHT11 센서로 온도와 습도를 읽고, 선 2개(I2C)로 작은 OLED 화면에 띄운다!
//
// 배선 (모두 3.3V 전원!)
//   DHT11 온습도 센서 : VCC → 3V3, DATA → D32, GND → GND
//   0.96" I2C OLED   : GND → GND, VCC → 3V3, SCL → D22, SDA → D21 (I2C 주소 0x3C)
//
// 필요 라이브러리 (Arduino IDE 라이브러리 매니저에서 설치)
//   - "DHT sensor library" (Adafruit)
//   - "Adafruit SSD1306" + "Adafruit GFX Library"

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

const int DHT_PIN = 32;

DHT dht(DHT_PIN, DHT11);
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  dht.begin();
  Wire.begin(21, 22);  // SDA = D21, SCL = D22
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("S4. Desk Weather");
  display.display();
  Serial.println("S4. DHT11 + OLED 실시간 온습도계 시작!");
}

void loop() {
  float tempC = dht.readTemperature();
  float humPct = dht.readHumidity();

  if (isnan(tempC) || isnan(humPct)) {
    Serial.println("읽기 실패: DHT11 배선(3V3/D32/GND)을 확인하세요");
    delay(2000);
    return;
  }

  String statusText = (tempC >= 30.0) ? "Warm! Ventilate" : (tempC <= 20.0 ? "Cool & Crisp" : "Comfy Desk");

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("[DHT11 MONITOR]");
  display.setTextSize(2);
  display.setCursor(0, 18);
  display.printf("%.1fC %.0f%%", tempC, humPct);
  display.setTextSize(1);
  display.setCursor(0, 48);
  display.println(statusText);
  display.display();

  Serial.printf("온도: %.1f°C | 습도: %.0f%% | 상태: %s\\n", tempC, humPct, statusText.c_str());
  delay(2000);  // DHT11은 2초 간격으로 읽는 것이 가장 안정적
}`;

const CODE_S5_RGB_MOOD_LAMP = `// S5. 가변저항으로 색을 바꾸는 4핀 RGB LED 무지개 무드등
// RGB LED 안에는 빨강(R)·초록(G)·파랑(B) 작은 전구 3개가 한 몸에 들어 있다!
// 가변저항 손잡이를 돌리면 R·G·B 각각의 PWM 비율이 바뀌며 무지개 색을 만든다.
//
// 배선 (공통 음극 4핀 RGB LED — 가장 긴 다리가 공통 GND!)
//   R 다리 → 220Ω 저항 → D25
//   공통(-) 가장 긴 다리 → GND
//   G 다리 → 220Ω 저항 → D26
//   B 다리 → 220Ω 저항 → D27
//   가변저항 : 왼쪽 → 3V3, 가운데 → D34 (ADC1), 오른쪽 → GND
//
// 주의: R, G, B 세 다리 각각에 220Ω 저항을 1개씩(총 3개) 꼭 끼워야 LED가 타지 않는다!

const int PIN_R   = 25;
const int PIN_G   = 26;
const int PIN_B   = 27;
const int POT_PIN = 34;

void setRgb(int r, int g, int b) {
  ledcWrite(PIN_R, constrain(r, 0, 255));
  ledcWrite(PIN_G, constrain(g, 0, 255));
  ledcWrite(PIN_B, constrain(b, 0, 255));
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  ledcAttach(PIN_R, 5000, 8);
  ledcAttach(PIN_G, 5000, 8);
  ledcAttach(PIN_B, 5000, 8);
  Serial.println("S5. RGB 무지개 무드등 시작! 가변저항 손잡이를 돌려 색을 바꿔 보세요.");
}

void loop() {
  int raw = analogRead(POT_PIN);             // 0~4095
  int hue = map(raw, 0, 4095, 0, 359);       // 색상환 0~359도

  int r = 0, g = 0, b = 0;
  if (hue < 120) {                           // 빨강 → 초록
    r = map(hue, 0, 119, 255, 0);
    g = map(hue, 0, 119, 0, 255);
  } else if (hue < 240) {                    // 초록 → 파랑
    g = map(hue, 120, 239, 255, 0);
    b = map(hue, 120, 239, 0, 255);
  } else {                                   // 파랑 → 빨강
    b = map(hue, 240, 359, 255, 0);
    r = map(hue, 240, 359, 0, 255);
  }

  setRgb(r, g, b);
  Serial.printf("손잡이:%d (Hue %d°) → R:%d G:%d B:%d\\n", raw, hue, r, g, b);
  delay(80);
}`;

const CODE_S6_RELAY_SMART_SWITCH = `// S6. 5V 2채널 릴레이 스마트 스위치 — 전자석 스위치 원리 안전 체험
// 릴레이는 작은 전기 신호로 안쪽 전자석을 당겨, 큰 회로의 스위치를 '딸깍' 여닫는 부품이다.
//
// ⚠ 절대 안전 주의: 키트 릴레이에 집 콘센트(220V AC) 가전은 절대 연결하지 마세요!
//   220V 없이도 릴레이의 '딸깍' 소리와 보드 위 CH1/CH2 상태 LED로 완벽하게 실습할 수 있다.
//
// 배선
//   5V 2채널 릴레이 : VCC → VIN (5V 필수!!), IN1 → D26, IN2 → D27, GND → GND
//   푸시 버튼       : 한쪽 다리 → D14 (INPUT_PULLUP), 대각선 반대쪽 → GND
//
// 주의: 대부분의 2채널 릴레이 모듈은 LOW를 줄 때 '딸깍' 켜지는 Active LOW 방식이다!

const int RELAY_IN1  = 26;
const int RELAY_IN2  = 27;
const int BUTTON_PIN = 14;

bool ch1On = false;
bool ch2On = false;

void applyRelays() {
  // Active LOW 모듈: 켜짐 = LOW, 꺼짐 = HIGH
  digitalWrite(RELAY_IN1, ch1On ? LOW : HIGH);
  digitalWrite(RELAY_IN2, ch2On ? LOW : HIGH);
}

void setup() {
  Serial.begin(115200);
  // 부팅 순간 오작동 방지를 위해 HIGH(꺼짐) 먼저 설정
  digitalWrite(RELAY_IN1, HIGH);
  digitalWrite(RELAY_IN2, HIGH);
  pinMode(RELAY_IN1, OUTPUT);
  pinMode(RELAY_IN2, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.println("S6. 5V 2채널 릴레이 스마트 스위치 시작! (220V 연결 절대 금지)");
}

void loop() {
  static bool lastPressed = false;
  static int stepMode = 0;  // 0: 둘 다 꺼짐, 1: CH1 켜짐, 2: CH1+CH2 켜짐, 3: CH2만 켜짐
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !lastPressed) {
    stepMode = (stepMode + 1) % 4;
    ch1On = (stepMode == 1 || stepMode == 2);
    ch2On = (stepMode == 2 || stepMode == 3);
    applyRelays();
    Serial.printf("딸깍! 릴레이 상태 → CH1:%s | CH2:%s\\n", ch1On ? "ON" : "OFF", ch2On ? "ON" : "OFF");
    delay(180);  // 채터링 방지
  }
  lastPressed = pressed;
  delay(20);
}`;

const CODE_09_AI_WIFI_LED = `// 09. DeskMind 첫걸음 — Wi-Fi + 로컬 AI(LFM3)로 LED 밝기 제어하기
// 배선은 06_button_led와 100% 똑같다! 새 부품 없이 Wi-Fi로 PC의 로컬 AI 서버와 대화한다.
//
// 배선 (06번 그대로!)
//   ESP32 D26 → LED 긴 다리(+) / 짧은 다리(-) → 220Ω 저항 → GND
//   ESP32 D27 → 푸시 버튼 한쪽 / 대각선 반대쪽 → GND
//
// 동작 원리
//   버튼을 짧게 누르면 ESP32가 Wi-Fi로 PC 서버(deskmind_server.py → llama.cpp LFM3)에
//   JSON 요청을 보내고, AI가 돌려준 Tool Call의 pwm_duty(0~255) 값으로 LED 밝기를 바꾼다!

#include <WiFi.h>
#include <HTTPClient.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUTTON_PIN = 27;

int currentDuty = 0;

// 응답 JSON에서 숫자 필드(예: "pwm_duty":180)만 가볍게 꺼내는 도우미
int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

void askLocalAi(const char* buttonEvent) {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  String payload = String("{\\"stage\\":\\"09_ai_wifi_led\\",\\"button_event\\":\\"") + buttonEvent + "\\"}";
  int code = http.POST(payload);
  if (code == 200) {
    String resp = http.getString();
    currentDuty = constrain(extractJsonInt(resp, "pwm_duty", currentDuty), 0, 255);
    ledcWrite(LED_PIN, currentDuty);
    Serial.printf("[LFM3 응답] PWM=%d/255\\n", currentDuty);
  } else {
    Serial.printf("[통신 오류] HTTP %d — deskmind_server.py가 켜져 있는지 확인하세요\\n", code);
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  ledcAttach(LED_PIN, 5000, 8);  // 5000Hz, 8비트(0~255)

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Wi-Fi 연결 중");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println("\\n09. DeskMind Wi-Fi 연결 완료! 버튼을 눌러 LFM3에게 LED 제어를 맡겨 보세요.");
}

void loop() {
  static bool lastPressed = false;
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !lastPressed) {
    Serial.println("버튼 눌림 → 로컬 AI(LFM3)에 요청 전송!");
    askLocalAi("short");
    delay(200);  // 채터링 방지
  }
  lastPressed = pressed;
  delay(20);
}`;

const CODE_10_AI_SENSOR_ROUTER = `// 10. DeskMind 감각 기관 + Tev1 초고속 라우터 (광센서 · DHT11 · PIR)
// 이제 ESP32에 눈(광센서), 피부(DHT11 온습도), 동작 감지(PIR)를 달아 책상 상태를 읽는다!
//
// 배선 (충돌 없는 최종 핀맵)
//   LED + 220Ω → D26 / GND
//   광센서(LDR) → VCC=3V3, SIG(AO)=D34(ADC1, Wi-Fi 안전!), GND=GND
//   온습도(DHT11) → VCC=3V3, DATA=D32, GND=GND
//   인체감지(PIR) → VCC=VIN(5V 필수!), OUT=D33(3.3V 신호), GND=GND
//
// 핵심 개념
//   Tev1(0.8B)이 센서 값을 빠르게 분류하고, 확신도가 75% 이상(안전 게이트)일 때만
//   LFM3가 LED 밝기를 바꾼다. (라이브러리: Adafruit "DHT sensor library" 설치 필요)

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN = 26;
const int LDR_PIN = 34;   // ADC1: Wi-Fi를 켜도 정상 읽기!
const int DHT_PIN = 32;
const int PIR_PIN = 33;

DHT dht(DHT_PIN, DHT11);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 0~4095
  pinMode(PIR_PIN, INPUT);
  ledcAttach(LED_PIN, 5000, 8);
  dht.begin();

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println("10. DeskMind 3종 센서 + Tev1 라우터 시작!");
}

void loop() {
  int lightRaw = analogRead(LDR_PIN);
  int lightPct = map(lightRaw, 0, 4095, 0, 100);
  float tempC  = dht.readTemperature();
  float humPct = dht.readHumidity();
  if (isnan(tempC)) tempC = 24.0;
  if (isnan(humPct)) humPct = 50.0;
  bool motion = (digitalRead(PIR_PIN) == HIGH);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(SERVER_URL);
    http.addHeader("Content-Type", "application/json");
    String payload =
      String("{\\"stage\\":\\"10_ai_sensor_router\\",\\"light_raw\\":") + lightRaw +
      ",\\"light_pct\\":" + lightPct +
      ",\\"temp_c\\":" + String(tempC, 1) +
      ",\\"humidity_pct\\":" + String(humPct, 0) +
      ",\\"motion\\":" + (motion ? "true" : "false") + "}";

    if (http.POST(payload) == 200) {
      String resp = http.getString();
      int duty = constrain(extractJsonInt(resp, "pwm_duty", 0), 0, 255);
      ledcWrite(LED_PIN, duty);
      Serial.printf("[센서] 밝기:%d%% 온도:%.1fC 움직임:%d → PWM:%d\\n", lightPct, tempC, motion, duty);
    }
    http.end();
  }
  delay(2000);  // DHT11은 2초 간격으로 읽는 것이 가장 안정적
}`;

const CODE_11_AI_MEMORY_OLED = `// 11. DeskMind 표정과 목소리 — OLED 디스플레이 + 버저 + LFM3 장기기억 닫힌 루프
// 이제 AI가 조용히 LED만 켜는 게 아니라, OLED에 표정·메시지를 띄우고 버저로 알려 준다!
//
// 추가 배선 (10번 회로에 OLED + 버저 추가)
//   0.96" I2C OLED → GND=GND, VCC=3V3, SCL=D22, SDA=D21  (주소 0x3C)
//   피에조 버저     → (+)=D25, (-)=GND
//
// 필요 라이브러리: Adafruit GFX Library, Adafruit SSD1306, DHT sensor library

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUZZER_PIN = 25;
const int LDR_PIN    = 34;
const int DHT_PIN    = 32;
const int PIR_PIN    = 33;

Adafruit_SSD1306 display(128, 64, &Wire, -1);
DHT dht(DHT_PIN, DHT11);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

String extractJsonStr(const String& body, const char* key, const char* fallback) {
  String pattern = String("\\"") + key + "\\":\\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int start = idx + pattern.length();
  int end = body.indexOf("\\"", start);
  return (end > start) ? body.substring(start, end) : fallback;
}

void drawOled(const String& tag, const String& face, const String& l1, const String& l2) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("[" + tag + "]");
  display.setTextSize(2);
  display.setCursor(16, 16);
  display.println(face);
  display.setTextSize(1);
  display.setCursor(0, 42);
  display.println(l1);
  display.setCursor(0, 54);
  display.println(l2);
  display.display();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  ledcAttach(LED_PIN, 5000, 8);
  dht.begin();

  Wire.begin(21, 22);  // SDA=D21, SCL=D22
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  drawOled("BOOT", "(^_^)", "DeskMind Stage 11", "Wi-Fi connecting...");

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  drawOled("READY", "(^_^)", "LFM3 Memory Loop", "Sensors active!");
}

void loop() {
  int lightPct = map(analogRead(LDR_PIN), 0, 4095, 0, 100);
  float tempC  = dht.readTemperature();
  if (isnan(tempC)) tempC = 24.0;
  bool motion = (digitalRead(PIR_PIN) == HIGH);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(SERVER_URL);
    http.addHeader("Content-Type", "application/json");
    String payload =
      String("{\\"stage\\":\\"11_ai_memory_oled\\",\\"light_pct\\":") + lightPct +
      ",\\"temp_c\\":" + String(tempC, 1) +
      ",\\"motion\\":" + (motion ? "true" : "false") + "}";

    if (http.POST(payload) == 200) {
      String resp = http.getString();
      int duty = constrain(extractJsonInt(resp, "pwm_duty", 0), 0, 255);
      int buzMs = constrain(extractJsonInt(resp, "buzzer_ms", 0), 0, 1000);
      ledcWrite(LED_PIN, duty);
      if (buzMs > 0) tone(BUZZER_PIN, 1800, buzMs);

      drawOled(
        extractJsonStr(resp, "oled_model_tag", "LFM3"),
        extractJsonStr(resp, "oled_face", "(^_^)"),
        extractJsonStr(resp, "oled_line1", "Desk OK"),
        extractJsonStr(resp, "oled_line2", "Memory active")
      );
    }
    http.end();
  }
  delay(2500);
}`;

const CODE_12_AI_MULTIMODAL_GEMMA = `// 12. DeskMind 멀티모달 비전 — 버튼 길게 눌러 Gemma 4에게 책상 보여 주기
// 버튼을 1.5초 이상 길게 누르면 PC 서버가 웹캠 사진을 찍어 Gemma 4 E2B에게 물어보고,
// 그 조언과 밝기 설정을 OLED 화면과 LED로 바로 돌려준다!
//
// 배선
//   LED + 220Ω → D26 / GND
//   푸시 버튼  → D27 / GND  (짧게: LFM3 즉시 제어, 1.5초 이상 길게: Gemma 4 비전 호출!)
//   피에조 버저 → D25 / GND
//   0.96" OLED → GND / 3V3 / SCL=D22 / SDA=D21

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUTTON_PIN = 27;
const int BUZZER_PIN = 25;

Adafruit_SSD1306 display(128, 64, &Wire, -1);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

String extractJsonStr(const String& body, const char* key, const char* fallback) {
  String pattern = String("\\"") + key + "\\":\\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int start = idx + pattern.length();
  int end = body.indexOf("\\"", start);
  return (end > start) ? body.substring(start, end) : fallback;
}

void drawOled(const String& tag, const String& face, const String& l1, const String& l2) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("[" + tag + "]");
  display.setTextSize(2);
  display.setCursor(12, 16);
  display.println(face);
  display.setTextSize(1);
  display.setCursor(0, 42);
  display.println(l1);
  display.setCursor(0, 54);
  display.println(l2);
  display.display();
}

void sendButtonEvent(const char* evt) {
  if (WiFi.status() != WL_CONNECTED) return;
  drawOled("THINK", "(o_o)", String("Calling ") + evt, "Please wait...");

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  String payload = String("{\\"stage\\":\\"12_ai_multimodal_gemma\\",\\"button_event\\":\\"") + evt + "\\"}";

  if (http.POST(payload) == 200) {
    String resp = http.getString();
    int duty = constrain(extractJsonInt(resp, "pwm_duty", 160), 0, 255);
    int buzMs = constrain(extractJsonInt(resp, "buzzer_ms", 0), 0, 1000);
    ledcWrite(LED_PIN, duty);
    if (buzMs > 0) tone(BUZZER_PIN, 2000, buzMs);

    drawOled(
      extractJsonStr(resp, "oled_model_tag", "GEMMA4"),
      extractJsonStr(resp, "oled_face", "(^o^)"),
      extractJsonStr(resp, "oled_line1", "Vision OK"),
      extractJsonStr(resp, "oled_line2", "Have a good day")
    );
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  ledcAttach(LED_PIN, 5000, 8);

  Wire.begin(21, 22);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  drawOled("BOOT", "(^_^)", "Stage 12: Gemma4", "Wi-Fi connecting...");

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  drawOled("READY", "(^_^)", "Hold Btn 1.5s", "-> Gemma4 Vision");
}

void loop() {
  static unsigned long pressedAt = 0;
  static bool wasPressed = false;
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !wasPressed) {
    pressedAt = millis();
  } else if (!pressed && wasPressed) {
    unsigned long heldMs = millis() - pressedAt;
    if (heldMs >= 1500) {
      Serial.println("버튼 길게 누름(1.5초+) → Gemma 4 멀티모달 비전 호출!");
      sendButtonEvent("long");
    } else if (heldMs >= 40) {
      Serial.println("버튼 짧게 누름 → LFM3 즉시 제어!");
      sendButtonEvent("short");
    }
  }
  wasPressed = pressed;
  delay(20);
}`;

const CODE_13_AI_DESKMIND_FULL = `// 13. DeskMind 최종 완성 — 7종 부품 + Tev1 → LFM3 → Gemma 4 3-두뇌 풀 파이프라인
// 모든 센서와 출력 부품이 하나의 보드에서 충돌 없이 협동하는 완성형 책상 AI 비서!
//
// 최종 핀맵 (DOIT ESP32 DEVKIT V1, 30핀)
//   LED + 220Ω → D26 / GND         | 푸시 버튼 → D27 / GND (짧게:LFM3, 1.5초 길게:Gemma4)
//   피에조 버저 → D25 / GND         | 광센서(LDR) → 3V3 / D34(ADC1) / GND
//   온습도(DHT11) → 3V3 / D32 / GND | 인체감지(PIR) → VIN(5V!) / D33 / GND
//   0.96" OLED → GND / 3V3 / SCL=D22 / SDA=D21

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUTTON_PIN = 27;
const int BUZZER_PIN = 25;
const int LDR_PIN    = 34;
const int DHT_PIN    = 32;
const int PIR_PIN    = 33;

Adafruit_SSD1306 display(128, 64, &Wire, -1);
DHT dht(DHT_PIN, DHT11);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

String extractJsonStr(const String& body, const char* key, const char* fallback) {
  String pattern = String("\\"") + key + "\\":\\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int start = idx + pattern.length();
  int end = body.indexOf("\\"", start);
  return (end > start) ? body.substring(start, end) : fallback;
}

void drawOled(const String& tag, const String& face, const String& l1, const String& l2) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("[" + tag + "]");
  display.setTextSize(2);
  display.setCursor(12, 16);
  display.println(face);
  display.setTextSize(1);
  display.setCursor(0, 42);
  display.println(l1);
  display.setCursor(0, 54);
  display.println(l2);
  display.display();
}

void syncWithDeskMind(const char* buttonEvent) {
  if (WiFi.status() != WL_CONNECTED) return;

  int lightRaw = analogRead(LDR_PIN);
  int lightPct = map(lightRaw, 0, 4095, 0, 100);
  float tempC  = dht.readTemperature();
  float humPct = dht.readHumidity();
  if (isnan(tempC)) tempC = 24.0;
  if (isnan(humPct)) humPct = 50.0;
  bool motion = (digitalRead(PIR_PIN) == HIGH);

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  String payload =
    String("{\\"stage\\":\\"13_ai_deskmind_full\\",\\"light_raw\\":") + lightRaw +
    ",\\"light_pct\\":" + lightPct +
    ",\\"temp_c\\":" + String(tempC, 1) +
    ",\\"humidity_pct\\":" + String(humPct, 0) +
    ",\\"motion\\":" + (motion ? "true" : "false") +
    ",\\"button_event\\":\\"" + buttonEvent + "\\"}";

  if (http.POST(payload) == 200) {
    String resp = http.getString();
    int duty = constrain(extractJsonInt(resp, "pwm_duty", 0), 0, 255);
    int buzMs = constrain(extractJsonInt(resp, "buzzer_ms", 0), 0, 1200);
    ledcWrite(LED_PIN, duty);
    if (buzMs > 0) tone(BUZZER_PIN, 1900, buzMs);

    String tag = extractJsonStr(resp, "oled_model_tag", "LFM3");
    String face = extractJsonStr(resp, "oled_face", "(^_^)");
    String l1 = extractJsonStr(resp, "oled_line1", "DeskMind");
    String l2 = extractJsonStr(resp, "oled_line2", "All systems OK");
    drawOled(tag, face, l1, l2);
    Serial.printf("[%s] PWM=%d BUZ=%dms | %s / %s\\n", tag.c_str(), duty, buzMs, l1.c_str(), l2.c_str());
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  ledcAttach(LED_PIN, 5000, 8);
  dht.begin();

  Wire.begin(21, 22);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  drawOled("BOOT", "(^_^)", "DeskMind Full AI", "Connecting Wi-Fi...");

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  drawOled("READY", "(^o^)", "3-Brain Online", "Tev1+LFM3+Gemma4");
}

void loop() {
  static unsigned long lastPoll = 0;
  static unsigned long pressedAt = 0;
  static bool wasPressed = false;
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !wasPressed) {
    pressedAt = millis();
  } else if (!pressed && wasPressed) {
    unsigned long heldMs = millis() - pressedAt;
    if (heldMs >= 1500) {
      drawOled("GEMMA4", "(o_o)", "Checking desk...", "Webcam + Vision");
      syncWithDeskMind("long");
    } else if (heldMs >= 40) {
      syncWithDeskMind("short");
    }
    lastPoll = millis();
  }
  wasPressed = pressed;

  if (millis() - lastPoll >= 3000) {
    lastPoll = millis();
    syncWithDeskMind("none");
  }
  delay(20);
}`;

// ============================================================================
// 9-Step Curriculum Presets (00..08) + 3 Beginner Mistake Labs
// ============================================================================

const RAW_CIRCUIT_PRESETS: CircuitPreset[] = [
  // --------------------------------------------------------------------------
  // Lesson 00: 00_blink
  // --------------------------------------------------------------------------
  {
    id: '00_blink',
    title: '00. 내장 파란 LED 깜빡이기',
    subtitle: '배선 없음 · 업로드와 OUTPUT·시리얼 모니터 첫 인사',
    category: 'lesson',
    programMode: '00_blink',
    summary:
      '선 하나도 꽂지 않고 ESP32 보드에 원래 붙어 있는 파란 LED([[gpio|GPIO 2]])를 0.5초마다 켜고 꺼요. 보드 업로드와 [[serial|시리얼 모니터]]를 가장 먼저 익히는 단계예요.',
    code: CODE_00_BLINK,
    codeFilename: '00_blink.ino',
    components: [],
    wires: [],
    steps: [
      {
        id: 'blink_1',
        title: '1단계: USB 케이블로 전원 받기',
        description:
          'PC에서 들어온 5V 전기가 [[regulator|전압 레귤레이터(AMS1117)]]를 거치며 ESP32가 안전하게 쓰는 [[vcc_3v3|3.3V]]로 낮아져요. 빨간 전원 LED가 켜지면 보드가 깨어난 거예요.',
        why: 'ESP32 두뇌 칩은 3.3V 전용이기 때문에 보드 안의 레귤레이터가 5V를 3.3V로 자동 변환해 줍니다.',
        cameraPreset: 'esp32',
      },
      {
        id: 'blink_2',
        title: '2단계: GPIO 2를 출력(OUTPUT)으로 열기',
        description:
          '`pinMode(2, OUTPUT)`은 [[gpio|D2]] 핀을 전기를 내보내는 [[output|수도꼭지(출력)]] 모드로 준비시키는 명령이에요.',
        why: 'ESP32 핀은 전기를 내보낼 수도(출력), 읽을 수도(입력) 있어서 시작할 때 역할을 먼저 정해 줘야 해요.',
        highlightPins: ['D2'],
        cameraPreset: 'esp32',
      },
      {
        id: 'blink_3',
        title: '3단계: HIGH(3.3V)와 LOW(0V)를 0.5초씩 반복하기',
        description:
          '`digitalWrite(2, HIGH)`로 [[high_low|3.3V 전기]]를 밀어내면 파란 LED가 켜지고, `LOW`로 0V를 만들면 꺼져요. 동시에 [[serial|시리얼 모니터]]에도 글자를 보내요.',
        why: '배선 실수 걱정 없이 코드가 보드에서 제대로 돌고 있다는 걸 눈으로 바로 확인할 수 있어요.',
        highlightPins: ['D2'],
        cameraPreset: 'esp32',
      },
    ],
    notes: [
      '배선이 전혀 필요 없어요. USB 케이블만 PC에 꽂아 바로 실행해 볼 수 있어요.',
      '업로드가 "Connecting...."에서 멈추면 보드의 BOOT 버튼을 잠깐 누르고 있다가 진행되면 떼세요.',
      '시리얼 모니터 오른쪽 아래 속도를 115200으로 맞추면 "LED 켜짐 / LED 꺼짐"이 글자로 떠요.',
    ],
    safetyNote: '배선이 없어서 합선 위험이 0%예요! 안심하고 보드 구석구석을 눌러 구경해 보세요.',
  },

  // --------------------------------------------------------------------------
  // Lesson 01: 01_led_always_on
  // --------------------------------------------------------------------------
  {
    id: '01_led_always_on',
    title: '01. 브레드보드에 LED 상시 켜기',
    subtitle: '3V3 → LED(+) → LED(-) → 220Ω → GND (코드 제어 없음)',
    category: 'lesson',
    programMode: '01_led_always_on',
    summary:
      '코드로 핀을 껐다 켜기 전에, 보드의 [[vcc_3v3|3V3]] 전원으로만 빨간 [[led_polarity|LED]]를 켜 봐요. [[breadboard_strip|브레드보드 가로줄]], LED 다리 방향(`+`/`-`), [[resistance|220Ω 저항]] 브레이크 원리를 한 번에 익히는 첫 배선 실습이에요.',
    code: CODE_01_LED_ALWAYS_ON,
    codeFilename: '01_led_always_on.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 8, col: 'D' },
        cathode: { row: 10, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 10, col: 'C' },
        pinB: { row: 14, col: 'C' },
      },
    ],
    wires: [
      {
        id: 'w_3v3_led',
        from: { kind: 'esp32', pin: '3V3' },
        to: { kind: 'breadboard', hole: { row: 8, col: 'A' } },
        color: 'red',
        label: '3V3 → LED 긴 다리(+)',
        description: '항상 3.3V가 나오는 3V3 핀에서 8번 가로줄을 통해 LED 긴 다리(+)로 전기를 보내요.',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 14, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND 레일',
        description: '저항을 통과해 속도가 줄어든 전기를 파란색 (-) 레일로 보내요.',
      },
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 25, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일 연결',
        description: '파란색 (-) 레일을 ESP32의 GND(전기 하수구)로 이어 줘요.',
      },
    ],
    steps: [
      {
        id: 's01_3v3',
        title: '1단계: 3V3에서 LED 긴 다리(+)로 3.3V 보내기',
        description:
          '빨간 선을 [[vcc_3v3|3V3]]에서 브레드보드 `A8`에 꽂아요. [[breadboard_strip|8번 가로줄(A~E)]]이 아래 금속판으로 이어져 있어서 `D8`의 [[led_polarity|LED 긴 다리(+)]]로 전기가 바로 건너가요.',
        why: '브레드보드 X-ray 투시 버튼을 켜면 `A8`과 `D8`이 하나의 금속 클립으로 이어진 모습이 그대로 보여요!',
        highlightWires: ['w_3v3_led'],
        highlightComponents: ['led1'],
        highlightPins: ['3V3'],
        cameraPreset: 'overview',
      },
      {
        id: 's01_resistor',
        title: '2단계: LED 짧은 다리(-) → 220Ω 저항 브레이크',
        description:
          'LED를 통과한 전기는 10번 줄에서 [[resistance|220Ω 저항]]으로 들어가 14번 줄로 나와요. 저항은 전기가 너무 세게 쏟아지지 않게 잡아 주는 브레이크 역할을 해요.',
        why: '저항은 방향(+/-)이 없어서 어느 쪽으로 꽂아도 똑같이 작동하지만, LED는 반드시 긴 다리가 (+), 짧은 다리가 (-)여야 켜져요.',
        highlightComponents: ['led1', 'res1'],
        cameraPreset: 'breadboard',
      },
      {
        id: 's01_gnd',
        title: '3단계: 파란색 (-) 레일을 거쳐 ESP32 GND로 귀환',
        description:
          '14번 줄의 전기가 검은 선을 타고 [[power_rail|파란색 (-) 레일]]로 들어간 뒤, 아래쪽 검은 선을 통해 [[gnd|ESP32 GND]]로 돌아오면서 한 바퀴가 완성돼요.',
        why: '전기는 출발지(3V3)에서 도착지(GND)까지 끊김 없이 한 바퀴 돌아야만 흐르고 불이 켜져요.',
        highlightWires: ['w_res_gnd', 'w_gnd_rail'],
        highlightPins: ['GND2'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '코드가 아무것도 안 해도 3V3은 항상 켜져 있어서 LED에 불이 계속 들어와요.',
      '자유 배선 편집기에서 LED를 180° 돌려 보거나(불 꺼짐, 안전), 90° 돌려 같은 가로줄에 꽂아 보며(경고 확인) 원리를 실험해 보세요!',
      '다음 02번 실습에서는 이 회로에서 빨간 선 딱 하나만 3V3 → D26으로 옮겨 꽂아요.',
    ],
    safetyNote: '220Ω 저항이 전류를 약 6mA로 부드럽게 제한해 줘서 100% 안전한 첫 브레드보드 회로예요.',
  },

  // --------------------------------------------------------------------------
  // Lesson 02: 02_led_output_blink
  // --------------------------------------------------------------------------
  {
    id: '02_led_output_blink',
    title: '02. OUTPUT 핀(D26)으로 LED 깜빡이기',
    subtitle: '01번에서 선 1개만 3V3 → D26으로 이동! HIGH/LOW 제어',
    category: 'lesson',
    programMode: '02_led_output_blink',
    summary:
      '01번 회로에서 `3V3`에 꽂았던 선 딱 하나만 [[gpio|D26]]으로 옮겨 꽂았어요. 이제 코드가 [[output|OUTPUT]] 수도꼭지를 0.5초마다 열었다([[high_low|HIGH]]) 잠갔다(`LOW`) 하며 외부 LED를 깜빡여요.',
    code: CODE_02_LED_OUTPUT_BLINK,
    codeFilename: '02_led_output_blink.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 8, col: 'D' },
        cathode: { row: 10, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 10, col: 'C' },
        pinB: { row: 14, col: 'C' },
      },
    ],
    wires: [
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 8, col: 'A' } },
        color: 'orange',
        label: 'D26 → LED 긴 다리(+)',
        description: '01번에서 3V3에 꽂았던 선만 D26으로 옮겨 꽂아 코드로 켜고 꺼요.',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 14, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND 레일',
      },
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 25, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일 연결',
      },
    ],
    steps: [
      {
        id: 's02_move',
        title: '1단계: 3V3 선 딱 하나만 D26으로 옮기기',
        description:
          '나머지 부품(LED, 220Ω 저항, GND 선)은 01번과 100% 똑같아요. `3V3`에 꽂혀 있던 선만 [[gpio|D26]]으로 옮기면 ESP32가 전기를 껐다 켤 수 있게 돼요.',
        why: '3V3은 늘 열려 있는 수도관이고, D26(`OUTPUT`)은 코드로 여닫을 수 있는 수도꼭지예요.',
        highlightWires: ['w_d26_led'],
        highlightPins: ['D26'],
        cameraPreset: 'overview',
      },
      {
        id: 's02_blink',
        title: '2단계: HIGH(3.3V)와 LOW(0V)에 따른 전류 흐름 보기',
        description:
          'D26이 [[high_low|HIGH(3.3V)]]일 때만 주황 전류 입자가 LED와 220Ω 저항을 지나 [[gnd|GND]]로 흐르며 불이 켜지고, `LOW(0V)`가 되면 전류가 멈추며 불이 꺼져요.',
        why: '양쪽이 모두 0V(`LOW` ↔ `GND`)가 되면 높이 차이가 없어 전기가 흐르지 않아요.',
        highlightComponents: ['led1', 'res1'],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      '01번과 02번의 차이는 오직 "항상 3.3V인 핀(3V3)" vs "코드로 3.3V/0V를 바꾸는 핀(D26)" 딱 하나예요!',
      '시리얼 모니터에서 HIGH일 때 켜지고 LOW일 때 꺼지는 타이밍을 함께 확인해 보세요.',
    ],
    safetyNote: '220Ω 저항이 LED와 D26 핀을 안전하게 보호하고 있어요.',
  },

  // --------------------------------------------------------------------------
  // Lesson 03: 03_input_floating
  // --------------------------------------------------------------------------
  {
    id: '03_input_floating',
    title: '03. INPUT과 플로팅(Floating) 체험',
    subtitle: '부품 없이 D27 점퍼선 1개 · 허공에서 0/1이 흔들리는 이유',
    category: 'lesson',
    programMode: '03_input_floating',
    hasFloatingProbe: true,
    summary:
      '부품 없이 점퍼선 딱 1개만 [[gpio|D27]]에 꽂고 그냥 [[input|INPUT]] 모드로 읽어 봐요. 끝이 허공에 떠 있으면 주변 정전기 때문에 0과 1이 제멋대로 흔들리는 [[floating|플로팅]] 현상을 직접 체험하고, `3.3V`와 `GND`에 대어 고정되는 걸 비교해 보세요!',
    code: CODE_03_INPUT_FLOATING,
    codeFilename: '03_input_floating.ino',
    components: [],
    wires: [
      {
        id: 'w_d27_probe',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 16, col: 'D' } },
        color: 'yellow',
        label: 'D27 탐침 점퍼선 (반대쪽 빈 구멍)',
        description: '아무것에도 연결되지 않은 상태(허공)에서는 안테나처럼 정전기를 주워 먹어요.',
      },
    ],
    steps: [
      {
        id: 's03_float',
        title: '1단계: 허공(플로팅) 상태의 시리얼 모니터 관찰하기',
        description:
          '지금 `D27`에 점퍼선 1개만 꽂아 두고 반대쪽을 빈 구멍(`D16`)에 두었어요. 오른쪽 시리얼 모니터를 보면 아무것도 안 건드렸는데 `0`과 `1`이 제멋대로 마구 바뀌는 [[floating|플로팅]] 현상이 나타나요.',
        why: '그냥 [[input|INPUT]] 모드는 핀을 위(3.3V)로도 아래(0V)로도 붙잡아 주지 않아, 전선이 라디오 안테나처럼 주변 미세 전기를 주워 먹기 때문이에요.',
        highlightWires: ['w_d27_probe'],
        highlightPins: ['D27'],
        cameraPreset: 'overview',
      },
      {
        id: 's03_touch',
        title: '2단계: 아래 독에서 [3.3V 대기] · [GND 대기] 눌러 비교하기',
        description:
          '화면 아래쪽 플로팅 독에서 **`3.3V 대기`**를 누르면 `1 (HIGH)`로, **`GND 대기`**를 누르면 `0 (LOW)`로 숫자가 흔들림 없이 딱 고정돼요!',
        why: '핀이 확실한 기준 전압(3.3V 또는 0V)에 닿아야만 ESP32가 헷갈리지 않고 정확히 1과 0을 읽을 수 있어요. 다음 04~05번에서 이걸 내부 용수철로 해결해요!',
        highlightPins: ['D27', '3V3', 'GND2'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '실제 보드에서도 D27에 전선 1개만 꽂고 손가락을 가까이 대면 0과 1이 막 바뀌는 걸 볼 수 있어요.',
      '이 플로팅 현상 때문에 버튼을 그냥 INPUT 모드에 바로 꽂으면 안 눌렀는데도 혼자 눌렸다 떼졌다 오작동해요!',
      '다음 04번(INPUT_PULLUP)과 05번(INPUT_PULLDOWN)에서 내부 용수철로 이 흔들림을 완벽하게 잡아요.',
    ],
    safetyNote: '3.3V와 GND에 살짝 대 보는 것은 안전해요. 단, 5V가 나오는 VIN 핀에는 대지 마세요!',
  },

  // --------------------------------------------------------------------------
  // Lesson 04: 04_input_pullup
  // --------------------------------------------------------------------------
  {
    id: '04_input_pullup',
    title: '04. INPUT_PULLUP + 푸시 버튼',
    subtitle: 'LED 없이 버튼 1개(D27 ↔ GND) · 평소 1(HIGH), 누름 0(LOW)',
    category: 'lesson',
    programMode: '04_input_pullup',
    hasButton: true,
    summary:
      'LED 없이 [[tact_switch|푸시 버튼]] 딱 1개만 `D27 ↔ GND`에 연결해요. [[input_pullup|INPUT_PULLUP]]의 위쪽 용수철 덕분에 평소엔 `1 (HIGH)`로 흔들리지 않고, 버튼을 누르면 `0 (LOW)`으로 깔끔하게 바뀌어요.',
    code: CODE_04_INPUT_PULLUP,
    codeFilename: '04_input_pullup.ino',
    components: [
      {
        id: 'btn1',
        type: 'button',
        label: '푸시 버튼',
        topLeft: { row: 16, col: 'E' },
        topRight: { row: 16, col: 'F' },
        bottomLeft: { row: 18, col: 'E' },
        bottomRight: { row: 18, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 16, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽 다리',
        description: 'INPUT_PULLUP으로 설정된 D27을 버튼 왼쪽 위 다리(16번 줄)에 연결해요.',
      },
      {
        id: 'w_btn_gnd',
        from: { kind: 'breadboard', hole: { row: 18, col: 'H' } },
        to: { kind: 'esp32', pin: 'GND2' },
        color: 'black',
        label: '버튼 대각선 다리 → GND',
        description: '버튼의 대각선 반대쪽 다리(18번 줄)를 ESP32 GND에 연결해요.',
      },
    ],
    steps: [
      {
        id: 's04_pullup',
        title: '1단계: 안 눌렀을 때 — 위쪽 용수철이 1(HIGH) 유지',
        description:
          '`pinMode(27, INPUT_PULLUP)`을 켜면 ESP32 안쪽의 약한 위쪽 용수철이 [[gpio|D27]]을 3.3V 쪽으로 부드럽게 당겨 둬요. 그래서 03번처럼 흔들리지 않고 `1 (HIGH)`로 딱 고정돼요.',
        why: '외부 저항을 따로 꽂지 않아도 ESP32 보드 안에 이미 저항(용수철)이 들어 있어 배선이 선 2개로 끝나요.',
        highlightPins: ['D27'],
        highlightWires: ['w_d27_btn'],
        cameraPreset: 'overview',
      },
      {
        id: 's04_press',
        title: '2단계: 버튼을 누르면 GND와 이어지며 0(LOW)!',
        description:
          '3D 버튼이나 아래 독의 **`버튼 누르기`**를 꾹 눌러 보세요! 다리가 이어지며 D27이 [[gnd|GND(0V)]]와 바로 닿아 값이 `0 (LOW)`으로 떨어지고, 파란 전류 입자가 `D27 → 버튼 → GND`로 흘러요.',
        why: '초심자 실전에서는 버튼에 GND 선만 연결하면 되는 `INPUT_PULLUP` 방식이 안전하고 간단해서 가장 많이 쓰여요.',
        highlightComponents: ['btn1'],
        highlightWires: ['w_btn_gnd'],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      '안 누르면 1(HIGH), 누르면 0(LOW)이라 처음엔 거꾸로 같지만, "GND에 닿아 0이 되면 눌린 것!"으로 이해하면 금방 익숙해져요.',
      '버튼은 대각선 반대쪽 다리(E16 ↔ F18)를 쓰면 90도 돌려 꽂아도 항상 안전하게 스위치로 동작해요.',
      '다음 05번 실습에서는 반대쪽 선 하나만 GND → 3V3으로 옮겨 `INPUT_PULLDOWN`과 비교해 봐요!',
    ],
    safetyNote: '내부 풀업 저항(~45kΩ)이 전류를 아주 미세하게 제한해 줘서 버튼을 꾹 눌러도 절대 합선이 나지 않아요.',
  },

  // --------------------------------------------------------------------------
  // Lesson 05: 05_input_pulldown
  // --------------------------------------------------------------------------
  {
    id: '05_input_pulldown',
    title: '05. INPUT_PULLDOWN + 버튼으로 HIGH',
    subtitle: '버튼 반대쪽만 GND → 3V3 이동! 평소 0(LOW), 누름 1(HIGH)',
    category: 'lesson',
    programMode: '05_input_pulldown',
    hasButton: true,
    summary:
      '04번에서 버튼 반대쪽 선 하나만 `GND` → [[vcc_3v3|3V3]]으로 옮겼어요. [[input_pulldown|INPUT_PULLDOWN]]의 아래쪽 용수철 덕분에 평소엔 `0 (LOW)`이고, 버튼을 누르면 3.3V가 들어와 `1 (HIGH)`이 돼요!',
    code: CODE_05_INPUT_PULLDOWN,
    codeFilename: '05_input_pulldown.ino',
    components: [
      {
        id: 'btn1',
        type: 'button',
        label: '푸시 버튼',
        topLeft: { row: 16, col: 'E' },
        topRight: { row: 16, col: 'F' },
        bottomLeft: { row: 18, col: 'E' },
        bottomRight: { row: 18, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 16, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽 다리',
        description: 'INPUT_PULLDOWN으로 설정된 D27을 버튼 왼쪽 위 다리(16번 줄)에 연결해요.',
      },
      {
        id: 'w_btn_3v3',
        from: { kind: 'esp32', pin: '3V3' },
        to: { kind: 'breadboard', hole: { row: 18, col: 'H' } },
        color: 'red',
        label: '3V3 → 버튼 대각선 다리',
        description: '04번에서 GND에 꽂았던 선을 3V3으로 옮겨, 누르면 3.3V가 D27로 들어가게 해요.',
      },
    ],
    steps: [
      {
        id: 's05_pulldown',
        title: '1단계: 안 눌렀을 때 — 아래쪽 용수철이 0(LOW) 유지',
        description:
          '`pinMode(27, INPUT_PULLDOWN)`은 ESP32 안쪽의 아래쪽 용수철로 [[gpio|D27]]을 바닥(0V)에 붙들어 둬요. 그래서 손을 떼고 있어도 흔들림 없이 `0 (LOW)`를 유지해요.',
        why: '04번(`INPUT_PULLUP`)과 용수철 방향이 정반대예요. "안 누름=0, 누름=1"이라 초심자 눈에 직관적이에요.',
        highlightPins: ['D27'],
        highlightWires: ['w_d27_btn'],
        cameraPreset: 'overview',
      },
      {
        id: 's05_press',
        title: '2단계: 버튼을 누르면 3V3 → 버튼 → D27로 1(HIGH)!',
        description:
          '버튼을 꾹 눌러 보세요! [[vcc_3v3|3V3]]에서 나온 전기가 버튼을 건너 `D27`로 흘러 들어가며 값이 `1 (HIGH)`로 올라가고, 주황 전류 입자가 `3V3 → 버튼 → D27` 방향으로 움직여요.',
        why: '주의: [[input_only_pin|D34, D35, VP(36), VN(39)]] 핀에는 내부 풀업·풀다운 용수철이 없어서 꼭 D27, D32, D33 같은 일반 핀을 써야 해요.',
        highlightComponents: ['btn1'],
        highlightWires: ['w_btn_3v3'],
        highlightPins: ['3V3'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '04번(PULLUP: 버튼↔GND, 누름=0) vs 05번(PULLDOWN: 버튼↔3V3, 누름=1) 차이를 직접 눌러 비교해 보세요!',
      '편집 모드에서 빨간 선을 3V3 대신 GND로 옮겨 보면 시뮬레이터가 왜 PULLDOWN에서는 안 되는지 바로 알려 줘요.',
      '주의: 5V가 나오는 VIN 핀에는 절대 연결하지 마세요! D27 입력 핀은 3.3V까지만 안전해요.',
    ],
    safetyNote: '3V3과 D27 내부 풀다운 저항(~45kΩ) 사이로 아주 작은 전류만 흘러 안전해요.',
  },

  // --------------------------------------------------------------------------
  // Lesson 06: 06_button_led
  // --------------------------------------------------------------------------
  {
    id: '06_button_led',
    title: '06. 버튼으로 LED 켜기 (입출력 합체)',
    subtitle: '02번 LED(D26) + 04번 PULLUP 버튼(D27) 합치기',
    category: 'lesson',
    programMode: '06_button_led',
    hasButton: true,
    summary:
      '앞서 따로 익힌 **02번 외부 LED(`D26`)**와 **04번 `INPUT_PULLUP` 버튼(`D27`)**을 하나로 합쳤어요! 버튼을 누르면 D27이 `LOW`를 감지하고, ESP32가 D26을 `HIGH`로 열어 빨간 LED를 켜 줘요.',
    code: CODE_06_BUTTON_LED,
    codeFilename: '06_button_led.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 8, col: 'D' },
        cathode: { row: 10, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 10, col: 'C' },
        pinB: { row: 14, col: 'C' },
      },
      {
        id: 'btn1',
        type: 'button',
        label: '푸시 버튼',
        topLeft: { row: 20, col: 'E' },
        topRight: { row: 20, col: 'F' },
        bottomLeft: { row: 22, col: 'E' },
        bottomRight: { row: 22, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 25, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일 연결',
        description: 'ESP32의 GND(-)를 브레드보드 파란색 (-) 레일 전체에 공급해요.',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 8, col: 'A' } },
        color: 'orange',
        label: 'D26 → LED 긴 다리(+)',
        description: 'D26에서 나온 3.3V 전기가 8번 가로 줄을 타고 LED 긴 다리(+)로 들어가요.',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 14, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND 레일',
        description: '저항을 통과해 속도가 줄어든 전기를 파란색 (-) 레일로 보내요.',
      },
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 20, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽 다리',
        description: 'INPUT_PULLUP으로 설정된 D27 핀을 버튼 왼쪽 위 다리(20번 줄)에 이어 줘요.',
      },
      {
        id: 'w_btn_gnd',
        from: { kind: 'breadboard', hole: { row: 22, col: 'H' } },
        to: { kind: 'breadboard', hole: { row: 22, col: 'L-' } },
        color: 'black',
        label: '버튼 대각선 다리 → GND 레일',
        description: '버튼의 대각선 반대쪽 다리(F22 → H22)를 파란색 (-) 레일로 연결해요.',
      },
    ],
    steps: [
      {
        id: 's06_gnd_rail',
        title: '1단계: 파란색 (-) 레일에 공통 GND 만들기',
        description:
          '검은 선으로 ESP32의 [[gnd|GND]]를 브레드보드 왼쪽 [[power_rail|파란색 (-) 레일]]에 먼저 이어 줘요. LED도, 버튼도 모두 이 공용 하수구 레일로 모아요.',
        why: '부품이 2개 이상 늘어날 때는 파란색 (-) 레일을 공용 GND로 쓰면 배선이 훨씬 깔끔해져요.',
        highlightWires: ['w_gnd_rail'],
        highlightPins: ['GND2'],
        highlightHoles: [{ row: 25, col: 'L-' }],
        cameraPreset: 'overview',
      },
      {
        id: 's06_led',
        title: '2단계: 02번에서 만든 출력 LED 회로 (D26 → LED → 220Ω → GND)',
        description:
          '[[gpio|D26]] → [[led_polarity|LED 긴 다리(+)]] → 짧은 다리(-) → [[resistance|220Ω 저항]] → 파란색 (-) 레일 순으로 그대로 꽂혀 있어요.',
        why: 'LED 쪽 회로는 02번과 완전히 똑같아요. 이제 ESP32가 버튼 상태를 보고 D26을 켤지 말지만 결정해요.',
        highlightWires: ['w_d26_led', 'w_res_gnd'],
        highlightComponents: ['led1', 'res1'],
        highlightPins: ['D26'],
        cameraPreset: 'breadboard',
      },
      {
        id: 's06_button',
        title: '3단계: 04번에서 만든 INPUT_PULLUP 버튼 회로 (D27 → 버튼 → GND)',
        description:
          '[[tact_switch|푸시 버튼]]의 위쪽(B20)을 [[gpio|D27]]에, 대각선 아래쪽(H22)을 파란색 (-) 레일에 이어 줘요. 이제 버튼을 꾹 눌러 두 전류 경로가 동시에 흐르는 걸 보세요!',
        why: '파란 입자(버튼 감지: D27→GND)가 흐르는 순간, ESP32가 주황 입자(LED 점등: D26→LED→220Ω→GND)를 열어 주는 두 회로의 협업이 한눈에 보여요.',
        highlightWires: ['w_d27_btn', 'w_btn_gnd'],
        highlightComponents: ['btn1'],
        highlightPins: ['D27'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '3D 화면의 버튼을 마우스로 직접 꾹 누르거나, 아래쪽 "버튼 누르기" 버튼을 눌러 체험해 보세요.',
      '02번과 04번이 익숙해졌다면 이 06번은 완전히 새로운 부품 없이 두 회로를 나란히 합친 것뿐이에요!',
    ],
    safetyNote: '220Ω 저항이 LED를 보호하고 있어 완전히 안전한 회로예요.',
  },

  // --------------------------------------------------------------------------
  // Lesson 07: 07_potentiometer
  // --------------------------------------------------------------------------
  {
    id: '07_potentiometer',
    title: '07. 가변저항으로 아날로그 값 읽기',
    subtitle: '3V3 · D34(ADC1) · GND — 손잡이로 0~4095 읽기',
    category: 'lesson',
    programMode: '07_potentiometer',
    hasPotentiometer: true,
    summary:
      '버튼은 0과 1만 알려 주지만, [[potentiometer|가변저항]] 손잡이를 돌리면 가운데 다리의 [[voltage|전압]]이 0V~3.3V로 부드럽게 바뀌어요. ESP32의 [[adc|D34(ADC1)]] 핀이 이를 0~4095 숫자로 읽어 들여요.',
    code: CODE_07_POTENTIOMETER,
    codeFilename: '07_potentiometer.ino',
    components: [
      {
        id: 'pot1',
        type: 'potentiometer',
        label: '10kΩ 가변저항',
        maxOhms: 10000,
        leftPin: { row: 10, col: 'G' },
        wiperPin: { row: 12, col: 'G' },
        rightPin: { row: 14, col: 'G' },
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_3v3_pot',
        from: { kind: 'esp32', pin: '3V3' },
        to: { kind: 'breadboard', hole: { row: 10, col: 'J' } },
        color: 'red',
        label: '3V3 → 가변저항 한쪽 끝',
        description: '가변저항의 한쪽 끝에 3.3V 기준 전압을 공급해요.',
      },
      {
        id: 'w_d34_pot',
        from: { kind: 'breadboard', hole: { row: 12, col: 'J' } },
        to: { kind: 'esp32', pin: 'D34' },
        color: 'blue',
        label: '가변저항 가운데 다리 → D34',
        description: '손잡이 위치에 따라 나눠진 전압(0~3.3V)을 D34 아날로그 핀으로 읽어요.',
      },
      {
        id: 'w_gnd_pot',
        from: { kind: 'breadboard', hole: { row: 14, col: 'J' } },
        to: { kind: 'esp32', pin: 'GND2' },
        color: 'black',
        label: '가변저항 반대쪽 끝 → GND',
        description: '나머지 한쪽 끝을 0V(GND)에 연결해 3.3V와 0V 사이의 눈금을 만들어요.',
      },
    ],
    steps: [
      {
        id: 's07_power',
        title: '1단계: 양 끝 다리에 3.3V와 GND 연결하기',
        description:
          '빨간 선으로 [[vcc_3v3|3V3]]을 10번 줄(가변저항 한쪽 끝)에, 검은 선으로 [[gnd|GND]]를 14번 줄(반대쪽 끝)에 연결해요.',
        why: '양쪽에 3.3V와 0V를 걸어 줘야 손잡이를 돌릴 때 그 사이의 전압을 미끄럼틀처럼 자유롭게 나눌 수 있어요.',
        highlightWires: ['w_3v3_pot', 'w_gnd_pot'],
        highlightComponents: ['pot1'],
        highlightPins: ['3V3', 'GND2'],
        cameraPreset: 'overview',
      },
      {
        id: 's07_wiper',
        title: '2단계: 가운데 다리를 입력 전용 D34 핀에 꽂기',
        description:
          '파란 선으로 가변저항 가운데 다리(12번 줄)를 ESP32의 [[input_only_pin|D34]] 핀에 연결해요. 손잡이를 돌리면 시리얼 모니터의 숫자가 0~4095로 변해요!',
        why: 'D34는 [[adc|ADC1]] 핀이라서 나중에 Wi-Fi를 켜도 아날로그 센서 값을 끊김 없이 계속 읽을 수 있어요.',
        highlightWires: ['w_d34_pot'],
        highlightComponents: ['pot1'],
        highlightPins: ['D34'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '아래쪽 가변저항 슬라이더를 움직이거나 3D 손잡이를 드래그하면서 시리얼 모니터 숫자와 mV 전압 변화를 관찰해 보세요.',
      '양쪽 3.3V와 GND 선을 서로 바꿔 꽂아도 고장 나지 않고, 손잡이를 돌리는 방향만 반대가 돼요.',
      '주의: 5V가 나오는 VIN 핀에는 절대 꽂지 마세요! ESP32 입력 핀은 최대 3.3V까지만 안전해요.',
    ],
    safetyNote: '3.3V와 10kΩ 가변저항을 써서 전류가 0.33mA밖에 흐르지 않는 아주 안전한 회로예요.',
  },

  // --------------------------------------------------------------------------
  // Lesson 08: 08_pwm_fade
  // --------------------------------------------------------------------------
  {
    id: '08_pwm_fade',
    title: '08. PWM으로 LED 밝기 서서히 조절',
    subtitle: '02번 배선 그대로 · 0~255 숨 쉬는 불빛 만들기',
    category: 'lesson',
    programMode: '08_pwm_fade',
    summary:
      '02번과 똑같은 LED 배선인데, 코드에서 [[pwm|PWM]]을 사용해 1초에 5,000번씩 전기를 껐다 켜요. 켜져 있는 시간 비율(0~255)을 조절하면 LED가 숨 쉬듯 부드럽게 밝아졌다 어두워져요.',
    code: CODE_08_PWM_FADE,
    codeFilename: '08_pwm_fade.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '초록 LED',
        color: 'green',
        anode: { row: 8, col: 'D' },
        cathode: { row: 10, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 10, col: 'C' },
        pinB: { row: 14, col: 'C' },
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 25, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일 연결',
        description: 'ESP32 GND를 파란색 (-) 레일에 연결해요.',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 8, col: 'A' } },
        color: 'orange',
        label: 'D26 (PWM) → LED 긴 다리(+)',
        description: 'D26에서 나오는 고속 PWM 펄스 신호가 LED 긴 다리(+)로 들어가요.',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 14, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND 레일',
        description: '220Ω 저항을 거친 전기가 파란색 (-) 레일을 통해 GND로 돌아가요.',
      },
    ],
    steps: [
      {
        id: 's08_wiring',
        title: '1단계: 02번과 동일한 안전한 LED 배선',
        description:
          '[[gpio|D26]] → [[led_polarity|LED 긴 다리(+)]] → 짧은 다리(-) → [[resistance|220Ω 저항]] → [[gnd|GND]] 순서로 연결해요. 배선은 그대로 두고 코드만 바꾼 거예요.',
        why: '하드웨어 배선은 그대로 두고 코드만 바꿔도 전혀 다른 움직임을 만들 수 있어요.',
        highlightWires: ['w_d26_led', 'w_res_gnd', 'w_gnd_rail'],
        highlightComponents: ['led1', 'res1'],
        cameraPreset: 'breadboard',
      },
      {
        id: 's08_pwm',
        title: '2단계: 눈이 속을 만큼 빠르게 깜빡이기 (PWM)',
        description:
          '`ledcWrite(26, duty)`가 밝기 숫자 `0~255`를 천천히 오르내리면, 3D 화면의 LED 밝기와 [[current|전류 흐름]] 입자의 세기가 함께 숨 쉬듯 바뀌어요.',
        why: '디지털 핀은 원래 켜기(3.3V)와 끄기(0V)밖에 못 하지만, 1초에 5,000번씩 비율을 바꿔 깜빡이면 우리 눈에는 부드러운 밝기 변화로 보여요.',
        highlightPins: ['D26'],
        highlightComponents: ['led1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      'ESP32 보드 패키지 3.x에서는 예전 `ledcSetup()` 대신 `ledcAttach(핀, 주파수, 해상도)`를 써야 컴파일 에러가 안 나요.',
      '전류 흐름 보기 옵션을 켜면 PWM 값이 커질수록 전류 입자가 밝고 빨라지는 걸 볼 수 있어요.',
    ],
    safetyNote: '220Ω 저항이 전류를 안전하게 제한하고 있어요.',
  },

  // --------------------------------------------------------------------------
  // Sensor Track S1~S6 (Coupang Starter Kit Sensor & Module Labs)
  // --------------------------------------------------------------------------
  {
    id: 's1_light_nightlamp',
    title: 'S1. 광센서 자동 무드등',
    subtitle: '광센서(D34, 3V3) + 노란 LED(D26) · 어두워지면 자동 점등',
    category: 'sensor',
    programMode: 's1_light_nightlamp',
    aiControls: { light: true },
    summary:
      '[[ldr|광센서 모듈(LDR)]]로 주변 밝기를 [[adc|D34(ADC1)]]에서 읽고, 밝기가 40% 이하로 어두워지면 노란 [[led_polarity|LED]] 무드등을 자동으로 켜 주는 실전 센서 실습이에요.',
    code: CODE_S1_LIGHT_NIGHTLAMP,
    codeFilename: 's1_light_nightlamp.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '노란 LED 무드등',
        color: 'yellow',
        anode: { row: 9, col: 'D' },
        cathode: { row: 11, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 11, col: 'C' },
        pinB: { row: 15, col: 'C' },
      },
      {
        id: 'ldr1',
        type: 'ldr',
        label: '광센서 모듈 (LDR)',
        vcc: { row: 5, col: 'G' },
        sig: { row: 7, col: 'G' },
        gnd: { row: 9, col: 'G' },
        orientation: 0,
      },
    ],
    wires: [
      { id: 'w_gnd_rail', from: { kind: 'esp32', pin: 'GND2' }, to: { kind: 'breadboard', hole: { row: 28, col: 'L-' } }, color: 'black', label: '왼쪽 GND 레일' },
      { id: 'w_3v3_rail', from: { kind: 'esp32', pin: '3V3' }, to: { kind: 'breadboard', hole: { row: 28, col: 'R+' } }, color: 'red', label: '오른쪽 3.3V 레일' },
      { id: 'w_bridge_gnd', from: { kind: 'breadboard', hole: { row: 29, col: 'L-' } }, to: { kind: 'breadboard', hole: { row: 29, col: 'R-' } }, color: 'black', label: '오른쪽 GND 연결' },
      { id: 'w_d26_led', from: { kind: 'esp32', pin: 'D26' }, to: { kind: 'breadboard', hole: { row: 9, col: 'A' } }, color: 'orange', label: 'D26 → 노란 LED(+)' },
      { id: 'w_res_gnd', from: { kind: 'breadboard', hole: { row: 15, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 15, col: 'L-' } }, color: 'black', label: '220Ω 저항 → GND' },
      { id: 'w_ldr_vcc', from: { kind: 'breadboard', hole: { row: 5, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 5, col: 'R+' } }, color: 'red', label: '광센서 VCC → 3V3' },
      { id: 'w_ldr_sig', from: { kind: 'breadboard', hole: { row: 7, col: 'J' } }, to: { kind: 'esp32', pin: 'D34' }, color: 'blue', label: '광센서 SIG → D34' },
      { id: 'w_ldr_gnd', from: { kind: 'breadboard', hole: { row: 9, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 9, col: 'R-' } }, color: 'black', label: '광센서 GND' },
    ],
    steps: [
      {
        id: 'ss1_ldr',
        title: '1단계: 광센서를 3V3과 D34(ADC1)에 연결',
        description:
          '[[ldr|광센서]]의 VCC는 [[vcc_3v3|3V3]], GND는 [[gnd|GND]], 가운데 SIG(AO)는 [[adc|D34(ADC1)]]에 연결해 0~4095 밝기를 읽어요.',
        why: '가변저항(07번)과 완전히 똑같은 3선 아날로그 읽기 원리예요. 손잡이 대신 빛의 양이 숫자를 바꿔 줘요!',
        highlightComponents: ['ldr1'],
        highlightPins: ['D34', '3V3'],
        cameraPreset: 'overview',
      },
      {
        id: 'ss1_auto',
        title: '2단계: 밝기 슬라이더를 40% 아래로 내려 자동 점등 체험',
        description:
          '아래쪽 밝기 슬라이더를 **40% 이하**로 내리면 노란 LED가 자동으로 켜지고, **41% 이상**으로 올리면 꺼져요!',
        why: '센서 입력(밝기) → 조건 판단(`<= 40`) → 출력(LED)으로 이어지는 자동화 회로의 가장 기본 공식이에요.',
        highlightComponents: ['led1', 'res1'],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      '밝기 슬라이더를 40% 경계선 위아래로 움직여 보면서 시리얼 모니터와 LED 점등을 비교해 보세요.',
      '광센서는 3.3V 전원(`3V3`)을 사용해요. 5V(`VIN`)에 꽂으면 D34 입력 핀에 과전압이 들어갈 수 있어요.',
    ],
    safetyNote: '3.3V 전원과 220Ω 보호 저항으로 완전히 안전한 회로예요.',
  },
  {
    id: 's2_obstacle_alarm',
    title: 'S2. 적외선 장애물 근접 경보기',
    subtitle: '장애물 센서(D33, Active LOW) + 액티브 버저(D25) + 빨간 LED',
    category: 'sensor',
    programMode: 's2_obstacle_alarm',
    aiControls: { obstacle: true },
    summary:
      '[[obstacle_sensor|적외선 장애물 센서]]로 손이나 물체가 다가오는 걸 비접촉으로 감지해 빨간 LED와 [[active_buzzer|액티브 버저]] 경보를 울려요! 감지할 때 `OUT`이 `LOW(0)`가 되는 **Active LOW** 방식을 익혀요.',
    code: CODE_S2_OBSTACLE_ALARM,
    codeFilename: 's2_obstacle_alarm.ino',
    components: [
      { id: 'led1', type: 'led', label: '경고 빨간 LED', color: 'red', anode: { row: 8, col: 'D' }, cathode: { row: 10, col: 'D' } },
      { id: 'res1', type: 'resistor', label: '220Ω 저항', ohms: 220, pinA: { row: 10, col: 'C' }, pinB: { row: 14, col: 'C' } },
      { id: 'buz1', type: 'buzzer', label: '액티브 버저', pos: { row: 20, col: 'D' }, neg: { row: 22, col: 'D' }, orientation: 0 },
      { id: 'obs1', type: 'obstacle', label: '적외선 장애물 센서', vcc: { row: 10, col: 'G' }, out: { row: 12, col: 'G' }, gnd: { row: 14, col: 'G' }, orientation: 0 },
    ],
    wires: [
      { id: 'w_gnd_rail', from: { kind: 'esp32', pin: 'GND2' }, to: { kind: 'breadboard', hole: { row: 28, col: 'L-' } }, color: 'black', label: '왼쪽 GND 레일' },
      { id: 'w_3v3_rail', from: { kind: 'esp32', pin: '3V3' }, to: { kind: 'breadboard', hole: { row: 28, col: 'R+' } }, color: 'red', label: '오른쪽 3.3V 레일' },
      { id: 'w_bridge_gnd', from: { kind: 'breadboard', hole: { row: 29, col: 'L-' } }, to: { kind: 'breadboard', hole: { row: 29, col: 'R-' } }, color: 'black', label: '오른쪽 GND 연결' },
      { id: 'w_d26_led', from: { kind: 'esp32', pin: 'D26' }, to: { kind: 'breadboard', hole: { row: 8, col: 'A' } }, color: 'orange', label: 'D26 → 빨간 LED(+)' },
      { id: 'w_res_gnd', from: { kind: 'breadboard', hole: { row: 14, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } }, color: 'black', label: '220Ω 저항 → GND' },
      { id: 'w_buz_pos', from: { kind: 'esp32', pin: 'D25' }, to: { kind: 'breadboard', hole: { row: 20, col: 'A' } }, color: 'green', label: 'D25 → 버저(+)' },
      { id: 'w_buz_neg', from: { kind: 'breadboard', hole: { row: 22, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 22, col: 'L-' } }, color: 'black', label: '버저(-) → GND' },
      { id: 'w_obs_vcc', from: { kind: 'breadboard', hole: { row: 10, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 10, col: 'R+' } }, color: 'red', label: '장애물 센서 VCC → 3V3' },
      { id: 'w_obs_out', from: { kind: 'breadboard', hole: { row: 12, col: 'J' } }, to: { kind: 'esp32', pin: 'D33' }, color: 'yellow', label: '장애물 센서 OUT → D33' },
      { id: 'w_obs_gnd', from: { kind: 'breadboard', hole: { row: 14, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 14, col: 'R-' } }, color: 'black', label: '장애물 센서 GND' },
    ],
    steps: [
      {
        id: 'ss2_active_low',
        title: '1단계: 감지되면 LOW(0)가 되는 Active LOW 이해하기',
        description:
          '[[obstacle_sensor|적외선 장애물 센서]]는 평소엔 `HIGH(1)`를 내보내다가, 앞쪽에 물체가 다가와 적외선이 반사되면 `LOW(0)`로 바뀌어요.',
        why: '그래서 코드에서 `digitalRead(33) == LOW`일 때를 "장애물 감지!"로 판별해요.',
        highlightComponents: ['obs1'],
        highlightPins: ['D33'],
        cameraPreset: 'overview',
      },
      {
        id: 'ss2_alarm',
        title: '2단계: 아래 [장애물 감지] 토글로 LED + 액티브 버저 경보 체험',
        description:
          '아래쪽 **`장애물 감지`** 버튼을 켜 보세요! 센서 빨간 LED가 반짝이고, `D26` 빨간 LED와 `D25` [[active_buzzer|액티브 버저]] 음파 링이 동시에 울려요.',
        why: '액티브 버저는 안에 발진 회로가 들어 있어 `digitalWrite(25, HIGH)`만 줘도 바로 삑 소리가 나요.',
        highlightComponents: ['led1', 'buz1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '실제 부품에서 바닥이 검은 수지로 막혀 있는 게 액티브 버저(HIGH로 삑!), 초록 기판이 보이면 패시브 버저(tone으로 멜로디)예요.',
      '센서 위 파란 십자 트리머를 드라이버로 돌리면 감지 거리를 늘리거나 줄일 수 있어요.',
    ],
    safetyNote: '장애물 센서 VCC는 반드시 3V3에 꽂아 주세요.',
  },
  {
    id: 's3_pir_motion_light',
    title: 'S3. PIR 현관 자동 센서등 & 차임벨',
    subtitle: 'PIR(D33, VIN 5V!) + 초록 LED(D26) + 패시브 버저(D25 tone)',
    category: 'sensor',
    programMode: 's3_pir_motion_light',
    aiControls: { pir: true },
    summary:
      '[[pir|PIR 인체감지 센서]](**5V VIN**)로 사람 움직임을 감지하면 초록 현관등 LED가 켜지고, [[passive_buzzer|패시브 버저]]가 `tone()`으로 도-미-솔 웰컴 차임벨을 연주해요!',
    code: CODE_S3_PIR_MOTION_LIGHT,
    codeFilename: 's3_pir_motion_light.ino',
    components: [
      { id: 'led1', type: 'led', label: '현관 초록 LED', color: 'green', anode: { row: 8, col: 'D' }, cathode: { row: 10, col: 'D' } },
      { id: 'res1', type: 'resistor', label: '220Ω 저항', ohms: 220, pinA: { row: 10, col: 'C' }, pinB: { row: 14, col: 'C' } },
      { id: 'buz1', type: 'buzzer', label: '패시브 버저 (멜로디)', pos: { row: 20, col: 'D' }, neg: { row: 22, col: 'D' }, orientation: 0 },
      { id: 'pir1', type: 'pir', label: 'PIR 인체감지 (5V)', vcc: { row: 12, col: 'G' }, out: { row: 14, col: 'G' }, gnd: { row: 16, col: 'G' }, orientation: 0 },
    ],
    wires: [
      { id: 'w_gnd_rail', from: { kind: 'esp32', pin: 'GND2' }, to: { kind: 'breadboard', hole: { row: 28, col: 'L-' } }, color: 'black', label: '왼쪽 GND 레일' },
      { id: 'w_bridge_gnd', from: { kind: 'breadboard', hole: { row: 29, col: 'L-' } }, to: { kind: 'breadboard', hole: { row: 29, col: 'R-' } }, color: 'black', label: '오른쪽 GND 연결' },
      { id: 'w_d26_led', from: { kind: 'esp32', pin: 'D26' }, to: { kind: 'breadboard', hole: { row: 8, col: 'A' } }, color: 'orange', label: 'D26 → 초록 LED(+)' },
      { id: 'w_res_gnd', from: { kind: 'breadboard', hole: { row: 14, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } }, color: 'black', label: '220Ω 저항 → GND' },
      { id: 'w_buz_pos', from: { kind: 'esp32', pin: 'D25' }, to: { kind: 'breadboard', hole: { row: 20, col: 'A' } }, color: 'green', label: 'D25 → 패시브 버저(+)' },
      { id: 'w_buz_neg', from: { kind: 'breadboard', hole: { row: 22, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 22, col: 'L-' } }, color: 'black', label: '버저(-) → GND' },
      { id: 'w_pir_vin', from: { kind: 'esp32', pin: 'VIN' }, to: { kind: 'breadboard', hole: { row: 12, col: 'J' } }, color: 'red', label: 'PIR VCC → VIN (5V 필수!)' },
      { id: 'w_pir_out', from: { kind: 'breadboard', hole: { row: 14, col: 'J' } }, to: { kind: 'esp32', pin: 'D33' }, color: 'yellow', label: 'PIR OUT → D33' },
      { id: 'w_pir_gnd', from: { kind: 'breadboard', hole: { row: 16, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 16, col: 'R-' } }, color: 'black', label: 'PIR GND' },
    ],
    steps: [
      {
        id: 'ss3_pir_5v',
        title: '1단계: PIR 센서는 5V(VIN) 전원에 연결!',
        description:
          '[[pir|PIR 센서(HC-SR501)]]는 5V가 필요해서 VCC를 [[vin|VIN]]에 연결해요. 대신 출력(OUT)은 내부에서 3.3V로 낮춰 나와 `D33`에 바로 꽂아도 안전해요.',
        why: 'S2의 장애물 센서(3V3)와 달리 PIR은 5V 레귤레이터가 내장돼 있어 `VIN`이 필요해요.',
        highlightComponents: ['pir1'],
        highlightPins: ['VIN', 'D33'],
        cameraPreset: 'overview',
      },
      {
        id: 'ss3_passive',
        title: '2단계: 패시브 버저 tone()으로 도-미-솔 멜로디 연주',
        description:
          '아래쪽 **`움직임`** 토글을 켜면 초록 LED가 켜지고, [[passive_buzzer|패시브 버저]]가 262Hz(도) → 330Hz(미) → 392Hz(솔) 주파수로 울려요.',
        why: '패시브 버저는 `HIGH`만 주면 소리가 안 나고, `tone(핀, 주파수, 시간)`으로 진동을 보내야 음높이가 만들어져요!',
        highlightComponents: ['led1', 'buz1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '실제 PIR 센서는 전원을 켠 직후 30초~1분 정도 주변 적외선에 적응하는 시간이 필요해요.',
      'S2(장애물: 물체 반사, 3V3, Active LOW)와 S3(PIR: 사람 체온 움직임, VIN 5V, Active HIGH)의 차이를 비교해 보세요!',
    ],
    safetyNote: 'PIR OUT 신호는 3.3V 로직이라 ESP32 D33에 안전해요.',
  },
  {
    id: 's4_dht11_oled_monitor',
    title: 'S4. DHT11 + OLED 실시간 온습도계',
    subtitle: 'DHT11(D32) + 0.96" I2C OLED(D21/D22) · 책상 미니 기상대',
    category: 'sensor',
    programMode: 's4_dht11_oled_monitor',
    aiControls: { dht: true },
    summary:
      '하늘색 [[dht11|DHT11 온습도 센서]](`D32`)로 온도와 습도를 측정해, [[i2c|I2C]] 2선(`D21`/`D22`)으로 연결한 [[oled|0.96" OLED 화면]]에 실시간으로 띄우는 미니 책상 기상대예요.',
    code: CODE_S4_DHT11_OLED_MONITOR,
    codeFilename: 's4_dht11_oled_monitor.ino',
    components: [
      { id: 'oled1', type: 'oled', label: '0.96" I2C OLED', gnd: { row: 4, col: 'D' }, vcc: { row: 5, col: 'D' }, scl: { row: 6, col: 'D' }, sda: { row: 7, col: 'D' }, orientation: 0 },
      { id: 'dht1', type: 'dht11', label: 'DHT11 온습도 센서', vcc: { row: 10, col: 'G' }, data: { row: 12, col: 'G' }, gnd: { row: 14, col: 'G' }, orientation: 0 },
    ],
    wires: [
      { id: 'w_gnd_rail', from: { kind: 'esp32', pin: 'GND2' }, to: { kind: 'breadboard', hole: { row: 28, col: 'L-' } }, color: 'black', label: '왼쪽 GND 레일' },
      { id: 'w_3v3_rail', from: { kind: 'esp32', pin: '3V3' }, to: { kind: 'breadboard', hole: { row: 28, col: 'L+' } }, color: 'red', label: '왼쪽 3.3V 레일' },
      { id: 'w_bridge_gnd', from: { kind: 'breadboard', hole: { row: 29, col: 'L-' } }, to: { kind: 'breadboard', hole: { row: 29, col: 'R-' } }, color: 'black', label: '오른쪽 GND 레일' },
      { id: 'w_bridge_3v3', from: { kind: 'breadboard', hole: { row: 29, col: 'L+' } }, to: { kind: 'breadboard', hole: { row: 29, col: 'R+' } }, color: 'red', label: '오른쪽 3.3V 레일' },
      { id: 'w_oled_gnd', from: { kind: 'breadboard', hole: { row: 4, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 4, col: 'L-' } }, color: 'black', label: 'OLED GND' },
      { id: 'w_oled_vcc', from: { kind: 'breadboard', hole: { row: 5, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 5, col: 'L+' } }, color: 'red', label: 'OLED VCC → 3V3' },
      { id: 'w_oled_scl', from: { kind: 'esp32', pin: 'D22' }, to: { kind: 'breadboard', hole: { row: 6, col: 'A' } }, color: 'purple', label: 'D22 (SCL) → OLED' },
      { id: 'w_oled_sda', from: { kind: 'esp32', pin: 'D21' }, to: { kind: 'breadboard', hole: { row: 7, col: 'A' } }, color: 'blue', label: 'D21 (SDA) → OLED' },
      { id: 'w_dht_vcc', from: { kind: 'breadboard', hole: { row: 10, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 10, col: 'R+' } }, color: 'red', label: 'DHT11 VCC → 3V3' },
      { id: 'w_dht_data', from: { kind: 'breadboard', hole: { row: 12, col: 'J' } }, to: { kind: 'esp32', pin: 'D32' }, color: 'green', label: 'DHT11 DATA → D32' },
      { id: 'w_dht_gnd', from: { kind: 'breadboard', hole: { row: 14, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 14, col: 'R-' } }, color: 'black', label: 'DHT11 GND' },
    ],
    steps: [
      {
        id: 'ss4_both3v3',
        title: '1단계: DHT11과 OLED 모두 3.3V(3V3) 전원 공유',
        description:
          '[[dht11|DHT11]](`D32`)과 [[oled|OLED]](`D21/D22`)는 둘 다 [[vcc_3v3|3V3]] 전원을 써서 빨간(+) 레일을 함께 나눠 써요.',
        why: '전원 레일에 3V3을 한 번만 끌어 두면 여러 3.3V 센서를 깔끔하게 이어 붙일 수 있어요.',
        highlightComponents: ['dht1', 'oled1'],
        cameraPreset: 'overview',
      },
      {
        id: 'ss4_live',
        title: '2단계: 온도 슬라이더를 움직여 3D OLED 실시간 표정 보기',
        description:
          '아래쪽 온도 슬라이더를 **30°C 이상**으로 올리거나 **20°C 이하**로 내려 보세요! 3D 브레드보드 위 OLED 화면의 온도와 표정이 즉시 바뀌어요.',
        why: 'PC 시리얼 모니터 없이도 보드 혼자 정보를 보여 주는 독립형 기기가 완성됐어요!',
        highlightComponents: ['oled1'],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      'DHT11은 측정 속도가 느려서 코드에서 최소 2초(`delay(2000)`) 간격으로 읽는 것이 가장 안정적이에요.',
      'OLED가 안 켜지면 SDA(`D21`)와 SCL(`D22`)이 서로 바뀌지 않았는지 가장 먼저 확인하세요!',
    ],
    safetyNote: '모든 부품이 3.3V 전원으로 안전하게 동작해요.',
  },
  {
    id: 's5_rgb_mood_lamp',
    title: 'S5. 가변저항 RGB 무지개 무드등',
    subtitle: '4핀 RGB LED(D25/D26/D27 + 220Ω ×3) + 가변저항(D34)',
    category: 'sensor',
    programMode: 's5_rgb_mood_lamp',
    hasPotentiometer: true,
    summary:
      '[[rgb_led|4핀 RGB LED]] 안의 빨강(`D25`)·초록(`D26`)·파랑(`D27`) 3채널 [[pwm|PWM]]을 [[potentiometer|가변저항]](`D34`) 손잡이로 섞어 빨주노초파남보 무지개 빛을 만들어 봐요!',
    code: CODE_S5_RGB_MOOD_LAMP,
    codeFilename: 's5_rgb_mood_lamp.ino',
    components: [
      { id: 'rgb1', type: 'rgb_led', label: '4핀 RGB LED', r: { row: 8, col: 'D' }, common: { row: 10, col: 'D' }, g: { row: 12, col: 'D' }, b: { row: 14, col: 'D' }, orientation: 0 },
      { id: 'res_r', type: 'resistor', label: '220Ω (R용)', ohms: 220, pinA: { row: 8, col: 'C' }, pinB: { row: 4, col: 'C' } },
      { id: 'res_g', type: 'resistor', label: '220Ω (G용)', ohms: 220, pinA: { row: 12, col: 'B' }, pinB: { row: 17, col: 'B' } },
      { id: 'res_b', type: 'resistor', label: '220Ω (B용)', ohms: 220, pinA: { row: 14, col: 'C' }, pinB: { row: 21, col: 'C' } },
      { id: 'pot1', type: 'potentiometer', label: '색상 조절 가변저항', maxOhms: 10000, leftPin: { row: 10, col: 'G' }, wiperPin: { row: 12, col: 'G' }, rightPin: { row: 14, col: 'G' }, orientation: 0 },
    ],
    wires: [
      { id: 'w_gnd_rail', from: { kind: 'esp32', pin: 'GND2' }, to: { kind: 'breadboard', hole: { row: 28, col: 'L-' } }, color: 'black', label: '왼쪽 GND 레일' },
      { id: 'w_bridge_gnd', from: { kind: 'breadboard', hole: { row: 29, col: 'L-' } }, to: { kind: 'breadboard', hole: { row: 29, col: 'R-' } }, color: 'black', label: '오른쪽 GND 레일' },
      { id: 'w_rgb_r', from: { kind: 'esp32', pin: 'D25' }, to: { kind: 'breadboard', hole: { row: 4, col: 'A' } }, color: 'red', label: 'D25 → 220Ω → R' },
      { id: 'w_rgb_com', from: { kind: 'breadboard', hole: { row: 10, col: 'A' } }, to: { kind: 'breadboard', hole: { row: 10, col: 'L-' } }, color: 'black', label: 'RGB 공통(-) → GND' },
      { id: 'w_rgb_g', from: { kind: 'esp32', pin: 'D26' }, to: { kind: 'breadboard', hole: { row: 17, col: 'A' } }, color: 'green', label: 'D26 → 220Ω → G' },
      { id: 'w_rgb_b', from: { kind: 'esp32', pin: 'D27' }, to: { kind: 'breadboard', hole: { row: 21, col: 'A' } }, color: 'blue', label: 'D27 → 220Ω → B' },
      { id: 'w_pot_3v3', from: { kind: 'esp32', pin: '3V3' }, to: { kind: 'breadboard', hole: { row: 10, col: 'J' } }, color: 'red', label: '3V3 → 가변저항 왼쪽' },
      { id: 'w_pot_d34', from: { kind: 'breadboard', hole: { row: 12, col: 'J' } }, to: { kind: 'esp32', pin: 'D34' }, color: 'yellow', label: '가변저항 가운데 → D34' },
      { id: 'w_pot_gnd', from: { kind: 'breadboard', hole: { row: 14, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 14, col: 'R-' } }, color: 'black', label: '가변저항 오른쪽 → GND' },
    ],
    steps: [
      {
        id: 'ss5_res3',
        title: '1단계: R · G · B 세 다리마다 220Ω 저항 1개씩!',
        description:
          '[[rgb_led|RGB LED]] 안에는 빨강·초록·파랑 LED 3개가 들어 있어요. 가장 긴 다리(공통 `-`)는 [[gnd|GND]]에 꽂고, R(`D25`)·G(`D26`)·B(`D27`)마다 [[resistance|220Ω 저항]]을 1개씩 연결해요.',
        why: '공통 다리에 저항 1개만 몰아 쓰면 색을 섞을 때 밝기가 흔들리고 전류가 쏠려요. 3채널에 각 1개씩 쓰는 게 정석이에요!',
        highlightComponents: ['rgb1', 'res_r', 'res_g', 'res_b'],
        cameraPreset: 'breadboard',
      },
      {
        id: 'ss5_hue',
        title: '2단계: 가변저항 손잡이를 돌려 무지개 색 섞어 보기',
        description:
          '아래쪽 가변저항 슬라이더(또는 3D 손잡이)를 천천히 돌려 보세요! 빨강 → 노랑 → 초록 → 시안 → 파랑 → 보라로 3D RGB LED 빛깔이 부드럽게 바뀌어요.',
        why: '빛의 삼원색(R·G·B)을 0~255 [[pwm|PWM]] 비율로 섞으면 수많은 색을 만들 수 있어요.',
        highlightComponents: ['pot1', 'rgb1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '가장 긴 다리가 공통 음극(-) GND예요. 왼쪽부터 보통 R · 공통(-) · G · B 순서예요.',
      '전류 흐름 보기를 켜면 손잡이 각도에 따라 빨강·초록·파랑 전류 입자가 번갈아 흐르는 걸 볼 수 있어요!',
    ],
    safetyNote: 'R/G/B 3채널 모두 220Ω 저항으로 보호되어 있어 안전해요.',
  },
  {
    id: 's6_relay_smart_switch',
    title: 'S6. 5V 2채널 릴레이 스마트 스위치',
    subtitle: '5V 릴레이(VIN 5V, D26/D27) + 버튼(D14) · 220V 없이 안전 체험',
    category: 'sensor',
    programMode: 's6_relay_smart_switch',
    hasButton: true,
    summary:
      '[[relay|5V 2채널 릴레이 모듈]]은 작은 ESP32 신호로 안쪽 전자석을 당겨 스위치를 `딸깍` 여닫는 부품이에요. **220V 가전 연결 없이** 버튼(`D14`)으로 CH1(`D26`)/CH2(`D27`) 릴레이를 안전하게 켜고 꺼 봐요!',
    code: CODE_S6_RELAY_SMART_SWITCH,
    codeFilename: 's6_relay_smart_switch.ino',
    components: [
      { id: 'rel1', type: 'relay', label: '5V 2채널 릴레이', vcc: { row: 8, col: 'G' }, in1: { row: 10, col: 'G' }, in2: { row: 12, col: 'G' }, gnd: { row: 14, col: 'G' }, orientation: 0 },
      { id: 'btn1', type: 'button', label: '릴레이 토글 버튼', topLeft: { row: 20, col: 'E' }, topRight: { row: 20, col: 'F' }, bottomLeft: { row: 22, col: 'E' }, bottomRight: { row: 22, col: 'F' }, internalPairAxis: 'horizontal', orientation: 0 },
    ],
    wires: [
      { id: 'w_gnd_rail', from: { kind: 'esp32', pin: 'GND2' }, to: { kind: 'breadboard', hole: { row: 28, col: 'L-' } }, color: 'black', label: '왼쪽 GND 레일' },
      { id: 'w_bridge_gnd', from: { kind: 'breadboard', hole: { row: 29, col: 'L-' } }, to: { kind: 'breadboard', hole: { row: 29, col: 'R-' } }, color: 'black', label: '오른쪽 GND 레일' },
      { id: 'w_rel_vin', from: { kind: 'esp32', pin: 'VIN' }, to: { kind: 'breadboard', hole: { row: 8, col: 'J' } }, color: 'red', label: '릴레이 VCC → VIN (5V 필수!)' },
      { id: 'w_rel_in1', from: { kind: 'esp32', pin: 'D26' }, to: { kind: 'breadboard', hole: { row: 10, col: 'J' } }, color: 'orange', label: 'D26 → 릴레이 IN1' },
      { id: 'w_rel_in2', from: { kind: 'esp32', pin: 'D27' }, to: { kind: 'breadboard', hole: { row: 12, col: 'J' } }, color: 'yellow', label: 'D27 → 릴레이 IN2' },
      { id: 'w_rel_gnd', from: { kind: 'breadboard', hole: { row: 14, col: 'J' } }, to: { kind: 'breadboard', hole: { row: 14, col: 'R-' } }, color: 'black', label: '릴레이 GND' },
      { id: 'w_btn_d14', from: { kind: 'esp32', pin: 'D14' }, to: { kind: 'breadboard', hole: { row: 20, col: 'B' } }, color: 'blue', label: 'D14 → 버튼 위쪽' },
      { id: 'w_btn_gnd', from: { kind: 'breadboard', hole: { row: 22, col: 'H' } }, to: { kind: 'breadboard', hole: { row: 22, col: 'R-' } }, color: 'black', label: '버튼 대각선 → GND' },
    ],
    steps: [
      {
        id: 'ss6_5v',
        title: '1단계: 릴레이 코일 전원 = VIN(5V) 확인!',
        description:
          '[[relay|5V 릴레이 모듈]]은 안쪽 전자석을 움직일 힘이 필요해서 VCC를 반드시 [[vin|VIN(5V)]]에 꽂아요. 제어 핀은 `IN1=D26`, `IN2=D27`에 연결해요.',
        why: '3.3V(3V3)에 꽂으면 상태 불빛만 흐릿하게 들어오고 실제 전자석 스위치가 당겨지지 않을 수 있어요.',
        highlightComponents: ['rel1'],
        highlightPins: ['VIN', 'D26', 'D27'],
        cameraPreset: 'overview',
      },
      {
        id: 'ss6_toggle',
        title: '2단계: 버튼을 눌러 CH1/CH2 전자석 스위치 딸깍 체험!',
        description:
          '아래쪽 **`버튼 누르기`**를 눌러 보세요! 파란 릴레이 모듈 위의 **CH1·CH2 상태 LED**가 켜지며 `VIN → 릴레이 코일 → GND` 전류가 활발해져요.',
        why: '대부분의 2채널 릴레이 모듈은 `LOW`를 줄 때 켜지는 Active LOW 방식이에요. 그래서 setup()에서 먼저 `HIGH`(꺼짐)로 맞춰 둬요.',
        highlightComponents: ['btn1', 'rel1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '⚠ 절대 안전 주의: 키트 릴레이 모듈의 초록 나사 단자에 집 콘센트(220V AC)나 가전제품을 절대 연결하지 마세요!',
      '릴레이 보드의 딸깍 소리와 CH1/CH2 LED만으로도 원리를 충분히 익힐 수 있어요.',
    ],
    safetyNote: '저전압(5V USB)만 사용하는 100% 안전한 실습이에요. 220V 가전 연결만 절대 금지!',
  },

  // --------------------------------------------------------------------------
  // DeskMind AI 09: 09_ai_wifi_led
  // --------------------------------------------------------------------------
  {
    id: '09_ai_wifi_led',
    title: '09. Wi-Fi + LFM3 LED 제어',
    subtitle: '06번 배선 그대로 · 내 PC 로컬 AI가 PWM 밝기 결정',
    category: 'ai',
    programMode: '09_ai_wifi_led',
    hasButton: true,
    aiControls: { light: true },
    summary:
      '06번 버튼+LED 배선 그대로! 새 부품 없이 ESP32가 Wi-Fi로 PC의 로컬 `llama.cpp`(**LFM3-1.7B**)에 말을 걸고, AI가 내려 준 [[tool_calling|Tool Call JSON]]으로 [[pwm|PWM]] 밝기를 조절해요.',
    code: CODE_09_AI_WIFI_LED,
    codeFilename: '09_ai_wifi_led.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 9, col: 'D' },
        cathode: { row: 11, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 11, col: 'C' },
        pinB: { row: 15, col: 'C' },
      },
      {
        id: 'btn1',
        type: 'button',
        label: 'AI 호출 버튼',
        topLeft: { row: 19, col: 'E' },
        topRight: { row: 19, col: 'F' },
        bottomLeft: { row: 21, col: 'E' },
        bottomRight: { row: 21, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 9, col: 'A' } },
        color: 'orange',
        label: 'D26 (PWM) → LED(+)',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND',
      },
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 19, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽',
      },
      {
        id: 'w_btn_gnd',
        from: { kind: 'breadboard', hole: { row: 21, col: 'H' } },
        to: { kind: 'breadboard', hole: { row: 21, col: 'L-' } },
        color: 'black',
        label: '버튼 대각선 → GND',
      },
    ],
    steps: [
      {
        id: 's09_same',
        title: '1단계: 06번과 똑같은 배선, 두뇌만 PC 로컬 AI로!',
        description:
          '하드웨어는 06번과 똑같아요. 버튼을 누르면 ESP32가 내장 Wi-Fi 안테나로 PC의 `deskmind_server.py`에 요청을 보내요.',
        why: 'ESP32가 직접 큰 AI를 돌릴 순 없지만, Wi-Fi로 내 PC의 `llama.cpp`와 연결하면 무료·로컬로 똑똑한 피지컬 AI가 돼요.',
        highlightPins: ['D27', 'D26'],
        cameraPreset: 'overview',
      },
      {
        id: 's09_tool',
        title: '2단계: LFM3가 JSON Tool Call로 밝기(0~255) 지시',
        description:
          '아래쪽 밝기 슬라이더를 움직이거나 버튼을 눌러 보세요! 오른쪽 AI 모니터에 **LFM3**의 [[tool_calling|Tool Call JSON]]이 뜨고, 그 숫자 그대로 LED [[pwm|PWM]] 밝기가 바뀌어요.',
        why: 'AI가 긴 문장이 아니라 정확한 JSON 숫자로 명령을 내리기 때문에 ESP32가 실수 없이 바로 하드웨어를 제어할 수 있어요.',
        highlightComponents: ['led1', 'btn1'],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      '실제 보드에서는 `deskmind/server/deskmind_server.py`와 `D:\\llama\\start-server.bat`을 함께 켜 두면 바로 동작해요.',
      '06번과 배선이 100% 같아서 전선을 하나도 뽑지 않고 바로 피지컬 AI 첫 단계를 시작할 수 있어요!',
    ],
    safetyNote: '220Ω 저항과 INPUT_PULLUP으로 보호된 안전한 회로예요.',
  },

  // --------------------------------------------------------------------------
  // DeskMind AI 10: 10_ai_sensor_router
  // --------------------------------------------------------------------------
  {
    id: '10_ai_sensor_router',
    title: '10. 3종 센서 + Tev1 라우터',
    subtitle: '광센서(D34) · DHT11(D32) · PIR(D33, 5V) + 75% 안전 게이트',
    category: 'ai',
    programMode: '10_ai_sensor_router',
    aiControls: { light: true, dht: true, pir: true },
    summary:
      '광센서([[adc|D34]]), 온습도 센서(`D32`), [[pir|PIR 인체감지 센서]](`D33`, **5V VIN**) 3종 감각 기관을 달아요. 초고속 **Tev1(0.8B)**이 상황을 분류하고 **확신도 75% 이상**일 때만 **LFM3**가 LED를 제어해요!',
    code: CODE_10_AI_SENSOR_ROUTER,
    codeFilename: '10_ai_sensor_router.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 9, col: 'D' },
        cathode: { row: 11, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 11, col: 'C' },
        pinB: { row: 15, col: 'C' },
      },
      {
        id: 'ldr1',
        type: 'ldr',
        label: '광센서 모듈 (LDR)',
        vcc: { row: 3, col: 'G' },
        sig: { row: 5, col: 'G' },
        gnd: { row: 7, col: 'G' },
        orientation: 0,
      },
      {
        id: 'dht1',
        type: 'dht11',
        label: 'DHT11 온습도 센서',
        vcc: { row: 11, col: 'G' },
        data: { row: 13, col: 'G' },
        gnd: { row: 15, col: 'G' },
        orientation: 0,
      },
      {
        id: 'pir1',
        type: 'pir',
        label: 'PIR 인체감지 (5V)',
        vcc: { row: 23, col: 'G' },
        out: { row: 25, col: 'G' },
        gnd: { row: 27, col: 'G' },
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L-' } },
        color: 'black',
        label: '왼쪽 GND 레일',
      },
      {
        id: 'w_3v3_rail',
        from: { kind: 'esp32', pin: '3V3' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L+' } },
        color: 'red',
        label: '왼쪽 3.3V 레일',
      },
      {
        id: 'w_bridge_gnd',
        from: { kind: 'breadboard', hole: { row: 30, col: 'L-' } },
        to: { kind: 'breadboard', hole: { row: 30, col: 'R-' } },
        color: 'black',
        label: '오른쪽 GND 레일 연결',
      },
      {
        id: 'w_bridge_3v3',
        from: { kind: 'breadboard', hole: { row: 30, col: 'L+' } },
        to: { kind: 'breadboard', hole: { row: 30, col: 'R+' } },
        color: 'red',
        label: '오른쪽 3.3V 레일 연결',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 9, col: 'A' } },
        color: 'orange',
        label: 'D26 (PWM) → LED(+)',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND',
      },
      {
        id: 'w_ldr_vcc',
        from: { kind: 'breadboard', hole: { row: 3, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 3, col: 'R+' } },
        color: 'red',
        label: '광센서 VCC → 3V3',
      },
      {
        id: 'w_ldr_sig',
        from: { kind: 'breadboard', hole: { row: 5, col: 'J' } },
        to: { kind: 'esp32', pin: 'D34' },
        color: 'blue',
        label: '광센서 SIG → D34 (ADC1)',
      },
      {
        id: 'w_ldr_gnd',
        from: { kind: 'breadboard', hole: { row: 7, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 7, col: 'R-' } },
        color: 'black',
        label: '광센서 GND',
      },
      {
        id: 'w_dht_vcc',
        from: { kind: 'breadboard', hole: { row: 11, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 11, col: 'R+' } },
        color: 'red',
        label: 'DHT11 VCC → 3V3',
      },
      {
        id: 'w_dht_data',
        from: { kind: 'breadboard', hole: { row: 13, col: 'J' } },
        to: { kind: 'esp32', pin: 'D32' },
        color: 'green',
        label: 'DHT11 DATA → D32',
      },
      {
        id: 'w_dht_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'R-' } },
        color: 'black',
        label: 'DHT11 GND',
      },
      {
        id: 'w_pir_vin',
        from: { kind: 'esp32', pin: 'VIN' },
        to: { kind: 'breadboard', hole: { row: 23, col: 'J' } },
        color: 'orange',
        label: 'PIR VCC → VIN (5V 필수!)',
      },
      {
        id: 'w_pir_out',
        from: { kind: 'breadboard', hole: { row: 25, col: 'J' } },
        to: { kind: 'esp32', pin: 'D33' },
        color: 'yellow',
        label: 'PIR OUT → D33',
      },
      {
        id: 'w_pir_gnd',
        from: { kind: 'breadboard', hole: { row: 27, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 27, col: 'R-' } },
        color: 'black',
        label: 'PIR GND',
      },
    ],
    steps: [
      {
        id: 's10_sensors',
        title: '1단계: 3.3V 센서(LDR·DHT11) vs 5V 센서(PIR) 구분하기',
        description:
          '광센서(`D34`)와 DHT11(`D32`)은 [[vcc_3v3|3V3]] 레일에 꽂고, [[pir|PIR 인체감지 센서]](`D33`)의 VCC만 5V가 나오는 [[vin|VIN]] 핀에 꽂아요.',
        why: '광센서는 Wi-Fi를 켜도 읽히는 [[adc|ADC1]] 핀(`D34`)에 꽂고, PIR은 5V가 필요해 `VIN`에 꽂는 것이 핵심이에요!',
        highlightComponents: ['ldr1', 'dht1', 'pir1'],
        highlightPins: ['D34', 'D32', 'D33', 'VIN'],
        cameraPreset: 'overview',
      },
      {
        id: 's10_gate',
        title: '2단계: Tev1 75% 안전 게이트 직접 테스트하기',
        description:
          '아래쪽 **밝기 슬라이더를 45~55% 애매한 구간**으로 옮겨 보세요! **Tev1**의 확신도가 75% 아래로 내려가면 안전 게이트가 작동을 멈춰 LED가 괜히 깜빡이는 걸 막아 줘요.',
        why: '확실할 때(75% 이상)만 하드웨어를 움직이는 게 피지컬 AI 안전 설계의 기본이에요.',
        highlightComponents: ['led1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '밝기(0~100%), 온도(18~36°C), 움직임 감지 버튼을 바꿔 보며 오른쪽 Tev1 확률 막대 변화를 관찰해 보세요.',
      '편집 모드에서 PIR VCC 선을 VIN 대신 3V3으로 옮겨 보면 시뮬레이터가 5V 필요 경고를 띄워 줘요!',
    ],
    safetyNote: 'PIR의 출력(OUT) 신호는 내부에서 3.3V로 낮춰 나오므로 D33에 바로 연결해도 안전해요.',
  },

  // --------------------------------------------------------------------------
  // DeskMind AI 11: 11_ai_memory_oled
  // --------------------------------------------------------------------------
  {
    id: '11_ai_memory_oled',
    title: '11. OLED + 버저 · LFM3 장기기억',
    subtitle: '0.96" OLED(D21/D22) + 버저(D25) · 닫힌 루프 피드백',
    category: 'ai',
    programMode: '11_ai_memory_oled',
    aiControls: { light: true, dht: true, pir: true },
    summary:
      '10번 회로에 [[oled|0.96" I2C OLED]](`D21/D22`)와 피에조 버저(`D25`)를 추가해요! 이제 **LFM3**가 [[tool_calling|Tool Call]]로 3D 화면 속 OLED에 실시간 표정과 메시지를 띄우고, 온도가 30°C를 넘으면 버저로 알려 줘요.',
    code: CODE_11_AI_MEMORY_OLED,
    codeFilename: '11_ai_memory_oled.ino',
    components: [
      {
        id: 'oled1',
        type: 'oled',
        label: '0.96" I2C OLED',
        gnd: { row: 2, col: 'D' },
        vcc: { row: 3, col: 'D' },
        scl: { row: 4, col: 'D' },
        sda: { row: 5, col: 'D' },
        orientation: 0,
      },
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 9, col: 'D' },
        cathode: { row: 11, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 11, col: 'C' },
        pinB: { row: 15, col: 'C' },
      },
      {
        id: 'buz1',
        type: 'buzzer',
        label: '피에조 버저',
        pos: { row: 24, col: 'D' },
        neg: { row: 26, col: 'D' },
        orientation: 0,
      },
      {
        id: 'ldr1',
        type: 'ldr',
        label: '광센서 모듈 (LDR)',
        vcc: { row: 3, col: 'G' },
        sig: { row: 5, col: 'G' },
        gnd: { row: 7, col: 'G' },
        orientation: 0,
      },
      {
        id: 'dht1',
        type: 'dht11',
        label: 'DHT11 온습도 센서',
        vcc: { row: 11, col: 'G' },
        data: { row: 13, col: 'G' },
        gnd: { row: 15, col: 'G' },
        orientation: 0,
      },
      {
        id: 'pir1',
        type: 'pir',
        label: 'PIR 인체감지 (5V)',
        vcc: { row: 23, col: 'G' },
        out: { row: 25, col: 'G' },
        gnd: { row: 27, col: 'G' },
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L-' } },
        color: 'black',
        label: '왼쪽 GND 레일',
      },
      {
        id: 'w_3v3_rail',
        from: { kind: 'esp32', pin: '3V3' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L+' } },
        color: 'red',
        label: '왼쪽 3.3V 레일',
      },
      {
        id: 'w_bridge_gnd',
        from: { kind: 'breadboard', hole: { row: 30, col: 'L-' } },
        to: { kind: 'breadboard', hole: { row: 30, col: 'R-' } },
        color: 'black',
        label: '오른쪽 GND 레일',
      },
      {
        id: 'w_bridge_3v3',
        from: { kind: 'breadboard', hole: { row: 30, col: 'L+' } },
        to: { kind: 'breadboard', hole: { row: 30, col: 'R+' } },
        color: 'red',
        label: '오른쪽 3.3V 레일',
      },
      {
        id: 'w_oled_gnd',
        from: { kind: 'breadboard', hole: { row: 2, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 2, col: 'L-' } },
        color: 'black',
        label: 'OLED GND',
      },
      {
        id: 'w_oled_vcc',
        from: { kind: 'breadboard', hole: { row: 3, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 3, col: 'L+' } },
        color: 'red',
        label: 'OLED VCC → 3V3',
      },
      {
        id: 'w_oled_scl',
        from: { kind: 'esp32', pin: 'D22' },
        to: { kind: 'breadboard', hole: { row: 4, col: 'A' } },
        color: 'purple',
        label: 'D22 (SCL) → OLED',
      },
      {
        id: 'w_oled_sda',
        from: { kind: 'esp32', pin: 'D21' },
        to: { kind: 'breadboard', hole: { row: 5, col: 'A' } },
        color: 'blue',
        label: 'D21 (SDA) → OLED',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 9, col: 'A' } },
        color: 'orange',
        label: 'D26 (PWM) → LED(+)',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND',
      },
      {
        id: 'w_buz_pos',
        from: { kind: 'esp32', pin: 'D25' },
        to: { kind: 'breadboard', hole: { row: 24, col: 'A' } },
        color: 'green',
        label: 'D25 → 버저(+)',
      },
      {
        id: 'w_buz_neg',
        from: { kind: 'breadboard', hole: { row: 26, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 26, col: 'L-' } },
        color: 'black',
        label: '버저(-) → GND',
      },
      {
        id: 'w_ldr_vcc',
        from: { kind: 'breadboard', hole: { row: 3, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 3, col: 'R+' } },
        color: 'red',
        label: '광센서 VCC → 3V3',
      },
      {
        id: 'w_ldr_sig',
        from: { kind: 'breadboard', hole: { row: 5, col: 'J' } },
        to: { kind: 'esp32', pin: 'D34' },
        color: 'blue',
        label: '광센서 SIG → D34',
      },
      {
        id: 'w_ldr_gnd',
        from: { kind: 'breadboard', hole: { row: 7, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 7, col: 'R-' } },
        color: 'black',
        label: '광센서 GND',
      },
      {
        id: 'w_dht_vcc',
        from: { kind: 'breadboard', hole: { row: 11, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 11, col: 'R+' } },
        color: 'red',
        label: 'DHT11 VCC → 3V3',
      },
      {
        id: 'w_dht_data',
        from: { kind: 'breadboard', hole: { row: 13, col: 'J' } },
        to: { kind: 'esp32', pin: 'D32' },
        color: 'green',
        label: 'DHT11 DATA → D32',
      },
      {
        id: 'w_dht_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'R-' } },
        color: 'black',
        label: 'DHT11 GND',
      },
      {
        id: 'w_pir_vin',
        from: { kind: 'esp32', pin: 'VIN' },
        to: { kind: 'breadboard', hole: { row: 23, col: 'J' } },
        color: 'orange',
        label: 'PIR VCC → VIN (5V)',
      },
      {
        id: 'w_pir_out',
        from: { kind: 'breadboard', hole: { row: 25, col: 'J' } },
        to: { kind: 'esp32', pin: 'D33' },
        color: 'yellow',
        label: 'PIR OUT → D33',
      },
      {
        id: 'w_pir_gnd',
        from: { kind: 'breadboard', hole: { row: 27, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 27, col: 'R-' } },
        color: 'black',
        label: 'PIR GND',
      },
    ],
    steps: [
      {
        id: 's11_oled',
        title: '1단계: 선 2개(D21 SDA, D22 SCL)로 OLED 화면 연결',
        description:
          '[[oled|0.96" OLED]]는 [[i2c|I2C]] 방식을 써서 전원과 데이터 2선(`D21`/`D22`)만으로 128×64 픽셀 표정과 글자를 그려요.',
        why: '3D 화면 속 브레드보드 위쪽 OLED를 확대해 보면 AI 모델 태그와 표정이 실시간으로 바뀌는 걸 볼 수 있어요!',
        highlightComponents: ['oled1'],
        highlightPins: ['D21', 'D22'],
        cameraPreset: 'breadboard',
      },
      {
        id: 's11_buzzer',
        title: '2단계: 온도를 30°C 이상으로 올려 버저 알림 체험',
        description:
          '아래쪽 온도 슬라이더를 **30°C 이상**으로 올려 보세요! OLED 표정이 `(o_o)!`로 바뀌고, `D25`에서 피에조 버저로 전류가 흐르며 음파 링이 퍼져 나가요.',
        why: '시각(OLED·LED)과 청각(버저)이 함께 반응하는 닫힌 루프 피지컬 AI예요.',
        highlightComponents: ['buz1', 'oled1'],
        highlightPins: ['D25'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      'OLED의 VCC는 반드시 3.3V(3V3)에 연결하세요.',
      '온도 슬라이더를 30°C 이상으로 올리거나 움직임을 꺼 보며 OLED 표정이 실시간으로 바뀌는 걸 확인해 보세요!',
    ],
    safetyNote: '모든 3.3V 부품과 5V PIR이 분리된 안전한 전원 배선이에요.',
  },

  // --------------------------------------------------------------------------
  // DeskMind AI 12: 12_ai_multimodal_gemma
  // --------------------------------------------------------------------------
  {
    id: '12_ai_multimodal_gemma',
    title: '12. Gemma 4 멀티모달 비전',
    subtitle: '버튼 길게 누름 → PC 웹캠 + Gemma 4 조언 → OLED/LED',
    category: 'ai',
    programMode: '12_ai_multimodal_gemma',
    hasButton: true,
    aiControls: { longPress: true, vision: true },
    summary:
      '버튼을 **1.5초 이상 길게** 누르면 PC 웹캠으로 책상을 찍어 **Gemma 4 E2B** 멀티모달 AI에게 보여 줘요! 아래쪽 웹캠 시나리오(`집중 중`, `졸고 있음`, `빈 컵`, `어두운 방`)를 바꿔 가며 3D OLED 조언과 LED·버저 반응을 체험해 보세요.',
    code: CODE_12_AI_MULTIMODAL_GEMMA,
    codeFilename: '12_ai_multimodal_gemma.ino',
    components: [
      {
        id: 'oled1',
        type: 'oled',
        label: '0.96" I2C OLED',
        gnd: { row: 2, col: 'D' },
        vcc: { row: 3, col: 'D' },
        scl: { row: 4, col: 'D' },
        sda: { row: 5, col: 'D' },
        orientation: 0,
      },
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 9, col: 'D' },
        cathode: { row: 11, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 11, col: 'C' },
        pinB: { row: 15, col: 'C' },
      },
      {
        id: 'btn1',
        type: 'button',
        label: '비전 호출 버튼',
        topLeft: { row: 19, col: 'E' },
        topRight: { row: 19, col: 'F' },
        bottomLeft: { row: 21, col: 'E' },
        bottomRight: { row: 21, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
      {
        id: 'buz1',
        type: 'buzzer',
        label: '피에조 버저',
        pos: { row: 24, col: 'D' },
        neg: { row: 26, col: 'D' },
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일',
      },
      {
        id: 'w_3v3_rail',
        from: { kind: 'esp32', pin: '3V3' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L+' } },
        color: 'red',
        label: '공통 3.3V 레일',
      },
      {
        id: 'w_oled_gnd',
        from: { kind: 'breadboard', hole: { row: 2, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 2, col: 'L-' } },
        color: 'black',
        label: 'OLED GND',
      },
      {
        id: 'w_oled_vcc',
        from: { kind: 'breadboard', hole: { row: 3, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 3, col: 'L+' } },
        color: 'red',
        label: 'OLED VCC → 3V3',
      },
      {
        id: 'w_oled_scl',
        from: { kind: 'esp32', pin: 'D22' },
        to: { kind: 'breadboard', hole: { row: 4, col: 'A' } },
        color: 'purple',
        label: 'D22 (SCL) → OLED',
      },
      {
        id: 'w_oled_sda',
        from: { kind: 'esp32', pin: 'D21' },
        to: { kind: 'breadboard', hole: { row: 5, col: 'A' } },
        color: 'blue',
        label: 'D21 (SDA) → OLED',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 9, col: 'A' } },
        color: 'orange',
        label: 'D26 (PWM) → LED(+)',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND',
      },
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 19, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽',
      },
      {
        id: 'w_btn_gnd',
        from: { kind: 'breadboard', hole: { row: 21, col: 'H' } },
        to: { kind: 'breadboard', hole: { row: 21, col: 'L-' } },
        color: 'black',
        label: '버튼 대각선 → GND',
      },
      {
        id: 'w_buz_pos',
        from: { kind: 'esp32', pin: 'D25' },
        to: { kind: 'breadboard', hole: { row: 24, col: 'A' } },
        color: 'green',
        label: 'D25 → 버저(+)',
      },
      {
        id: 'w_buz_neg',
        from: { kind: 'breadboard', hole: { row: 26, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 26, col: 'L-' } },
        color: 'black',
        label: '버저(-) → GND',
      },
    ],
    steps: [
      {
        id: 's12_vision',
        title: '1단계: 웹캠 시나리오 바꿔 가며 Gemma 4 반응 보기',
        description:
          '아래쪽 드롭다운에서 **`졸고 있음`**이나 **`빈 컵`**을 골라 보세요! **Gemma 4**가 이미지를 해석해 3D [[oled|OLED]]에 표정과 조언을 띄우고 버저·LED를 함께 제어해요.',
        why: '무거운 멀티모달 모델(Gemma 4)은 상시 돌리지 않고, 사용자가 버튼을 길게 눌렀을 때만 깨워 전기와 PC 자원을 아껴요.',
        highlightComponents: ['oled1', 'btn1', 'buz1'],
        cameraPreset: 'overview',
      },
      {
        id: 's12_short_vs_long',
        title: '2단계: 버튼 짧게(LFM3) vs 길게(Gemma 4) 구분하기',
        description:
          '코드에서 `millis()`로 버튼을 누르고 있던 시간을 재서, 1.5초 미만이면 빠른 **LFM3**, 1.5초 이상이면 깊은 눈 **Gemma 4**를 호출해요.',
        why: '버튼 하나로도 누르는 시간에 따라 2가지 AI 두뇌를 나눠 부를 수 있어요!',
        highlightComponents: ['btn1'],
        highlightPins: ['D27'],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      'PC에 웹캠이 없어도 `DESKMIND_MOCK_VISION=1`로 바로 시나리오 테스트를 할 수 있어요.',
      '웹캠 시나리오를 `졸고 있음`으로 바꾸면 3D 버저에서 음파 링이 퍼지는 것도 볼 수 있어요!',
    ],
    safetyNote: '모든 부품이 3.3V/GND 범위에서 안전하게 연결되어 있어요.',
  },

  // --------------------------------------------------------------------------
  // DeskMind AI 13: 13_ai_deskmind_full
  // --------------------------------------------------------------------------
  {
    id: '13_ai_deskmind_full',
    title: '13. DeskMind 최종 완성 (3-두뇌 풀셋)',
    subtitle: '7종 부품 전체 통합 · Tev1 → LFM3 → Gemma 4 풀 파이프라인',
    category: 'ai',
    programMode: '13_ai_deskmind_full',
    hasButton: true,
    aiControls: { light: true, dht: true, pir: true, longPress: true, vision: true },
    summary:
      'LED, 버튼, 버저, 광센서, DHT11, [[pir|PIR]], [[oled|OLED]] **7종 부품 전체**가 충돌 없는 핀맵으로 한 보드에 모인 최종 완성형이에요! 평상시엔 **Tev1 → LFM3**가 자동으로 책상을 돌보고, 버튼을 길게 누르면 **Gemma 4**가 웹캠으로 책상을 살피는 3-두뇌 피지컬 AI를 완성해 보세요!',
    code: CODE_13_AI_DESKMIND_FULL,
    codeFilename: '13_ai_deskmind_full.ino',
    components: [
      {
        id: 'oled1',
        type: 'oled',
        label: '0.96" I2C OLED',
        gnd: { row: 2, col: 'D' },
        vcc: { row: 3, col: 'D' },
        scl: { row: 4, col: 'D' },
        sda: { row: 5, col: 'D' },
        orientation: 0,
      },
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 9, col: 'D' },
        cathode: { row: 11, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 11, col: 'C' },
        pinB: { row: 15, col: 'C' },
      },
      {
        id: 'btn1',
        type: 'button',
        label: 'AI 호출 버튼',
        topLeft: { row: 19, col: 'E' },
        topRight: { row: 19, col: 'F' },
        bottomLeft: { row: 21, col: 'E' },
        bottomRight: { row: 21, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
      {
        id: 'buz1',
        type: 'buzzer',
        label: '피에조 버저',
        pos: { row: 24, col: 'D' },
        neg: { row: 26, col: 'D' },
        orientation: 0,
      },
      {
        id: 'ldr1',
        type: 'ldr',
        label: '광센서 모듈 (LDR)',
        vcc: { row: 3, col: 'G' },
        sig: { row: 5, col: 'G' },
        gnd: { row: 7, col: 'G' },
        orientation: 0,
      },
      {
        id: 'dht1',
        type: 'dht11',
        label: 'DHT11 온습도 센서',
        vcc: { row: 11, col: 'G' },
        data: { row: 13, col: 'G' },
        gnd: { row: 15, col: 'G' },
        orientation: 0,
      },
      {
        id: 'pir1',
        type: 'pir',
        label: 'PIR 인체감지 (5V)',
        vcc: { row: 23, col: 'G' },
        out: { row: 25, col: 'G' },
        gnd: { row: 27, col: 'G' },
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L-' } },
        color: 'black',
        label: '왼쪽 GND 레일',
      },
      {
        id: 'w_3v3_rail',
        from: { kind: 'esp32', pin: '3V3' },
        to: { kind: 'breadboard', hole: { row: 29, col: 'L+' } },
        color: 'red',
        label: '왼쪽 3.3V 레일',
      },
      {
        id: 'w_bridge_gnd',
        from: { kind: 'breadboard', hole: { row: 30, col: 'L-' } },
        to: { kind: 'breadboard', hole: { row: 30, col: 'R-' } },
        color: 'black',
        label: '오른쪽 GND 레일',
      },
      {
        id: 'w_bridge_3v3',
        from: { kind: 'breadboard', hole: { row: 30, col: 'L+' } },
        to: { kind: 'breadboard', hole: { row: 30, col: 'R+' } },
        color: 'red',
        label: '오른쪽 3.3V 레일',
      },
      {
        id: 'w_oled_gnd',
        from: { kind: 'breadboard', hole: { row: 2, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 2, col: 'L-' } },
        color: 'black',
        label: 'OLED GND',
      },
      {
        id: 'w_oled_vcc',
        from: { kind: 'breadboard', hole: { row: 3, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 3, col: 'L+' } },
        color: 'red',
        label: 'OLED VCC → 3V3',
      },
      {
        id: 'w_oled_scl',
        from: { kind: 'esp32', pin: 'D22' },
        to: { kind: 'breadboard', hole: { row: 4, col: 'A' } },
        color: 'purple',
        label: 'D22 (SCL) → OLED',
      },
      {
        id: 'w_oled_sda',
        from: { kind: 'esp32', pin: 'D21' },
        to: { kind: 'breadboard', hole: { row: 5, col: 'A' } },
        color: 'blue',
        label: 'D21 (SDA) → OLED',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 9, col: 'A' } },
        color: 'orange',
        label: 'D26 (PWM) → LED(+)',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND',
      },
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 19, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽',
      },
      {
        id: 'w_btn_gnd',
        from: { kind: 'breadboard', hole: { row: 21, col: 'H' } },
        to: { kind: 'breadboard', hole: { row: 21, col: 'R-' } },
        color: 'black',
        label: '버튼 대각선 → GND',
      },
      {
        id: 'w_buz_pos',
        from: { kind: 'esp32', pin: 'D25' },
        to: { kind: 'breadboard', hole: { row: 24, col: 'A' } },
        color: 'green',
        label: 'D25 → 버저(+)',
      },
      {
        id: 'w_buz_neg',
        from: { kind: 'breadboard', hole: { row: 26, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 26, col: 'L-' } },
        color: 'black',
        label: '버저(-) → GND',
      },
      {
        id: 'w_ldr_vcc',
        from: { kind: 'breadboard', hole: { row: 3, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 3, col: 'R+' } },
        color: 'red',
        label: '광센서 VCC → 3V3',
      },
      {
        id: 'w_ldr_sig',
        from: { kind: 'breadboard', hole: { row: 5, col: 'J' } },
        to: { kind: 'esp32', pin: 'D34' },
        color: 'blue',
        label: '광센서 SIG → D34',
      },
      {
        id: 'w_ldr_gnd',
        from: { kind: 'breadboard', hole: { row: 7, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 7, col: 'R-' } },
        color: 'black',
        label: '광센서 GND',
      },
      {
        id: 'w_dht_vcc',
        from: { kind: 'breadboard', hole: { row: 11, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 11, col: 'R+' } },
        color: 'red',
        label: 'DHT11 VCC → 3V3',
      },
      {
        id: 'w_dht_data',
        from: { kind: 'breadboard', hole: { row: 13, col: 'J' } },
        to: { kind: 'esp32', pin: 'D32' },
        color: 'green',
        label: 'DHT11 DATA → D32',
      },
      {
        id: 'w_dht_gnd',
        from: { kind: 'breadboard', hole: { row: 15, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 15, col: 'R-' } },
        color: 'black',
        label: 'DHT11 GND',
      },
      {
        id: 'w_pir_vin',
        from: { kind: 'esp32', pin: 'VIN' },
        to: { kind: 'breadboard', hole: { row: 23, col: 'J' } },
        color: 'orange',
        label: 'PIR VCC → VIN (5V)',
      },
      {
        id: 'w_pir_out',
        from: { kind: 'breadboard', hole: { row: 25, col: 'J' } },
        to: { kind: 'esp32', pin: 'D33' },
        color: 'yellow',
        label: 'PIR OUT → D33',
      },
      {
        id: 'w_pir_gnd',
        from: { kind: 'breadboard', hole: { row: 27, col: 'J' } },
        to: { kind: 'breadboard', hole: { row: 27, col: 'R-' } },
        color: 'black',
        label: 'PIR GND',
      },
    ],
    steps: [
      {
        id: 's13_left_right',
        title: '1단계: 왼쪽(출력·조작)과 오른쪽(센서)의 깔끔한 분업',
        description:
          '브레드보드 왼쪽에는 [[oled|OLED]], LED+220Ω, 버튼, 버저를 두고, 오른쪽에는 광센서(`D34`), DHT11(`D32`), [[pir|PIR]](`D33`, 5V)을 배치해 30행 보드에 겹침 없이 전부 꽂혔어요.',
        why: '역할별로 구역을 나누면 부품이 7개로 늘어나도 배선을 한눈에 점검하고 고치기 쉬워요.',
        highlightComponents: ['oled1', 'led1', 'btn1', 'buz1', 'ldr1', 'dht1', 'pir1'],
        cameraPreset: 'overview',
      },
      {
        id: 's13_three_brains',
        title: '2단계: 3-두뇌 협동 체험 (Tev1 → LFM3 → Gemma 4)',
        description:
          '평소엔 밝기·온도·움직임을 **Tev1**이 75% 게이트로 판별해 **LFM3**가 자동 제어하고, 아래쪽 **`길게(Gemma4)`** 버튼을 누르면 **Gemma 4**가 웹캠 장면을 해석해 OLED와 LED에 바로 반영해요!',
        why: '빠른 반사 신경(0.8B) + 정확한 도구 제어(1.7B) + 깊은 시각 이해(E2B)를 조합하면 작은 내 PC 하나로도 진짜 피지컬 AI가 완성돼요.',
        highlightComponents: ['oled1', 'led1', 'buz1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '충돌 없는 완성 핀맵: D26(LED), D27(버튼), D25(버저), D34(광센서), D32(DHT11), D33(PIR·VIN 5V), D21/D22(OLED·3V3).',
      '실제 제작 시 `deskmind/13_ai_deskmind_full/13_ai_deskmind_full.ino`와 `deskmind/server/deskmind_server.py`를 그대로 실행하면 돼요!',
    ],
    safetyNote: '모든 센서의 3.3V/5V(VIN) 전원과 220Ω 보호 저항이 완벽히 맞춰진 최종 완성 회로예요.',
  },

  // --------------------------------------------------------------------------
  // Mistake Lab 1: 버튼 반대쪽 GND 선 빠짐
  // --------------------------------------------------------------------------
  {
    id: 'mistake_no_button_gnd',
    title: '실수 체험 1: 버튼 GND 선 빠짐',
    subtitle: '눌러도 LED가 안 켜지는 가장 흔한 초심자 실수!',
    category: 'mistake',
    programMode: '06_button_led',
    hasButton: true,
    summary:
      '06번 실습에서 버튼 한쪽은 D27에 꽂았는데, **반대쪽 다리의 GND 선을 깜빡한 상태**예요. 버튼을 눌러 보면서 왜 반응이 없는지, 그리고 왜 보드가 고장 나지는 않는지 직접 확인해 보세요.',
    code: CODE_06_BUTTON_LED,
    codeFilename: '06_button_led.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED',
        color: 'red',
        anode: { row: 8, col: 'D' },
        cathode: { row: 10, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 10, col: 'C' },
        pinB: { row: 14, col: 'C' },
      },
      {
        id: 'btn1',
        type: 'button',
        label: '푸시 버튼 (GND 빠짐!)',
        topLeft: { row: 20, col: 'E' },
        topRight: { row: 20, col: 'F' },
        bottomLeft: { row: 22, col: 'E' },
        bottomRight: { row: 22, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 25, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일 연결',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 8, col: 'A' } },
        color: 'orange',
        label: 'D26 → LED 긴 다리(+)',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 14, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND 레일',
      },
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 20, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽 다리',
      },
    ],
    steps: [
      {
        id: 'm1_try',
        title: '1단계: 버튼을 눌러도 아무 일이 안 일어나요',
        description:
          '지금 버튼을 꾹 눌러 보세요! 시리얼 모니터에도 아무 변화가 없고 LED도 꺼진 채로 있어요. 버튼 아래쪽(22번 줄)에 [[gnd|GND]]로 나가는 선이 없기 때문이에요.',
        why: '[[input_pullup|INPUT_PULLUP]]은 버튼을 눌러 전기가 GND로 빠져나가야만 LOW(눌림)로 바뀌어요. 출구가 막혀 있으면 다리를 이어 줘도 물이 흐르지 않아요.',
        highlightComponents: ['btn1'],
        highlightHoles: [
          { row: 22, col: 'F' },
          { row: 22, col: 'H' },
          { row: 22, col: 'L-' },
        ],
        cameraPreset: 'breadboard',
      },
      {
        id: 'm1_fix',
        title: '2단계: 해결 방법 — 자유 배선 모드에서 직접 고쳐 보기',
        description:
          '위쪽 "편집" 탭에서 브레드보드 `H22` 구멍과 왼쪽 파란 레일 `L-22`를 선으로 이어 주면 그 즉시 버튼이 살아나요!',
        why: '선이 하나 빠진 실수는 보드가 타거나 망가지지 않는 100% 안전한 실수예요. 안심하고 고쳐 보세요.',
        highlightHoles: [
          { row: 22, col: 'H' },
          { row: 22, col: 'L-' },
        ],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      '실제 실습에서도 가장 자주 겪는 실수예요. 버튼이 안 먹히면 반대쪽 GND 선과 대각선 다리 위치를 가장 먼저 확인하세요!',
      '편집 모드에서 H22 ↔ L-22 선을 직접 추가해 문제를 해결해 볼 수 있어요.',
    ],
    safetyNote: '전기가 흐르지 않을 뿐, 보드나 부품이 손상될 위험은 전혀 없어요.',
  },

  // --------------------------------------------------------------------------
  // Mistake Lab 2: LED 다리 거꾸로 꽂음
  // --------------------------------------------------------------------------
  {
    id: 'mistake_led_reversed',
    title: '실수 체험 2: LED 다리 거꾸로 꽂음',
    subtitle: '버튼은 눌리는데 LED만 안 켜질 때 (극성 반대)',
    category: 'mistake',
    programMode: '06_button_led',
    hasButton: true,
    summary:
      '버튼 배선은 완벽해서 시리얼 모니터에 `"버튼 눌림"`까지 뜨는데, **LED의 긴 다리(+)와 짧은 다리(-)가 반대로 꽂혀 있어** 불이 켜지지 않는 상황이에요.',
    code: CODE_06_BUTTON_LED,
    codeFilename: '06_button_led.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED (거꾸로 꽂힘!)',
        color: 'red',
        anode: { row: 10, col: 'D' },
        cathode: { row: 8, col: 'D' },
      },
      {
        id: 'res1',
        type: 'resistor',
        label: '220Ω 저항',
        ohms: 220,
        pinA: { row: 10, col: 'C' },
        pinB: { row: 14, col: 'C' },
      },
      {
        id: 'btn1',
        type: 'button',
        label: '푸시 버튼',
        topLeft: { row: 20, col: 'E' },
        topRight: { row: 20, col: 'F' },
        bottomLeft: { row: 22, col: 'E' },
        bottomRight: { row: 22, col: 'F' },
        internalPairAxis: 'horizontal',
        orientation: 0,
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 25, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일 연결',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 8, col: 'A' } },
        color: 'orange',
        label: 'D26 → LED 짧은 다리(-) (반대!)',
      },
      {
        id: 'w_res_gnd',
        from: { kind: 'breadboard', hole: { row: 14, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 14, col: 'L-' } },
        color: 'black',
        label: '220Ω 저항 → GND 레일',
      },
      {
        id: 'w_d27_btn',
        from: { kind: 'esp32', pin: 'D27' },
        to: { kind: 'breadboard', hole: { row: 20, col: 'B' } },
        color: 'yellow',
        label: 'D27 → 버튼 위쪽 다리',
      },
      {
        id: 'w_btn_gnd',
        from: { kind: 'breadboard', hole: { row: 22, col: 'H' } },
        to: { kind: 'breadboard', hole: { row: 22, col: 'L-' } },
        color: 'black',
        label: '버튼 대각선 다리 → GND 레일',
      },
    ],
    steps: [
      {
        id: 'm2_check',
        title: '1단계: 버튼 신호는 정상인데 LED가 묵묵부답이에요',
        description:
          '버튼을 누르면 D27 → 버튼 → GND 파란 신호는 잘 흐르고 시리얼 모니터에도 `"버튼 눌림"`이 찍혀요. 그런데 [[led_polarity|LED]]가 거꾸로 꽂혀 있어 D26에서 나온 전기가 막혀 버려요.',
        why: 'LED는 일방통행 문(다이오드)이라서 반드시 긴 다리(+)에서 짧은 다리(-) 방향으로만 전기가 통과할 수 있어요.',
        highlightComponents: ['led1'],
        cameraPreset: 'breadboard',
      },
      {
        id: 'm2_safe',
        title: '2단계: 반대로 꽂아도 고장 나지 않아요!',
        description:
          '3.3V에서는 LED를 거꾸로 꽂아도 타거나 망가지지 않아요. LED가 안 켜질 때는 겁먹지 말고 다리 방향부터 180도 뒤집어 꽂아 보세요.',
        why: '실제 부품에서는 다리가 긴 쪽이 (+), LED 머리 테두리가 살짝 납작하게 깎인 쪽이 (-)예요.',
        highlightComponents: ['led1'],
        cameraPreset: 'breadboard',
      },
    ],
    notes: [
      'LED는 방향(극성)이 있어요. 반대로 저항은 방향이 없어서 어느 쪽으로 꽂아도 똑같이 작동해요.',
      '시리얼 모니터에 "버튼 눌림"이 뜨는데 LED만 안 켜진다면 10번 중 9번은 LED 극성이 반대예요.',
    ],
    safetyNote: '3.3V에서 LED를 거꾸로 꽂는 것은 안전해요. 방향만 바로 돌리면 바로 켜집니다!',
  },

  // --------------------------------------------------------------------------
  // Mistake Lab 3: 저항 없이 LED 직결 (과전류 경고!)
  // --------------------------------------------------------------------------
  {
    id: 'mistake_no_resistor',
    title: '실수 체험 3: 저항 없이 LED 직결 (주의!)',
    subtitle: '220Ω 저항을 빼면 왜 위험한지 안전하게 체험하기',
    category: 'mistake',
    programMode: '08_pwm_fade',
    summary:
      'LED 짧은 다리(-)와 GND 사이의 **220Ω 저항을 빼고 전선으로 바로 연결한 위험한 상태**예요. 시뮬레이터에서는 안전하게 빨간 경고와 과전류 흐름으로 왜 저항이 꼭 필요한지 눈으로 확인할 수 있어요.',
    code: CODE_08_PWM_FADE,
    codeFilename: '08_pwm_fade.ino',
    components: [
      {
        id: 'led1',
        type: 'led',
        label: '빨간 LED (저항 없음 · 과전류!)',
        color: 'red',
        anode: { row: 8, col: 'D' },
        cathode: { row: 10, col: 'D' },
      },
    ],
    wires: [
      {
        id: 'w_gnd_rail',
        from: { kind: 'esp32', pin: 'GND2' },
        to: { kind: 'breadboard', hole: { row: 25, col: 'L-' } },
        color: 'black',
        label: '공통 GND 레일 연결',
      },
      {
        id: 'w_d26_led',
        from: { kind: 'esp32', pin: 'D26' },
        to: { kind: 'breadboard', hole: { row: 8, col: 'A' } },
        color: 'orange',
        label: 'D26 → LED 긴 다리(+)',
      },
      {
        id: 'w_direct_gnd',
        from: { kind: 'breadboard', hole: { row: 10, col: 'A' } },
        to: { kind: 'breadboard', hole: { row: 10, col: 'L-' } },
        color: 'red',
        label: '위험! 저항 없이 LED(-) → GND 직결',
        description: '전류를 막아 줄 220Ω 저항이 없어 과전류가 쏟아져 흐릅니다!',
      },
    ],
    steps: [
      {
        id: 'm3_why_danger',
        title: '1단계: 브레이크(저항)가 없는 내리막길',
        description:
          '지금 화면에서 빨간색 [[current|과전류]]가 LED로 한꺼번에 쏟아지고 있어요. LED는 켜지는 순간 전기를 막아 주는 힘이 거의 없어 [[resistance|저항]]이 없으면 허용 전류를 훌쩍 넘겨 버려요.',
        why: 'ESP32 핀 하나가 안전하게 낼 수 있는 전류는 약 20~40mA, 일반 LED는 약 20mA예요. 저항 없이 꽂으면 LED가 타거나 ESP32 핀이 영구적으로 고장 날 수 있어요.',
        highlightWires: ['w_direct_gnd'],
        highlightComponents: ['led1'],
        cameraPreset: 'breadboard',
      },
      {
        id: 'm3_solution',
        title: '2단계: 220Ω 저항 하나면 평생 안전!',
        description:
          'LED의 긴 다리(+) 쪽이든 짧은 다리(-) 쪽이든, 회로 길목 어딘가에 [[resistance|220Ω 저항]] 하나만 끼워 넣으면 전류가 약 6mA로 부드럽게 제한되어 LED도 밝고 보드도 안전해요.',
        why: '물 호스를 중간에 살짝 눌러 물줄기를 일정하게 만드는 것과 똑같은 원리예요.',
        highlightComponents: ['led1'],
        cameraPreset: 'overview',
      },
    ],
    notes: [
      '실제 ESP32 보드에서는 절대 저항 없이 LED를 핀에 바로 꽂지 마세요!',
      '220Ω 저항 색띠: 5띠는 빨강·빨강·검정·검정·갈색, 4띠는 빨강·빨강·갈색·금색이에요.',
      '저항은 LED 앞(+)에 꽂아도, 뒤(-)에 꽂아도 전기 브레이크 효과는 100% 똑같아요.',
    ],
    safetyNote: '실제로 이렇게 연결하면 LED가 타거나 ESP32 핀이 손상될 수 있어요. 꼭 220Ω 저항을 함께 쓰세요!',
  },
];

function applyPresetEn(preset: CircuitPreset): CircuitPreset {
  const ov = EN_PRESETS[preset.id];
  if (!ov) return preset;
  return {
    ...preset,
    title: ov.title,
    subtitle: ov.subtitle,
    summary: ov.summary,
    notes: ov.notes,
    safetyNote: ov.safetyNote ?? preset.safetyNote,
    code: ov.code ?? preset.code,
    components: ov.componentLabels
      ? preset.components.map((c) =>
          ov.componentLabels?.[c.id] ? { ...c, label: ov.componentLabels[c.id] } : c
        )
      : preset.components,
    wires: ov.wireLabels
      ? preset.wires.map((w) => {
          const wov = ov.wireLabels?.[w.id];
          if (!wov) return w;
          return {
            ...w,
            label: wov.label,
            ...(wov.description !== undefined ? { description: wov.description } : {}),
          };
        })
      : preset.wires,
    steps: preset.steps.map((s) => {
      const sov = ov.steps[s.id];
      return sov ? { ...s, title: sov.title, description: sov.description, why: sov.why } : s;
    }),
  };
}

export const CIRCUIT_PRESETS: CircuitPreset[] = isEn()
  ? RAW_CIRCUIT_PRESETS.map(applyPresetEn)
  : RAW_CIRCUIT_PRESETS;

export function getPresetById(id: string): CircuitPreset | undefined {
  return CIRCUIT_PRESETS.find((p) => p.id === id);
}

// ============================================================================
// JSON Export / Import Helpers (Reusable Circuit Explainer Format)
// ============================================================================

export function presetToSerialized(preset: CircuitPreset): SerializedCircuit {
  return {
    version: 1,
    title: preset.title,
    subtitle: preset.subtitle,
    programMode: preset.programMode,
    code: preset.code,
    components: structuredClone(preset.components),
    wires: structuredClone(preset.wires),
    notes: [...preset.notes],
  };
}

export function exportCircuitJson(circuit: SerializedCircuit): string {
  return JSON.stringify(circuit, null, 2);
}

const VALID_PROGRAM_MODES = new Set<ProgramMode>([
  '00_blink',
  '01_led_always_on',
  '02_led_output_blink',
  '03_input_floating',
  '04_input_pullup',
  '05_input_pulldown',
  '06_button_led',
  '07_potentiometer',
  '08_pwm_fade',
  's1_light_nightlamp',
  's2_obstacle_alarm',
  's3_pir_motion_light',
  's4_dht11_oled_monitor',
  's5_rgb_mood_lamp',
  's6_relay_smart_switch',
  '09_ai_wifi_led',
  '10_ai_sensor_router',
  '11_ai_memory_oled',
  '12_ai_multimodal_gemma',
  '13_ai_deskmind_full',
  'custom',
]);

/** Maps legacy 4-lesson JSON programMode values to the new 9-step IDs */
const LEGACY_PROGRAM_MODE_MAP: Record<string, ProgramMode> = {
  '01_button_led': '06_button_led',
  '02_potentiometer': '07_potentiometer',
  '03_pwm_fade': '08_pwm_fade',
};

const VALID_COMP_TYPES = new Set([
  'led',
  'resistor',
  'button',
  'potentiometer',
  'ldr',
  'dht11',
  'pir',
  'buzzer',
  'oled',
  'obstacle',
  'rgb_led',
  'relay',
]);

export function importCircuitJson(
  jsonText: string
): { ok: true; circuit: SerializedCircuit } | { ok: false; error: string } {
  const en = isEn();
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      error: en
        ? 'Invalid JSON format. Check for missing braces or quotes.'
        : 'JSON 형식이 올바르지 않아요. 중괄호나 따옴표가 빠지지 않았는지 확인해 주세요.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      error: en ? 'Not a valid circuit JSON object.' : '올바른 회로 JSON 객체가 아니에요.',
    };
  }

  const obj = parsed as Record<string, unknown>;

  if (obj.version !== 1) {
    return {
      ok: false,
      error: en
        ? 'Unsupported circuit file version (only version: 1 is supported).'
        : '지원하지 않는 회로 파일 버전이에요. (version: 1 형식만 불러올 수 있어요)',
    };
  }

  if (typeof obj.title !== 'string' || obj.title.trim().length === 0) {
    return {
      ok: false,
      error: en ? 'Circuit title is missing.' : '회로 제목(title)이 비어 있어요.',
    };
  }

  let programMode: ProgramMode = 'custom';
  if (typeof obj.programMode === 'string') {
    if (VALID_PROGRAM_MODES.has(obj.programMode as ProgramMode)) {
      programMode = obj.programMode as ProgramMode;
    } else if (obj.programMode in LEGACY_PROGRAM_MODE_MAP) {
      programMode = LEGACY_PROGRAM_MODE_MAP[obj.programMode];
    }
  }

  if (!Array.isArray(obj.components)) {
    return {
      ok: false,
      error: en ? 'components must be an array.' : '부품 목록(components)은 배열이어야 해요.',
    };
  }

  if (!Array.isArray(obj.wires)) {
    return {
      ok: false,
      error: en ? 'wires must be an array.' : '전선 목록(wires)은 배열이어야 해요.',
    };
  }

  for (const c of obj.components) {
    if (
      !c ||
      typeof c !== 'object' ||
      typeof (c as CircuitComponent).id !== 'string' ||
      !VALID_COMP_TYPES.has((c as CircuitComponent).type)
    ) {
      return {
        ok: false,
        error: en
          ? 'Unknown component format found in components.'
          : '부품 목록에 알 수 없는 형식의 부품이 들어 있어요.',
      };
    }
  }

  for (const w of obj.wires) {
    if (
      !w ||
      typeof w !== 'object' ||
      typeof (w as WireDef).id !== 'string' ||
      !(w as WireDef).from ||
      !(w as WireDef).to
    ) {
      return {
        ok: false,
        error: en
          ? 'A wire entry is missing from/to endpoints.'
          : '전선 목록에 from/to 정보가 빠진 항목이 있어요.',
      };
    }
  }

  const circuit: SerializedCircuit = {
    version: 1,
    title: obj.title.trim(),
    subtitle:
      typeof obj.subtitle === 'string'
        ? obj.subtitle
        : en
          ? 'Imported User Circuit'
          : '불러온 사용자 회로',
    programMode,
    code: typeof obj.code === 'string' ? obj.code : '',
    components: obj.components as CircuitComponent[],
    wires: obj.wires as WireDef[],
    notes: Array.isArray(obj.notes)
      ? obj.notes.filter((n): n is string => typeof n === 'string')
      : [],
  };

  return { ok: true, circuit };
}
