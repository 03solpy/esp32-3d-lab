// 03. LED 밝기 서서히 바꾸기 (PWM) — 매뉴얼 Project 3과 같은 내용
// LED가 숨 쉬듯 밝아졌다 어두워지기를 반복한다.
//
// 배선: 01번과 같다 (LED + → GPIO 26, LED - → 220Ω → GND)
//
// 주의: 매뉴얼 코드는 ledcSetup()과 ledcAttachPin()을 쓰는데,
// 지금 설치된 ESP32 보드 패키지(3.x 이후)에서는 이 두 함수가 없어 컴파일 에러가 난다.
// 대신 ledcAttach(핀, 주파수, 해상도)로 한 번에 설정하고 ledcWrite(핀, 값)으로 밝기를 준다.

const int LED_PIN = 26;
const int FREQ = 5000;       // 5000Hz면 LED가 깜빡이는 게 눈에 안 보인다
const int RESOLUTION = 8;    // 8비트 → 밝기 0~255

void setup() {
  ledcAttach(LED_PIN, FREQ, RESOLUTION);
}

void loop() {
  for (int duty = 0; duty <= 255; duty++) {   // 점점 밝게
    ledcWrite(LED_PIN, duty);
    delay(8);
  }
  for (int duty = 255; duty >= 0; duty--) {   // 점점 어둡게
    ledcWrite(LED_PIN, duty);
    delay(8);
  }
}
