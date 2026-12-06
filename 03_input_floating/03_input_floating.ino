// 03. 그냥 INPUT과 플로팅(Floating) 체험 — 왜 풀업/풀다운이 필요할까?
// 부품은 아무것도 쓰지 않고, 점퍼선 딱 1개만 D27 핀에 꽂아 본다.
//
// 배선
//   ESP32 D27 → 점퍼선 1개 (반대쪽 끝은 허공에 두거나 빈 브레드보드 구멍에 꽂아 두기)
//
// 직접 해 보기 (시리얼 모니터 115200 열기!)
//   1) 선 끝을 허공에 두거나 손가락을 가까이 대 보세요:
//      아무것도 안 눌렀는데 0과 1이 제멋대로 마구 흔들린다!
//      전선이 안테나처럼 주변 정전기·전파를 주워 먹기 때문인데, 이를 '플로팅(붕 뜸)'이라 부른다.
//   2) 이제 그 선 끝을 ESP32의 3V3 핀에 살짝 대 보세요 → 1 (HIGH)로 딱 고정!
//   3) 이번엔 ESP32의 GND 핀에 살짝 대 보세요 → 0 (LOW)로 딱 고정!
//
// 다음 단계(04, 05번)에서 이 흔들림을 보드 안쪽 용수철(PULLUP/PULLDOWN)로 깔끔하게 잡는다.

const int PROBE_PIN = 27;

void setup() {
  pinMode(PROBE_PIN, INPUT);  // 풀업·풀다운 없이 순수 INPUT만 켜 둔 상태
  Serial.begin(115200);
  Serial.println("03. INPUT 플로팅 체험 시작!");
  Serial.println("D27 선 끝을 허공 / 3V3 / GND에 번갈아 대며 숫자를 보세요.");
}

void loop() {
  int val = digitalRead(PROBE_PIN);  // 1이면 HIGH(3.3V 쪽), 0이면 LOW(0V 쪽)

  Serial.print("D27 읽은 값: ");
  Serial.print(val);
  Serial.println(val == HIGH ? " (HIGH)" : " (LOW)");

  delay(200);
}
