export interface EnPresetStep {
  title: string;
  description: string;
  why: string;
}

export interface EnPresetOverlay {
  title: string;
  subtitle: string;
  summary: string;
  notes: string[];
  safetyNote?: string;
  code?: string;
  steps: Record<string, EnPresetStep>;
  componentLabels?: Record<string, string>;
  wireLabels?: Record<string, { label: string; description?: string }>;
}

const EN_CODE_00_BLINK = `// 00. Blink the Onboard Blue LED — No Wiring Needed
// Toggles the built-in blue LED (GPIO 2) on the board every 0.5 seconds.
// Open the Serial Monitor at 115200 baud to see ON/OFF messages too.

const int LED_PIN = 2;  // Built-in blue LED on DOIT DEVKIT V1

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  Serial.println("ESP32 Started!");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);
  Serial.println("LED ON");
  delay(500);

  digitalWrite(LED_PIN, LOW);
  Serial.println("LED OFF");
  delay(500);
}`;

const EN_CODE_01_LED_ALWAYS_ON = `// 01. Always-On Breadboard LED — Learning 3.3V Power & Resistors
// Instead of toggling a pin in code, light an LED directly from the board's 3.3V pin.
// Learn breadboard rows, LED leg polarity (+/-), and the 220Ω resistor all at once!
//
// Wiring (unplug USB before placing or removing parts)
//   ESP32 3V3   -> Breadboard LED long leg (+)
//                  LED short leg (-) -> 220Ω resistor -> ESP32 GND
//
// Things to observe:
//   1) Plug in USB and the LED turns on immediately regardless of code.
//   2) Unplug USB and flip the LED 180° — it won't light up.
//      (At 3.3V, reversing an LED will not damage it, so feel free to test!)
//   3) The 220Ω resistor acts as a brake so too much current doesn't rush through.
//      Never connect an LED directly between 3V3 and GND without a resistor!

void setup() {
  Serial.begin(115200);  // Set Serial Monitor baud rate (bottom-right) to 115200
  delay(300);
  Serial.println("========================================");
  Serial.println("01. Always-On LED Lab Started!");
  Serial.println("3V3 -> LED long leg (+) -> short leg (-) -> 220 ohm -> GND");
  Serial.println("Tip: If the LED stays off, check that the long leg (+) faces 3V3.");
  Serial.println("========================================");
}

void loop() {
  // The 3V3 pin outputs 3.3V continuously whenever USB is plugged in.
  Serial.println("3.3V current flowing through LED and 220 ohm resistor to GND...");
  delay(3000);
}`;

const EN_CODE_02_LED_OUTPUT_BLINK = `// 02. Blink External LED with OUTPUT Pin (D26) — Electrical Faucet
// Move just ONE wire from 3V3 to D26 from Lesson 01 and you're done!
// Now code opens (HIGH) and closes (LOW) the faucet every 0.5 seconds.
//
// Wiring (move just 1 wire from Lesson 01!)
//   ESP32 D26   -> LED long leg (+)     <- Moved from 3V3 to D26!
//                  LED short leg (-) -> 220Ω resistor -> ESP32 GND
//
// Key concepts:
//   pinMode(26, OUTPUT)     : Configure D26 as an output faucet
//   digitalWrite(26, HIGH)  : Open faucet -> D26 outputs 3.3V -> LED turns ON
//   digitalWrite(26, LOW)   : Close faucet -> D26 outputs 0V  -> LED turns OFF

const int LED_PIN = 26;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  Serial.begin(115200);
  Serial.println("02. Blinking external LED on D26 OUTPUT!");
}

void loop() {
  digitalWrite(LED_PIN, HIGH);  // Output 3.3V (ON)
  Serial.println("D26 = HIGH (3.3V) -> LED ON");
  delay(500);

  digitalWrite(LED_PIN, LOW);   // Output 0V (OFF)
  Serial.println("D26 = LOW  (0V)   -> LED OFF");
  delay(500);
}`;

const EN_CODE_03_INPUT_FLOATING = `// 03. Plain INPUT & Floating Noise — Why Do We Need Pull-Up / Pull-Down?
// No components needed — plug just ONE jumper wire into D27.
//
// Wiring:
//   ESP32 D27 -> 1 jumper wire (leave the other end in midair or an empty breadboard hole)
//
// Try this (open Serial Monitor at 115200!):
//   1) Leave the free end in midair or bring your finger close:
//      0s and 1s jump around randomly even though nothing is pressed!
//      The wire acts like an antenna picking up static electricity — this is 'floating'.
//   2) Touch the free end to ESP32 3V3 -> locks solidly to 1 (HIGH)!
//   3) Touch the free end to ESP32 GND -> locks solidly to 0 (LOW)!
//
// In Lessons 04 & 05, we fix this noise cleanly using internal springs (PULLUP/PULLDOWN).

const int PROBE_PIN = 27;

void setup() {
  pinMode(PROBE_PIN, INPUT);  // Plain INPUT with no pull-up or pull-down
  Serial.begin(115200);
  Serial.println("03. INPUT Floating Noise Lab Started!");
  Serial.println("Touch the D27 wire end to air / 3V3 / GND and watch the values.");
}

void loop() {
  int val = digitalRead(PROBE_PIN);  // 1 = HIGH (near 3.3V), 0 = LOW (near 0V)

  Serial.print("D27 read: ");
  Serial.print(val);
  Serial.println(val == HIGH ? " (HIGH)" : " (LOW)");

  delay(200);
}`;

const EN_CODE_04_INPUT_PULLUP = `// 04. INPUT_PULLUP + Push Button — Stabilizing with an Internal Upward Spring
// Wire just 1 button (no LED) and watch pressed/released states in the Serial Monitor.
//
// Wiring:
//   ESP32 D27 -> one leg of push button
//                diagonally opposite leg -> ESP32 GND
//
// Why doesn't it float?
//   INPUT_PULLUP turns on a gentle internal pull-up resistor (upward spring) inside ESP32
//   that holds D27 at 3.3V (1 / HIGH) while released.
//   Pressing the button connects D27 straight to GND (0V), pulling the reading to 0 (LOW)!
//   -> Released = 1 (HIGH), Pressed = 0 (LOW). (Safest, most common beginner pattern!)

const int BUTTON_PIN = 27;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  Serial.println("04. INPUT_PULLUP Button Started! (Released=1 HIGH, Pressed=0 LOW)");
}

void loop() {
  int raw = digitalRead(BUTTON_PIN);
  bool pressed = (raw == LOW);  // With PULLUP, 0 (LOW) means pressed!

  static int lastRaw = -1;
  if (raw != lastRaw) {
    Serial.print("D27 value: ");
    Serial.print(raw);
    Serial.println(pressed ? " (LOW)  -> Button PRESSED!" : " (HIGH) -> Button released (idle)");
    lastRaw = raw;
  }
  delay(10);
}`;

const EN_CODE_05_INPUT_PULLDOWN = `// 05. INPUT_PULLDOWN + Button to HIGH — Comparing with the Downward Spring
// Opposite of Lesson 04: pressed = 1 (HIGH), released = 0 (LOW)!
//
// Wiring (just move the button's other wire from GND -> 3V3!)
//   ESP32 D27 -> one leg of push button
//                diagonally opposite leg -> ESP32 3V3
//
// How is this different from Lesson 04 (INPUT_PULLUP)?
//   INPUT_PULLDOWN turns on an internal downward spring (pull-down resistor)
//   that holds D27 at 0V (LOW) when idle.
//   Pressing the button connects 3V3 (3.3V) into D27, raising the reading to 1 (HIGH)!
//   -> Released = 0 (LOW), Pressed = 1 (HIGH) feels intuitive, though INPUT_PULLUP
//      is used more often in practice since you don't have to route 3.3V to every button.
//
// Note: GPIO 34, 35, 36(VP), 39(VN) are input-only pins with NO internal pull-up/pull-down!
//       Use general GPIO pins like D27, D32, or D33 for internal pull resistors.

const int BUTTON_PIN = 27;

void setup() {
  pinMode(BUTTON_PIN, INPUT_PULLDOWN);
  Serial.begin(115200);
  Serial.println("05. INPUT_PULLDOWN Button Started! (Released=0 LOW, Pressed=1 HIGH)");
}

void loop() {
  int raw = digitalRead(BUTTON_PIN);
  bool pressed = (raw == HIGH);  // With PULLDOWN, 1 (HIGH) means pressed!

  static int lastRaw = -1;
  if (raw != lastRaw) {
    Serial.print("D27 value: ");
    Serial.print(raw);
    Serial.println(pressed ? " (HIGH) -> Button PRESSED!" : " (LOW)  -> Button released (idle)");
    lastRaw = raw;
  }
  delay(10);
}`;

const EN_CODE_06_BUTTON_LED = `// 06. Control LED with a Button — Combining Lesson 02 (OUTPUT) + Lesson 04 (INPUT_PULLUP)
// Combine the two circuits you learned so the LED stays on while the button is held!
//
// Wiring:
//   [LED side — same as Lesson 02]
//     ESP32 D26 -> LED long leg (+)
//                  LED short leg (-) -> 220Ω resistor -> ESP32 GND
//
//   [Button side — same as Lesson 04]
//     ESP32 D27 -> one leg of push button
//                  diagonally opposite leg -> ESP32 GND
//
// How it works:
//   Press button -> D27 touches GND (LOW) -> ESP32 detects it -> D26 goes HIGH (3.3V) -> LED ON!

const int LED_PIN = 26;
const int BUTTON_PIN = 27;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  Serial.println("06. Button + LED Lab Started!");
}

void loop() {
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);
  digitalWrite(LED_PIN, pressed ? HIGH : LOW);

  // Print only when the state changes.
  static bool lastPressed = false;
  if (pressed != lastPressed) {
    Serial.println(pressed ? "Button PRESSED -> LED ON" : "Button released -> LED OFF");
    lastPressed = pressed;
  }
  delay(10);
}`;

const EN_CODE_07_POTENTIOMETER = `// 07. Read Analog Values with a Potentiometer (ADC) — Values Between 0 and 1
// A button only gives 0 or 1, but turning a potentiometer knob produces smooth numbers 0..4095.
// Open Tools -> Serial Plotter to see a live graph as you turn the knob!
//
// Wiring (3 legs, knob facing you, left to right):
//   Left leg   -> ESP32 3V3   (Warning: NEVER connect to 5V VIN!)
//   Middle leg -> ESP32 D34   (ADC1 input-only pin)
//   Right leg  -> ESP32 GND
//
// Why D34?
//   GPIO 34 is an ADC1 pin, so it keeps reading analog values even when Wi-Fi is on.
//   (ADC2 pins 4, 12..15, 25..27 cannot read analog values while Wi-Fi is active.)
//   Swapping the left and right legs won't hurt anything — it just reverses the turn direction.

const int POT_PIN = 34;

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 12-bit -> split 0..3.3V into 0..4095 steps
  Serial.println("07. Potentiometer Analog Read Started!");
}

void loop() {
  int raw = analogRead(POT_PIN);
  int mv = analogReadMilliVolts(POT_PIN);

  Serial.print("Raw:");
  Serial.print(raw);
  Serial.print("\\tVoltage(mV):");
  Serial.println(mv);
  delay(100);
}`;

