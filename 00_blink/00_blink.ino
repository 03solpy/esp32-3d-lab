const int BUTTON_PIN = 27;

void setup()
{
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  Serial.begin(115200);
  Serial.println("04. INPUT_PULLUP 버튼 읽기 시작! (안 누름=1 HIGH, 누름=0 LOW)");
}

void loop()
{
  int raw = digitalRead(BUTTON_PIN);
  bool pressed = (raw == LOW);

  static int lastRaw = -1;
  if (raw != lastRaw) {
    Serial.print("D27 값: ");
    Serial.print(raw);
    Serial.println(pressed ? " (LOW)  → 버튼 눌림!" : " (HIGH) → 버튼 뗌 (평소 상태)");
    lastRaw = raw;
  }
  delay(10);
}