// S1. 광센서 자동 무드등 — 어두워지면 노란 LED가 자동으로 켜져요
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
}
