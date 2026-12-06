// S4. DHT11 + 0.96" I2C OLED 실시간 책상 온습도계 대시보드
// 하늘색 DHT11 센서로 온도와 습도를 읽고, 선 2개(I2C)로 작은 OLED 화면에 띄운다!
//
// 배선 (모두 3.3V 전원!)
//   DHT11 온습도 센서 : VCC → 3V3, DATA → D32, GND → GND
//   0.96" I2C OLED   : GND → GND, VCC → 3V3, SCL → D22, SDA → D21 (I2C 주소 0x3C)
//
// 필요 라이브러리 (Arduino IDE 라이브러리 매니저에서 설치)
//   - "DHT sensor library" (Adafruit)
//   - "Adafruit SSD1306" + "Adafruit GFX Library"

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

const int DHT_PIN = 32;

DHT dht(DHT_PIN, DHT11);
Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  Serial.begin(115200);
  dht.begin();
  Wire.begin(21, 22);  // SDA = D21, SCL = D22
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("S4. Desk Weather");
  display.display();
  Serial.println("S4. DHT11 + OLED 실시간 온습도계 시작!");
}

void loop() {
  float tempC = dht.readTemperature();
  float humPct = dht.readHumidity();

  if (isnan(tempC) || isnan(humPct)) {
    Serial.println("읽기 실패: DHT11 배선(3V3/D32/GND)을 확인하세요");
    delay(2000);
    return;
  }

  String statusText = (tempC >= 30.0) ? "Warm! Ventilate" : (tempC <= 20.0 ? "Cool & Crisp" : "Comfy Desk");

  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("[DHT11 MONITOR]");
  display.setTextSize(2);
  display.setCursor(0, 18);
  display.printf("%.1fC %.0f%%", tempC, humPct);
  display.setTextSize(1);
  display.setCursor(0, 48);
  display.println(statusText);
  display.display();

  Serial.printf("온도: %.1f°C | 습도: %.0f%% | 상태: %s\n", tempC, humPct, statusText.c_str());
  delay(2000);  // DHT11은 2초 간격으로 읽는 것이 가장 안정적
}
