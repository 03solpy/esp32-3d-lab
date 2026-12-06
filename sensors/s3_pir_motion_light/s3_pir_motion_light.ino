// S3. PIR 현관 자동 센서등 & 도-미-솔 웰컴 차임벨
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
}
