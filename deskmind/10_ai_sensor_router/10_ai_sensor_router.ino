// 10. DeskMind 감각 기관 + Tev1 초고속 라우터 (광센서 · DHT11 · PIR)
// 이제 ESP32에 눈(광센서), 피부(DHT11 온습도), 동작 감지(PIR)를 달아 책상 상태를 읽는다!
//
// 배선 (충돌 없는 최종 핀맵)
//   LED + 220Ω → D26 / GND
//   광센서(LDR) → VCC=3V3, SIG(AO)=D34(ADC1, Wi-Fi 안전!), GND=GND
//   온습도(DHT11) → VCC=3V3, DATA=D32, GND=GND
//   인체감지(PIR) → VCC=VIN(5V 필수!), OUT=D33(3.3V 신호), GND=GND
//
// 핵심 개념
//   Tev1(0.8B)이 센서 값을 빠르게 분류하고, 확신도가 75% 이상(안전 게이트)일 때만
//   LFM3가 LED 밝기를 바꾼다. (라이브러리: Adafruit "DHT sensor library" 설치 필요)

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN = 26;
const int LDR_PIN = 34;   // ADC1: Wi-Fi를 켜도 정상 읽기!
const int DHT_PIN = 32;
const int PIR_PIN = 33;

DHT dht(DHT_PIN, DHT11);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\"") + key + "\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 0~4095
  pinMode(PIR_PIN, INPUT);
  ledcAttach(LED_PIN, 5000, 8);
  dht.begin();

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println("10. DeskMind 3종 센서 + Tev1 라우터 시작!");
}

void loop() {
  int lightRaw = analogRead(LDR_PIN);
  int lightPct = map(lightRaw, 0, 4095, 0, 100);
  float tempC  = dht.readTemperature();
  float humPct = dht.readHumidity();
  if (isnan(tempC)) tempC = 24.0;
  if (isnan(humPct)) humPct = 50.0;
  bool motion = (digitalRead(PIR_PIN) == HIGH);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(SERVER_URL);
    http.addHeader("Content-Type", "application/json");
    String payload =
      String("{\"stage\":\"10_ai_sensor_router\",\"light_raw\":") + lightRaw +
      ",\"light_pct\":" + lightPct +
      ",\"temp_c\":" + String(tempC, 1) +
      ",\"humidity_pct\":" + String(humPct, 0) +
      ",\"motion\":" + (motion ? "true" : "false") + "}";

    if (http.POST(payload) == 200) {
      String resp = http.getString();
      int duty = constrain(extractJsonInt(resp, "pwm_duty", 0), 0, 255);
      ledcWrite(LED_PIN, duty);
      Serial.printf("[센서] 밝기:%d%% 온도:%.1fC 움직임:%d → PWM:%d\n", lightPct, tempC, motion, duty);
    }
    http.end();
  }
  delay(2000);  // DHT11은 2초 간격으로 읽는 것이 가장 안정적
}
