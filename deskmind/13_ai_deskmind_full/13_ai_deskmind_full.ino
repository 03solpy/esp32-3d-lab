// 13. DeskMind 최종 완성 — 7종 부품 + Tev1 → LFM3 → Gemma 4 3-두뇌 풀 파이프라인
// 모든 센서와 출력 부품이 하나의 보드에서 충돌 없이 협동하는 완성형 책상 AI 비서!
//
// 최종 핀맵 (DOIT ESP32 DEVKIT V1, 30핀)
//   LED + 220Ω → D26 / GND         | 푸시 버튼 → D27 / GND (짧게:LFM3, 1.5초 길게:Gemma4)
//   피에조 버저 → D25 / GND         | 광센서(LDR) → 3V3 / D34(ADC1) / GND
//   온습도(DHT11) → 3V3 / D32 / GND | 인체감지(PIR) → VIN(5V!) / D33 / GND
//   0.96" OLED → GND / 3V3 / SCL=D22 / SDA=D21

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
const int BUTTON_PIN = 27;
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
  display.setCursor(12, 16);
  display.println(face);
  display.setTextSize(1);
  display.setCursor(0, 42);
  display.println(l1);
  display.setCursor(0, 54);
  display.println(l2);
  display.display();
}

void syncWithDeskMind(const char* buttonEvent) {
  if (WiFi.status() != WL_CONNECTED) return;

  int lightRaw = analogRead(LDR_PIN);
  int lightPct = map(lightRaw, 0, 4095, 0, 100);
  float tempC  = dht.readTemperature();
  float humPct = dht.readHumidity();
  if (isnan(tempC)) tempC = 24.0;
  if (isnan(humPct)) humPct = 50.0;
  bool motion = (digitalRead(PIR_PIN) == HIGH);

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  String payload =
    String("{\"stage\":\"13_ai_deskmind_full\",\"light_raw\":") + lightRaw +
    ",\"light_pct\":" + lightPct +
    ",\"temp_c\":" + String(tempC, 1) +
    ",\"humidity_pct\":" + String(humPct, 0) +
    ",\"motion\":" + (motion ? "true" : "false") +
    ",\"button_event\":\"" + buttonEvent + "\"}";

  if (http.POST(payload) == 200) {
    String resp = http.getString();
    int duty = constrain(extractJsonInt(resp, "pwm_duty", 0), 0, 255);
    int buzMs = constrain(extractJsonInt(resp, "buzzer_ms", 0), 0, 1200);
    ledcWrite(LED_PIN, duty);
    if (buzMs > 0) tone(BUZZER_PIN, 1900, buzMs);

    String tag = extractJsonStr(resp, "oled_model_tag", "LFM3");
    String face = extractJsonStr(resp, "oled_face", "(^_^)");
    String l1 = extractJsonStr(resp, "oled_line1", "DeskMind");
    String l2 = extractJsonStr(resp, "oled_line2", "All systems OK");
    drawOled(tag, face, l1, l2);
    Serial.printf("[%s] PWM=%d BUZ=%dms | %s / %s\n", tag.c_str(), duty, buzMs, l1.c_str(), l2.c_str());
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(PIR_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  ledcAttach(LED_PIN, 5000, 8);
  dht.begin();

  Wire.begin(21, 22);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  drawOled("BOOT", "(^_^)", "DeskMind Full AI", "Connecting Wi-Fi...");

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  drawOled("READY", "(^o^)", "3-Brain Online", "Tev1+LFM3+Gemma4");
}

void loop() {
  static unsigned long lastPoll = 0;
  static unsigned long pressedAt = 0;
  static bool wasPressed = false;
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !wasPressed) {
    pressedAt = millis();
  } else if (!pressed && wasPressed) {
    unsigned long heldMs = millis() - pressedAt;
    if (heldMs >= 1500) {
      drawOled("GEMMA4", "(o_o)", "Checking desk...", "Webcam + Vision");
      syncWithDeskMind("long");
    } else if (heldMs >= 40) {
      syncWithDeskMind("short");
    }
    lastPoll = millis();
  }
  wasPressed = pressed;

  if (millis() - lastPoll >= 3000) {
    lastPoll = millis();
    syncWithDeskMind("none");
  }
  delay(20);
}