const EN_CODE_08_PWM_FADE = `// 08. Smooth LED Brightness with PWM — Breathing Light Effect
// Wiring is 100% identical to Lesson 02! Only the code changes to make the LED breathe.
//
// Wiring (same as Lesson 02):
//   ESP32 D26 -> LED long leg (+)
//                LED short leg (-) -> 220Ω resistor -> ESP32 GND
//
// How it works:
//   Digital pins can only output 3.3V (ON) or 0V (OFF),
//   but switching 5,000 times per second (5000Hz) and varying the ON-time ratio (0..255)
//   fools our eyes into seeing smooth brightness changes.
//
// Note: Legacy ledcSetup() and ledcAttachPin() were removed in ESP32 core 3.x.
//       Use ledcAttach(pin, freq, resolution) and ledcWrite(pin, duty) instead.

const int LED_PIN = 26;
const int FREQ = 5000;       // 5000Hz is completely flicker-free to human eyes
const int RESOLUTION = 8;    // 8-bit -> brightness steps 0..255

void setup() {
  ledcAttach(LED_PIN, FREQ, RESOLUTION);
  Serial.begin(115200);
  Serial.println("08. PWM LED Breathing Fade Started!");
}

void loop() {
  for (int duty = 0; duty <= 255; duty++) {   // Fade in
    ledcWrite(LED_PIN, duty);
    delay(8);
  }
  for (int duty = 255; duty >= 0; duty--) {   // Fade out
    ledcWrite(LED_PIN, duty);
    delay(8);
  }
}`;

const EN_CODE_S1_LIGHT_NIGHTLAMP = `// S1. LDR Automatic Night Lamp — Yellow LED turns on automatically in the dark
// Reads ambient light with the LDR module and turns on the LED below a threshold.
//
// Wiring (unplug USB first):
//   Light Sensor (LDR): VCC -> 3V3, SIG(AO) -> D34 (ADC1), GND -> GND
//   Yellow LED        : long leg (+) -> D26, short leg (-) -> 220Ω -> GND
//
// Key points:
//   - D34 is an ADC1 pin, so it works even with Wi-Fi enabled later.
//   - Open Serial Monitor (115200) to watch brightness (%) and lamp state live.

const int LDR_PIN = 34;      // Light sensor analog input (ADC1)
const int LED_PIN = 26;      // Yellow LED output
const int DARK_LIMIT = 40;   // Consider dark when brightness <= 40%

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 0..4095
  pinMode(LED_PIN, OUTPUT);
  Serial.println("S1. LDR Auto Night Lamp Started! (ON when light <= 40%)");
}

void loop() {
  int raw = analogRead(LDR_PIN);
  int lightPct = map(raw, 0, 4095, 0, 100);
  bool isDark = (lightPct <= DARK_LIMIT);

  digitalWrite(LED_PIN, isDark ? HIGH : LOW);

  Serial.print("Light: ");
  Serial.print(lightPct);
  Serial.print("% (ADC ");
  Serial.print(raw);
  Serial.println(isDark ? ") -> Dark! Night lamp ON" : ") -> Bright · Night lamp OFF");
  delay(250);
}`;

const EN_CODE_S2_OBSTACLE_ALARM = `// S2. IR Obstacle Proximity Alarm — Red LED + Active Buzzer when an object approaches
// Emits infrared (IR) light and detects its reflection without physical contact.
//
// Wiring:
//   IR Obstacle Sensor: VCC -> 3V3, OUT -> D33, GND -> GND
//   Red LED           : long leg (+) -> D26, short leg (-) -> 220Ω -> GND
//   Active Buzzer     : (+) long leg -> D25, (-) -> GND
//
// Note: This sensor is 'Active LOW' — OUT drops to LOW (0) when an object is detected!
//       (Turn the blue trimmer pot on the module to adjust detection distance.)

const int OBSTACLE_PIN = 33;  // IR obstacle sensor OUT (LOW when detected!)
const int LED_PIN      = 26;  // Warning red LED
const int BUZZER_PIN   = 25;  // Active buzzer (beeps on HIGH)

void setup() {
  Serial.begin(115200);
  pinMode(OBSTACLE_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.println("S2. IR Obstacle Alarm Started! (OUT = LOW when detected)");
}

void loop() {
  // Active LOW: drops to LOW (0) when an obstacle gets close!
  bool detected = (digitalRead(OBSTACLE_PIN) == LOW);

  digitalWrite(LED_PIN, detected ? HIGH : LOW);
  digitalWrite(BUZZER_PIN, detected ? HIGH : LOW);

  static bool lastDetected = false;
  if (detected != lastDetected) {
    Serial.println(detected ? "⚠ Obstacle detected! (OUT=LOW) -> LED + Buzzer ALARM!" : "Clear · No obstacle (OUT=HIGH)");
    lastDetected = detected;
  }
  delay(50);
}`;

const EN_CODE_S3_PIR_MOTION_LIGHT = `// S3. PIR Automatic Entryway Light & C-E-G Welcome Chime
// Detects human body heat motion -> lights green LED & plays a melody on a passive buzzer!
//
// Wiring (check power!):
//   PIR Sensor (HC-SR501): VCC -> VIN (5V required!!), OUT -> D33 (3.3V safe), GND -> GND
//   Green LED            : long leg (+) -> D26, short leg (-) -> 220Ω -> GND
//   Passive Buzzer       : (+) -> D25, (-) -> GND
//
// Active vs. Passive Buzzer:
//   - Active (S2): Just send HIGH for a single fixed beep.
//   - Passive (S3): Use tone(pin, freqHz, durationMs) to play C(262)-E(330)-G(392) notes!

const int PIR_PIN    = 33;
const int LED_PIN    = 26;
const int BUZZER_PIN = 25;

// C4, E4, G4 frequencies (Hz)
const int CHIME_NOTES[3] = { 262, 330, 392 };

void playWelcomeChime() {
  for (int i = 0; i < 3; i++) {
    tone(BUZZER_PIN, CHIME_NOTES[i], 140);
    delay(170);
  }
  noTone(BUZZER_PIN);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.println("S3. PIR Entryway Light Started! (Verify PIR VCC = VIN 5V)");
}

void loop() {
  bool motion = (digitalRead(PIR_PIN) == HIGH);
  digitalWrite(LED_PIN, motion ? HIGH : LOW);

  static bool lastMotion = false;
  if (motion && !lastMotion) {
    Serial.println("Motion detected! (PIR=HIGH) -> Green LED ON + C-E-G Chime!");
    playWelcomeChime();
  } else if (!motion && lastMotion) {
    Serial.println("No motion (PIR=LOW) -> Entryway light OFF");
  }
  lastMotion = motion;
  delay(80);
}`;

const EN_CODE_S4_DHT11_OLED_MONITOR = `// S4. DHT11 + 0.96" I2C OLED Live Desk Weather Station
// Reads temperature & humidity with DHT11 and displays them on a tiny 2-wire I2C OLED!
//
// Wiring (both use 3.3V power!):
//   DHT11 Temp/Humidity: VCC -> 3V3, DATA -> D32, GND -> GND
//   0.96" I2C OLED     : GND -> GND, VCC -> 3V3, SCL -> D22, SDA -> D21 (I2C addr 0x3C)
//
// Required libraries (install via Arduino IDE Library Manager):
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
  Serial.println("S4. DHT11 + OLED Live Monitor Started!");
}

void loop() {
  float tempC = dht.readTemperature();
  float humPct = dht.readHumidity();

  if (isnan(tempC) || isnan(humPct)) {
    Serial.println("Read failed: Check DHT11 wiring (3V3 / D32 / GND)");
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

  Serial.printf("Temp: %.1f°C | Humidity: %.0f%% | Status: %s\\n", tempC, humPct, statusText.c_str());
  delay(2000);  // Reading DHT11 every 2s is the most reliable interval
}`;

const EN_CODE_S5_RGB_MOOD_LAMP = `// S5. Potentiometer 4-Pin RGB LED Rainbow Mood Lamp
// An RGB LED packs 3 tiny LEDs (Red, Green, Blue) into a single package!
// Turning the potentiometer mixes R, G, and B PWM channels to sweep the rainbow.
//
// Wiring (Common-Cathode 4-pin RGB LED — longest leg is common GND!):
//   R leg -> 220Ω resistor -> D25
//   Common (-) longest leg -> GND
//   G leg -> 220Ω resistor -> D26
//   B leg -> 220Ω resistor -> D27
//   Potentiometer: Left -> 3V3, Middle -> D34 (ADC1), Right -> GND
//
// Note: Put ONE 220Ω resistor on EACH of R, G, and B (3 resistors total) to protect the LED!

const int PIN_R   = 25;
const int PIN_G   = 26;
const int PIN_B   = 27;
const int POT_PIN = 34;

void setRgb(int r, int g, int b) {
  ledcWrite(PIN_R, constrain(r, 0, 255));
  ledcWrite(PIN_G, constrain(g, 0, 255));
  ledcWrite(PIN_B, constrain(b, 0, 255));
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  ledcAttach(PIN_R, 5000, 8);
  ledcAttach(PIN_G, 5000, 8);
  ledcAttach(PIN_B, 5000, 8);
  Serial.println("S5. RGB Rainbow Mood Lamp Started! Turn the knob to change color.");
}

void loop() {
  int raw = analogRead(POT_PIN);             // 0..4095
  int hue = map(raw, 0, 4095, 0, 359);       // Color wheel 0..359 degrees

  int r = 0, g = 0, b = 0;
  if (hue < 120) {                           // Red -> Green
    r = map(hue, 0, 119, 255, 0);
    g = map(hue, 0, 119, 0, 255);
  } else if (hue < 240) {                    // Green -> Blue
    g = map(hue, 120, 239, 255, 0);
    b = map(hue, 120, 239, 0, 255);
  } else {                                   // Blue -> Red
    b = map(hue, 240, 359, 255, 0);
    r = map(hue, 240, 359, 0, 255);
  }

  setRgb(r, g, b);
  Serial.printf("Knob:%d (Hue %d°) -> R:%d G:%d B:%d\\n", raw, hue, r, g, b);
  delay(80);
}`;

const EN_CODE_S6_RELAY_SMART_SWITCH = `// S6. 5V 2-Channel Relay Smart Switch — Safe Electromagnet Switch Lab
// A relay uses a tiny control signal to pull an internal electromagnet and 'click' a switch.
//
// ⚠ SAFETY WARNING: NEVER wire wall-outlet AC mains (110V/220V) appliances to this kit relay!
//   You can learn relays completely safely using the 'click' sound and CH1/CH2 status LEDs.
//
// Wiring:
//   5V 2-Ch Relay: VCC -> VIN (5V required!!), IN1 -> D26, IN2 -> D27, GND -> GND
//   Push Button  : one leg -> D14 (INPUT_PULLUP), diagonal opposite leg -> GND
//
// Note: Most 2-channel relay modules are Active LOW (LOW turns the relay ON)!

const int RELAY_IN1  = 26;
const int RELAY_IN2  = 27;
const int BUTTON_PIN = 14;

bool ch1On = false;
bool ch2On = false;

void applyRelays() {
  // Active LOW module: ON = LOW, OFF = HIGH
  digitalWrite(RELAY_IN1, ch1On ? LOW : HIGH);
  digitalWrite(RELAY_IN2, ch2On ? LOW : HIGH);
}

void setup() {
  Serial.begin(115200);
  // Set HIGH (OFF) first to prevent a false click during boot
  digitalWrite(RELAY_IN1, HIGH);
  digitalWrite(RELAY_IN2, HIGH);
  pinMode(RELAY_IN1, OUTPUT);
  pinMode(RELAY_IN2, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.println("S6. 5V 2-Ch Relay Smart Switch Started! (NEVER connect AC mains)");
}

void loop() {
  static bool lastPressed = false;
  static int stepMode = 0;  // 0: both OFF, 1: CH1 ON, 2: CH1+CH2 ON, 3: CH2 ON
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !lastPressed) {
    stepMode = (stepMode + 1) % 4;
    ch1On = (stepMode == 1 || stepMode == 2);
    ch2On = (stepMode == 2 || stepMode == 3);
    applyRelays();
    Serial.printf("Click! Relay state -> CH1:%s | CH2:%s\\n", ch1On ? "ON" : "OFF", ch2On ? "ON" : "OFF");
    delay(180);  // Debounce
  }
  lastPressed = pressed;
  delay(20);
}`;

