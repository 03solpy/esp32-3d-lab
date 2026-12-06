export interface EnBlankOverlay {
  placeholder?: string;
  wrongHint: string;
}

export interface EnChallengeOverlay {
  title: string;
  /** Used by code-fill and circuit-build / circuit-fix */
  goal?: string;
  /** Translated code comments for code-fill (all {{bN}} placeholders & C++ identifiers intact) */
  codeTemplate?: string;
  /** Per-blank placeholder & wrongHint (expected answers are NEVER changed) */
  blanks?: Record<string, EnBlankOverlay>;
  /** Used by predict-quiz */
  question?: string;
  choices?: string[];
  /** Optional override for broken starter wires in circuit-fix */
  starterWireLabels?: Record<string, string>;
  hints: string[];
  explanation: string;
}

export const EN_CHALLENGES: Record<string, EnChallengeOverlay> = {
  // ==========================================================================
  // 00. Blink Onboard Blue LED
  // ==========================================================================
  ch_00_code_review: {
    title: 'Complete the Onboard Blue LED Blink Sketch',
    goal: 'Read the comments and fill in 4 blanks to set GPIO 2 as an output and blink it ON/OFF.',
    codeTemplate: `const int LED_PIN = 2; // Built-in blue LED on board

void setup() {
  // 1) Set LED_PIN to 'output' mode to send electricity out
  pinMode(LED_PIN, {{b1}});
  // 2) Start Serial Monitor communication at 115200 baud
  Serial.begin({{b2}});
}

void loop() {
  // 3) Turn the blue LED ON (output 3.3V)
  digitalWrite(LED_PIN, {{b3}});
  delay(500);
  // 4) Turn the blue LED OFF (output 0V)
  digitalWrite(LED_PIN, {{b4}});
  delay(500);
}`,
    blanks: {
      b1: { placeholder: 'output mode', wrongHint: 'The mode for sending electricity out of a pin is OUTPUT.' },
      b2: { placeholder: 'baud rate', wrongHint: 'In these ESP32 labs, set the Serial speed to 115200.' },
      b3: { placeholder: 'turn ON', wrongHint: 'Outputting 3.3V to light the LED uses HIGH.' },
      b4: { placeholder: 'turn OFF', wrongHint: 'Dropping to 0V to turn off the LED uses LOW.' },
    },
    hints: [
      'The mode for sending electricity out is OUTPUT, and the signal to turn it on is HIGH.',
      'Use 115200 to match the baud rate in the bottom-right of the Serial Monitor.',
    ],
    explanation:
      '[[output|OUTPUT]] opens the pin like a faucet, and alternating [[high_low|HIGH/LOW]] between 3.3V and 0V makes the LED blink.',
  },
  ch_00_code_apply: {
    title: 'Apply: Build an Asymmetric Blink (1s ON, 0.2s OFF)',
    goal: 'Use milliseconds (1000 ms = 1 second) in delay() to make the LED stay ON for 1s and OFF for 0.2s.',
    codeTemplate: `const int LED_PIN = 2;

void setup() {
  {{b1}}(LED_PIN, OUTPUT); // Function that sets a pin's role
  Serial.begin(115200);
}

void loop() {
  {{b2}}(LED_PIN, HIGH);   // Function that turns the LED on
  Serial.println("ON");
  delay({{b3}});            // Wait 1 second (in milliseconds)

  digitalWrite(LED_PIN, LOW);
  delay({{b4}});            // Wait 0.2 seconds (in milliseconds)
}`,
    blanks: {
      b1: { placeholder: 'setup fn', wrongHint: 'The Arduino function that sets a pin’s role is pinMode.' },
      b2: { placeholder: 'output fn', wrongHint: 'The function that sends HIGH/LOW to a digital pin is digitalWrite.' },
      b3: { placeholder: '1s = ?', wrongHint: '1 second equals 1000 milliseconds (ms).' },
      b4: { placeholder: '0.2s = ?', wrongHint: '0.2 seconds equals 200 milliseconds (ms).' },
    },
    hints: [
      '1s = 1000 ms, 0.5s = 500 ms, and 0.2s = 200 ms.',
      'Set the pin role with pinMode, and switch it on/off with digitalWrite.',
    ],
    explanation:
      'Because delay() counts in milliseconds (1/1000 of a second), passing 1000 and 200 creates an asymmetric blink rhythm.',
  },
  ch_00_quiz: {
    title: 'What happens if you forget delay(500)?',
    question:
      'Inside `loop()`, if you write `digitalWrite(2, LOW);` right after `digitalWrite(2, HIGH);` with no `delay()` in between, what will the blue LED look like to your eyes?',
    choices: [
      'It still blinks slowly every 0.5 seconds',
      'It switches so fast that it looks dimly lit or barely visible',
      'The ESP32 overheats and immediately breaks',
      'Arduino throws a compile error and refuses to upload',
    ],
    hints: ['The ESP32 can execute millions of instructions every single second.'],
    explanation:
      'The ESP32 loops millions of times per second, so without `delay()` your eyes cannot follow the blink. It will not hurt the board, but you need `delay` to see it blink.',
  },

  // ==========================================================================
  // 01. Always-On Breadboard LED
  // ==========================================================================
  ch_01_code: {
    title: 'Complete Serial Status Output for Always-On LED',
    goal: 'Print a status message to the Serial Monitor every 3 seconds while the 3.3V LED stays lit.',
    codeTemplate: `void setup() {
  // 1) Start talking to the PC Serial Monitor at 115200 baud
  {{b1}}(115200);
  Serial.println("01. Always-On LED Started!");
}

void loop() {
  // 2) Print a status line with a newline at the end
  Serial.{{b2}}("3.3V current flowing through LED and 220 ohm resistor to GND...");
  // 3) Print once every 3 seconds (3000 ms)
  delay({{b3}});
}`,
    blanks: {
      b1: { placeholder: 'start serial', wrongHint: 'Start Serial communication with Serial.begin.' },
      b2: { placeholder: 'print line', wrongHint: 'Use println to print text followed by a new line.' },
      b3: { placeholder: '3s = ?', wrongHint: '3 seconds equals 3000 milliseconds.' },
    },
    hints: ['Start with Serial.begin(115200) and print one line at a time with Serial.println().'],
    explanation:
      'The 3V3 pin outputs 3.3V continuously even without pin control in code. Serial prints act like a live notebook for observing your circuit.',
  },
  ch_01_circuit: {
    title: '3D Circuit Build: Wire 3V3 and GND to Light the LED',
    goal: 'A red LED and 220Ω resistor are already on the breadboard. Add jumper wires to complete 3V3 → LED(+) → LED(-) → 220Ω → GND!',
    hints: [
      'Connect a red wire from ESP32 3V3 to an open hole in row 8 (A8–E8), where the LED’s long leg (+) sits.',
      'Connect a black wire from the bottom leg of the 220Ω resistor (row 14, A14–E14) to ESP32 GND (or via the blue - rail).',
    ],
    explanation:
      'No matter which empty hole you pick on the same [[breadboard_strip|horizontal row]], completing the loop `3V3 → LED(+) → LED(-) → 220Ω → GND` lights the LED safely!',
  },
  ch_01_quiz: {
    title: 'What happens if you plug an LED in backwards?',
    question:
      'In a normal 3.3V circuit with a 220Ω resistor, what happens if you flip the LED 180° so the long leg (+) and short leg (-) are reversed?',
    choices: [
      'The LED immediately pops and damages the board',
      'It simply stays off—at 3.3V it will not be damaged',
      'The LED lights up in the opposite color (blue)',
      'The LED shines twice as bright',
    ],
    hints: ['An LED is a one-way door (diode). When the door is shut, no current flows.'],
    explanation:
      'An [[led_polarity|LED]] only lets current flow from its long leg (+) to short leg (-). At 3.3V, plugging it backwards is completely harmless—just flip it around!',
  },

  // ==========================================================================
  // 02. Blink LED with OUTPUT Pin (D26)
  // ==========================================================================
  ch_02_code: {
    title: 'Blink External LED Using D26 OUTPUT',
    goal: 'Configure pin D26 as an output and alternate HIGH/LOW to blink the external LED.',
    codeTemplate: `// Pin connected to the external LED's long leg (+)
const int LED_PIN = {{b1}};

void setup() {
  // Set D26 as an electrical faucet (output)
  pinMode(LED_PIN, {{b2}});
}

void loop() {
  digitalWrite(LED_PIN, {{b3}}); // Open faucet (3.3V)
  delay(500);
  digitalWrite(LED_PIN, {{b4}}); // Close faucet (0V)
  delay(500);
}`,
    blanks: {
      b1: { placeholder: 'pin number', wrongHint: 'The external LED is wired to GPIO 26 (D26).' },
      b2: { placeholder: 'pin mode', wrongHint: 'Use OUTPUT to send electricity out of a pin.' },
      b3: { placeholder: 'turn ON', wrongHint: 'Use HIGH to output 3.3V.' },
      b4: { placeholder: 'turn OFF', wrongHint: 'Use LOW to drop the pin to 0V.' },
    },
    hints: ['Pin number is 26, mode is OUTPUT, and ON/OFF are HIGH and LOW.'],
    explanation:
      'Setting `D26` as [[output|OUTPUT]] instead of using 3V3 lets your code output 3.3V only when you want.',
  },
  ch_02_circuit: {
    title: '3D Circuit Fix: Move the Always-On LED Wire to D26',
    goal: 'Right now the LED wire is plugged into 3V3, so it stays on even when code writes LOW! Move just ONE wire to D26 so it blinks.',
    hints: [
      'Click the red wire (3V3 → A8) to select it, then move its start endpoint from 3V3 to ESP32 D26!',
      'Confirm the change in the right inspector or bottom wire-edit tray to pass right away.',
    ],
    explanation:
      '[[vcc_3v3|3V3]] is always-on power, while `D26` is a code-controlled [[output|output pin]]. Moving a single wire completely changes how the hardware behaves!',
  },
  ch_02_quiz: {
    title: 'Will the LED light if you plug it into D34 instead of D26?',
    question:
      'If you change Lesson 02’s code to `const int LED_PIN = 34;` and plug the LED’s long leg (+) into `D34`, will the LED blink?',
    choices: [
      'Yes, it blinks every 0.5 seconds just like D26',
      'No—D34–D39 are input-only pins and cannot output electricity',
      'It outputs 5V instead of 3.3V and glows brighter',
      'It only lights up when you press a button',
    ],
    hints: ['Think about the blue "input-only" pins on the ESP32 pinmap: D34, D35, VP, and VN.'],
    explanation:
      '[[input_only_pin|GPIO 34–39 (D34, D35, VP, VN)]] have no output driver circuitry inside, so they cannot drive an LED or buzzer. Always use safe general pins like D26, D25, or D32 for outputs.',
  },

  // ==========================================================================
  // 03. Plain INPUT & Floating Noise
  // ==========================================================================
  ch_03_code: {
    title: 'Read Voltage on D27 in Plain INPUT Mode',
    goal: 'Configure D27 as a plain INPUT (no pull-up/pull-down) and print its digital value to the Serial Monitor.',
    codeTemplate: `const int PROBE_PIN = {{b1}}; // Pin with the probe wire

void setup() {
  // 1) Plain input mode with no internal springs
  pinMode(PROBE_PIN, {{b2}});
  Serial.begin(115200);
}

void loop() {
  // 2) Read the pin's current digital value (0 or 1)
  int val = {{b3}}(PROBE_PIN);
  Serial.println(val == HIGH ? "1 (HIGH)" : "0 (LOW)");
  delay(200);
}`,
    blanks: {
      b1: { placeholder: 'pin number', wrongHint: 'The probe wire is plugged into pin 27 (D27).' },
      b2: { placeholder: 'input mode', wrongHint: 'Plain input mode without pull-up or pull-down is INPUT.' },
      b3: { placeholder: 'read fn', wrongHint: 'The function that reads 0 or 1 from a digital pin is digitalRead.' },
    },
    hints: ['If writing is digitalWrite, reading a digital pin is digitalRead.'],
    explanation:
      '[[input|INPUT]] mode and `digitalRead()` listen to whether the pin’s voltage is closer to 3.3V (1) or 0V (0).',
  },
  ch_03_circuit: {
    title: '3D Circuit Build: Plug 1 Probe Wire into D27',
    goal: 'Connect just ONE jumper wire from ESP32 D27 to any empty breadboard hole so you can observe floating noise.',
    hints: [
      'Click [+ Wire] in the bottom dock and connect D27 to an empty breadboard hole (e.g., D16).',
      'Make sure the far end does NOT touch 3V3 or GND so it stays floating in midair!',
    ],
    explanation:
      'Leaving one end of a D27 wire in an empty hole lets it act like an antenna so you can observe [[floating|floating]] noise firsthand.',
  },
  ch_03_quiz: {
    title: 'Does a floating INPUT pin read 0 or 1 in midair?',
    question:
      'With `pinMode(27, INPUT)` and no pull-up or pull-down, what will the Serial Monitor print when the D27 wire sits unconnected in midair?',
    choices: [
      'Always exactly 0 (LOW) since no electricity is connected',
      '0 and 1 bounce around randomly as the wire picks up stray static like an antenna',
      'Always locked firmly to 1 (HIGH)',
      'The board crashes and reboots because it cannot decide',
    ],
    hints: ['"Nothing connected means 0V" is the #1 misconception beginners have!'],
    explanation:
      'Open air is NOT 0V (GND)! An unanchored pin enters a [[floating|floating]] state, flickering randomly between 0 and 1 from nearby static or even your hand.',
  },

  // ==========================================================================
  // 04. INPUT_PULLUP + Push Button
  // ==========================================================================
  ch_04_code: {
    title: 'Detect Button Presses with INPUT_PULLUP',
    goal: 'Enable the internal upward spring and check the exact value (LOW) that means the button is pressed.',
    codeTemplate: `const int BUTTON_PIN = 27;

void setup() {
  // 1) Enable the internal upward spring to hold 1 (HIGH) when idle
  pinMode(BUTTON_PIN, {{b1}});
  Serial.begin(115200);
}

void loop() {
  // 2) Read the button state
  int raw = {{b2}}(BUTTON_PIN);
  // 3) With PULLUP, which value means 'pressed'?
  bool pressed = (raw == {{b3}});
  delay(10);
}`,
    blanks: {
      b1: { placeholder: 'pull-up mode', wrongHint: 'Enable the internal upward spring with INPUT_PULLUP.' },
      b2: { placeholder: 'read fn', wrongHint: 'Read a digital pin’s 0/1 value with digitalRead.' },
      b3: { placeholder: 'pressed val', wrongHint: 'Pressing connects the pin to GND (0V), so LOW means pressed!' },
    },
    hints: ['With PULLUP, idle is HIGH and pressing connects to GND to become LOW.'],
    explanation:
      'With [[input_pullup|INPUT_PULLUP]], released = 1 (HIGH) and pressed = 0 (LOW) when bridged to [[gnd|GND]], so check `raw == LOW`.',
  },
  ch_04_circuit: {
    title: '3D Circuit Fix: Repair the Unresponsive Button',
    goal: 'D27 is wired to the button, yet pressing it never drops to 0 (LOW)! Find and connect the 1 missing wire.',
    hints: [
      'The button’s diagonally opposite leg (row 18, F18–J18) isn’t connected to anything!',
      'Connect a black wire from H18 (or any open hole on row 18) to an ESP32 GND pin.',
    ],
    explanation:
      'D27 needs a [[gnd|GND]] exit path through the button to drop to 0 (LOW) when pressed. This is the #1 real-world beginner wiring slip!',
  },
  ch_04_quiz: {
    title: 'What does INPUT_PULLUP read when you are NOT pressing the button?',
    question:
      'With `pinMode(27, INPUT_PULLUP)` and a button properly wired between `D27 ↔ GND`, what does `digitalRead(27)` return while the button is **released**?',
    choices: [
      '0 (LOW) — because it is not pressed',
      '1 (HIGH) — the internal upward spring pulls it up to 3.3V',
      'It keeps flickering between 0 and 1',
      'It returns 4095',
    ],
    hints: ['The "UP" in PULLUP means pulling the voltage UP to 3.3V (1)!'],
    explanation:
      '"Not pressed must be 0" is a classic trap! [[input_pullup|INPUT_PULLUP]] holds the pin at 3.3V (`1, HIGH`) at rest, and drops to `0 (LOW)` when pressed to GND.',
  },

  // ==========================================================================
  // 05. INPUT_PULLDOWN + Button to HIGH
  // ==========================================================================
  ch_05_code: {
    title: 'Read HIGH When Pressed with INPUT_PULLDOWN',
    goal: 'Enable the internal downward spring so idle reads 0 (LOW) and pressing reads 1 (HIGH).',
    codeTemplate: `const int BUTTON_PIN = 27;

void setup() {
  // 1) Enable the internal downward spring to hold 0 (LOW) when idle
  pinMode(BUTTON_PIN, {{b1}});
  Serial.begin(115200);
}

void loop() {
  int raw = digitalRead(BUTTON_PIN);
  // 2) With PULLDOWN, which value means 'pressed'?
  bool pressed = (raw == {{b2}});
  Serial.println(pressed ? "Pressed(1)" : "Released(0)");
  delay(100);
}`,
    blanks: {
      b1: { placeholder: 'pull-down mode', wrongHint: 'Enable the internal downward spring with INPUT_PULLDOWN.' },
      b2: { placeholder: 'pressed val', wrongHint: 'Pressing connects 3V3 into the pin, so HIGH (1) means pressed!' },
    },
    hints: ['With PULLDOWN, idle is LOW (0) and pressing lets 3V3 in for HIGH (1).'],
    explanation:
      '[[input_pulldown|INPUT_PULLDOWN]] holds the pin at 0V when idle, and pressing connects [[vcc_3v3|3V3]] to pull it `HIGH`.',
  },
  ch_05_circuit: {
    title: '3D Circuit Fix: Fix a PULLDOWN Button Miswired to GND',
    goal: 'The code uses INPUT_PULLDOWN, but the button’s other side is still wired to GND like Lesson 04! Move one wire so pressing sends 1 (HIGH).',
    starterWireLabels: {
      w_btn_3v3: 'GND → Button (Wrong for PULLDOWN!)',
    },
    hints: [
      'INPUT_PULLDOWN already pulls D27 to 0V (GND), so pressing to GND changes 0V → 0V (nothing happens).',
      'Click the black wire (GND2 → H18) and move its start from GND2 to ESP32 3V3! (Warning: NEVER 5V VIN!)',
    ],
    explanation:
      'With [[input_pulldown|INPUT_PULLDOWN]], the button’s other side must connect to [[vcc_3v3|3V3]] so pressing raises the pin to `HIGH (1)`.',
  },
  ch_05_quiz: {
    title: 'What happens if you use INPUT_PULLDOWN on pin D34?',
    question:
      'In Lesson 05, if you move the button from `D27` to `D34` and run `pinMode(34, INPUT_PULLDOWN);`, what happens?',
    choices: [
      'It stays solidly at 0 (LOW) just like D27',
      'D34–D39 have no internal pull-up/pull-down resistors, so it still floats',
      'D34 automatically switches to OUTPUT mode',
      'It can safely read 5V instead of 3.3V',
    ],
    hints: ['In ESP32 silicon, GPIO 34, 35, 36 (VP), and 39 (VN) are specialized input-only pins.'],
    explanation:
      '[[input_only_pin|GPIO 34–39]] lack both output drivers and internal pull-up/pull-down springs! Always use general GPIO pins like D27, D32, or D33 for `INPUT_PULLUP` / `INPUT_PULLDOWN`.',
  },

  // ==========================================================================
  // 06. Button Controls LED
  // ==========================================================================
  ch_06_code: {
    title: 'Combine Button Input (D27) and LED Output (D26)',
    goal: 'Merge Lesson 02 output and Lesson 04 INPUT_PULLUP into one sketch so the LED lights while the button is pressed.',
    codeTemplate: `const int LED_PIN = 26;
const int BUTTON_PIN = 27;

void setup() {
  pinMode(LED_PIN, {{b1}});       // LED output
  pinMode(BUTTON_PIN, {{b2}});    // Button internal pull-up input
}

void loop() {
  // Check if button is pressed (with PULLUP, pressed = ?)
  bool pressed = (digitalRead(BUTTON_PIN) == {{b3}});
  // Output HIGH if pressed, LOW if released
  digitalWrite(LED_PIN, pressed ? {{b4}} : LOW);
  delay(10);
}`,
    blanks: {
      b1: { placeholder: 'LED mode', wrongHint: 'The LED pin sends electricity out, so use OUTPUT.' },
      b2: { placeholder: 'button mode', wrongHint: 'A button wired to GND with no external resistor uses INPUT_PULLUP.' },
      b3: { placeholder: 'pressed val', wrongHint: 'With INPUT_PULLUP, LOW means pressed.' },
      b4: { placeholder: 'LED ON', wrongHint: 'Output HIGH to light the LED.' },
    },
    hints: ['Pair LED with OUTPUT/HIGH and the button with INPUT_PULLUP/LOW.'],
    explanation:
      'Input (`D27`) senses `LOW` → the ESP32 brain decides → output (`D26`) opens `HIGH`. This Input → Process → Output loop is the heart of embedded systems!',
  },
  ch_06_circuit: {
    title: '3D Circuit Build: Wire All 4 LED + Button Connections',
    goal: 'The parts (LED, 220Ω resistor, button) and shared GND rail are ready. Wire all 4 lines: D26→LED(+), 220Ω→GND, D27→Button, and Button diagonal→GND!',
    hints: [
      'LED side: D26 → row 8 (e.g., A8), and resistor bottom row 14 (e.g., A14) → blue (-) rail (L-14).',
      'Button side: D27 → row 20 (e.g., B20), and button diagonal row 22 (e.g., H22) → blue (-) rail (L-22).',
    ],
    explanation:
      'Gathering both the LED and button grounds onto one [[power_rail|blue (-) power rail]] keeps wiring tidy as circuits grow.',
  },
  ch_06_quiz: {
    title: 'What if you wire D27 and GND to two legs on the SAME side of the button?',
    question:
      'Instead of diagonal legs on a 4-pin push button, what happens if you wire `D27` and `GND` to **two legs on the same row that are already bridged inside (e.g., E20 and F20)**?',
    choices: [
      'The LED lights normally only when pressed',
      'The LED stays ON forever—even without pressing the button',
      'The LED never turns on no matter how hard you press',
      'The ESP32 shorts out and shuts off',
    ],
    hints: ['Paired legs on the same side of a tactile switch are permanently connected by metal inside.'],
    explanation:
      'Wiring to two internally bridged legs of a [[tact_switch|push button]] bypasses the switch so D27 touches GND permanently (`LOW` = pressed), keeping the LED stuck ON.',
  },

  // ==========================================================================
  // 07. Read Analog Values (Potentiometer)
  // ==========================================================================
  ch_07_code: {
    title: 'Read Potentiometer Value & Voltage (mV) with 12-Bit ADC',
    goal: 'Complete the code to read both raw 0–4095 values and millivolts (mV) from D34 (ADC1).',
    codeTemplate: `const int POT_PIN = {{b1}}; // Wi-Fi-safe ADC1 pin

void setup() {
  Serial.begin(115200);
  // Set 12-bit resolution (0..4095)
  analogReadResolution({{b2}});
}

void loop() {
  // 1) Read raw 0..4095 value
  int raw = {{b3}}(POT_PIN);
  // 2) Read calibrated voltage directly in millivolts (mV)
  int mv  = {{b4}}(POT_PIN);
  Serial.println(raw);
  delay(100);
}`,
    blanks: {
      b1: { placeholder: 'pin number', wrongHint: 'Wire the potentiometer’s middle leg to GPIO 34 (D34).' },
      b2: { placeholder: 'bit depth', wrongHint: '0..4095 (2^12 - 1) is 12-bit resolution.' },
      b3: { placeholder: 'analog read', wrongHint: 'Read a 0..4095 analog number with analogRead.' },
      b4: { placeholder: 'mV read', wrongHint: 'The ESP32 function that returns millivolts directly is analogReadMilliVolts.' },
    },
    hints: ['Digital reading is digitalRead; analog reading uses analogRead and analogReadMilliVolts.'],
    explanation:
      'The [[adc|ADC]] (Analog-to-Digital Converter) turns a smooth 0V–3.3V voltage into a 12-bit number from 0 to 4095.',
  },
  ch_07_circuit: {
    title: '3D Circuit Fix: Connect the Potentiometer Signal Wire (D34)',
    goal: 'Both outer legs (3V3 and GND) are powered, but the middle wiper leg is unconnected so turning the knob reads nothing! Wire it to the right ADC1 pin.',
    hints: [
      'The potentiometer’s middle leg sits on row 12 (F12–J12).',
      'Connect a blue wire from J12 (or any open hole on row 12) to ESP32 pin D34!',
    ],
    explanation:
      'A [[potentiometer|potentiometer]] puts 3.3V and GND across its outer legs and sends the divided voltage out its middle wiper leg to `D34`.',
  },
  ch_07_quiz: {
    title: 'What if you swap the potentiometer’s 3V3 and GND outer wires?',
    question:
      'Leaving the middle leg on `D34`, what happens if you swap the `3V3` and `GND` wires on the two outer legs of a potentiometer?',
    choices: [
      'It causes a short circuit and burns up the potentiometer',
      'Nothing breaks—the knob simply increases in the opposite turn direction',
      'It always reads 0',
      'It outputs negative numbers (-4095 to 0)',
    ],
    hints: ['Inside a potentiometer is a symmetric 10 kΩ resistive track between the two outer legs.'],
    explanation:
      'A [[potentiometer|potentiometer]]’s outer legs are symmetric, so swapping 3V3 and GND is harmless and only reverses clockwise/counter-clockwise! Just never swap the middle wiper with power/GND or apply 5V (`VIN`).',
  },

  // ==========================================================================
  // 08. Smooth LED Brightness with PWM
  // ==========================================================================
  ch_08_code: {
    title: 'Complete ESP32 3.x PWM (ledcAttach / ledcWrite)',
    goal: 'Attach 5000 Hz, 8-bit (0–255) PWM to D26 and ramp brightness up to the 8-bit maximum.',
    codeTemplate: `const int LED_PIN = 26;
const int FREQ = 5000;
const int RESOLUTION = 8; // 8-bit -> 0..255

void setup() {
  // 1) ESP32 core 3.x function to attach PWM to a pin in one call
  {{b1}}(LED_PIN, FREQ, RESOLUTION);
}

void loop() {
  // 2) Ramp smoothly from 0 up to 8-bit max brightness (255)
  for (int duty = 0; duty <= {{b2}}; duty++) {
    {{b3}}(LED_PIN, duty); // Output PWM brightness
    delay(8);
  }
}`,
    blanks: {
      b1: { placeholder: 'PWM setup fn', wrongHint: 'In ESP32 core 3.x, use ledcAttach(pin, freq, resolution) instead of ledcSetup.' },
      b2: { placeholder: '8-bit max', wrongHint: 'The maximum 8-bit value (2^8 - 1) is 255.' },
      b3: { placeholder: 'PWM write fn', wrongHint: 'Write a PWM duty value using ledcWrite.' },
    },
    hints: ['Setup is ledcAttach, output is ledcWrite, and 8-bit max is 255.'],
    explanation:
      '[[pwm|PWM]] configures frequency and resolution with `ledcAttach`, then adjusts the ON-time ratio (0–255) with `ledcWrite` for smooth dimming.',
  },
  ch_08_circuit: {
    title: '3D Circuit Fix: Rescue the LED Wired Without a Resistor!',
    goal: 'The LED’s short leg (-) is wired straight to GND with a red overcurrent warning! Remove the dangerous direct wire and insert a 220Ω resistor.',
    hints: [
      'First select and delete the red danger wire (A10 → L-10).',
      'Add a 220Ω resistor with [+ Resistor] from the LED (-) row (row 10, e.g., C10↔C14), then wire row 14 (e.g., A14) to the blue (-) rail (L-14)!',
    ],
    explanation:
      'Inserting a [[resistance|220Ω resistor]] anywhere in series with the LED limits [[current|current]] to ~6 mA, protecting both the LED and ESP32.',
  },
  ch_08_quiz: {
    title: 'How does a digital pin create 50% middle brightness?',
    question:
      'When you run `ledcWrite(26, 128)` (~50% brightness), what is pin `D26` actually outputting electrically?',
    choices: [
      'A steady analog half-voltage of 1.65V',
      'Switching rapidly between 3.3V and 0V 5,000 times/sec with 50% ON time',
      'Automatically doubling the 220Ω resistor value',
      'Turning on only 1 of 2 bulbs inside the LED',
    ],
    hints: ['PWM stands for Pulse Width Modulation—controlling the width (duration) of ON pulses!'],
    explanation:
      '[[pwm|PWM]] never creates 1.65V; it toggles between 3.3V and 0V faster than human eyes can see (5000 Hz), varying the ON-time duty cycle to look like middle brightness.',
  },

  // ==========================================================================
  // S1. LDR Automatic Night Lamp
  // ==========================================================================
  ch_s1_code: {
    title: 'Auto-Light the Night Lamp When Brightness ≤ 40%',
    goal: 'Read analog light from D34 and turn on the yellow LED (D26) whenever brightness is 40% or lower.',
    codeTemplate: `const int LDR_PIN = {{b1}}; // Wi-Fi-safe ADC1 pin
const int LED_PIN = 26;

void loop() {
  // 1) Read 0..4095 brightness from the LDR
  int raw = {{b2}}(LDR_PIN);
  int lightPct = map(raw, 0, 4095, 0, 100);
  // 2) Turn ON (HIGH) when dark (<= 40%), OFF (LOW) when bright
  digitalWrite(LED_PIN, lightPct <= 40 ? {{b3}} : LOW);
}`,
    blanks: {
      b1: { placeholder: 'pin number', wrongHint: 'The LDR analog input uses ADC1 pin 34 (D34).' },
      b2: { placeholder: 'read fn', wrongHint: 'Read 0..4095 analog values using analogRead.' },
      b3: { placeholder: 'turn ON', wrongHint: 'Output HIGH to turn on the night lamp when dark.' },
    },
    hints: ['Pin 34, read function analogRead, and HIGH to turn the LED on.'],
    explanation:
      'Reading the [[ldr|LDR]] with [[adc|analogRead]] and checking `<= 40` creates a clean automatic night lamp.',
  },
  ch_s1_circuit: {
    title: '3D Circuit Fix: Connect the LDR Signal Wire (D34)',
    goal: 'Power (3V3, GND) and the yellow LED are wired, but the LDR’s middle signal leg (SIG) is missing! Connect it to D34 to wake the night lamp.',
    hints: [
      'The LDR’s middle leg (SIG) sits on row 7 (F7–J7).',
      'Connect a blue wire from J7 (or any open hole on row 7) to ESP32 pin D34!',
    ],
    explanation:
      'The [[ldr|LDR]]’s middle SIG leg must reach [[adc|D34 (ADC1)]] so the ESP32 can sense darkness and switch on the LED.',
  },
  ch_s1_quiz: {
    title: 'Should you raise or lower DARK_LIMIT so the lamp turns on earlier?',
    question:
      'If you want the night lamp to turn on **earlier at dusk (e.g., 55% brightness)**, how should you change `const int DARK_LIMIT = 40;`?',
    choices: [
      'Lower it to a smaller number like 20',
      'Raise it to a larger number like 60',
      'Change it to 0',
      'The number doesn’t affect when it turns on',
    ],
    hints: ['For `lightPct <= DARK_LIMIT` to be true at 55%, DARK_LIMIT must be greater than 55!'],
    explanation:
      'Because the lamp turns on when `lightPct <= DARK_LIMIT`, raising the threshold to `60` triggers the night lamp earlier at 55% dusk light.',
  },

  // ==========================================================================
  // S2. IR Obstacle Proximity Alarm
  // ==========================================================================
  ch_s2_code: {
    title: 'Complete Active LOW Obstacle Detection + Active Buzzer Alarm',
    goal: 'Fill in the Active LOW obstacle check and drive the active buzzer when an object gets close.',
    codeTemplate: `const int OBSTACLE_PIN = 33;
const int LED_PIN      = 26;
const int BUZZER_PIN   = 25;

void loop() {
  // 1) What value does the IR obstacle sensor output when triggered? (Active LOW)
  bool detected = ({{b1}}(OBSTACLE_PIN) == {{b2}});
  digitalWrite(LED_PIN, detected ? HIGH : LOW);
  // 2) Send HIGH to sound the active buzzer
  digitalWrite(BUZZER_PIN, detected ? {{b3}} : LOW);
}`,
    blanks: {
      b1: { placeholder: 'read fn', wrongHint: 'Read a sensor’s HIGH/LOW digital signal with digitalRead.' },
      b2: { placeholder: 'trigger val', wrongHint: 'This IR obstacle sensor is Active LOW—it outputs LOW (0) when triggered!' },
      b3: { placeholder: 'beep val', wrongHint: 'An active buzzer beeps automatically when driven HIGH.' },
    },
    hints: ['Active LOW means triggered == LOW, and an active buzzer sounds on HIGH.'],
    explanation:
      'The [[obstacle_sensor|IR obstacle sensor]] pulls `LOW` upon detection, and the [[active_buzzer|active buzzer]] beeps immediately when given `HIGH`.',
  },
  ch_s2_circuit: {
    title: '3D Circuit Fix: Wire Obstacle OUT (D33) and Buzzer (D25)',
    goal: 'Power and the red LED are wired, but the obstacle sensor’s OUT (D33) and active buzzer (+) (D25) wires are missing! Connect both to restore the alarm.',
    hints: [
      'Wire the obstacle sensor’s middle OUT leg (row 12, e.g., J12) → ESP32 D33.',
      'Wire the active buzzer’s (+) leg (row 20, e.g., A20) → ESP32 D25!',
    ],
    explanation:
      'Both input (obstacle sensor `D33`) and outputs (buzzer `D25`, LED `D26`) must be connected to complete the proximity alarm.',
  },
  ch_s2_quiz: {
    title: 'What does the IR obstacle sensor output when nothing is in front of it?',
    question:
      'With an Active LOW IR obstacle sensor properly wired, what does `digitalRead(33)` return when **the path is completely clear**?',
    choices: [
      'LOW (0) — because nothing is there',
      'HIGH (1) — idle is HIGH, and it drops to LOW (0) when an object reflects IR back',
      'An analog number from 0 to 4095',
      'Power turns off automatically',
    ],
    hints: ['"Active LOW" means the signal goes LOW when active (detecting an obstacle)!'],
    explanation:
      'Just like an `INPUT_PULLUP` button, the [[obstacle_sensor|IR obstacle sensor]] rests at `HIGH (1)` when clear and drops to `LOW (0)` when an object is detected.',
  },

  // ==========================================================================
  // S3. PIR Entryway Light & Chime
  // ==========================================================================
  ch_s3_code: {
    title: 'Complete PIR Motion Detection + Passive Buzzer C–E–G Chime',
    goal: 'Fill in the melody functions for the passive buzzer and the PIR motion check.',
    codeTemplate: `void playWelcomeChime() {
  for (int i = 0; i < 3; i++) {
    // 1) Play a pitch (Hz) on the passive buzzer
    {{b1}}(BUZZER_PIN, CHIME_NOTES[i], 140);
    delay(170);
  }
  {{b2}}(BUZZER_PIN); // Stop sound cleanly
}

void loop() {
  // 2) What value does the PIR sensor output when motion is detected?
  bool motion = (digitalRead(PIR_PIN) == {{b3}});
}`,
    blanks: {
      b1: { placeholder: 'pitch fn', wrongHint: 'Play a specific frequency (Hz) on a passive buzzer with tone.' },
      b2: { placeholder: 'stop fn', wrongHint: 'Stop tone() output cleanly with noTone.' },
      b3: { placeholder: 'motion val', wrongHint: 'A PIR motion sensor outputs HIGH (1) when it detects movement!' },
    },
    hints: ['Passive buzzer melodies use tone / noTone, and PIR motion outputs HIGH.'],
    explanation:
      'The [[pir|PIR sensor]] outputs `HIGH` on motion, and the [[passive_buzzer|passive buzzer]] plays musical C–E–G notes via `tone(pin, freq, ms)`.',
  },
  ch_s3_circuit: {
    title: '3D Circuit Fix: Move PIR Power from 3V3 to 5V (VIN)',
    goal: 'The PIR sensor’s VCC wire is plugged into 3V3 by mistake, triggering a low-voltage warning! Move PIR VCC to the 5V VIN pin.',
    starterWireLabels: {
      w_pir_vin: 'PIR VCC → 3V3 (Needs 5V!)',
    },
    hints: [
      'Click the red power wire connected to the PIR sensor’s top leg (J12).',
      'Move its start from 3V3 to ESP32 VIN (5V) at the bottom-left and confirm!',
    ],
    explanation:
      'The [[pir|PIR sensor]] needs 5V ([[vin|VIN]]) to run reliably, while its OUT signal is internally regulated to 3.3V so D33 stays safe.',
  },
  ch_s3_quiz: {
    title: 'Will digitalWrite(25, HIGH) play a melody on a passive buzzer?',
    question:
      'If you send only `digitalWrite(25, HIGH);` instead of `tone()` to a **passive buzzer**, what happens?',
    choices: [
      'It automatically plays a C–E–G melody',
      'It makes a single faint "tick" or stays silent—a passive buzzer needs rapid pulses (tone) to vibrate',
      'It beeps twice as loud as an active buzzer',
      'The ESP32 reboots',
    ],
    hints: ['A passive buzzer is a tiny speaker with no built-in sound-generator chip!'],
    explanation:
      'A [[passive_buzzer|passive buzzer]] cannot oscillate on its own—ESP32 must drive it with `tone(pin, freq)`. By contrast, an [[active_buzzer|active buzzer]] beeps on plain `HIGH`.',
  },

  // ==========================================================================
  // S4. DHT11 + OLED Weather Monitor
  // ==========================================================================
  ch_s4_code: {
    title: 'Complete DHT11 Reading & I2C OLED Display Update',
    goal: 'Fill in the OLED I2C address, DHT11 read functions, and the command that pushes graphics to the screen.',
    codeTemplate: `void setup() {
  dht.begin();
  Wire.begin(21, 22);
  display.begin(SSD1306_SWITCHCAPVCC, {{b1}}); // OLED I2C address
}

void loop() {
  float tempC  = dht.{{b2}}();  // Read temperature
  float humPct = dht.{{b3}}();  // Read humidity
  display.printf("%.1fC %.0f%%", tempC, humPct);
  display.{{b4}}();             // Push buffer to the actual OLED screen!
}`,
    blanks: {
      b1: { placeholder: 'I2C addr', wrongHint: 'The standard I2C address for a 0.96" SSD1306 OLED is 0x3C.' },
      b2: { placeholder: 'temp fn', wrongHint: 'Read temperature from DHT with readTemperature.' },
      b3: { placeholder: 'humidity fn', wrongHint: 'Read humidity from DHT with readHumidity.' },
      b4: { placeholder: 'refresh fn', wrongHint: 'Call display.display() to send the buffer to the OLED screen!' },
    },
    hints: ['Address 0x3C, readTemperature, readHumidity, and finally display.display()!'],
    explanation:
      'The [[oled|OLED]] draws text in memory first, then sends the whole frame over [[i2c|I2C]] the moment you call `display.display()`.',
  },
  ch_s4_circuit: {
    title: '3D Circuit Build: Wire OLED SDA (D21) and DHT11 DATA (D32)',
    goal: 'Power rails and OLED SCL (D22) are ready, but OLED SDA (→D21) and DHT11 DATA (→D32) are missing! Wire both to wake the 3D OLED weather monitor.',
    hints: [
      'Connect OLED SDA (row 7, e.g., A7) → ESP32 D21 with a blue wire.',
      'Connect DHT11 middle DATA leg (row 12, e.g., J12) → ESP32 D32 with a green wire!',
    ],
    explanation:
      'Once [[dht11|DHT11]] data (`D32`) and [[oled|OLED]] SDA (`D21`) are connected, your standalone desk weather monitor comes alive.',
  },
  ch_s4_quiz: {
    title: 'What if you call display.println() but forget display.display()?',
    question:
      'Suppose you write `display.clearDisplay();` and `display.println("24.0C");`, but **forget `display.display();` at the end**. What appears on the OLED?',
    choices: [
      'The text appears normally',
      'The screen stays blank or frozen on the previous frame',
      'The text renders upside down',
      'The OLED overheats to 5V',
    ],
    hints: ['`println()` only sketches into ESP32 RAM (a hidden canvas)!'],
    explanation:
      'To avoid flicker, Adafruit SSD1306 draws into a RAM buffer first and only transmits to the physical [[oled|OLED]] when `display.display()` is called.',
  },

  // ==========================================================================
  // S5. Potentiometer RGB Mood Lamp
  // ==========================================================================
  ch_s5_code: {
    title: 'Complete 3-Channel PWM RGB Color Mixing',
    goal: 'Attach PWM to R/G/B, map the potentiometer value to a 0–359° hue wheel, and write PWM brightness.',
    codeTemplate: `void setup() {
  analogReadResolution(12);
  // 1) Attach 5000 Hz 8-bit PWM to R, G, B channels
  {{b1}}(PIN_R, 5000, 8);
  ledcAttach(PIN_G, 5000, 8);
  ledcAttach(PIN_B, 5000, 8);
}

void loop() {
  int raw = analogRead(POT_PIN);
  // 2) Remap 0..4095 to 0..359 degrees on the color wheel
  int hue = {{b2}}(raw, 0, 4095, 0, 359);
  // 3) Output Red channel brightness
  {{b3}}(PIN_R, 255);
}`,
    blanks: {
      b1: { placeholder: 'PWM setup', wrongHint: 'Attach PWM in ESP32 core 3.x with ledcAttach.' },
      b2: { placeholder: 'remap fn', wrongHint: 'The Arduino function that rescales one range to another is map.' },
      b3: { placeholder: 'PWM write', wrongHint: 'Output a 0..255 PWM value with ledcWrite.' },
    },
    hints: ['PWM setup is ledcAttach, range remapping is map, and output is ledcWrite!'],
    explanation:
      'An [[rgb_led|RGB LED]] mixes rainbow colors by sending independent 0–255 [[pwm|PWM]] duties to `D25/D26/D27` via `ledcWrite`.',
  },
  ch_s5_circuit: {
    title: '3D Circuit Fix: Restore RGB Common GND & Potentiometer D34',
    goal: 'All three 220Ω resistors and R/G/B signals are set, but the RGB LED’s longest common (-) GND wire and the potentiometer’s middle (D34) wire are missing! Connect both.',
    hints: [
      'Wire the RGB LED’s common (-) leg (row 10, e.g., A10) → left blue (-) rail (L-10) with a black wire.',
      'Wire the potentiometer’s middle leg (row 12, e.g., J12) → ESP32 D34 to bring the rainbow to life!',
    ],
    explanation:
      'A 4-pin [[rgb_led|RGB LED]] needs its longest common (-) leg connected to [[gnd|GND]] so current from all three colors can drain out together.',
  },
  ch_s5_quiz: {
    title: 'What color do you get when R and G are both at maximum?',
    question:
      'If you call `setRgb(255, 255, 0)` (max Red, max Green, Blue off), what color does the RGB LED shine?',
    choices: ['Purple (Magenta)', 'Yellow', 'Sky Blue (Cyan)', 'Black (Off)'],
    hints: ['This is additive mixing of LIGHT, not paint! Red light + Green light = ?'],
    explanation:
      '[[rgb_led|RGB LEDs]] use additive light mixing: Red + Green = **Yellow**, Green + Blue = **Cyan**, Red + Blue = **Magenta**, and all three = **White**!',
  },

  // ==========================================================================
  // S6. 5V 2-Channel Relay Smart Switch
  // ==========================================================================
  ch_s6_code: {
    title: 'Complete Safe Active LOW Relay Startup & Control',
    goal: 'Initialize the relay HIGH (OFF) before setting OUTPUT to prevent a boot click, and drive Active LOW control.',
    codeTemplate: `void applyRelays() {
  // 1) Active LOW relay: ON (true) = LOW, OFF (false) = HIGH
  digitalWrite(RELAY_IN1, ch1On ? {{b1}} : {{b2}});
}

void setup() {
  // 2) Set OFF (HIGH) first to prevent an accidental click at boot
  digitalWrite(RELAY_IN1, HIGH);
  pinMode(RELAY_IN1, {{b3}});
  pinMode(BUTTON_PIN, INPUT_PULLUP);
}`,
    blanks: {
      b1: { placeholder: 'relay ON', wrongHint: 'An Active LOW relay clicks ON when given LOW!' },
      b2: { placeholder: 'relay OFF', wrongHint: 'An Active LOW relay turns OFF when given HIGH.' },
      b3: { placeholder: 'pin mode', wrongHint: 'Relay control pins send signals out, so use OUTPUT.' },
    },
    hints: ['Active LOW means ON = LOW, OFF = HIGH, and pin mode is OUTPUT.'],
    explanation:
      'Most [[relay|2-channel relay modules]] are Active LOW, so calling `digitalWrite(..., HIGH)` before `pinMode(..., OUTPUT)` stops a brief false click on power-up.',
  },
  ch_s6_circuit: {
    title: '3D Circuit Fix: Move Relay VCC from 3V3 to VIN (5V)',
    goal: 'The 5V 2-channel relay’s VCC is miswired to 3V3, triggering a coil under-voltage warning! Move relay VCC to the 5V VIN pin.',
    starterWireLabels: {
      w_rel_vin: 'Relay VCC → 3V3 (Needs 5V!)',
    },
    hints: [
      'Click the red power wire connected to the blue relay’s VCC (row 8, J8).',
      'Move its start from 3V3 to ESP32 VIN (5V) at the bottom-left and confirm!',
    ],
    explanation:
      'A [[relay|5V relay module]] needs 5V to pull its internal electromagnet coil, so just like PIR it must connect to [[vin|VIN (5V)]]!',
  },
  ch_s6_quiz: {
    title: 'What must you NEVER do with the starter kit relay module?',
    question:
      'When practicing with the starter kit’s 5V 2-channel relay module, what is the #1 safety rule?',
    choices: [
      'Never connect relay VCC to VIN (5V)',
      'NEVER wire wall-outlet AC mains (110V/220V) or home appliances to the green screw terminals',
      'Never use INPUT_PULLUP on buttons',
      'Never open Serial Monitor at 115200',
    ],
    hints: ['Household AC wall power carries severe shock and fire hazards!'],
    explanation:
      'Exposed solder pads and screw terminals on a kit [[relay|relay]] module are unsafe for AC mains! Practice safely with just the audible "click" and CH1/CH2 LEDs.',
  },

  // ==========================================================================
  // 09. Wi-Fi + LFM3 LED Control
  // ==========================================================================
  ch_09_code: {
    title: 'Connect Wi-Fi & Apply LFM3 HTTP JSON Response to LED',
    goal: 'Connect to Wi-Fi, POST JSON to the local PC server, and apply the returned pwm_duty to the LED.',
    codeTemplate: `// 1) Start Wi-Fi connection with SSID and password
{{b1}}(WIFI_SSID, WIFI_PASS);

// 2) Send JSON payload via POST to PC server (deskmind_server.py)
int code = http.{{b2}}(payload);
if (code == 200) {
  String resp = http.getString();
  int duty = extractJsonInt(resp, "pwm_duty", 0);
  // 3) Apply AI-chosen brightness (0..255) to D26
  {{b3}}(LED_PIN, duty);
}`,
    blanks: {
      b1: { placeholder: 'start Wi-Fi', wrongHint: 'Start Wi-Fi on ESP32 with WiFi.begin.' },
      b2: { placeholder: 'HTTP method', wrongHint: 'Send a JSON body to the server using http.POST().' },
      b3: { placeholder: 'PWM output', wrongHint: 'Apply 0..255 brightness to the LED pin with ledcWrite.' },
    },
    hints: ['The core flow is WiFi.begin → http.POST → ledcWrite!'],
    explanation:
      'ESP32 sends button/sensor events over [[wifi_http|Wi-Fi HTTP POST]] to your PC, then runs the `pwm_duty` number from local LFM3 with `ledcWrite`.',
  },
  ch_09_circuit: {
    title: '3D Circuit Fix: Connect the LED Output Wire (D26) for LFM3',
    goal: 'The button (D27) is wired, but the LED’s long leg (+) is disconnected from D26 so LFM3’s PWM commands never reach it! Add the missing output wire.',
    hints: [
      'The red LED’s long leg (+) sits on row 9 (D9).',
      'Connect an orange jumper wire from ESP32 D26 to row 9 (e.g., A9)!',
    ],
    explanation:
      'No matter how smart the local AI’s `pwm_duty` number is, a physical wire from `D26` to LED (+) is required to turn code into real light.',
  },
  ch_09_quiz: {
    title: 'Why ask the AI for a JSON Tool Call instead of a chatty sentence?',
    question:
      'Why does the DeskMind server instruct LFM3 to return `{"tool":"set_led_pwm","args":{"pwm":200}}` instead of "The room looks dim, you should brighten the light"?',
    choices: [
      'Because printing normal text breaks the ESP32',
      'So ESP32 can parse the exact number (200) and command with zero ambiguity and apply it straight to hardware',
      'Because JSON removes the need for a Wi-Fi password',
      'Because LLMs cannot write sentences',
    ],
    hints: ['`ledcWrite(26, duty)` needs an exact integer from `0..255`, not prose!'],
    explanation:
      '[[tool_calling|Tool Calling]] bridges AI reasoning to structured JSON commands so Physical AI can control LEDs and buzzers reliably without parsing guesswork.',
  },

  // ==========================================================================
  // 10. 3 Sensors + Tev1 Router
  // ==========================================================================
  ch_10_code: {
    title: 'Read All 3 Sensors (LDR, DHT11, PIR)',
    goal: 'Use the right function for each of the 3 sensors: analog light, DHT11 temperature, and digital PIR motion.',
    codeTemplate: `// 1) Read 0..4095 analog light from LDR (D34)
int lightRaw = {{b1}}(LDR_PIN);
// 2) Read temperature in Celsius from DHT11
float tempC  = dht.{{b2}}();
// 3) Read motion (HIGH/LOW) from PIR sensor (D33)
bool motion  = ({{b3}}(PIR_PIN) == HIGH);`,
    blanks: {
      b1: { placeholder: 'analog read', wrongHint: 'Read continuous brightness from the LDR with analogRead.' },
      b2: { placeholder: 'temp read', wrongHint: 'Read temperature from Adafruit DHT with readTemperature.' },
      b3: { placeholder: 'digital read', wrongHint: 'Read the PIR sensor’s HIGH/LOW motion signal with digitalRead.' },
    },
    hints: ['Continuous light = analogRead, temp = readTemperature, yes/no motion = digitalRead.'],
    explanation:
      'Combining [[ldr|LDR]] (analog), [[dht11|DHT11]] (digital sensor), and [[pir|PIR]] (HIGH/LOW) lets the AI understand your desk in 3 dimensions.',
  },
  ch_10_circuit: {
    title: '3D Circuit Fix: Move PIR Power from 3V3 to 5V (VIN)',
    goal: 'The PIR motion sensor’s VCC wire was accidentally plugged into 3V3, triggering a warning! Move PIR VCC to the 5V VIN pin.',
    starterWireLabels: {
      w_pir_vin: 'PIR VCC → 3V3 (Under-voltage!)',
    },
    hints: [
      'Click the orange power wire attached to the PIR sensor (row 23, bottom-right of breadboard).',
      'Move its start from 3V3 to ESP32 VIN (5V) at the bottom-left and confirm!',
    ],
    explanation:
      'The [[pir|PIR sensor (HC-SR501)]] needs [[vin|VIN (5V)]] for its internal regulator, while its OUT pin outputs 3.3V logic safely to D33!',
  },
  ch_10_quiz: {
    title: 'What does the 75% safety gate do when Tev1 is only 60% sure?',
    question:
      'When room light is borderline and the fast router **Tev1 (0.8B)** reports **60%** top confidence, what does the **75% safety gate** do?',
    choices: [
      'Immediately switches the LED using the 60% choice',
      'Holds back LFM3 execution because confidence is below 75%, preventing jittery false triggers',
      'Forces the LED to max brightness 255',
      'Cuts power to all sensors',
    ],
    hints: ['The safety gate acts as a bouncer preventing the LED from flickering in ambiguous lighting.'],
    explanation:
      'Because Physical AI changes real-world lights and sound, holding back when confidence is <75% prevents annoying flicker and false triggers.',
  },

  // ==========================================================================
  // 11. OLED + Buzzer · LFM3 Memory
  // ==========================================================================
  ch_11_code: {
    title: 'Initialize I2C OLED & Sound Piezo Buzzer Alert',
    goal: 'Start I2C on D21 (SDA) / D22 (SCL), wake the OLED at 0x3C, and trigger an 1800 Hz buzzer alert.',
    codeTemplate: `void setup() {
  // 1) Start I2C bus (SDA=21, SCL=22)
  {{b1}}(21, 22);
  // 2) Wake 0.96" OLED at default I2C address (0x3C)
  display.begin(SSD1306_SWITCHCAPVCC, {{b2}});
}

void alertBeep(int buzMs) {
  // 3) Play an 1800 Hz alert tone on BUZZER_PIN
  if (buzMs > 0) {{b3}}(BUZZER_PIN, 1800, buzMs);
}`,
    blanks: {
      b1: { placeholder: 'start I2C', wrongHint: 'Start the Wire I2C bus with Wire.begin.' },
      b2: { placeholder: 'I2C addr', wrongHint: 'The standard I2C address of a 0.96" SSD1306 OLED is 0x3C.' },
      b3: { placeholder: 'buzzer fn', wrongHint: 'Play a tone at a chosen frequency (Hz) using tone.' },
    },
    hints: ['I2C starts with Wire.begin(21, 22), OLED address is 0x3C, and buzzer uses tone().'],
    explanation:
      '[[i2c|I2C]] drives the [[oled|OLED]] with just `Wire.begin(21, 22)` and address `0x3C`, while `tone()` rings the [[buzzer|buzzer]].',
  },
  ch_11_circuit: {
    title: '3D Circuit Build: Wire OLED I2C (D21/D22) and Buzzer (D25)',
    goal: 'Power and the 3 sensors are wired, but OLED SCL (→D22), OLED SDA (→D21), and Buzzer (+) (→D25) are missing! Wire all 3 to wake the OLED and buzzer.',
    hints: [
      'Wire OLED SCL (row 4, e.g., A4) → ESP32 D22, and OLED SDA (row 5, e.g., A5) → ESP32 D21.',
      'Wire the piezo buzzer’s (+) leg (row 24, e.g., A24) → ESP32 D25 to finish!',
    ],
    explanation:
      'Once I2C `SCL=D22`, `SDA=D21`, and buzzer `D25` are wired, the 3D OLED lights up right away and the buzzer rings on high temperature!',
  },
  ch_11_quiz: {
    title: 'Why do OLED and PIR use different power pins?',
    question:
      'In Stage 11, `PIR` connects to `VIN (5V)`, so why must the `0.96" I2C OLED` connect strictly to `3V3 (3.3V)`?',
    choices: [
      'Because 3.3V makes the OLED text turn blue',
      'Because OLED I2C lines (SDA/SCL) pull up to its VCC voltage—matching ESP32’s 3.3V keeps D21/D22 safe',
      'Because VIN has no power',
      'Because the OLED runs off I2C wires with no power pin',
    ],
    hints: ['Every ESP32 GPIO pin (including D21 and D22) uses 3.3V logic!'],
    explanation:
      'An [[oled|OLED]]’s I2C pull-ups match its VCC, so powering it from [[vcc_3v3|3V3]] keeps D21/D22 safe from 5V overvoltage.',
  },

  // ==========================================================================
  // 12. Gemma 4 Multimodal Vision
  // ==========================================================================
  ch_12_code: {
    title: 'Distinguish Short Press (LFM3) vs. 1.5s Long Press (Gemma 4)',
    goal: 'Measure button hold duration with millis() and send "long" at 1.5s+ or "short" for a quick tap.',
    codeTemplate: `if (pressed && !wasPressed) {
  // 1) Record current timestamp (ms) when press begins
  pressedAt = {{b1}};
} else if (!pressed && wasPressed) {
  unsigned long heldMs = millis() - pressedAt;
  // 2) Held 1.5s (1500 ms) or longer -> call Gemma 4!
  if (heldMs >= {{b2}}) {
    sendButtonEvent({{b3}});
  } else if (heldMs >= 40) {
    // 3) Quick tap -> call fast LFM3!
    sendButtonEvent({{b4}});
  }
}`,
    blanks: {
      b1: { placeholder: 'time fn', wrongHint: 'Use millis() to get elapsed milliseconds since boot.' },
      b2: { placeholder: '1.5s = ?', wrongHint: '1.5 seconds equals 1500 milliseconds.' },
      b3: { placeholder: 'long event', wrongHint: 'The long-press event string sent to the server is "long".' },
      b4: { placeholder: 'short event', wrongHint: 'The short-press event string sent to the server is "short".' },
    },
    hints: ['Current time is millis(), 1.5s is 1500, and the strings are "long" and "short".'],
    explanation:
      'Measuring press-to-release time with `millis()` lets a single physical button cleanly choose between fast `LFM3` and vision-capable `Gemma 4`!',
  },
  ch_12_circuit: {
    title: '3D Circuit Fix: Restore Button GND & Buzzer D25',
    goal: 'The OLED and LED are fine, but the vision button’s GND wire and the drowsiness-alert buzzer’s D25 wire are missing! Reconnect both.',
    hints: [
      'Wire the button’s diagonal bottom leg (row 21, e.g., H21) → blue (-) rail (L-21) with a black wire.',
      'Wire the piezo buzzer’s (+) leg (row 24, e.g., A24) → ESP32 D25 with a green wire.',
    ],
    explanation:
      'Restoring the button (`D27↔GND`) enables short/long detection, and restoring the buzzer (`D25↔GND`) lets Gemma 4 sound stretch alerts.',
  },
  ch_12_quiz: {
    title: 'Why not run Gemma 4 webcam vision continuously every 2 seconds?',
    question:
      'In DeskMind, why is **Gemma 4 E2B** triggered only when you **long-press the button**, instead of snapping webcam photos every 2 seconds?',
    choices: [
      'Gemma 4 can only run once per day',
      'Vision models are heavier/slower (hundreds of ms+) and privacy matters, so waking it only on demand is far more efficient',
      'The webcam turns off without an ESP32 button',
      'Gemma 4 cannot output JSON',
    ],
    hints: ['Compare the speed and role of a 0.8B reflex router (Tev1) vs. a multimodal vision model (Gemma 4)!'],
    explanation:
      'Letting lightweight sensors + fast models (`Tev1`/`LFM3`) handle routine checks in 0.1–0.2s while waking `Gemma 4` only when you press the button is textbook Physical AI architecture.',
  },

  // ==========================================================================
  // 13. DeskMind Complete (3-Brain Full Set)
  // ==========================================================================
  ch_13_code: {
    title: 'Complete the Final 3-Brain Full Pipeline Loop',
    goal: 'Finish the non-blocking loop combining short/long button presses with automatic 3-second sensor syncing.',
    codeTemplate: `void setup() {
  pinMode(BUTTON_PIN, {{b1}}); // Internal pull-up button
  pinMode(PIR_PIN, INPUT);
  Wire.begin(21, 22);
}

void loop() {
  if (!pressed && wasPressed) {
    unsigned long heldMs = millis() - pressedAt;
    if (heldMs >= {{b2}}) {{b3}}("long");       // 1.5s+ -> Gemma 4
    else if (heldMs >= 40) syncWithDeskMind("short");
  }
  // Auto-sync sensors with Tev1 -> LFM3 every 3 seconds (3000 ms)
  if (millis() - lastPoll >= {{b4}}) {
    lastPoll = millis();
    syncWithDeskMind("none");
  }
}`,
    blanks: {
      b1: { placeholder: 'button mode', wrongHint: 'A D27↔GND button uses INPUT_PULLUP.' },
      b2: { placeholder: '1.5s = ?', wrongHint: '1.5 seconds equals 1500 milliseconds.' },
      b3: { placeholder: 'sync fn', wrongHint: 'The function that sends sensor + button events to the server is syncWithDeskMind.' },
      b4: { placeholder: '3s = ?', wrongHint: '3 seconds equals 3000 milliseconds.' },
    },
    hints: ['In order: INPUT_PULLUP, 1500, syncWithDeskMind, and 3000!'],
    explanation:
      'Using a non-blocking `millis()` timer instead of `delay(3000)` lets the ESP32 catch button presses instantly even during 3-second sensor polling!',
  },
  ch_13_circuit: {
    title: 'Final Mission: Repair 3 Hidden Faults on the 7-Part DeskMind Board!',
    goal: 'Three faults broke the full board: (1) PIR VCC miswired to 3V3, (2) OLED SDA wire missing, (3) Button GND wire missing. Fix all 3 to bring the 3-brain pipeline back online!',
    starterWireLabels: {
      w_pir_vin: 'PIR VCC → 3V3 (Fault 1: Needs 5V VIN!)',
    },
    hints: [
      'Fault 1: Move the PIR power wire (connected to J23) from 3V3 → VIN (5V).',
      'Fault 2: Add a blue wire from OLED SDA (row 5, e.g., A5) → ESP32 D21.',
      'Fault 3: Add a black wire from the button’s diagonal bottom leg (row 21, e.g., H21) → right blue (-) rail (R-21) or GND.',
    ],
    explanation:
      'Congratulations! You solved all three pillars of real-world hardware debugging: 3.3V vs. 5V ([[vin|VIN]]), [[i2c|I2C]] (`D21/D22`), and [[input_pullup|INPUT_PULLUP]] button grounding!',
  },
  ch_13_quiz: {
    title: 'Why must the LDR sit on D34 when Wi-Fi is active?',
    question:
      'In the complete DeskMind build (Stage 13) with Wi-Fi enabled, what is the critical reason to wire the analog LDR to `D34` instead of `D25` or `D26`?',
    choices: [
      'Because D34 outputs 5V',
      'Because Wi-Fi disables ADC2 pins (like D25/D26) for analog reading, leaving only ADC1 pins (D32–D39) usable',
      'Because D34 has the built-in blue LED',
      'Because D25 and D26 are digital-input only',
    ],
    hints: ['Recall the ESP32 hardware split between ADC1 and ADC2!'],
    explanation:
      'ESP32’s Wi-Fi driver takes over the [[adc|ADC2]] unit internally. Always place analog sensors (LDR, potentiometer) on **ADC1 pins (`D32–D39`)** in Wi-Fi projects!',
  },
};

