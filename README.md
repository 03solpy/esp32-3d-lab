# ESP32 3D Circuit Lab & DeskMind Physical AI

**English** | [한국어](README.ko.md)

An interactive **Three.js 3D ESP32 circuit lab**, a **20-step beginner-to-Physical-AI Arduino curriculum**, and a **local-GPU `llama.cpp` desk assistant (`DeskMind`)** designed for absolute electronics beginners using a `DOIT ESP32 DEVKIT V1` (30-pin) starter kit.

---

## Why This Exists

Learning embedded hardware from scratch is frustrating when tutorials jump straight into jargon (`INPUT_PULLUP`, floating pins, breadboard internal rails, active-LOW sensors, ADC2 vs Wi-Fi) without letting you *see* what electricity is actually doing.

**ESP32 3D Circuit Lab** lets you inspect, wire, break, and test circuits safely in 3D before touching real hardware—then flash the exact matching `.ino` sketch onto your physical ESP32 board.

---

## Highlights

- **Interactive 3D Hardware Workbench (`esp32-3d-lab/`)**
  - Procedural 3D models of the **DOIT ESP32 DEVKIT V1 (30-pin)**, **830-point breadboard** with **X-ray internal metal strip view**, **12 starter-kit components** (LED, resistor, tactile button, potentiometer, LDR, DHT11, PIR, IR obstacle sensor, buzzer, live `CanvasTexture` OLED, 4-pin RGB LED, 5V 2-ch relay), and animated current-flow particles.
  - **Free-Wiring Editor**: Click any ESP32 pin or breadboard hole to open a floating quick-action menu (choose jumper color → auto 3D pick mode, or snap-place components with 3D ghost preview, 90° rotation, drag-to-move, and 50-step Undo/Redo).
  - **Right-Click Floating Inspector**: Right-click any pin, board part, component, breadboard hole, or wire to open a floating explanation card without losing your place in the lesson guide.
  - **Illustrated Booklet Glossary (41 Terms)** & **KR / EN Language Switcher**: Toggle Korean and English right from the top-right header (`KO / EN`)—including all 41 visual diagrams, guides, lessons, 3D labels, and quizzes.
  - **60 Interactive Challenges & Metacognition Dashboard**: Code-fill, 3D circuit-building, circuit-fixing, and prediction quizzes with confidence ratings (`Sure` / `Unsure` / `Guess`) and a weakness tracker.
- **Zero-to-Hero Arduino Curriculum (`00`–`08`, `S1`–`S6`, `09`–`13`)**
  - Every Arduino `.ino` sketch is 1:1 synchronized with the 3D lab presets.
  - **DeskMind Physical AI (`deskmind/`)**: Connects 7 ESP32 sensors/actuators to a local FastAPI orchestrator and `llama.cpp` Router Mode (`Tev1-0.8B` + `LFM3-1.7B` + `Gemma 4 E2B` multimodal vision) on an 8GB VRAM GPU.

---

## Quick Start

### 1. Run the 3D Circuit Lab Web App

```bash
cd esp32-3d-lab
npm install
npm run dev
```

Open the local URL shown in your terminal, and click **`KO / EN`** in the top-right header to switch between Korean and English (or open `?lang=en` directly).

**Standalone Desktop App Mode (Windows / Ubuntu / Fedora / macOS)**:
- **Linux (Ubuntu / Fedora)**: Run `./esp32-3d-lab/launch-linux.sh` (auto-installs & builds on first run, opens a standalone Chrome/Chromium/Edge/Brave app window or falls back to `xdg-open`). Or run `npm run build && npm run app` inside `esp32-3d-lab`.
- **Windows**: Build once (`npm run build` inside `esp32-3d-lab`), then double-click [`ESP32-3D-Lab.vbs`](ESP32-3D-Lab.vbs) to launch in a clean standalone Edge/Chrome app window (automatically shuts down the local server when you close the window).

### 2. Flash the Matching Arduino Sketches

1. Connect your **DOIT ESP32 DEVKIT V1** via a data-capable USB cable.
2. Open any `.ino` file (starting from [`00_blink/00_blink.ino`](00_blink/00_blink.ino)) in **Arduino IDE**.
3. Select **Tools → Board → esp32 → DOIT ESP32 DEVKIT V1** and your COM port.
4. Click **Upload** (hold the **BOOT** button briefly if stuck on `Connecting....`).
5. Open **Serial Monitor** at **115200 baud**.

---

## Curriculum Roadmap

### Track 1: Foundations (`00`–`08`) — 1 New Concept per Step

| Step | Folder | New Concept | Parts Used |
|---|---|---|---|
| 00 | `00_blink` | Upload, `OUTPUT`, Serial Monitor (`115200`) | Onboard blue LED (`GPIO 2`) |
| 01 | `01_led_always_on` | Breadboard rows, LED polarity (`+`/`-`), `220Ω` resistor, `3V3`/`GND` | 1× LED, 1× `220Ω` resistor |
| 02 | `02_led_output_blink` | Controlling external LED with `OUTPUT` pin (`D26`) | Same as 01 (move 1 wire to `D26`) |
| 03 | `03_input_floating` | Plain `INPUT` and **floating noise** | 1× jumper wire on `D27` |
| 04 | `04_input_pullup` | **`INPUT_PULLUP`** (internal pull-up) + push button | 1× push button (`D27 ↔ GND`) |
| 05 | `05_input_pulldown` | **`INPUT_PULLDOWN`** (internal pull-down) comparison | 1× push button (`D27 ↔ 3V3`) |
| 06 | `06_button_led` | Combining input (`D27`) + output (`D26`) | LED, `220Ω` resistor, button |
| 07 | `07_potentiometer` | Analog input (`ADC1`, `0–4095`, `mV`) | 1× potentiometer (`3V3`, `D34`, `GND`) |
| 08 | `08_pwm_fade` | `PWM` (`ledcAttach`/`ledcWrite`) breathing LED | Same as 02 (`D26` LED + `220Ω`) |

