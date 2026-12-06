// 07. 가변저항으로 아날로그 값 읽기 (ADC) — 0과 1 사이의 중간 값 읽기
// 버튼은 0 아니면 1만 알려 주지만, 가변저항 손잡이를 돌리면 0~4095 사이의 부드러운 숫자가 나온다.
// 툴 → 시리얼 플로터를 열면 숫자가 실시간 그래프로 그려지는 것도 볼 수 있다!
//
// 배선 (가변저항 다리 3개, 손잡이를 내 쪽으로 두고 왼쪽부터)
//   왼쪽 다리   → ESP32 3V3   (주의: 5V인 VIN에는 꽂지 마세요!)
//   가운데 다리 → ESP32 D34   (ADC1 입력 전용 핀)
//   오른쪽 다리 → ESP32 GND
//
// 왜 D34를 쓸까?
//   GPIO 34는 ADC1 핀이라 나중에 Wi-Fi를 켜도 아날로그 값을 끊김 없이 읽을 수 있다.
//   (ADC2 핀인 4, 12~15, 25~27번은 Wi-Fi가 켜지면 아날로그 값을 못 읽는다.)
//   왼쪽과 오른쪽 다리를 바꿔 꽂아도 고장 나지 않고, 손잡이를 돌리는 방향만 반대가 된다.

const int POT_PIN = 34;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 12비트 → 0~4095 숫자로 잘게 나누어 읽기
  Serial.println("07. 가변저항 아날로그 읽기 시작!");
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