export const EN_SELF_CHECKS: Record<string, string> = {
  // 00
  mc_00_1: 'I can explain in my own words why pinMode(2, OUTPUT) is needed.',
  mc_00_2: 'I understand how HIGH (3.3V) and LOW (0V) turn an LED on and off.',
  mc_00_3: 'I know the Serial Monitor baud rate (115200) must match the code to avoid garbled text.',
  // 01
  mc_01_1: 'I know that holes in the same breadboard row (A–E) are connected internally.',
  mc_01_2: 'I can tell an LED’s long leg (+) from its short leg (-) and know flipping it at 3.3V won’t break it.',
  mc_01_3: 'I can explain why a 220Ω resistor (brake) is always needed with an LED.',
  // 02
  mc_02_1: 'I can explain the difference between 3V3 (always-on power) and D26 OUTPUT (code-controlled).',
  mc_02_2: 'I understand why the LED turns off when D26 is LOW (0V — no voltage difference).',
  mc_02_3: 'I know that input-only pins like D34–D39 cannot drive an LED output.',
  // 03
  mc_03_1: 'I can explain why "unconnected midair" is NOT the same as 0V (GND).',
  mc_03_2: 'I understand why wiring a button in plain INPUT mode causes random false triggers.',
  mc_03_3: 'I know touching a probe wire to 3.3V locks 1 (HIGH) and touching GND locks 0 (LOW).',
  // 04
  mc_04_1: 'I can explain why INPUT_PULLUP reads 1 (HIGH) when released and 0 (LOW) when pressed.',
  mc_04_2: 'I know using diagonally opposite legs on a 4-pin button is always safe regardless of rotation.',
  mc_04_3: 'I know a missing button GND wire won’t damage the board—it just stops the button from responding.',
  // 05
  mc_05_1: 'I can explain the wiring difference between INPUT_PULLUP (button↔GND) and INPUT_PULLDOWN (button↔3V3).',
  mc_05_2: 'I know why a PULLDOWN button must connect to 3.3V (3V3) and never 5V (VIN).',
  mc_05_3: 'I remember that D34–D39 lack internal pull-up and pull-down resistors.',
  // 06
  mc_06_1: 'I understand why we gather multiple parts’ GND wires onto the blue (-) power rail.',
  mc_06_2: 'I know D27→GND (input) and D26→LED→GND (output) flow as two separate circuits when pressed.',
  mc_06_3: 'If an LED stays stuck ON without pressing the button, I know to check if both wires hit the same button side.',
  // 07
  mc_07_1: 'I can explain the role of all 3 potentiometer legs (3V3, middle wiper signal, GND).',
  mc_07_2: 'I know analog sensors belong on ADC1 (32–39) so they won’t conflict with Wi-Fi.',
  mc_07_3: 'I know applying 5V (VIN) to a potentiometer puts the 3.3V-max D34 pin at risk.',
  // 08
  mc_08_1: 'I can explain that PWM controls brightness via rapid ON/OFF ratios rather than lowering actual voltage.',
  mc_08_2: 'I know ESP32 core 3.x uses ledcAttach and ledcWrite so PWM compiles without errors.',
  mc_08_3: 'I understand why wiring an LED without a resistor is dangerous and how to insert a 220Ω resistor.',
  // S1
  mc_s1_1: 'I know an LDR light sensor converts ambient light levels into an analog voltage.',
  mc_s1_2: 'I can explain why the LDR uses 3.3V (3V3) and D34 (ADC1) instead of 5V (VIN).',
  mc_s1_3: 'I can tune the auto-ON sensitivity by adjusting DARK_LIMIT.',
  // S2
  mc_s2_1: 'I can explain Active LOW logic on the IR obstacle sensor (outputs LOW when triggered).',
  mc_s2_2: 'I know an active buzzer sounds automatically with just digitalWrite HIGH.',
  mc_s2_3: 'I know the blue trimmer pot on the IR obstacle sensor adjusts its sensing distance.',
  // S3
  mc_s3_1: 'I can tell the difference between an active buzzer (HIGH beep) and a passive buzzer (tone melody).',
  mc_s3_2: 'I know PIR needs 5V (VIN) power yet its OUT signal is 3.3V-safe for D33.',
  mc_s3_3: 'I can compare IR obstacle (Active LOW) vs. PIR motion (Active HIGH) outputs.',
  // S4
  mc_s4_1: 'I know DHT11 should be read at least 2 seconds apart to avoid NaN read errors.',
  mc_s4_2: 'I know display.display() is what pushes buffered text onto the physical OLED screen.',
  mc_s4_3: 'I remember the default ESP32 I2C pins are SDA = D21 and SCL = D22.',
  // S5
  mc_s5_1: 'I know the RGB LED’s longest leg is common (-) GND and each of R/G/B needs its own 220Ω resistor.',
  mc_s5_2: 'I understand how map() converts a 0–4095 potentiometer reading into a 0–359° hue wheel.',
  mc_s5_3: 'I can mix 3-channel R/G/B PWM duties to create yellow, cyan, and magenta.',
  // S6
  mc_s6_1: 'I can explain how a relay uses a tiny control signal to click an internal electromagnet switch.',
  mc_s6_2: 'I know why a 5V relay module’s VCC must connect to VIN (5V).',
  mc_s6_3: 'I remember NEVER to connect wall-outlet AC mains (110V/220V) appliances to the kit relay.',
  // 09
  mc_09_1: 'I can explain how ESP32 communicates with a local PC LLM server over Wi-Fi HTTP POST.',
  mc_09_2: 'I can explain in my own words why we request structured JSON Tool Calls from the AI.',
  mc_09_3: 'I know I can add Wi-Fi AI control on top of Lesson 06’s button+LED wiring without changing a single wire.',
  // 10
  mc_10_1: 'I know PIR requires 5V (VIN) while LDR and DHT11 use 3.3V (3V3).',
  mc_10_2: 'I can explain why the LDR sits on D34 (ADC1) to avoid Wi-Fi conflicts.',
  mc_10_3: 'I know why DHT11 is sampled every 2 seconds rather than continuously.',
  // 11
  mc_11_1: 'I know I2C sends text and graphics to the OLED using just 2 signal wires: SCL (D22) and SDA (D21).',
  mc_11_2: 'I remember to power the OLED from 3.3V (3V3) and initialize it at address 0x3C.',
  mc_11_3: 'I can wire a piezo buzzer’s (+) to D25 and (-) to GND to play alerts.',
  // 12
  mc_12_1: 'I understand how millis() distinguishes a short press from a long press.',
  mc_12_2: 'I can explain why multimodal vision models like Gemma 4 run on demand instead of continuously.',
  mc_12_3: 'I understand how webcam vision results flow into OLED expressions, LED brightness, and buzzer alerts.',
  // 13
  mc_13_1: 'I know why analog sensors must use ADC1 (D32–D39) in Wi-Fi projects.',
  mc_13_2: 'I can explain the 3-brain division of labor: Tev1 (classify/gate) → LFM3 (tool call) → Gemma 4 (vision).',
  mc_13_3: 'I can design a 7-part board separating 3.3V/5V power and avoiding I2C & ADC1 pin conflicts.',
};