const EN_CODE_09_AI_WIFI_LED = `// 09. DeskMind First Step — Control LED Brightness with Wi-Fi + Local AI (LFM3)
// Same wiring as 06_button_led! Talk to your PC's local AI server over Wi-Fi with zero new parts.
//
// Wiring (identical to Lesson 06!):
//   ESP32 D26 -> LED long leg (+) / short leg (-) -> 220Ω resistor -> GND
//   ESP32 D27 -> Push button one leg / diagonal opposite leg -> GND
//
// How it works:
//   A short button press sends a JSON request over Wi-Fi to your PC (deskmind_server.py -> LFM3),
//   and the AI returns a Tool Call pwm_duty (0..255) that sets the LED brightness!

#include <WiFi.h>
#include <HTTPClient.h>

const char* WIFI_SSID  = "YOUR_WIFI_SSID";
const char* WIFI_PASS  = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUTTON_PIN = 27;

int currentDuty = 0;

// Lightweight helper to extract an integer field (e.g. "pwm_duty":180) from JSON
int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

void askLocalAi(const char* buttonEvent) {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  String payload = String("{\\"stage\\":\\"09_ai_wifi_led\\",\\"button_event\\":\\"") + buttonEvent + "\\"}";
  int code = http.POST(payload);
  if (code == 200) {
    String resp = http.getString();
    currentDuty = constrain(extractJsonInt(resp, "pwm_duty", currentDuty), 0, 255);
    ledcWrite(LED_PIN, currentDuty);
    Serial.printf("[LFM3 Response] PWM=%d/255\\n", currentDuty);
  } else {
    Serial.printf("[HTTP Error] %d — check that deskmind_server.py is running\\n", code);
  }
  http.end();
}

void setup() {
  Serial.begin(115200);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  ledcAttach(LED_PIN, 5000, 8);  // 5000Hz, 8-bit (0..255)

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(300);
    Serial.print(".");
  }
  Serial.println("\\n09. DeskMind Wi-Fi connected! Press the button to ask LFM3 to set the LED.");
}

void loop() {
  static bool lastPressed = false;
  bool pressed = (digitalRead(BUTTON_PIN) == LOW);

  if (pressed && !lastPressed) {
    Serial.println("Button pressed -> Sending request to local AI (LFM3)!");
    askLocalAi("short");
    delay(200);  // Debounce
  }
  lastPressed = pressed;
  delay(20);
}`;

const EN_CODE_10_AI_SENSOR_ROUTER = `// 10. DeskMind Senses + Tev1 Ultra-Fast Router (LDR · DHT11 · PIR)
// Give ESP32 eyes (LDR), skin (DHT11 temp/humidity), and motion sense (PIR)!
//
// Wiring (conflict-free final pinout):
//   LED + 220Ω    -> D26 / GND
//   Light (LDR)   -> VCC=3V3, SIG(AO)=D34 (ADC1, Wi-Fi safe!), GND=GND
//   Temp (DHT11)  -> VCC=3V3, DATA=D32, GND=GND
//   Motion (PIR)  -> VCC=VIN (5V required!), OUT=D33 (3.3V logic), GND=GND
//
// Key concept:
//   Tev1 (0.8B) classifies sensor readings fast; LFM3 only adjusts the LED when
//   confidence passes the 75% safety gate. (Install Adafruit "DHT sensor library")

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

const char* WIFI_SSID  = "YOUR_WIFI_SSID";
const char* WIFI_PASS  = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN = 26;
const int LDR_PIN = 34;   // ADC1: works reliably even with Wi-Fi ON!
const int DHT_PIN = 32;
const int PIR_PIN = 33;

DHT dht(DHT_PIN, DHT11);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);  // 0..4095
  pinMode(PIR_PIN, INPUT);
  ledcAttach(LED_PIN, 5000, 8);
  dht.begin();

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  Serial.println("10. DeskMind 3 Sensors + Tev1 Router Started!");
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
      String("{\\"stage\\":\\"10_ai_sensor_router\\",\\"light_raw\\":") + lightRaw +
      ",\\"light_pct\\":" + lightPct +
      ",\\"temp_c\\":" + String(tempC, 1) +
      ",\\"humidity_pct\\":" + String(humPct, 0) +
      ",\\"motion\\":" + (motion ? "true" : "false") + "}";

    if (http.POST(payload) == 200) {
      String resp = http.getString();
      int duty = constrain(extractJsonInt(resp, "pwm_duty", 0), 0, 255);
      ledcWrite(LED_PIN, duty);
      Serial.printf("[Sensors] Light:%d%% Temp:%.1fC Motion:%d -> PWM:%d\\n", lightPct, tempC, motion, duty);
    }
    http.end();
  }
  delay(2000);  // Reading DHT11 every 2s is the most stable interval
}`;

const EN_CODE_11_AI_MEMORY_OLED = `// 11. DeskMind Face & Voice — OLED Display + Buzzer + LFM3 Memory Closed Loop
// Now the AI shows faces & messages on the OLED and alerts you with a buzzer!
//
// Added wiring (add OLED + Buzzer to Stage 10):
//   0.96" I2C OLED -> GND=GND, VCC=3V3, SCL=D22, SDA=D21  (addr 0x3C)
//   Piezo Buzzer   -> (+)=D25, (-)=GND
//
// Required libraries: Adafruit GFX Library, Adafruit SSD1306, DHT sensor library

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

const char* WIFI_SSID  = "YOUR_WIFI_SSID";
const char* WIFI_PASS  = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUZZER_PIN = 25;
const int LDR_PIN    = 34;
const int DHT_PIN    = 32;
const int PIR_PIN    = 33;

Adafruit_SSD1306 display(128, 64, &Wire, -1);
DHT dht(DHT_PIN, DHT11);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

String extractJsonStr(const String& body, const char* key, const char* fallback) {
  String pattern = String("\\"") + key + "\\":\\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int start = idx + pattern.length();
  int end = body.indexOf("\\"", start);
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
      String("{\\"stage\\":\\"11_ai_memory_oled\\",\\"light_pct\\":") + lightPct +
      ",\\"temp_c\\":" + String(tempC, 1) +
      ",\\"motion\\":" + (motion ? "true" : "false") + "}";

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
}`;

const EN_CODE_12_AI_MULTIMODAL_GEMMA = `// 12. DeskMind Multimodal Vision — Long-Press Button to Show Your Desk to Gemma 4
// Hold the button for 1.5s+ -> PC server captures a webcam photo, asks Gemma 4 E2B,
// and returns advice & brightness directly to your OLED and LED!
//
// Wiring:
//   LED + 220Ω   -> D26 / GND
//   Push Button  -> D27 / GND  (short: LFM3 instant control, 1.5s+ hold: Gemma 4 Vision!)
//   Piezo Buzzer -> D25 / GND
//   0.96" OLED   -> GND / 3V3 / SCL=D22 / SDA=D21

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const char* WIFI_SSID  = "YOUR_WIFI_SSID";
const char* WIFI_PASS  = "YOUR_WIFI_PASSWORD";
const char* SERVER_URL = "http://192.168.0.10:8000/api/sensor";

const int LED_PIN    = 26;
const int BUTTON_PIN = 27;
const int BUZZER_PIN = 25;

Adafruit_SSD1306 display(128, 64, &Wire, -1);

int extractJsonInt(const String& body, const char* key, int fallback) {
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

String extractJsonStr(const String& body, const char* key, const char* fallback) {
  String pattern = String("\\"") + key + "\\":\\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int start = idx + pattern.length();
  int end = body.indexOf("\\"", start);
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
  String payload = String("{\\"stage\\":\\"12_ai_multimodal_gemma\\",\\"button_event\\":\\"") + evt + "\\"}";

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
      Serial.println("Long press (1.5s+) -> Calling Gemma 4 Multimodal Vision!");
      sendButtonEvent("long");
    } else if (heldMs >= 40) {
      Serial.println("Short press -> Calling LFM3 instant control!");
      sendButtonEvent("short");
    }
  }
  wasPressed = pressed;
  delay(20);
}`;

const EN_CODE_13_AI_DESKMIND_FULL = `// 13. DeskMind Complete — All 7 Parts + Tev1 -> LFM3 -> Gemma 4 3-Brain Full Pipeline
// Every sensor and output working together on one board with zero pin conflicts!
//
// Final Pinout (DOIT ESP32 DEVKIT V1, 30-pin):
//   LED + 220Ω    -> D26 / GND         | Push Button -> D27 / GND (short:LFM3, 1.5s hold:Gemma4)
//   Piezo Buzzer  -> D25 / GND         | Light (LDR) -> 3V3 / D34(ADC1) / GND
//   Temp (DHT11)  -> 3V3 / D32 / GND   | Motion(PIR) -> VIN(5V!) / D33 / GND
//   0.96" OLED    -> GND / 3V3 / SCL=D22 / SDA=D21

#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <DHT.h>

const char* WIFI_SSID  = "YOUR_WIFI_SSID";
const char* WIFI_PASS  = "YOUR_WIFI_PASSWORD";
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
  String pattern = String("\\"") + key + "\\":";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  return body.substring(idx + pattern.length()).toInt();
}

String extractJsonStr(const String& body, const char* key, const char* fallback) {
  String pattern = String("\\"") + key + "\\":\\"";
  int idx = body.indexOf(pattern);
  if (idx < 0) return fallback;
  int start = idx + pattern.length();
  int end = body.indexOf("\\"", start);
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
    String("{\\"stage\\":\\"13_ai_deskmind_full\\",\\"light_raw\\":") + lightRaw +
    ",\\"light_pct\\":" + lightPct +
    ",\\"temp_c\\":" + String(tempC, 1) +
    ",\\"humidity_pct\\":" + String(humPct, 0) +
    ",\\"motion\\":" + (motion ? "true" : "false") +
    ",\\"button_event\\":\\"" + buttonEvent + "\\"}";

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
    Serial.printf("[%s] PWM=%d BUZ=%dms | %s / %s\\n", tag.c_str(), duty, buzMs, l1.c_str(), l2.c_str());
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
}`;

