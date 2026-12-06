// S6. 5V 2채널 릴레이 스마트 스위치 — 전자석 스위치 원리 안전 체험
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
    Serial.printf("딸깍! 릴레이 상태 → CH1:%s | CH2:%s\n", ch1On ? "ON" : "OFF", ch2On ? "ON" : "OFF");
    delay(180);  // 채터링 방지
  }
  lastPressed = pressed;
  delay(20);
}
