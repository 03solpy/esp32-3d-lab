// 09. DeskMind 첫걸음 — Wi-Fi + 로컬 AI(LFM3)로 LED 밝기 제어하기
// 배선은 06_button_led와 100% 똑같다! 새 부품 없이 Wi-Fi로 PC의 로컬 AI 서버와 대화한다.
//
// 배선 (06번 그대로!)
//   ESP32 D26 → LED 긴 다리(+) / 짧은 다리(-) → 220Ω 저항 → GND
//   ESP32 D27 → 푸시 버튼 한쪽 / 대각선 반대쪽 → GND
//
// 동작 원리
//   버튼을 짧게 누르면 ESP32가 Wi-Fi로 PC 서버(deskmind_server.py → llama.cpp LFM3)에
//   JSON 요청을 보내고, AI가 돌려준 Tool Call의 pwm_duty(0~255) 값으로 LED 밝기를 바꾼다!

#include <WiFi.h>
#include <HTTPClient.h>

const char* WIFI_SSID  = "내_와이파이_이름";
const char* WIFI_PASS  = "내_와이파이_비밀번호";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUTTON_PIN = 27;

int currentDuty = 0;

// 응답 JSON에서 숫자 필드(예: "pwm_duty":180)만 가볍게 꺼내는 도우미
int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\"") + key + "\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

void askLocalAi(const char* buttonEvent) {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  String payload = String("{\"stage\":\"09_ai_wifi_led\",\"button_event\":\"") + buttonEvent + "\"}";
  int code = http.POST(payload);
  if (code == 200) {
    String resp = http.getString();
    currentDuty = constrain(extractJsonInt(resp, "pwm_duty", currentDuty), 0, 255);
    ledcWrite(LED_PIN, currentDuty);
    Serial.printf("[LFM3 응답] PWM=%d/255\n", currentDuty);
  } else {
    Serial.printf("[통신 오류] HTTP %d — deskmind_server.py가 켜져 있는지 확인하세요\n", code);
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  ledcAttach(LED_PIN, 5000, 8);  // 5000Hz, 8비트(0~255)

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Wi-Fi 연결 중");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println("\n09. DeskMind Wi-Fi 연결 완료! 버튼을 눌러 LFM3에게 LED 제어를 맡겨 보세요.");
}

void loop() {
  static bool lastPressed = false;
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !lastPressed) {
    Serial.println("버튼 눌림 → 로컬 AI(LFM3)에 요청 전송!");
    askLocalAi("short");
    delay(200);  // 채터링 방지
  }
  lastPressed = pressed;
  delay(20);
}
