// 12. DeskMind 멀티모달 비전 — 버튼 길게 눌러 Gemma 4에게 책상 보여 주기
// 버튼을 1.5초 이상 길게 누르면 PC 서버가 웹캠 사진을 찍어 Gemma 4 E2B에게 물어보고,
// 그 조언과 밝기 설정을 OLED 화면과 LED로 바로 돌려준다!
//
// 배선
//   LED + 220Ω → D26 / GND
//   푸시 버튼  → D27 / GND  (짧게: LFM3 즉시 제어, 1.5초 이상 길게: Gemma 4 비전 호출!)
//   피에조 버저 → D25 / GND
//   0.96" OLED → GND / 3V3 / SCL=D22 / SDA=D21

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUTTON_PIN = 27;
const int BUZZER_PIN = 25;

Adafruit_SSD1306 display(128, 64, &Wire, -1);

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

void sendButtonEvent(const char* evt) {
  if (WiFi.status() != WL_CONNECTED) return;
  drawOled("THINK", "(o_o)", String("Calling ") + evt, "Please wait...");

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  String payload = String("{\"stage\":\"12_ai_multimodal_gemma\",\"button_event\":\"") + evt + "\"}";

  if (http.POST(payload) == 200) {
    String resp = http.getString();
    int duty = constrain(extractJsonInt(resp, "pwm_duty", 160), 0, 255);
    int buzMs = constrain(extractJsonInt(resp, "buzzer_ms", 0), 0, 1000);
    ledcWrite(LED_PIN, duty);
    if (buzMs > 0) tone(BUZZER_PIN, 2000, buzMs);

    drawOled(
      extractJsonStr(resp, "oled_model_tag", "GEMMA4"),
      extractJsonStr(resp, "oled_face", "(^o^)"),
      extractJsonStr(resp, "oled_line1", "Vision OK"),
      extractJsonStr(resp, "oled_line2", "Have a good day")
    );
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  ledcAttach(LED_PIN, 5000, 8);

  Wire.begin(21, 22);
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  drawOled("BOOT", "(^_^)", "Stage 12: Gemma4", "Wi-Fi connecting...");

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  drawOled("READY", "(^_^)", "Hold Btn 1.5s", "-> Gemma4 Vision");
}

void loop() {
  static unsigned long pressedAt = 0;
  static bool wasPressed = false;
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !wasPressed) {
    pressedAt = millis();
  } else if (!pressed && wasPressed) {
    unsigned long heldMs = millis() - pressedAt;
    if (heldMs >= 1500) {
      Serial.println("버튼 길게 누름(1.5초+) → Gemma 4 멀티모달 비전 호출!");
      sendButtonEvent("long");
    } else if (heldMs >= 40) {
      Serial.println("버튼 짧게 누름 → LFM3 즉시 제어!");
      sendButtonEvent("short");
    }
  }
  wasPressed = pressed;
  delay(20);
}
