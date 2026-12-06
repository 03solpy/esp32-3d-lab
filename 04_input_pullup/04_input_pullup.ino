// 04. INPUT_PULLUP + 푸시 버튼 단독 실습 — 위쪽 용수철로 흔들림 잡기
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
}
