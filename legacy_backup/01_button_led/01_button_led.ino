// 01. 버튼으로 LED 켜기 — 매뉴얼 Project 1과 같은 내용
// 버튼을 누르고 있는 동안만 LED가 켜진다.
//
// 배선
//   LED 긴 다리(+) → GPIO 26
//   LED 짧은 다리(-) → 220Ω 저항 → GND
//   버튼 한쪽 다리 → GPIO 27, 대각선 반대쪽 다리 → GND
//
// INPUT_PULLUP을 쓰면 ESP32 안쪽 저항이 핀을 HIGH로 당겨 준다.
// 그래서 버튼용 저항이 따로 필요 없고, 누르면 LOW, 떼면 HIGH가 된다.

const int LED_PIN = 26;
const int BUTTON_PIN = 27;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(115200);
}

void loop() {
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);
  digitalWrite(LED_PIN, pressed ? HIGH : LOW);

  // 상태가 바뀔 때만 한 줄씩 출력한다.
  static bool lastPressed = false;
  if (pressed != lastPressed) {
    Serial.println(pressed ? "버튼 눌림" : "버튼 뗌");
    lastPressed = pressed;
  }
  delay(10);
}
