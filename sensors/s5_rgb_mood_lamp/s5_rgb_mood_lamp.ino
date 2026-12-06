// S5. 가변저항으로 색을 바꾸는 4핀 RGB LED 무지개 무드등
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
  Serial.printf("손잡이:%d (Hue %d°) → R:%d G:%d B:%d\n", raw, hue, r, g, b);
  delay(80);
}
