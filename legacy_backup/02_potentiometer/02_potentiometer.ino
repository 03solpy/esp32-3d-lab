// 02. 가변저항 값 읽기 — 매뉴얼 Project 2와 같은 내용
// 손잡이를 돌리면 0~4095 사이 값과 전압(mV)이 시리얼 모니터에 찍힌다.
// 툴 → 시리얼 플로터를 열면 그래프로도 볼 수 있다.
//
// 배선 (가변저항 다리 3개, 손잡이를 내 쪽으로 두고 왼쪽부터)
//   왼쪽 다리 → 3.3V
//   가운데 다리 → GPIO 34
//   오른쪽 다리 → GND
//
// GPIO 34는 ADC1 핀이라 나중에 Wi-Fi를 켜도 계속 읽을 수 있다.
// (ADC2 핀인 4, 12~15, 25~27번은 Wi-Fi가 켜지면 아날로그 값을 못 읽는다.)
// 광센서 모듈도 AO 핀을 여기에 꽂으면 같은 코드로 읽힌다.

const int POT_PIN = 34;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 0~4095
}

void loop() {
  int raw = analogRead(POT_PIN);
  int mv = analogReadMilliVolts(POT_PIN);

  Serial.print("값:");
  Serial.print(raw);
  Serial.print("\t전압(mV):");
  Serial.println(mv);
  delay(100);
}