export const EN_PRESETS: Record<string, EnPresetOverlay> = {
  // --------------------------------------------------------------------------
  // Basics 00..08
  // --------------------------------------------------------------------------
  '00_blink': {
    title: '00. Blink Onboard Blue LED',
    subtitle: 'No wiring · First hello to uploading, OUTPUT & Serial Monitor',
    summary:
      'Without plugging in a single wire, blink the built-in blue LED ([[gpio|GPIO 2]]) on your ESP32 every 0.5 seconds. This is your very first step for uploading code and using the [[serial|Serial Monitor]].',
    code: EN_CODE_00_BLINK,
    steps: {
      blink_1: {
        title: 'Step 1: Power the board via USB',
        description:
          '5V power from your PC passes through the [[regulator|voltage regulator (AMS1117)]] and steps down to [[vcc_3v3|3.3V]] for the ESP32. When the red power LED lights up, the board is awake.',
        why: 'The ESP32 brain chip runs strictly on 3.3V, so the onboard regulator automatically converts 5V from USB down to 3.3V.',
      },
      blink_2: {
        title: 'Step 2: Open GPIO 2 as an OUTPUT',
        description:
          '`pinMode(2, OUTPUT)` prepares pin [[gpio|D2]] as an [[output|electrical faucet (OUTPUT)]] that sends electricity out.',
        why: 'ESP32 pins can either send electricity out (output) or read it in (input), so you have to declare their role at startup.',
      },
      blink_3: {
        title: 'Step 3: Alternate HIGH (3.3V) and LOW (0V) every 0.5s',
        description:
          '`digitalWrite(2, HIGH)` pushes out [[high_low|3.3V]] to turn the blue LED on, and `LOW` drops it to 0V to turn it off—while also printing text to the [[serial|Serial Monitor]].',
        why: 'With zero wiring mistakes possible, you can immediately see with your own eyes that your code is running on the board.',
      },
    },
    notes: [
      'No wiring is needed at all. Just plug the USB cable into your PC and run it right away.',
      'If uploading stalls at "Connecting....", briefly hold the BOOT button on the board and release once progress starts.',
      'Set the Serial Monitor baud rate (bottom-right) to 115200 to see "LED ON / LED OFF" printed live.',
    ],
    safetyNote: 'With no external wires, short-circuit risk is 0%! Feel free to click around and explore every part of the board.',
  },

  '01_led_always_on': {
    title: '01. Always-On Breadboard LED',
    subtitle: '3V3 → LED(+) → LED(-) → 220Ω → GND (No code control)',
    summary:
      'Before toggling pins with code, light a red [[led_polarity|LED]] directly from the board’s [[vcc_3v3|3V3]] pin. This first wiring lab teaches [[breadboard_strip|breadboard rows]], LED leg polarity (`+`/`-`), and the [[resistance|220Ω resistor]] brake all at once.',
    code: EN_CODE_01_LED_ALWAYS_ON,
    componentLabels: {
      led1: 'Red LED',
      res1: '220Ω Resistor',
    },
    wireLabels: {
      w_3v3_led: {
        label: '3V3 → LED Long Leg (+)',
        description: 'Sends continuous 3.3V power from 3V3 through row 8 into the LED’s long leg (+).',
      },
      w_res_gnd: {
        label: '220Ω Resistor → GND Rail',
        description: 'Carries current slowed down by the resistor to the blue (-) rail.',
      },
      w_gnd_rail: {
        label: 'Common GND Rail Link',
        description: 'Connects the blue (-) rail back to ESP32 GND (the electrical drain).',
      },
    },
    steps: {
      s01_3v3: {
        title: 'Step 1: Send 3.3V from 3V3 to the LED long leg (+)',
        description:
          'Plug the red wire from [[vcc_3v3|3V3]] into breadboard `A8`. Because [[breadboard_strip|row 8 (A–E)]] is linked underneath by a metal clip, power flows straight to the [[led_polarity|LED long leg (+)]] in `D8`.',
        why: 'Turn on Breadboard X-ray mode to see `A8` and `D8` sharing the exact same metal clip underneath!',
      },
      s01_resistor: {
        title: 'Step 2: LED short leg (-) → 220Ω resistor brake',
        description:
          'After passing through the LED, current enters the [[resistance|220Ω resistor]] at row 10 and exits at row 14. The resistor acts like a brake so too much current doesn’t rush through.',
        why: 'Resistors have no polarity (+/-) and work in either direction, whereas an LED only lights when its long leg is (+) and short leg is (-).',
      },
      s01_gnd: {
        title: 'Step 3: Return via the blue (-) rail to ESP32 GND',
        description:
          'Current from row 14 travels through the black wire to the [[power_rail|blue (-) rail]], then returns to [[gnd|ESP32 GND]] to complete the loop.',
        why: 'Electricity only flows—and lights the LED—when it has an unbroken loop from the source (3V3) back to the drain (GND).',
      },
    },
    notes: [
      '3V3 is always powered, so the LED stays on even when your code doesn’t touch any pins.',
      'Try rotating the LED 180° in the free-wiring editor (stays off, completely safe) or 90° onto the same row (see the warning) to test how it works!',
      'In Lesson 02, you’ll move just this one red wire from 3V3 → D26.',
    ],
    safetyNote: 'The 220Ω resistor gently limits current to about 6 mA, making this a 100% safe first breadboard circuit.',
  },

  '02_led_output_blink': {
    title: '02. Blink LED with OUTPUT Pin (D26)',
    subtitle: 'Move just 1 wire from 3V3 → D26! HIGH/LOW control',
    summary:
      'Move just ONE wire from `3V3` to [[gpio|D26]] from Lesson 01. Now your code opens ([[high_low|HIGH]]) and closes (`LOW`) the [[output|OUTPUT]] faucet every 0.5 seconds to blink the external LED.',
    code: EN_CODE_02_LED_OUTPUT_BLINK,
    componentLabels: {
      led1: 'Red LED',
      res1: '220Ω Resistor',
    },
    wireLabels: {
      w_d26_led: {
        label: 'D26 → LED Long Leg (+)',
        description: 'Moved the wire from 3V3 to D26 so code can turn the LED on and off.',
      },
      w_res_gnd: { label: '220Ω Resistor → GND Rail' },
      w_gnd_rail: { label: 'Common GND Rail Link' },
    },
    steps: {
      s02_move: {
        title: 'Step 1: Move just the 3V3 wire to D26',
        description:
          'Every other part (LED, 220Ω resistor, GND wires) is 100% identical to Lesson 01. Moving just the `3V3` wire to [[gpio|D26]] puts the LED under ESP32 code control.',
        why: '3V3 is an always-open water main, while D26 (`OUTPUT`) is a faucet your code can turn on and off.',
      },
      s02_blink: {
        title: 'Step 2: Watch current flow on HIGH (3.3V) vs LOW (0V)',
        description:
          'Orange current particles flow through the LED and 220Ω resistor to [[gnd|GND]] only while D26 is [[high_low|HIGH (3.3V)]], and stop when D26 drops to `LOW (0V)`.',
        why: 'When both sides are at 0V (`LOW` ↔ `GND`), there is no voltage height difference, so no current flows.',
      },
    },
    notes: [
      'The only difference between Lesson 01 and 02 is "always 3.3V (3V3)" vs. "code-controlled 3.3V/0V (D26)"!',
      'Watch the Serial Monitor to see the LED turn on at HIGH and off at LOW in sync.',
    ],
    safetyNote: 'The 220Ω resistor safely protects both the LED and pin D26.',
  },

  '03_input_floating': {
    title: '03. Plain INPUT & Floating Noise',
    subtitle: 'Just 1 wire on D27 · Why 0 and 1 flicker randomly in midair',
    summary:
      'Plug just ONE jumper wire into [[gpio|D27]] with no parts and read it in plain [[input|INPUT]] mode. Experience [[floating|floating]] noise where 0 and 1 bounce randomly in midair, then compare touching `3.3V` and `GND`!',
    code: EN_CODE_03_INPUT_FLOATING,
    wireLabels: {
      w_d27_probe: {
        label: 'D27 Probe Wire (Free End)',
        description: 'Left unconnected in midair, this wire acts like an antenna picking up static noise.',
      },
    },
    steps: {
      s03_float: {
        title: 'Step 1: Watch the Serial Monitor while floating in midair',
        description:
          'One jumper wire is plugged into `D27` with its other end sitting in an empty hole (`D16`). Look at the Serial Monitor: `0` and `1` jump around randomly—that is [[floating|floating]]!',
        why: 'Plain [[input|INPUT]] doesn’t hold the pin up (3.3V) or down (0V), so the wire acts like a radio antenna picking up tiny stray voltages.',
      },
      s03_touch: {
        title: 'Step 2: Click [Touch 3.3V] · [Touch GND] in the bottom dock',
        description:
          'In the floating dock below, click **`Touch 3.3V`** to lock the reading to `1 (HIGH)`, or **`Touch GND`** to lock it solidly to `0 (LOW)`!',
        why: 'A pin needs a firm reference voltage (3.3V or 0V) so the ESP32 never guesses. In Lessons 04–05, internal springs solve this automatically!',
      },
    },
    notes: [
      'On a real board, plugging 1 wire into D27 and bringing your finger near it makes 0 and 1 flicker wildly.',
      'Because of floating, wiring a button in plain INPUT mode causes false ghost presses even when you don’t touch it!',
      'Lessons 04 (INPUT_PULLUP) and 05 (INPUT_PULLDOWN) eliminate this flicker completely using internal springs.',
    ],
    safetyNote: 'Touching 3.3V and GND is completely safe. Just never touch the 5V VIN pin!',
  },

  '04_input_pullup': {
    title: '04. INPUT_PULLUP + Push Button',
    subtitle: '1 button (D27 ↔ GND), no LED · Idle 1 (HIGH), Pressed 0 (LOW)',
    summary:
      'Wire a single [[tact_switch|push button]] between `D27 ↔ GND` (no LED). Thanks to the upward internal spring of [[input_pullup|INPUT_PULLUP]], it stays solidly at `1 (HIGH)` when released and drops cleanly to `0 (LOW)` when pressed.',
    code: EN_CODE_04_INPUT_PULLUP,
    componentLabels: {
      btn1: 'Push Button',
    },
    wireLabels: {
      w_d27_btn: {
        label: 'D27 → Button Top Leg',
        description: 'Connects D27 (set to INPUT_PULLUP) to the button’s top-left leg (row 16).',
      },
      w_btn_gnd: {
        label: 'Button Diagonal Leg → GND',
        description: 'Connects the button’s diagonally opposite leg (row 18) to ESP32 GND.',
      },
    },
    steps: {
      s04_pullup: {
        title: 'Step 1: Released — upward spring holds 1 (HIGH)',
        description:
          '`pinMode(27, INPUT_PULLUP)` enables a gentle internal upward spring that pulls [[gpio|D27]] toward 3.3V. Unlike Lesson 03, it stays rock-steady at `1 (HIGH)`.',
        why: 'Because the pull-up resistor is already built inside the ESP32, you only need 2 wires and no external resistor.',
      },
      s04_press: {
        title: 'Step 2: Press the button → connects to GND → 0 (LOW)!',
        description:
          'Press and hold the 3D button or **`Press Button`** below! The legs bridge D27 straight to [[gnd|GND (0V)]], dropping the value to `0 (LOW)` as blue current particles flow `D27 → Button → GND`.',
        why: '`INPUT_PULLUP` only needs a GND wire at the button, making it the simplest and safest method used in most real projects.',
      },
    },
    notes: [
      'Idle = 1 (HIGH) and Pressed = 0 (LOW) feels inverted at first, but think "touching GND = 0 = pressed!" and it clicks fast.',
      'Using diagonally opposite legs (E16 ↔ F18) guarantees the switch works even if rotated 90°.',
      'In Lesson 05, you’ll move just the GND wire to 3V3 to compare with `INPUT_PULLDOWN`!',
    ],
    safetyNote: 'The internal pull-up resistor (~45 kΩ) limits current to a tiny trickle, so holding the button never causes a short.',
  },

  '05_input_pulldown': {
    title: '05. INPUT_PULLDOWN + Button to HIGH',
    subtitle: 'Move just the other wire from GND → 3V3! Idle 0 (LOW), Pressed 1 (HIGH)',
    summary:
      'Move just the button’s other wire from `GND` to [[vcc_3v3|3V3]] from Lesson 04. With [[input_pulldown|INPUT_PULLDOWN]]’s downward spring, idle is `0 (LOW)` and pressing sends 3.3V in to read `1 (HIGH)`!',
    code: EN_CODE_05_INPUT_PULLDOWN,
    componentLabels: {
      btn1: 'Push Button',
    },
    wireLabels: {
      w_d27_btn: {
        label: 'D27 → Button Top Leg',
        description: 'Connects D27 (set to INPUT_PULLDOWN) to the button’s top-left leg (row 16).',
      },
      w_btn_3v3: {
        label: '3V3 → Button Diagonal Leg',
        description: 'Moved from GND to 3V3 so pressing sends 3.3V into D27.',
      },
    },
    steps: {
      s05_pulldown: {
        title: 'Step 1: Released — downward spring holds 0 (LOW)',
        description:
          '`pinMode(27, INPUT_PULLDOWN)` uses an internal downward spring to hold [[gpio|D27]] at the floor (0V). Even when released, it stays rock-steady at `0 (LOW)`.',
        why: 'The spring pulls in the exact opposite direction of Lesson 04 (`INPUT_PULLUP`). "Released = 0, Pressed = 1" feels intuitive to beginners.',
      },
      s05_press: {
        title: 'Step 2: Press the button → 3V3 → Button → D27 reads 1 (HIGH)!',
        description:
          'Hold the button! Power from [[vcc_3v3|3V3]] crosses the button into `D27`, raising it to `1 (HIGH)` as orange current particles move `3V3 → Button → D27`.',
        why: 'Remember: [[input_only_pin|D34, D35, VP (36), and VN (39)]] have NO internal pull-up/pull-down springs, so always use general pins like D27, D32, or D33.',
      },
    },
    notes: [
      'Compare Lesson 04 (PULLUP: button↔GND, pressed=0) vs. Lesson 05 (PULLDOWN: button↔3V3, pressed=1) by pressing both!',
      'In Edit mode, try moving the red wire from 3V3 to GND—the simulator will immediately explain why PULLDOWN stops working.',
      'Warning: NEVER connect this to 5V VIN! D27 input pins are only safe up to 3.3V.',
    ],
    safetyNote: 'Only a tiny safe current flows between 3V3 and D27’s internal ~45 kΩ pull-down resistor.',
  },

  '06_button_led': {
    title: '06. Button Controls LED (Input + Output)',
    subtitle: 'Combine Lesson 02 LED (D26) + Lesson 04 PULLUP Button (D27)',
    summary:
      'Combine **Lesson 02’s external LED (`D26`)** and **Lesson 04’s `INPUT_PULLUP` button (`D27`)** into one circuit! Pressing the button pulls D27 `LOW`, and the ESP32 opens D26 `HIGH` to light the red LED.',
    code: EN_CODE_06_BUTTON_LED,
    componentLabels: {
      led1: 'Red LED',
      res1: '220Ω Resistor',
      btn1: 'Push Button',
    },
    wireLabels: {
      w_gnd_rail: {
        label: 'Common GND Rail Link',
        description: 'Supplies ESP32 GND (-) to the entire blue (-) rail on the breadboard.',
      },
      w_d26_led: {
        label: 'D26 → LED Long Leg (+)',
        description: 'Carries 3.3V from D26 through row 8 to the LED’s long leg (+).',
      },
      w_res_gnd: {
        label: '220Ω Resistor → GND Rail',
        description: 'Carries current slowed by the resistor to the blue (-) rail.',
      },
      w_d27_btn: {
        label: 'D27 → Button Top Leg',
        description: 'Connects D27 (INPUT_PULLUP) to the button’s top-left leg (row 20).',
      },
      w_btn_gnd: {
        label: 'Button Diagonal Leg → GND Rail',
        description: 'Connects the button’s diagonally opposite leg (F22 → H22) to the blue (-) rail.',
      },
    },
    steps: {
      s06_gnd_rail: {
        title: 'Step 1: Build a shared GND on the blue (-) rail',
        description:
          'First link ESP32 [[gnd|GND]] to the left [[power_rail|blue (-) rail]] with a black wire. Both the LED and the button share this common drain rail.',
        why: 'Once you have 2 or more parts, routing all grounds to the blue (-) rail keeps your breadboard neat and easy to trace.',
      },
      s06_led: {
        title: 'Step 2: Output LED circuit from Lesson 02 (D26 → LED → 220Ω → GND)',
        description:
          'Wired identically: [[gpio|D26]] → [[led_polarity|LED long leg (+)]] → short leg (-) → [[resistance|220Ω resistor]] → blue (-) rail.',
        why: 'The LED hardware hasn’t changed at all—ESP32 simply decides when to turn D26 on based on the button.',
      },
      s06_button: {
        title: 'Step 3: INPUT_PULLUP button from Lesson 04 (D27 → Button → GND)',
        description:
          'Connect the [[tact_switch|push button]]’s top (B20) to [[gpio|D27]] and diagonal bottom (H22) to the blue (-) rail. Hold the button and watch both current paths light up together!',
        why: 'You can see two circuits collaborating: blue particles (button sense: D27→GND) trigger orange particles (LED drive: D26→LED→220Ω→GND).',
      },
    },
    notes: [
      'Hold the 3D button directly with your mouse or use the "Press Button" control below.',
      'If Lessons 02 and 04 feel familiar, Lesson 06 adds zero new parts—it just puts both side by side!',
    ],
    safetyNote: 'The 220Ω resistor protects the LED, making this circuit completely safe.',
  },

  '07_potentiometer': {
    title: '07. Read Analog Values (Potentiometer)',
    subtitle: '3V3 · D34 (ADC1) · GND — Turn the knob to read 0–4095',
    summary:
      'While buttons only report 0 or 1, turning a [[potentiometer|potentiometer]] smoothly varies the middle leg’s [[voltage|voltage]] from 0V to 3.3V. ESP32’s [[adc|D34 (ADC1)]] converts it into a 0–4095 number.',
    code: EN_CODE_07_POTENTIOMETER,
    componentLabels: {
      pot1: '10kΩ Potentiometer',
    },
    wireLabels: {
      w_3v3_pot: {
        label: '3V3 → Potentiometer End',
        description: 'Supplies the 3.3V reference voltage to one outer leg of the potentiometer.',
      },
      w_d34_pot: {
        label: 'Potentiometer Middle Leg → D34',
        description: 'Sends the divided voltage (0–3.3V) from the wiper to analog pin D34.',
      },
      w_gnd_pot: {
        label: 'Potentiometer Other End → GND',
        description: 'Connects the opposite outer leg to 0V (GND) to create a 0–3.3V scale.',
      },
    },
    steps: {
      s07_power: {
        title: 'Step 1: Connect 3.3V and GND to the two outer legs',
        description:
          'Wire [[vcc_3v3|3V3]] (red) to row 10 and [[gnd|GND]] (black) to row 14 on the potentiometer’s two outer legs.',
        why: 'Putting 3.3V on one end and 0V on the other creates a voltage slide so turning the knob picks any voltage in between.',
      },
      s07_wiper: {
        title: 'Step 2: Wire the middle leg to input-only pin D34',
        description:
          'Connect the middle leg (row 12) with a blue wire to ESP32 [[input_only_pin|D34]]. Turn the knob and watch the Serial Monitor sweep from 0 to 4095!',
        why: 'D34 is an [[adc|ADC1]] pin, so it keeps reading analog sensors smoothly even after you turn on Wi-Fi.',
      },
    },
    notes: [
      'Drag the potentiometer slider below (or the 3D knob itself) and watch both raw 0–4095 and mV readings change.',
      'Swapping the 3.3V and GND outer legs is harmless—it simply reverses the turn direction.',
      'Warning: NEVER connect to 5V VIN! ESP32 input pins are rated for 3.3V max.',
    ],
    safetyNote: 'With 3.3V across a 10 kΩ potentiometer, only 0.33 mA flows—super safe.',
  },

  '08_pwm_fade': {
    title: '08. Smooth LED Brightness with PWM',
    subtitle: 'Same wiring as Lesson 02 · 0–255 breathing light effect',
    summary:
      'Using the exact same LED wiring as Lesson 02, [[pwm|PWM]] toggles power 5,000 times per second. Changing the ON-time ratio (0–255) makes the LED breathe smoothly from dark to bright.',
    code: EN_CODE_08_PWM_FADE,
    componentLabels: {
      led1: 'Green LED',
      res1: '220Ω Resistor',
    },
    wireLabels: {
      w_gnd_rail: {
        label: 'Common GND Rail Link',
        description: 'Connects ESP32 GND to the blue (-) rail.',
      },
      w_d26_led: {
        label: 'D26 (PWM) → LED Long Leg (+)',
        description: 'Sends high-speed PWM pulses from D26 to the LED’s long leg (+).',
      },
      w_res_gnd: {
        label: '220Ω Resistor → GND Rail',
        description: 'Returns current through the 220Ω resistor to the blue (-) rail.',
      },
    },
    steps: {
      s08_wiring: {
        title: 'Step 1: Same safe LED wiring as Lesson 02',
        description:
          'Wired in the exact same order: [[gpio|D26]] → [[led_polarity|LED long leg (+)]] → short leg (-) → [[resistance|220Ω resistor]] → [[gnd|GND]]. Only the code changed!',
        why: 'Without moving a single wire, software alone can create completely different hardware behavior.',
      },
      s08_pwm: {
        title: 'Step 2: Blink faster than the eye can see (PWM)',
        description:
          'As `ledcWrite(26, duty)` sweeps `0–255` up and down, watch the 3D LED glow and [[current|current flow]] particles breathe in sync.',
        why: 'Digital pins can only output 3.3V or 0V, but toggling at 5,000 Hz while varying the ON ratio looks like smooth dimming to human eyes.',
      },
    },
    notes: [
      'In ESP32 Arduino core 3.x, use `ledcAttach(pin, freq, res)` instead of the old `ledcSetup()` so it compiles cleanly.',
      'Enable Current Flow view to see the particles speed up and brighten as the PWM duty rises.',
    ],
    safetyNote: 'The 220Ω resistor safely limits current at all brightness levels.',
  },

  // --------------------------------------------------------------------------
  // Sensor Track S1..S6
  // --------------------------------------------------------------------------
  s1_light_nightlamp: {
    title: 'S1. LDR Automatic Night Lamp',
    subtitle: 'Light sensor (D34, 3V3) + Yellow LED (D26) · Auto ON in the dark',
    summary:
      'Read ambient room brightness from the [[ldr|LDR light sensor]] on [[adc|D34 (ADC1)]], and automatically switch on a warm yellow [[led_polarity|LED]] night lamp whenever light drops to 40% or below.',
    code: EN_CODE_S1_LIGHT_NIGHTLAMP,
    componentLabels: {
      led1: 'Yellow Night Lamp LED',
      res1: '220Ω Resistor',
      ldr1: 'Light Sensor Module (LDR)',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_3v3_rail: { label: 'Right 3.3V Rail' },
      w_bridge_gnd: { label: 'Right GND Bridge' },
      w_d26_led: { label: 'D26 → Yellow LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_ldr_vcc: { label: 'LDR VCC → 3V3' },
      w_ldr_sig: { label: 'LDR SIG → D34' },
      w_ldr_gnd: { label: 'LDR GND' },
    },
    steps: {
      ss1_ldr: {
        title: 'Step 1: Wire the LDR to 3V3 and D34 (ADC1)',
        description:
          'Connect the [[ldr|LDR]]’s VCC to [[vcc_3v3|3V3]], GND to [[gnd|GND]], and middle SIG (AO) pin to [[adc|D34 (ADC1)]] to read brightness from 0 to 4095.',
        why: 'It uses the exact same 3-wire analog reading as the potentiometer (Lesson 07)—just with light instead of a knob!',
      },
      ss1_auto: {
        title: 'Step 2: Drag the brightness slider below 40% to test auto-ON',
        description:
          'Lower the brightness slider below **40%** and the yellow LED switches on automatically; raise it to **41%+** and it turns off!',
        why: 'Sensor input (light) → condition (`<= 40`) → output (LED) is the core formula of every automated circuit.',
      },
    },
    notes: [
      'Move the brightness slider back and forth across 40% while watching the Serial Monitor and LED.',
      'Power the LDR from `3V3` (3.3V). Using `VIN` (5V) could send overvoltage into pin D34.',
    ],
    safetyNote: '3.3V power and a 220Ω protective resistor keep this circuit 100% safe.',
  },

  s2_obstacle_alarm: {
    title: 'S2. IR Obstacle Proximity Alarm',
    subtitle: 'IR sensor (D33, Active LOW) + Active Buzzer (D25) + Red LED',
    summary:
      'Detect an approaching hand or object without touching it using the [[obstacle_sensor|IR obstacle sensor]], triggering a red LED and [[active_buzzer|active buzzer]] alarm! Learn **Active LOW** logic where `OUT` drops to `LOW (0)` on detection.',
    code: EN_CODE_S2_OBSTACLE_ALARM,
    componentLabels: {
      led1: 'Warning Red LED',
      res1: '220Ω Resistor',
      buz1: 'Active Buzzer',
      obs1: 'IR Obstacle Sensor',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_3v3_rail: { label: 'Right 3.3V Rail' },
      w_bridge_gnd: { label: 'Right GND Bridge' },
      w_d26_led: { label: 'D26 → Red LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_buz_pos: { label: 'D25 → Buzzer (+)' },
      w_buz_neg: { label: 'Buzzer (-) → GND' },
      w_obs_vcc: { label: 'Obstacle VCC → 3V3' },
      w_obs_out: { label: 'Obstacle OUT → D33' },
      w_obs_gnd: { label: 'Obstacle GND' },
    },
    steps: {
      ss2_active_low: {
        title: 'Step 1: Understand Active LOW (drops to LOW when detected)',
        description:
          'The [[obstacle_sensor|IR obstacle sensor]] outputs `HIGH (1)` when clear, and drops to `LOW (0)` when an object reflects infrared light back.',
        why: 'That is why the code checks `digitalRead(33) == LOW` to detect an obstacle.',
      },
      ss2_alarm: {
        title: 'Step 2: Toggle [Obstacle] below to trigger LED + Active Buzzer',
        description:
          'Turn on the **`Obstacle`** toggle below! The sensor’s indicator LED lights up, and both the `D26` red LED and `D25` [[active_buzzer|active buzzer]] sound rings fire together.',
        why: 'An active buzzer has a built-in oscillator, so simply sending `digitalWrite(25, HIGH)` makes it beep immediately.',
      },
    },
    notes: [
      'On real parts, an active buzzer has a black sealed epoxy bottom (beeps on HIGH), while a passive buzzer shows a green PCB underneath (plays melodies with tone()).',
      'Turn the blue cross-head trimmer on the sensor with a screwdriver to tune its sensing range.',
    ],
    safetyNote: 'Always connect the IR obstacle sensor’s VCC to 3V3.',
  },

  s3_pir_motion_light: {
    title: 'S3. PIR Entryway Light & Chime',
    subtitle: 'PIR (D33, VIN 5V!) + Green LED (D26) + Passive Buzzer (D25 tone)',
    summary:
      'When the [[pir|PIR motion sensor]] (**5V VIN**) detects human movement, a green entryway LED lights up and the [[passive_buzzer|passive buzzer]] plays a C–E–G welcome chime with `tone()`!',
    code: EN_CODE_S3_PIR_MOTION_LIGHT,
    componentLabels: {
      led1: 'Entryway Green LED',
      res1: '220Ω Resistor',
      buz1: 'Passive Buzzer (Melody)',
      pir1: 'PIR Motion Sensor (5V)',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_bridge_gnd: { label: 'Right GND Bridge' },
      w_d26_led: { label: 'D26 → Green LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_buz_pos: { label: 'D25 → Passive Buzzer (+)' },
      w_buz_neg: { label: 'Buzzer (-) → GND' },
      w_pir_vin: { label: 'PIR VCC → VIN (5V Required!)' },
      w_pir_out: { label: 'PIR OUT → D33' },
      w_pir_gnd: { label: 'PIR GND' },
    },
    steps: {
      ss3_pir_5v: {
        title: 'Step 1: Power the PIR sensor from 5V (VIN)!',
        description:
          'The [[pir|PIR sensor (HC-SR501)]] needs 5V, so wire its VCC to [[vin|VIN]]. Its output (OUT) is internally regulated to 3.3V, making it completely safe to plug straight into `D33`.',
        why: 'Unlike S2’s IR obstacle sensor (3V3), the PIR module has an onboard 3.3V regulator that requires 5V on `VIN`.',
      },
      ss3_passive: {
        title: 'Step 2: Play a C–E–G melody with passive buzzer tone()',
        description:
          'Toggle **`Motion`** below to light the green LED and trigger the [[passive_buzzer|passive buzzer]] at 262 Hz (C) → 330 Hz (E) → 392 Hz (G).',
        why: 'A passive buzzer won’t sing on plain `HIGH`—you drive it with `tone(pin, freq, ms)` to create musical pitches!',
      },
    },
    notes: [
      'A real PIR sensor needs 30–60 seconds after power-up to calibrate to room infrared levels.',
      'Compare S2 (IR obstacle: object reflection, 3V3, Active LOW) with S3 (PIR: human body heat, VIN 5V, Active HIGH)!',
    ],
    safetyNote: 'PIR OUT uses 3.3V logic, so it is completely safe on ESP32 pin D33.',
  },

  s4_dht11_oled_monitor: {
    title: 'S4. DHT11 + OLED Weather Monitor',
    subtitle: 'DHT11 (D32) + 0.96" I2C OLED (D21/D22) · Mini desk weather station',
    summary:
      'Measure temperature and humidity with the sky-blue [[dht11|DHT11 sensor]] (`D32`) and display them live on a [[oled|0.96" OLED screen]] wired with just 2 [[i2c|I2C]] lines (`D21`/`D22`).',
    code: EN_CODE_S4_DHT11_OLED_MONITOR,
    componentLabels: {
      oled1: '0.96" I2C OLED',
      dht1: 'DHT11 Temp/Humidity Sensor',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_3v3_rail: { label: 'Left 3.3V Rail' },
      w_bridge_gnd: { label: 'Right GND Rail' },
      w_bridge_3v3: { label: 'Right 3.3V Rail' },
      w_oled_gnd: { label: 'OLED GND' },
      w_oled_vcc: { label: 'OLED VCC → 3V3' },
      w_oled_scl: { label: 'D22 (SCL) → OLED' },
      w_oled_sda: { label: 'D21 (SDA) → OLED' },
      w_dht_vcc: { label: 'DHT11 VCC → 3V3' },
      w_dht_data: { label: 'DHT11 DATA → D32' },
      w_dht_gnd: { label: 'DHT11 GND' },
    },
    steps: {
      ss4_both3v3: {
        title: 'Step 1: Share 3.3V (3V3) power between DHT11 and OLED',
        description:
          'Both [[dht11|DHT11]] (`D32`) and [[oled|OLED]] (`D21/D22`) run on [[vcc_3v3|3V3]], so they share the red (+) power rail.',
        why: 'Feeding 3V3 once to the power rail lets you neatly power multiple 3.3V modules together.',
      },
      ss4_live: {
        title: 'Step 2: Move the temperature slider to watch the 3D OLED update',
        description:
          'Slide the temperature above **30°C** or below **20°C**! The 3D OLED screen on the breadboard updates its reading and status message live.',
        why: 'You now have a standalone gadget that shows live info without needing a PC Serial Monitor!',
      },
    },
    notes: [
      'DHT11 is slow to sample, so wait at least 2 seconds (`delay(2000)`) between reads to avoid NaN errors.',
      'If the OLED stays blank, check first that SDA (`D21`) and SCL (`D22`) aren’t swapped!',
    ],
    safetyNote: 'All parts operate safely on 3.3V power.',
  },

  s5_rgb_mood_lamp: {
    title: 'S5. Potentiometer RGB Mood Lamp',
    subtitle: '4-pin RGB LED (D25/D26/D27 + 3× 220Ω) + Potentiometer (D34)',
    summary:
      'Mix Red (`D25`), Green (`D26`), and Blue (`D27`) [[pwm|PWM]] channels inside a [[rgb_led|4-pin RGB LED]] using a [[potentiometer|potentiometer]] (`D34`) to sweep every color of the rainbow!',
    code: EN_CODE_S5_RGB_MOOD_LAMP,
    componentLabels: {
      rgb1: '4-Pin RGB LED',
      res_r: '220Ω (Red)',
      res_g: '220Ω (Green)',
      res_b: '220Ω (Blue)',
      pot1: 'Color Control Potentiometer',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_bridge_gnd: { label: 'Right GND Rail' },
      w_rgb_r: { label: 'D25 → 220Ω → R' },
      w_rgb_com: { label: 'RGB Common (-) → GND' },
      w_rgb_g: { label: 'D26 → 220Ω → G' },
      w_rgb_b: { label: 'D27 → 220Ω → B' },
      w_pot_3v3: { label: '3V3 → Potentiometer Left' },
      w_pot_d34: { label: 'Potentiometer Middle → D34' },
      w_pot_gnd: { label: 'Potentiometer Right → GND' },
    },
    steps: {
      ss5_res3: {
        title: 'Step 1: One 220Ω resistor on EACH of R, G, and B!',
        description:
          'An [[rgb_led|RGB LED]] houses 3 LEDs inside. Wire its longest leg (common `-`) to [[gnd|GND]], and give each color pin—R (`D25`), G (`D26`), B (`D27`)—its own [[resistance|220Ω resistor]].',
        why: 'Sharing one resistor on the common leg causes uneven brightness when colors mix. Dedicated resistors on all 3 channels is best practice!',
      },
      ss5_hue: {
        title: 'Step 2: Turn the potentiometer knob to mix rainbow colors',
        description:
          'Slowly drag the potentiometer slider (or 3D knob)! Watch the 3D RGB LED blend smoothly through Red → Yellow → Green → Cyan → Blue → Magenta.',
        why: 'Mixing the three primary colors of light (R, G, B) with 0–255 [[pwm|PWM]] ratios can create millions of hues.',
      },
    },
    notes: [
      'The longest leg is common cathode (-) GND. From left to right, the order is usually R · Common(-) · G · B.',
      'Turn on Current Flow view to watch red, green, and blue current particles rise and fall as you turn the knob!',
    ],
    safetyNote: 'All 3 channels (R/G/B) are individually protected by 220Ω resistors.',
  },

  s6_relay_smart_switch: {
    title: 'S6. 5V 2-Channel Relay Smart Switch',
    subtitle: '5V Relay (VIN 5V, D26/D27) + Button (D14) · Safe lab without AC mains',
    summary:
      'A [[relay|5V 2-channel relay module]] uses a tiny ESP32 signal to pull an internal electromagnet and `click` a switch. Practice toggling CH1 (`D26`) and CH2 (`D27`) safely with a button (`D14`)—**no AC wall power** needed!',
    code: EN_CODE_S6_RELAY_SMART_SWITCH,
    componentLabels: {
      rel1: '5V 2-Channel Relay',
      btn1: 'Relay Toggle Button',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_bridge_gnd: { label: 'Right GND Rail' },
      w_rel_vin: { label: 'Relay VCC → VIN (5V Required!)' },
      w_rel_in1: { label: 'D26 → Relay IN1' },
      w_rel_in2: { label: 'D27 → Relay IN2' },
      w_rel_gnd: { label: 'Relay GND' },
      w_btn_d14: { label: 'D14 → Button Top' },
      w_btn_gnd: { label: 'Button Diagonal → GND' },
    },
    steps: {
      ss6_5v: {
        title: 'Step 1: Verify relay coil power = VIN (5V)!',
        description:
          'A [[relay|5V relay module]] needs 5V to energize its electromagnet coil, so wire VCC to [[vin|VIN (5V)]]. Connect control pins `IN1=D26` and `IN2=D27`.',
        why: 'On 3.3V (`3V3`), the status LED might glow dimly while the mechanical switch fails to click.',
      },
      ss6_toggle: {
        title: 'Step 2: Press the button to click CH1/CH2 relays!',
        description:
          'Press **`Press Button`** below! The **CH1 and CH2 status LEDs** on the blue relay module light up as current flows through `VIN → Relay Coil → GND`.',
        why: 'Most 2-channel relay modules are Active LOW (energized on `LOW`). That’s why `setup()` sets them `HIGH` (OFF) first.',
      },
    },
    notes: [
      '⚠ SAFETY WARNING: NEVER wire wall-outlet AC mains (110V/220V) or household appliances to the green screw terminals!',
      'The audible click and CH1/CH2 indicator LEDs are all you need to master relays safely.',
    ],
    safetyNote: 'Uses only low-voltage 5V USB power—100% safe as long as AC mains are never connected!',
  },

  // --------------------------------------------------------------------------
  // DeskMind AI Track 09..13
  // --------------------------------------------------------------------------
  '09_ai_wifi_led': {
    title: '09. Wi-Fi + LFM3 LED Control',
    subtitle: 'Same wiring as Lesson 06 · Local PC AI decides PWM brightness',
    summary:
      'Exact same button + LED wiring as Lesson 06! Without adding a single part, ESP32 talks over Wi-Fi to your PC’s local `llama.cpp` (**LFM3-1.7B**), and applies the returned [[tool_calling|Tool Call JSON]] to [[pwm|PWM]] brightness.',
    code: EN_CODE_09_AI_WIFI_LED,
    componentLabels: {
      led1: 'Red LED',
      res1: '220Ω Resistor',
      btn1: 'AI Trigger Button',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Common GND Rail' },
      w_d26_led: { label: 'D26 (PWM) → LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_d27_btn: { label: 'D27 → Button Top' },
      w_btn_gnd: { label: 'Button Diagonal → GND' },
    },
    steps: {
      s09_same: {
        title: 'Step 1: Same Lesson 06 wiring—just add a local PC AI brain!',
        description:
          'The hardware is identical to Lesson 06. Pressing the button makes ESP32 send a Wi-Fi request to `deskmind_server.py` on your PC.',
        why: 'ESP32 can’t run a large LLM directly, but linking over Wi-Fi to `llama.cpp` on your PC turns it into a free, private Physical AI.',
      },
      s09_tool: {
        title: 'Step 2: LFM3 commands brightness (0–255) via JSON Tool Call',
        description:
          'Move the brightness slider or press the button below! Watch **LFM3**’s [[tool_calling|Tool Call JSON]] appear in the right AI monitor and set the LED [[pwm|PWM]] brightness.',
        why: 'Because the AI returns structured JSON numbers instead of long prose, ESP32 can drive hardware reliably with zero guesswork.',
      },
    },
    notes: [
      'On real hardware, run `deskmind/server/deskmind_server.py` alongside `D:\\llama\\start-server.bat`.',
      'Since wiring is 100% identical to Lesson 06, you can jump into Physical AI without unplugging a single wire!',
    ],
    safetyNote: 'Safely protected by the 220Ω resistor and INPUT_PULLUP.',
  },

  '10_ai_sensor_router': {
    title: '10. 3 Sensors + Tev1 Router',
    subtitle: 'LDR (D34) · DHT11 (D32) · PIR (D33, 5V) + 75% Safety Gate',
    summary:
      'Add 3 senses: light ([[adc|D34]]), temp/humidity (`D32`), and [[pir|PIR motion]] (`D33`, **5V VIN**). Ultra-fast **Tev1 (0.8B)** classifies the desk state and only lets **LFM3** adjust the LED when **confidence ≥ 75%**!',
    code: EN_CODE_10_AI_SENSOR_ROUTER,
    componentLabels: {
      led1: 'Red LED',
      res1: '220Ω Resistor',
      ldr1: 'Light Sensor Module (LDR)',
      dht1: 'DHT11 Temp/Humidity Sensor',
      pir1: 'PIR Motion Sensor (5V)',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_3v3_rail: { label: 'Left 3.3V Rail' },
      w_bridge_gnd: { label: 'Right GND Bridge' },
      w_bridge_3v3: { label: 'Right 3.3V Bridge' },
      w_d26_led: { label: 'D26 (PWM) → LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_ldr_vcc: { label: 'LDR VCC → 3V3' },
      w_ldr_sig: { label: 'LDR SIG → D34 (ADC1)' },
      w_ldr_gnd: { label: 'LDR GND' },
      w_dht_vcc: { label: 'DHT11 VCC → 3V3' },
      w_dht_data: { label: 'DHT11 DATA → D32' },
      w_dht_gnd: { label: 'DHT11 GND' },
      w_pir_vin: { label: 'PIR VCC → VIN (5V Required!)' },
      w_pir_out: { label: 'PIR OUT → D33' },
      w_pir_gnd: { label: 'PIR GND' },
    },
    steps: {
      s10_sensors: {
        title: 'Step 1: Separate 3.3V sensors (LDR, DHT11) from 5V sensor (PIR)',
        description:
          'Wire the LDR (`D34`) and DHT11 (`D32`) to the [[vcc_3v3|3V3]] rail, and connect only the [[pir|PIR sensor]] (`D33`) VCC to 5V [[vin|VIN]].',
        why: 'Putting the LDR on [[adc|ADC1]] (`D34`) avoids Wi-Fi conflicts, and giving PIR 5V on `VIN` keeps motion sensing reliable!',
      },
      s10_gate: {
        title: 'Step 2: Test the Tev1 75% safety gate yourself',
        description:
          'Slide **brightness into the ambiguous 45–55% zone**! When **Tev1**’s confidence drops below 75%, the safety gate holds back action so the LED doesn’t flicker nervously.',
        why: 'Acting only when confident (≥75%) is a foundational safety rule in Physical AI.',
      },
    },
    notes: [
      'Adjust brightness (0–100%), temperature (18–36°C), and motion while watching the Tev1 probability bars on the right.',
      'In Edit mode, try moving PIR VCC from VIN to 3V3—the simulator immediately flags a 5V power warning!',
    ],
    safetyNote: 'PIR OUT is internally stepped down to 3.3V, so connecting it directly to D33 is completely safe.',
  },

  '11_ai_memory_oled': {
    title: '11. OLED + Buzzer · LFM3 Memory',
    subtitle: '0.96" OLED (D21/D22) + Buzzer (D25) · Closed-loop feedback',
    summary:
      'Add a [[oled|0.96" I2C OLED]] (`D21/D22`) and piezo buzzer (`D25`) to Stage 10! Now **LFM3** uses [[tool_calling|Tool Calls]] to draw live faces and messages on the 3D OLED and sound the buzzer if temp exceeds 30°C.',
    code: EN_CODE_11_AI_MEMORY_OLED,
    componentLabels: {
      oled1: '0.96" I2C OLED',
      led1: 'Red LED',
      res1: '220Ω Resistor',
      buz1: 'Piezo Buzzer',
      ldr1: 'Light Sensor Module (LDR)',
      dht1: 'DHT11 Temp/Humidity Sensor',
      pir1: 'PIR Motion Sensor (5V)',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_3v3_rail: { label: 'Left 3.3V Rail' },
      w_bridge_gnd: { label: 'Right GND Rail' },
      w_bridge_3v3: { label: 'Right 3.3V Rail' },
      w_oled_gnd: { label: 'OLED GND' },
      w_oled_vcc: { label: 'OLED VCC → 3V3' },
      w_oled_scl: { label: 'D22 (SCL) → OLED' },
      w_oled_sda: { label: 'D21 (SDA) → OLED' },
      w_d26_led: { label: 'D26 (PWM) → LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_buz_pos: { label: 'D25 → Buzzer (+)' },
      w_buz_neg: { label: 'Buzzer (-) → GND' },
      w_ldr_vcc: { label: 'LDR VCC → 3V3' },
      w_ldr_sig: { label: 'LDR SIG → D34' },
      w_ldr_gnd: { label: 'LDR GND' },
      w_dht_vcc: { label: 'DHT11 VCC → 3V3' },
      w_dht_data: { label: 'DHT11 DATA → D32' },
      w_dht_gnd: { label: 'DHT11 GND' },
      w_pir_vin: { label: 'PIR VCC → VIN (5V)' },
      w_pir_out: { label: 'PIR OUT → D33' },
      w_pir_gnd: { label: 'PIR GND' },
    },
    steps: {
      s11_oled: {
        title: 'Step 1: Wire the OLED with just 2 signal lines (D21 SDA, D22 SCL)',
        description:
          'The [[oled|0.96" OLED]] uses [[i2c|I2C]], drawing 128×64 faces and text over just 2 data wires (`D21`/`D22`) plus power.',
        why: 'Zoom in on the 3D OLED at the top of the breadboard to watch its AI model tag and facial expressions change live!',
      },
      s11_buzzer: {
        title: 'Step 2: Raise temperature above 30°C to hear the buzzer alert',
        description:
          'Slide the temperature above **30°C**! The OLED face switches to `(o_o)!`, current flows from `D25` to the piezo buzzer, and sound waves ripple outward.',
        why: 'Visual (OLED & LED) and audio (buzzer) feedback together create a true closed-loop Physical AI.',
      },
    },
    notes: [
      'Always connect OLED VCC to 3.3V (`3V3`).',
      'Try raising temperature past 30°C or toggling motion off to watch the OLED react in real time!',
    ],
    safetyNote: 'Safe power separation between all 3.3V parts and the 5V PIR sensor.',
  },

  '12_ai_multimodal_gemma': {
    title: '12. Gemma 4 Multimodal Vision',
    subtitle: 'Long-press button → PC Webcam + Gemma 4 advice → OLED/LED',
    summary:
      'Hold the button for **1.5+ seconds** to snap a webcam photo and ask **Gemma 4 E2B** multimodal AI about your desk! Switch webcam scenarios (`Focused`, `Sleepy`, `Empty Cup`, `Dark Desk`) below to watch the 3D OLED, LED, and buzzer respond.',
    code: EN_CODE_12_AI_MULTIMODAL_GEMMA,
    componentLabels: {
      oled1: '0.96" I2C OLED',
      led1: 'Red LED',
      res1: '220Ω Resistor',
      btn1: 'Vision Trigger Button',
      buz1: 'Piezo Buzzer',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Common GND Rail' },
      w_3v3_rail: { label: 'Common 3.3V Rail' },
      w_oled_gnd: { label: 'OLED GND' },
      w_oled_vcc: { label: 'OLED VCC → 3V3' },
      w_oled_scl: { label: 'D22 (SCL) → OLED' },
      w_oled_sda: { label: 'D21 (SDA) → OLED' },
      w_d26_led: { label: 'D26 (PWM) → LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_d27_btn: { label: 'D27 → Button Top' },
      w_btn_gnd: { label: 'Button Diagonal → GND' },
      w_buz_pos: { label: 'D25 → Buzzer (+)' },
      w_buz_neg: { label: 'Buzzer (-) → GND' },
    },
    steps: {
      s12_vision: {
        title: 'Step 1: Switch webcam scenarios to see Gemma 4 respond',
        description:
          'Pick **`Sleepy`** or **`Empty Cup`** in the dropdown below! **Gemma 4** interprets the scene, shows a face and tip on the 3D [[oled|OLED]], and drives the buzzer and LED.',
        why: 'Heavier multimodal models (Gemma 4) stay asleep until you long-press the button—saving GPU power and protecting privacy.',
      },
      s12_short_vs_long: {
        title: 'Step 2: Tell short press (LFM3) apart from long press (Gemma 4)',
        description:
          'Using `millis()`, the code measures hold time: under 1.5s calls fast **LFM3**, while 1.5s+ calls deep-vision **Gemma 4**.',
        why: 'Even a single physical button can dispatch two different AI brains cleanly based on hold duration!',
      },
    },
    notes: [
      'Even without a webcam, you can test scenarios right away with `DESKMIND_MOCK_VISION=1`.',
      'Switch the scenario to `Sleepy` to watch sound waves radiate from the 3D buzzer!',
    ],
    safetyNote: 'All components are safely wired within 3.3V/GND limits.',
  },

  '13_ai_deskmind_full': {
    title: '13. DeskMind Complete (3-Brain Full Set)',
    subtitle: 'All 7 parts unified · Tev1 → LFM3 → Gemma 4 full pipeline',
    summary:
      'All **7 components**—LED, button, buzzer, LDR, DHT11, [[pir|PIR]], and [[oled|OLED]]—together on one board with zero pin conflicts! **Tev1 → LFM3** tends your desk automatically, and a long press wakes **Gemma 4** vision for a complete 3-brain Physical AI.',
    code: EN_CODE_13_AI_DESKMIND_FULL,
    componentLabels: {
      oled1: '0.96" I2C OLED',
      led1: 'Red LED',
      res1: '220Ω Resistor',
      btn1: 'AI Trigger Button',
      buz1: 'Piezo Buzzer',
      ldr1: 'Light Sensor Module (LDR)',
      dht1: 'DHT11 Temp/Humidity Sensor',
      pir1: 'PIR Motion Sensor (5V)',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Left GND Rail' },
      w_3v3_rail: { label: 'Left 3.3V Rail' },
      w_bridge_gnd: { label: 'Right GND Rail' },
      w_bridge_3v3: { label: 'Right 3.3V Rail' },
      w_oled_gnd: { label: 'OLED GND' },
      w_oled_vcc: { label: 'OLED VCC → 3V3' },
      w_oled_scl: { label: 'D22 (SCL) → OLED' },
      w_oled_sda: { label: 'D21 (SDA) → OLED' },
      w_d26_led: { label: 'D26 (PWM) → LED (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND' },
      w_d27_btn: { label: 'D27 → Button Top' },
      w_btn_gnd: { label: 'Button Diagonal → GND' },
      w_buz_pos: { label: 'D25 → Buzzer (+)' },
      w_buz_neg: { label: 'Buzzer (-) → GND' },
      w_ldr_vcc: { label: 'LDR VCC → 3V3' },
      w_ldr_sig: { label: 'LDR SIG → D34' },
      w_ldr_gnd: { label: 'LDR GND' },
      w_dht_vcc: { label: 'DHT11 VCC → 3V3' },
      w_dht_data: { label: 'DHT11 DATA → D32' },
      w_dht_gnd: { label: 'DHT11 GND' },
      w_pir_vin: { label: 'PIR VCC → VIN (5V)' },
      w_pir_out: { label: 'PIR OUT → D33' },
      w_pir_gnd: { label: 'PIR GND' },
    },
    steps: {
      s13_left_right: {
        title: 'Step 1: Clean layout — outputs/controls left, sensors right',
        description:
          '[[oled|OLED]], LED+220Ω, button, and buzzer sit on the left, while LDR (`D34`), DHT11 (`D32`), and [[pir|PIR]] (`D33`, 5V) sit on the right—all 7 parts fit on one 30-row breadboard with zero overlap.',
        why: 'Grouping by role makes even a 7-component build easy to inspect and debug at a glance.',
      },
      s13_three_brains: {
        title: 'Step 2: Experience all 3 brains working together (Tev1 → LFM3 → Gemma 4)',
        description:
          'Normally **Tev1** gates light, temp, and motion at 75% for **LFM3** to act automatically; click **`Hold (Gemma4)`** below to have **Gemma 4** analyze the webcam scene and update the OLED and LED!',
        why: 'Combining fast reflexes (0.8B) + accurate tool calling (1.7B) + visual understanding (E2B) turns a single desktop PC into a real Physical AI.',
      },
    },
    notes: [
      'Conflict-free final pinout: D26 (LED), D27 (Button), D25 (Buzzer), D34 (LDR), D32 (DHT11), D33 (PIR·VIN 5V), D21/D22 (OLED·3V3).',
      'To run on real hardware, flash `deskmind/13_ai_deskmind_full/13_ai_deskmind_full.ino` and start `deskmind/server/deskmind_server.py`!',
    ],
    safetyNote: 'Complete final build with proper 3.3V/5V (VIN) separation and 220Ω LED protection.',
  },

  // --------------------------------------------------------------------------
  // Mistake Labs 1..3
  // --------------------------------------------------------------------------
  mistake_no_button_gnd: {
    title: 'Mistake Lab 1: Missing Button GND Wire',
    subtitle: 'The #1 beginner mistake where pressing the button does nothing!',
    summary:
      'In Lesson 06, one side of the button is wired to D27, but **the GND wire on the opposite leg is missing**. Press the button to see why nothing happens—and why it doesn’t hurt your board.',
    code: EN_CODE_06_BUTTON_LED,
    componentLabels: {
      led1: 'Red LED',
      res1: '220Ω Resistor',
      btn1: 'Push Button (No GND!)',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Common GND Rail Link' },
      w_d26_led: { label: 'D26 → LED Long Leg (+)' },
      w_res_gnd: { label: '220Ω Resistor → GND Rail' },
      w_d27_btn: { label: 'D27 → Button Top Leg' },
    },
    steps: {
      m1_try: {
        title: 'Step 1: Pressing the button does nothing at all',
        description:
          'Hold the button now! Nothing changes in the Serial Monitor and the LED stays dark, because row 22 below the button has no wire leading to [[gnd|GND]].',
        why: '[[input_pullup|INPUT_PULLUP]] only reads LOW (pressed) when electricity can drain to GND. Without a drain exit, closing the switch changes nothing.',
      },
      m1_fix: {
        title: 'Step 2: Fix it yourself in Edit mode',
        description:
          'Switch to the "Edit" tab and connect breadboard `H22` to the left blue rail `L-22`—the button comes to life immediately!',
        why: 'A missing wire is a 100% harmless mistake that never damages parts. Fix it with confidence.',
      },
    },
    notes: [
      'This is the most common real-world wiring slip. If a button ignores you, check its GND wire and diagonal legs first!',
      'Try adding a wire between H22 ↔ L-22 in Edit mode to fix the circuit.',
    ],
    safetyNote: 'Current simply doesn’t flow—there is zero risk of damaging the board or parts.',
  },

  mistake_led_reversed: {
    title: 'Mistake Lab 2: LED Plugged in Backwards',
    subtitle: 'Button works, Serial logs appear, but the LED stays dark (reversed polarity)',
    summary:
      'The button works fine and the Serial Monitor prints `"Button PRESSED"`, yet the LED never lights because its **long leg (+) and short leg (-) are swapped**.',
    code: EN_CODE_06_BUTTON_LED,
    componentLabels: {
      led1: 'Red LED (Reversed!)',
      res1: '220Ω Resistor',
      btn1: 'Push Button',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Common GND Rail Link' },
      w_d26_led: { label: 'D26 → LED Short Leg (-) (Backwards!)' },
      w_res_gnd: { label: '220Ω Resistor → GND Rail' },
      w_d27_btn: { label: 'D27 → Button Top Leg' },
      w_btn_gnd: { label: 'Button Diagonal Leg → GND Rail' },
    },
    steps: {
      m2_check: {
        title: 'Step 1: Button works normally, but the LED stays silent',
        description:
          'Pressing the button sends blue current through `D27 → Button → GND` and logs `"Button PRESSED"`. However, the [[led_polarity|LED]] is backwards, blocking current from D26.',
        why: 'An LED is a one-way valve (diode): electricity can only pass from the long leg (+) to the short leg (-).',
      },
      m2_safe: {
        title: 'Step 2: Flipping an LED backwards won’t break it!',
        description:
          'At 3.3V, reversing an LED won’t burn or damage it. Whenever an LED won’t light, simply flip it 180° first!',
        why: 'On a physical LED, the longer leg is (+), and the flat notch on the plastic rim marks the (-) side.',
      },
    },
    notes: [
      'LEDs have polarity (direction). Resistors don’t—they work the same way flipped either way.',
      'If the Serial Monitor shows "Button PRESSED" but the LED stays off, 9 times out of 10 the LED is reversed.',
    ],
    safetyNote: 'Reversing an LED at 3.3V is completely safe—just turn it around and it lights right up!',
  },

  mistake_no_resistor: {
    title: 'Mistake Lab 3: LED Without a Resistor (Danger!)',
    subtitle: 'Safely see why skipping the 220Ω resistor causes overcurrent',
    summary:
      'The **220Ω resistor between the LED’s short leg (-) and GND is missing**, wired straight to ground. The simulator safely displays red overcurrent warnings so you can see why a resistor is mandatory.',
    code: EN_CODE_08_PWM_FADE,
    componentLabels: {
      led1: 'Red LED (No Resistor · Overcurrent!)',
    },
    wireLabels: {
      w_gnd_rail: { label: 'Common GND Rail Link' },
      w_d26_led: { label: 'D26 → LED Long Leg (+)' },
      w_direct_gnd: {
        label: 'Danger! Direct LED (-) → GND Without Resistor',
        description: 'With no 220Ω resistor to limit flow, dangerous overcurrent rushes through!',
      },
    },
    steps: {
      m3_why_danger: {
        title: 'Step 1: A downhill slope with no brakes (resistor)',
        description:
          'Red [[current|overcurrent]] is surging through the LED. Once an LED turns on, it offers almost no resistance of its own—without a [[resistance|resistor]], current shoots past safe limits.',
        why: 'An ESP32 pin safely supplies ~20–40 mA and a standard LED handles ~20 mA. Skipping the resistor can burn out the LED or permanently damage the ESP32 pin.',
      },
      m3_solution: {
        title: 'Step 2: One 220Ω resistor keeps it safe for life!',
        description:
          'Placing a single [[resistance|220Ω resistor]] in series—on either the (+) side or (-) side of the LED—limits current gently to ~6 mA so both LED and board stay safe.',
        why: 'It works just like pinching a garden hose slightly to keep the water stream steady.',
      },
    },
    notes: [
      'On a real ESP32 board, NEVER plug an LED straight into a pin without a resistor!',
      '220Ω color bands: 5-band is Red·Red·Black·Black·Brown; 4-band is Red·Red·Brown·Gold.',
      'Whether placed before (+) or after (-) the LED, a series resistor brakes the current identically.',
    ],
    safetyNote: 'Wiring this on real hardware can burn out the LED or damage the ESP32 pin. Always include a 220Ω resistor!',
  },
};