### `INPUT` vs `INPUT_PULLUP` vs `INPUT_PULLDOWN` Cheat Sheet

| Mode | Internal Resistor | Button Other Side | Released | Pressed | Best For |
|---|---|---|---|---|---|
| `INPUT` | None (floating) | Needs external resistor | Random `0`/`1` (**floating**) | Driven value | Sensor modules with active voltage output |
| `INPUT_PULLUP` | Pulled UP (`3.3V`) | **`GND`** | **`1 (HIGH)`** | **`0 (LOW)`** | **Recommended default for buttons** (no extra resistor needed) |
| `INPUT_PULLDOWN` | Pulled DOWN (`0V`) | **`3V3`** | **`0 (LOW)`** | **`1 (HIGH)`** | Intuitive `Pressed = 1`, requires routing `3V3` to button |

### Track 2: Starter Kit Sensors & Modules (`sensors/`, `S1`–`S6`)

| Step | Folder | Parts | Project |
|---|---|---|---|
| S1 | `sensors/s1_light_nightlamp` | LDR (`D34`), Yellow LED (`D26`) | Auto night lamp (`3V3`, `ADC1`) |
| S2 | `sensors/s2_obstacle_alarm` | IR obstacle (`D33`, Active LOW), Active buzzer (`D25`), Red LED | Proximity alarm |
| S3 | `sensors/s3_pir_motion_light` | PIR (`D33`, **`VIN 5V`**), Green LED, Passive buzzer (`D25`) | Motion light & `tone()` welcome chime |
| S4 | `sensors/s4_dht11_oled_monitor` | DHT11 (`D32`), 0.96" I2C OLED (`D21/D22`) | Real-time temp & humidity dashboard |
| S5 | `sensors/s5_rgb_mood_lamp` | 4-pin RGB LED (`D25/D26/D27` + 3× `220Ω`), Potentiometer (`D34`) | 3-channel PWM rainbow mood lamp |
| S6 | `sensors/s6_relay_smart_switch` | 5V 2-ch Relay (`D26/D27`, **`VIN 5V`**), Button (`D14`) | Safe electromagnetic relay toggle (**never wire 220V AC!**) |

### Track 3: DeskMind Physical AI (`deskmind/`, `09`–`13`)

| Step | Folder | Hardware Added | Physical AI Concept |
|---|---|---|---|
| 09 | `deskmind/09_ai_wifi_led` | None (reuses `06` wiring) | Wi-Fi HTTP JSON + `lfm3` PWM control |
| 10 | `deskmind/10_ai_sensor_router` | LDR (`D34`), DHT11 (`D32`), PIR (`D33`, `VIN 5V`) | 3-sensor telemetry + `tev1` 0.8B fast router & 75% safety gate |
| 11 | `deskmind/11_ai_memory_oled` | 0.96" OLED (`D21/D22`), Buzzer (`D25`) | `lfm3` Tool Calling + long-term memory closed loop + OLED face |
| 12 | `deskmind/12_ai_multimodal_gemma` | PC Webcam | Long-press button (1.5s) → `gemma4` multimodal vision advice |
| 13 | `deskmind/13_ai_deskmind_full` | All 7 parts integrated | Full 3-brain pipeline (`tev1` → `lfm3` → `gemma4`) |

---

## Hardware Safety Notes (`DOIT ESP32 DEVKIT V1`)

- **3.3V Logic**: GPIO pins are **3.3V**. Power `OLED`, `DHT11`, `LDR`, and `potentiometer` from **`3V3`**; power `PIR (HC-SR501)` and `5V Relay` from **`VIN (5V)`**.
- **Never use `GPIO 6–11`**: Connected to internal SPI flash memory.
- **Input-Only Pins (`D34`, `D35`, `VP/36`, `VN/39`)**: No `OUTPUT` mode and no internal pull-up/pull-down—great for analog sensors (`ADC1`).
- **ADC2 + Wi-Fi**: Analog reads on ADC2 fail while Wi-Fi is active; keep analog sensors on `D32–D39`.
- **Arduino ESP32 Core 3.x PWM**: Uses `ledcAttach(pin, freq, bits)` and `ledcWrite(pin, duty)` instead of legacy `ledcSetup()`.
- **Relay Safety**: Practice relay clicking with low-voltage logic only—never connect 110V/220V mains AC.

---

## Repository Structure

```text
├── esp32-3d-lab/        # Vite + TypeScript + Three.js 3D interactive circuit lab web app
├── 00_blink/ ~ 08_pwm_fade/   # Track 1: 9-step beginner Arduino sketches
├── sensors/             # Track 2: 6-step starter-kit sensor & module projects (S1–S6)
├── deskmind/            # Track 3: 5-step Physical AI sketches (09–13) + FastAPI server
├── ESP32-3D-Lab.vbs     # Windows one-click standalone desktop app launcher
├── README.md            # English documentation (this file)
├── README.ko.md         # Korean documentation (한국어 안내)
└── AGENTS.md            # Full workspace architecture & contributor/agent guide
```
