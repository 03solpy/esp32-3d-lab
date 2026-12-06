// S2. 적외선 장애물 근접 경보기 — 손이나 물체가 다가오면 빨간 LED + 액티브 버저!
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
}
