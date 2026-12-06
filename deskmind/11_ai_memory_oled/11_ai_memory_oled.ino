// 11. DeskMind 표정과 목소리 — OLED 디스플레이 + 버저 + LFM3 장기기억 닫힌 루프
// 이제 AI가 조용히 LED만 켜는 게 아니라, OLED에 표정·메시지를 띄우고 버저로 알려 준다!
//
// 추가 배선 (10번 회로에 OLED + 버저 추가)
//   0.96" I2C OLED → GND=GND, VCC=3V3, SCL=D22, SDA=D21  (주소 0x3C)
//   피에조 버저     → (+)=D25, (-)=GND
//
// 필요 라이브러리: Adafruit GFX Library, Adafruit SSD1306, DHT sensor library

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUZZER_PIN = 25;
const int LDR_PIN    = 34;
const int DHT_PIN    = 32;
const int PIR_PIN    = 33;

Adafruit_SSD1306 display(128, 64, &Wire, -1);
DHT dht(DHT_PIN, DHT11);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\"") + key + "\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

String extractJsonStr(const String& body, const char* key, const char* fallback) {
  String pattern = String("\"") + key + "\":\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int start = idx + pattern.length();
  int end = body.indexOf("\"", start);
  return (end > start) ? body.substring(start, end) : fallback;
}

void drawOled(const String& tag, const String& face, const String& l1, const String& l2) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("[" + tag + "]");
  display.setTextSize(2);
  display.setCursor(16, 16);
  display.println(face);
  display.setTextSize(1);
  display.setCursor(0, 42);
  display.println(l1);
  display.setCursor(0, 54);
  display.println(l2);
  display.display();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  ledcAttach(LED_PIN, 5000, 8);
  dht.begin();

  Wire.begin(21, 22);  // SDA=D21, SCL=D22
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  drawOled("BOOT", "(^_^)", "DeskMind Stage 11", "Wi-Fi connecting...");

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  drawOled("READY", "(^_^)", "LFM3 Memory Loop", "Sensors active!");
}

void loop() {
  int lightPct = map(analogRead(LDR_PIN), 0, 4095, 0, 100);
  float tempC  = dht.readTemperature();
  if (isnan(tempC)) tempC = 24.0;
  bool motion = (digitalRead(PIR_PIN) == HIGH);

  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(SERVER_URL);
    http.addHeader("Content-Type", "application/json");
    String payload =
      String("{\"stage\":\"11_ai_memory_oled\",\"light_pct\":") + lightPct +
      ",\"temp_c\":" + String(tempC, 1) +
      ",\"motion\":" + (motion ? "true" : "false") + "}";

    if (http.POST(payload) == 200) {
      String resp = http.getString();
      int duty = constrain(extractJsonInt(resp, "pwm_duty", 0), 0, 255);
      int buzMs = constrain(extractJsonInt(resp, "buzzer_ms", 0), 0, 1000);
      ledcWrite(LED_PIN, duty);
      if (buzMs > 0) tone(BUZZER_PIN, 1800, buzMs);

      drawOled(
        extractJsonStr(resp, "oled_model_tag", "LFM3"),
        extractJsonStr(resp, "oled_face", "(^_^)"),
        extractJsonStr(resp, "oled_line1", "Desk OK"),
        extractJsonStr(resp, "oled_line2", "Memory active")
      );
    }
    http.end();
  }
  delay(2500);
}
