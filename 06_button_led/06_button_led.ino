// 06. 버튼으로 LED 켜기 — 02번(OUTPUT) + 04번(INPUT_PULLUP) 합치기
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
}
