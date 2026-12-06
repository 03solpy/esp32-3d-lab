// 05. INPUT_PULLDOWN + 버튼으로 HIGH 만들기 — 아래쪽 용수철과 비교하기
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
}
