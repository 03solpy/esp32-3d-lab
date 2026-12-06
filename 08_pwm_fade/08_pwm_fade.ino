// 08. PWM으로 LED 밝기 서서히 조절하기 — 숨 쉬는 불빛 만들기
// 배선은 02번과 100% 똑같다! 코드만 바꿔서 LED가 숨 쉬듯 밝아졌다 어두워지게 만든다.
//
// 배선 (02번과 동일)
//   ESP32 D26 → LED 긴 다리(+)
//               LED 짧은 다리(-) → 220Ω 저항 → ESP32 GND
//
// 원리 한눈에 보기
//   디지털 핀은 원래 켜기(3.3V)와 끄기(0V) 두 가지밖에 못 하지만,
//   1초에 5,000번(5000Hz)씩 엄청나게 빠르게 껐다 켜면서 '켜져 있는 시간 비율(0~255)'을 바꾸면
//   우리 눈에는 LED가 부드럽게 밝아졌다 어두워지는 것처럼 보인다.
//
// 주의: 옛 매뉴얼의 ledcSetup()과 ledcAttachPin()은 ESP32 보드 패키지 3.x에서 사라졌다.
//       지금처럼 ledcAttach(핀, 주파수, 해상도)와 ledcWrite(핀, 값)을 쓰면 에러 없이 동작한다.

const int LED_PIN = 26;
const int FREQ = 5000;       // 5000Hz면 깜빡임이 눈에 전혀 보이지 않는다
const int RESOLUTION = 8;    // 8비트 → 밝기 단계 0~255

void setup() {
  ledcAttach(LED_PIN, FREQ, RESOLUTION);
  Serial.begin(115200);
  Serial.println("08. PWM LED 숨쉬기 밝기 조절 시작!");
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
