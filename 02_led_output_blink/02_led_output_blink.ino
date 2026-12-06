// 02. OUTPUT 핀(D26)으로 외부 LED 깜빡이기 — 전기를 내보내는 수도꼭지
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
}
