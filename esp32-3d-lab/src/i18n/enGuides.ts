import type {
  ComponentGuideEntry,
  ComponentGuideId,
  Esp32PartId,
  Esp32PartInfo,
  Esp32PinId,
  Esp32PinInfo,
  GlossaryCategory,
  GlossaryEntry,
  PinSafetyTier,
} from '../types/circuit';

export const EN_PIN_TIER_META: Record<
  PinSafetyTier,
  { label: string; shortDesc: string }
> = {
  safe: {
    label: 'Recommended',
    shortDesc: 'Reliable pins safe for both input and output',
  },
  input_only: {
    label: 'Input Only',
    shortDesc: 'Can only read sensors, no output (D34, D35, VN, VP)',
  },
  caution: {
    label: 'Boot Caution',
    shortDesc: 'Check boot and upload conditions before using',
  },
  power: {
    label: 'Power Out',
    shortDesc: 'Supplies 3.3V or 5V power to components',
  },
  gnd: {
    label: 'Ground (GND)',
    shortDesc: 'The 0V floor where every component (-) returns',
  },
  ctrl: {
    label: 'Control (Reset)',
    shortDesc: 'Dedicated control pin that restarts the board',
  },
  avoid: {
    label: 'Leave Free',
    shortDesc: 'Used by PC upload and Serial Monitor — keep free',
  },
};

export const EN_ESP32_PART_GUIDES: Record<
  Esp32PartId,
  Omit<Esp32PartInfo, 'id'>
> = {
  mcu_shield: {
    name: 'ESP32-WROOM-32 Module (Metal Shield)',
    subtitle: 'The real brain of the board · Dual-core CPU + Memory',
    shortTip:
      'Inside this silver metal cover live the ESP32 brain chip and the flash memory that stores your code.',
    description:
      'Under the square silver cover at the top of the board sit the actual ESP32 chip and the flash memory that remembers the sketch you uploaded. Two CPU cores running at up to 240 MHz control the [[gpio|GPIO]] pins and handle Wi-Fi and Bluetooth all by themselves. The metal lid acts as a shield to stop wireless radio noise from leaking out or interfering from outside.',
    analogy:
      "It's like a command center that packs a smartphone's main processor and storage neatly inside a soundproof booth.",
    whenUsed:
      'Whenever you click Upload in Arduino IDE, your code is saved into memory here and runs `loop()` continuously as long as the board has power.',
    tips: [
      'Most of the 30 pins along both sides connect back to this module through copper traces inside the board.',
      'The metal lid can feel mildly warm when Wi-Fi is on or the board runs for a long time — slightly warm is completely normal.',
    ],
    caution:
      'If it ever gets too hot to touch, there is a [[short_circuit|short circuit]] somewhere in your wiring — unplug the USB cable right away.',
  },
  wifi_antenna: {
    name: 'PCB Antenna (Gold Zigzag Pattern)',
    subtitle: 'Wi-Fi & Bluetooth wireless radio transceiver',
    shortTip:
      'The squiggly gold trace at the very top of the module is the Wi-Fi and Bluetooth antenna.',
    description:
      'That zigzag gold path printed on the black board at the top edge is a wireless antenna. Instead of needing a tall metal rod like an old radio, this copper pattern is shaped to the exact length for 2.4 GHz radio waves so it can talk to your Wi-Fi router or smartphone over Bluetooth.',
    analogy:
      'Think of it as wireless ears and a mouth printed flat onto paper — catching radio waves with a thin trace instead of a rod.',
    whenUsed:
      'This antenna goes to work whenever you control an LED from a Wi-Fi web server or send sensor readings to your PC or phone.',
    tips: [
      'Covering the antenna with your finger, metal objects, or a thick bundle of jumper wires weakens the Wi-Fi signal.',
      'If you put the board in a case, let the antenna end face a plastic wall or the outside.',
    ],
  },
  usb_port: {
    name: 'Micro USB Port',
    subtitle: 'Power supply + Code upload + Serial chat gateway',
    shortTip:
      'Connects the board to your PC to supply 5V power, upload code, and carry Serial Monitor messages all at once.',
    description:
      'This metal port sits at the very bottom of the board. Through a single USB cable, 5V power flows in to turn the board on, sketches from Arduino IDE travel into the ESP32, and [[serial|Serial Monitor]] text flows back to your PC.',
    analogy:
      "It's a front doorway that bundles a power cable and a telephone line into one cord.",
    whenUsed:
      'You plug it in last after finishing your wiring to upload code, and unplug it first to safely cut power before changing any wires.',
    tips: [
      'Charge-only cables lack data wires, so no COM port will appear. If you do not see a port, try a data-capable USB cable.',
      'Plugging directly into a PC USB port instead of a hub keeps uploads much more stable.',
    ],
    caution:
      'Always unplug this USB cable before inserting or removing parts and jumper wires on the breadboard. That prevents accidental [[short_circuit|short circuits]] while power is live.',
  },
  uart_chip: {
    name: 'CP2102 (USB-to-Serial Converter Chip)',
    subtitle: "Translates PC's USB language into ESP32's UART language",
    shortTip:
      'A small black chip that translates computer USB signals into serial signals the ESP32 understands.',
    description:
      'Just above the USB port sits a small square chip (usually CP2102, or CH340 on some boards). Because the ESP32 chip cannot speak USB directly and only understands [[uart|UART]] serial communication, this chip works as a real-time translator so you can upload code and read the [[serial|Serial Monitor]].',
    analogy:
      'Like a live interpreter sitting between a computer that only speaks USB and an ESP32 that only speaks UART.',
    whenUsed:
      'When you first plug the board into your PC, this chip creates the COM port in Device Manager. If no port shows up, check the driver for this chip.',
    tips: [
      'If the chip says CP2102, install the Silicon Labs CP210x driver; if it says CH340, install the CH340 driver.',
      'If an upload fails with a flash connection error, lowering Tools -> Upload Speed to 115200 in Arduino IDE often fixes it.',
    ],
  },
  voltage_regulator: {
    name: 'AMS1117 (Voltage Regulator)',
    subtitle: 'Step-down chip that lowers 5V to a safe 3.3V',
    shortTip:
      'Smoothly steps down the 5V coming from USB or VIN into the 3.3V that the ESP32 uses.',
    description:
      'Near the left side of the USB port is a black chip with three legs and a wide metal tab — that is the [[regulator|voltage regulator]] (AMS1117-3.3). Since 5V from USB is too high for the ESP32, this part trims the [[voltage|voltage]] down to a steady 3.3V and feeds both the ESP32 chip and the [[vcc_3v3|3V3]] pin at the bottom right.',
    analogy:
      'Like a pressure-reducing valve that lowers strong street water pressure to a gentle level your kitchen faucet can handle safely.',
    whenUsed:
      'It works quietly the entire time the board is powered on, supplying clean 3.3V whenever you power a [[potentiometer|potentiometer]] or OLED from the 3V3 pin.',
    tips: [
      'It naturally gets warm when Wi-Fi is active because the board draws more power.',
      'Give 5V parts like the PIR sensor or relay power from [[vin|VIN]] instead so you do not overload this chip.',
    ],
    caution:
      'Connecting heavy [[current|current]] loads like motors directly to the [[vcc_3v3|3V3]] pin can overload the regulator and make the board shut down or reboot.',
  },
  btn_en: {
    name: 'EN Button (Reset / Restart)',
    subtitle: 'Cleanly reboots the board from the beginning',
    shortTip:
      'Pressing it briefly restarts the board and runs your code from `setup()` all over again.',
    description:
      'Next to the USB port is a tiny push button labeled `EN` (or `RST`). Pressing it briefly connects the EN control line to [[gnd|GND]], restarting the ESP32 cleanly as if you turned power off and back on. Your uploaded code is not erased.',
    analogy:
      'Just like the restart button on a PC tower — it leaves your program intact and starts fresh from the beginning.',
    whenUsed:
      'If you opened the [[serial|Serial Monitor]] a moment too late and missed the startup message printed in `setup()`, tap EN once to watch it run from the top.',
    tips: [
      'Great for re-testing the sketch you just uploaded without editing or re-uploading code.',
      'Tapping EN instead of unplugging and replugging USB also saves wear on the USB port.',
    ],
  },
  btn_boot: {
    name: 'BOOT Button (Upload Mode · GPIO 0)',
    subtitle: 'Puts the board into receive-new-code mode',
    shortTip:
      'Hold this button if an upload gets stuck at `Connecting....` so the board accepts new code.',
    description:
      'On the opposite side of the USB port, the `BOOT` button is wired internally to GPIO 0, a [[strapping_pin|strapping pin]]. Uploads usually start automatically, but if the PC timing slips, holding this button pulls GPIO 0 down to [[gnd|GND]] and tells the ESP32 to enter upload mode.',
    analogy:
      'Like holding a special button combo when turning on a phone to enter firmware update mode.',
    whenUsed:
      'When Arduino IDE keeps printing `Connecting........_____` at the bottom, hold BOOT until the upload percentage (%) starts climbing, then let go.',
    tips: [
      'After the board has booted, you can even use this button as a normal user button in code with `pinMode(0, INPUT_PULLUP)`.',
      'If uploads work automatically, you do not need to touch it at all.',
    ],
  },
  led_power: {
    name: 'Red LED (Power Indicator)',
    subtitle: 'Shows whether power is reaching the board',
    shortTip:
      'A red light that stays on whenever power comes in from USB or VIN. It cannot be turned off by code.',
    description:
      'This tiny red LED near the USB port turns on the moment electricity reaches the board, regardless of what code is running. It is your quickest visual check that the cable and power supply are healthy.',
    analogy:
      'Just like the red power light on a power strip — it tells you at a glance that electricity is live.',
    whenUsed:
      'This is the very first thing to look at if you plug in USB and the board seems unresponsive.',
    tips: [
      'If the red light stays off when USB is plugged in, suspect a bad cable or an unpowered PC port.',
    ],
    caution:
      'If this red LED suddenly goes out or flickers the moment you plug in a circuit, a [[short_circuit|short circuit]] has happened — unplug the USB cable immediately.',
  },
  led_builtin: {
    name: 'Blue LED (Built-in LED · GPIO 2)',
    subtitle: 'Practice LED controlled by code with zero wiring',
    shortTip:
      'A blue LED pre-wired to GPIO 2 on the board. This is the LED that blinks in the `00_blink` lesson.',
    description:
      'This blue LED is soldered right onto the board and wired to [[gpio|GPIO]] 2. Even with no breadboard or resistor attached, a single `digitalWrite(2, HIGH)` lights it up, making it ideal for verifying that your IDE setup and uploads work.',
    analogy:
      'Like making a quick test stroke on the first page of a new notebook to check that your pen writes.',
    whenUsed:
      'Used in `00_blink` to say hello to your board by blinking every 0.5 seconds, or anytime you want a quick status light without extra wiring.',
    tips: [
      'In code, writing `LED_BUILTIN` works the same as `2` to control this blue LED.',
      'It may also flicker briefly while new code is uploading.',
    ],
  },
  pcb_board: {
    name: 'PCB Board (DOIT ESP32 DEVKIT V1)',
    subtitle: 'The backbone board linking every chip and all 30 pins',
    shortTip:
      'Hidden copper tracks inside this black board connect the ESP32 module to all 30 pins along the edges.',
    description:
      'The matte black plate holding all the components is a PCB (Printed Circuit Board). It looks flat from the outside, but thin copper paths run inside it to neatly wire the ESP32 module at the top, the USB, converter, and power chips at the bottom, and the 15 gold pins down each side.',
    analogy:
      'Like an underground network of pipes, power lines, and cables neatly connecting every building in a city.',
    whenUsed:
      'To read pin labels clearly, orient the board with the USB port at the bottom and the gold antenna at the top, then read the white labels (D26, D27, GND, etc.) beside each pin.',
    tips: [
      'Because this board is wide, plugging it directly into a standard breadboard leaves only one row of holes on one side. Setting it beside the breadboard and connecting with F-M jumper wires is much easier.',
      'Avoid setting the bare underside on metal desks or conductive surfaces — exposed solder joints can touch and cause a [[short_circuit|short circuit]]. Use a wooden desk or insulating mat.',
    ],
  },
};

export const EN_ESP32_PIN_GUIDES: Record<
  Esp32PinId,
  Pick<
    Esp32PinInfo,
    'shortMemo' | 'role' | 'analogy' | 'misuseWarning' | 'functions'
  >
> = {
  // ======================== Left 15 pins (top -> bottom, row 0..14) ========================
  EN: {
    shortMemo: 'Chip enable & reset pin (touching GND restarts board)',
    role: 'This is the Enable pin that turns the ESP32 chip on or off. Normally it is pulled up to 3.3V internally so the chip runs; touching it briefly to [[gnd|GND]] restarts the board from scratch. The EN button at the bottom of the board is wired directly to this pin.',
    analogy:
      'Like an emergency stop and restart lever on a machine — pull it down briefly and release, and everything starts fresh.',
    misuseWarning:
      'If you keep this pin tied to GND, the board stays off and no code will run. Do not plug normal sensors or LEDs here — leave it free.',
    functions: ['Chip Enable', 'Hardware Reset'],
  },
  VP: {
    shortMemo: 'GPIO 36 · Input-only analog pin (ADC1)',
    role: 'Labeled VP on the board, called `36` in code. It is an [[input_only_pin|input-only pin]] with [[adc|ADC1]] support, so it can cleanly read a [[potentiometer|potentiometer]] or analog sensor even while Wi-Fi is turned on.',
    analogy:
      'Like a dedicated microphone jack that only listens — great at reading outside voltage, but unable to send electricity out.',
    misuseWarning:
      'Because it cannot act as an [[output|OUTPUT]], an LED connected here will never light up. It also has no [[input_pullup|internal pull-up resistor]], so a bare [[tact_switch|push button]] will suffer from [[floating|floating]] noise.',
    functions: ['ADC1_CH0', 'RTC_GPIO0', 'Input Only'],
  },
  VN: {
    shortMemo: 'GPIO 39 · Input-only analog pin (ADC1)',
    role: 'Called `39` in code, this is another [[input_only_pin|input-only pin]] sitting right below VP. Like VP, it supports [[adc|ADC1]] and reads analog sensors reliably alongside Wi-Fi.',
    analogy:
      'The twin microphone jack sitting right next to VP — listening only.',
    misuseWarning:
      'Cannot drive LEDs or buzzers as an output, and [[input_pullup|INPUT_PULLUP]] does not work here. Save it for analog sensors or modules that drive their own signal.',
    functions: ['ADC1_CH3', 'RTC_GPIO3', 'Input Only'],
  },
  D34: {
    shortMemo: 'Potentiometer lesson pin · Input-only ADC1',
    role: 'Our go-to [[input_only_pin|input-only pin]] for reading the middle leg of a [[potentiometer|potentiometer]] or light sensor. Its [[adc|ADC1]] channel converts 0V–3.3V analog [[voltage|voltage]] into a clean 0–4095 number without conflicting with Wi-Fi.',
    analogy:
      'Like a precision water-level gauge with 4,096 tick marks — it measures height accurately without ever pumping water out.',
    misuseWarning:
      'It lacks output drivers and [[input_pullup|internal pull-up]], so it cannot light an LED or read a resistor-less button. Never feed more than 3.3V into it.',
    functions: ['ADC1_CH6', 'RTC_GPIO4', 'Input Only'],
  },
  D35: {
    shortMemo: 'Great for analog light sensors · Input-only ADC1',
    role: 'A twin to D34 and another [[input_only_pin|input-only pin]]. Because it uses [[adc|ADC1]] (Wi-Fi friendly), it is ideal for a light sensor or a second [[potentiometer|potentiometer]].',
    analogy:
      'A spare precision measuring gauge standing right next to D34.',
    misuseWarning:
      'Cannot drive LEDs or relays and has no [[input_pullup|internal pull-up resistor]]. Use it strictly for reading sensor signals.',
    functions: ['ADC1_CH7', 'RTC_GPIO5', 'Input Only'],
  },
  D32: {
    shortMemo: 'All-rounder safe pin: I/O, ADC1, Touch, PWM',
    role: 'A super dependable pin that supports input, [[output|output]], Wi-Fi-safe [[adc|ADC1]], [[pwm|PWM]], and capacitive touch. It has no fussy boot rules, so beginners can plug almost anything here with confidence.',
    analogy:
      'Like an all-purpose workbench slot that handles every tool smoothly.',
    misuseWarning:
      'Just like any other [[gpio|GPIO]] pin, never feed 5V directly into it and never wire an LED without a [[resistance|resistor]].',
    functions: ['ADC1_CH4', 'Touch9', 'PWM', 'GPIO (I/O)'],
  },
  D33: {
    shortMemo: 'Great for PIR / IR sensors · No-fuss safe pin',
    role: 'Just like D32, this versatile pin handles [[output|output]], [[input_pullup|INPUT_PULLUP]], [[adc|ADC1]], [[pwm|PWM]], and touch with no boot restrictions. In kit projects it is often used for the PIR motion or IR obstacle sensor.',
    analogy:
      'A second all-purpose workbench slot right underneath D32.',
    misuseWarning:
      'As long as you avoid voltages above 3.3V and excessive [[current|current]], it runs safely without ever interfering with boot.',
    functions: ['ADC1_CH5', 'Touch8', 'PWM', 'GPIO (I/O)'],
  },
  D25: {
    shortMemo: 'True analog out (DAC1) · Great for buzzers',
    role: 'Handles normal I/O and [[pwm|PWM]], plus [[dac|DAC1]] which outputs a real 0V–3.3V analog [[voltage|voltage]] from a 0–255 number. A favorite pin for active and passive buzzers in the kit.',
    analogy:
      'A versatile port that combines a digital switch with a real analog volume-dial output.',
    misuseWarning:
      'Its analog input belongs to ADC2, so `analogRead()` stops working when Wi-Fi is on. Use D32–D35 for analog sensors with Wi-Fi (outputs work fine even with Wi-Fi on).',
    functions: ['DAC1', 'ADC2_CH8', 'PWM', 'GPIO (I/O)'],
  },
  D26: {
    shortMemo: 'Main LED lesson pin · Safe PWM / DAC2 pin',
    role: 'Our main [[output|output]] pin for turning external LEDs on and dimming them with [[pwm|PWM]]. It also supports [[dac|DAC2]] and has zero boot quirks, making it super reliable.',
    analogy:
      'The star faucet pin that smoothly opens and closes electricity for your LED.',
    misuseWarning:
      'Forgetting a 220[[ohm|Ω]] [[resistance|resistor]] with an LED lets too much [[current|current]] rush out of D26 and can damage both the LED and the pin. Also avoid ADC2 analog reads while Wi-Fi is active.',
    functions: ['DAC2', 'ADC2_CH9', 'PWM', 'GPIO (I/O)'],
  },
  D27: {
    shortMemo: 'Main button lesson pin · Safe INPUT_PULLUP pin',
    role: 'Our go-to pin for connecting a [[tact_switch|push button]]. [[input_pullup|INPUT_PULLUP]] works cleanly here, so wiring a button directly between D27 and [[gnd|GND]] lets you read presses without any external resistor.',
    analogy:
      'A smart listener port with a tiny built-in spring that holds the line up whenever you let go of the button.',
    misuseWarning:
      'If the other side of the button is not connected to [[gnd|GND]], pressing it will keep reading HIGH forever. Since it is on ADC2, avoid using it for `analogRead()` while Wi-Fi is on.',
    functions: ['ADC2_CH7', 'Touch7', 'PWM', 'GPIO (I/O)'],
  },
  D14: {
    shortMemo: 'Outputs a brief PWM burst at boot (boot caution)',
    role: 'Supports I/O, [[pwm|PWM]], and SPI, but outputs a short PWM pulse the instant the board powers on. Using it for sensor input is totally fine.',
    analogy:
      'Like a pin that stretches briefly when waking up in the morning.',
    misuseWarning:
      'If you attach a relay or buzzer here, it may click or chirp every time the board starts up. Beginners are better off starting with green recommended pins like D26, D27, or D32.',
    functions: ['ADC2_CH6', 'Touch6', 'HSPI_CLK', 'PWM'],
  },
  D12: {
    shortMemo: 'Fails to boot if HIGH at startup · Strapping pin',
    role: 'A critical [[strapping_pin|strapping pin]] that selects the internal flash memory voltage at the moment of power-on. Once booted, it behaves like a normal pin, but its startup state matters.',
    analogy:
      'A pin linked to the machine’s power-voltage selector — if it is held the wrong way during startup, the engine refuses to start.',
    misuseWarning:
      'If a sensor or pull-up resistor holds this pin [[high_low|HIGH]] (3.3V) at power-on, the board can fail to boot or upload. Beginners should skip D12 and pick a green recommended pin instead.',
    functions: ['Strapping (MTDI)', 'ADC2_CH5', 'Touch5', 'HSPI_MISO', 'PWM'],
  },
  D13: {
    shortMemo: 'Reliable all-purpose I/O pin without boot quirks',
    role: 'A comfortable general-purpose pin supporting input, [[output|output]], [[pwm|PWM]], touch, and SPI. Unlike D12 and D14 right above it, D13 has almost no boot restrictions, making it a great spare pin.',
    analogy:
      'A dependable helper who quietly gets the job done with no picky startup rules.',
    misuseWarning:
      'Because it is on ADC2, just avoid `analogRead()` while Wi-Fi is enabled; everything else works smoothly.',
    functions: ['ADC2_CH4', 'Touch4', 'HSPI_MOSI', 'PWM'],
  },
  GND1: {
    shortMemo: 'Left Ground (0V) · Where every component (-) meets',
    role: 'The 0V reference floor and return path ([[gnd|GND]]) for the entire circuit. Sitting second from the bottom on the left side, it is in the handiest spot to run one jumper wire to the breadboard’s blue [[power_rail|(-) rail]].',
    analogy:
      'The shared drain where all electricity returning from components exits to complete the loop.',
    misuseWarning:
      'Never connect it directly to [[vcc_3v3|3V3]] or [[vin|VIN]] — that causes a [[short_circuit|short circuit]]. It is wired internally to the right-side GND, so you can use whichever side is closer.',
    functions: ['0V Reference (GND)', 'Internally linked to right GND'],
  },
  VIN: {
    shortMemo: '~5V Power · Dedicated power for PIR & relay modules',
    role: 'When USB is plugged in, this [[vin|VIN]] pin supplies about 5V. Use it to power modules that need 5V — like the PIR motion sensor or 2-channel relay. Conversely, it can also accept external 5V power when USB is not connected.',
    analogy:
      'The strong 5V main water tap before it passes through the pressure-reducing valve.',
    misuseWarning:
      'Because this pin outputs 5V, never route it through a [[potentiometer|potentiometer]] or switch into an ESP32 [[gpio|GPIO]] pin — exceeding 3.3V can damage the chip. Touching [[gnd|GND]] causes a [[short_circuit|short circuit]].',
    functions: ['5V Power Out (via USB)', '5V External Power In'],
  },

  // ======================== Right 15 pins (top -> bottom, row 0..14) ========================
  D23: {
    shortMemo: 'Clean safe output pin · Default SPI MOSI',
    role: 'A clean digital I/O and [[pwm|PWM]] pin with zero boot interference. It is also the default SPI data-out (MOSI) pin for fast displays or SD cards.',
    analogy:
      'A tidy general-purpose switch port sitting right at the top of the right column.',
    misuseWarning:
      'This pin has no [[adc|ADC]] analog input, so do not use it for a [[potentiometer|potentiometer]] — use it for digital I/O or PWM instead.',
    functions: ['VSPI_MOSI', 'PWM', 'GPIO (I/O)'],
  },
  D22: {
    shortMemo: 'Default I2C SCL (clock) · Safe OLED pin',
    role: 'The default clock (SCL) pin for [[i2c|I2C]] communication. Plugging a 0.96" OLED display’s SCL wire here lets it work out of the box without custom pin setup. When not using I2C, it works great as normal I/O or [[pwm|PWM]].',
    analogy:
      'Like a conductor’s hand keeping the beat while talking to an OLED display.',
    misuseWarning:
      'Does not support [[adc|ADC]] analog input. If you plan to add an OLED later, keep D22 and D21 free as a pair for neat wiring.',
    functions: ['I2C SCL (Default)', 'PWM', 'GPIO (I/O)'],
  },
  TX0: {
    shortMemo: 'USB Serial TX · Leave free as a beginner',
    role: 'The [[uart|UART0]] transmit (TX) pin that carries text from the ESP32 to your PC. Whenever your code calls `Serial.println()`, the text leaves through this wire, passes the converter chip, and appears in the PC [[serial|Serial Monitor]].',
    analogy:
      'The dedicated microphone wire on the telephone line between the ESP32 and your computer.',
    misuseWarning:
      'Plugging an LED or button here can break code uploads or flood the Serial Monitor with garbage characters. Keep it empty while learning.',
    functions: ['U0_TXD (USB Serial TX)'],
  },
  RX0: {
    shortMemo: 'USB Serial RX · Leave free as a beginner',
    role: 'The [[uart|UART0]] receive (RX) pin where new code and commands from your PC enter the ESP32. Every sketch you upload flows into the board through this line.',
    analogy:
      'The dedicated earpiece wire where the ESP32 listens to your computer.',
    misuseWarning:
      'Connecting parts here can block incoming upload data so sketches refuse to upload. Always keep RX0 free alongside TX0.',
    functions: ['U0_RXD (USB Serial RX)'],
  },
  D21: {
    shortMemo: 'Default I2C SDA (data) · Safe OLED pin',
    role: 'The default data (SDA) pin for [[i2c|I2C]] communication. Paired with D22 (SCL), it carries text and graphics to an OLED screen. Without I2C devices, it works freely as a normal I/O or [[pwm|PWM]] pin.',
    analogy:
      'The cargo lane carrying letters and pixels in rhythm with D22’s beat.',
    misuseWarning:
      'No [[adc|ADC]] analog input. When chaining multiple I2C modules on D21/D22, just make sure their I2C addresses do not collide.',
    functions: ['I2C SDA (Default)', 'PWM', 'GPIO (I/O)'],
  },
  D19: {
    shortMemo: 'No-fuss safe pin · Default SPI MISO',
    role: 'A rock-solid pin supporting digital I/O, [[input_pullup|INPUT_PULLUP]], and [[pwm|PWM]]. It is also the default SPI data-in (MISO) pin.',
    analogy:
      'A clean spare outlet with zero boot interference or fussy rules.',
    misuseWarning:
      'Does not support [[adc|ADC]] analog input — use it for digital I/O, LEDs, buttons, or SPI.',
    functions: ['VSPI_MISO', 'PWM', 'GPIO (I/O)'],
  },
  D18: {
    shortMemo: 'No-fuss safe pin · Default SPI SCK',
    role: 'Sitting right below D19, this is another easygoing digital I/O and [[pwm|PWM]] pin, and also the default SPI clock (SCK) pin.',
    analogy:
      'Another dependable digital port waiting right beside D19.',
    misuseWarning:
      'Does not support [[adc|ADC]] analog input; plug analog sensors like potentiometers into D34 instead.',
    functions: ['VSPI_SCK', 'PWM', 'GPIO (I/O)'],
  },
  D5: {
    shortMemo: 'Brief PWM pulse at boot · Strapping pin (caution)',
    role: 'Can be used for SPI chip-select (CS) and [[pwm|PWM]] output, but it is a [[strapping_pin|strapping pin]] that configures SDIO timing and outputs a brief PWM signal at startup.',
    analogy:
      'A sensitive gatekeeper pin that sends a quick twitch the moment power turns on.',
    misuseWarning:
      'An LED here may flash briefly at boot, and a relay may click unexpectedly. Start with green pins like D18, D19, or D23 first.',
    functions: ['Strapping', 'VSPI_CS', 'PWM', 'GPIO (I/O)'],
  },
  TX2: {
    shortMemo: 'GPIO 17 · Second Serial TX / Safe general pin',
    role: 'Labeled TX2 on the board and called `17` in code. Unlike TX0 (which is busy with PC uploads), this is a separate [[uart|UART2]] transmit pin, so when you are not using a second serial device you can freely use it for normal I/O or [[pwm|PWM]].',
    analogy:
      'A second phone line that you can happily borrow as an everyday switch wire whenever nobody is calling.',
    misuseWarning:
      'Its name looks like TX0, so double-check the label! Leave TX0/RX0 near the top free, while TX2 (GPIO 17) down here is safe to use.',
    functions: ['U2_TXD (Serial2)', 'PWM', 'GPIO (I/O)'],
  },
  RX2: {
    shortMemo: 'GPIO 16 · Second Serial RX / Safe general pin',
    role: 'Called `16` in code, this is the second serial ([[uart|UART2]]) receive pin. It does not interfere with PC uploads at all, so it works great for LEDs, buttons, or relays.',
    analogy:
      'The partner lane to TX2 — open for general I/O with no startup quirks.',
    misuseWarning:
      'Does not support [[adc|ADC]] analog input. Just be careful not to mix it up with RX0 (GPIO 3) higher up on the board.',
    functions: ['U2_RXD (Serial2)', 'PWM', 'GPIO (I/O)'],
  },
  D4: {
    shortMemo: 'Great for DHT11 · Friendly safe pin',
    role: 'A friendly pin supporting input, [[output|output]], [[pwm|PWM]], and touch. Some older blogs mistakenly call it a strapping pin, but per Espressif’s official datasheet it is not — so it is safe for digital sensors like DHT11.',
    analogy:
      'A misunderstood pin that is actually calm, friendly, and super reliable.',
    misuseWarning:
      'Because it is on ADC2, only `analogRead()` is unavailable while Wi-Fi is active. Digital sensors (DHT11), LEDs, and buttons work flawlessly even with Wi-Fi on.',
    functions: ['ADC2_CH0', 'Touch0', 'PWM', 'GPIO (I/O)'],
  },
  D2: {
    shortMemo: 'Built-in blue LED (Lesson 00) · Needs LOW on upload',
    role: 'Connected to the onboard blue LED (`LED_BUILTIN`) that blinks in `00_blink`. It is also a [[strapping_pin|strapping pin]] involved in entering code-upload mode.',
    analogy:
      'Both the board’s built-in indicator light and a latch checked during uploads.',
    misuseWarning:
      'If an external part pulls D2 [[high_low|HIGH]] while you try to upload, the upload will fail. Stick to using the onboard LED or parts that stay LOW during upload.',
    functions: ['LED_BUILTIN (Blue LED)', 'Strapping', 'ADC2_CH2', 'Touch2', 'PWM'],
  },
  D15: {
    shortMemo: 'Brief PWM pulse at boot · Boot-log strapping pin',
    role: 'A [[strapping_pin|strapping pin]] that controls whether startup boot messages are printed over serial. It also emits a short [[pwm|PWM]] pulse at power-on.',
    analogy:
      'Like a startup switch that decides whether your PC shows boot text on screen.',
    misuseWarning:
      'Pulling it LOW at boot silences boot logs, and attached outputs may briefly trigger at startup. Pick a green recommended pin first while learning.',
    functions: ['Strapping (MTDO)', 'ADC2_CH3', 'Touch3', 'HSPI_CS', 'PWM'],
  },
  GND2: {
    shortMemo: 'Right Ground (0V) · Internally linked to left GND',
    role: 'The [[gnd|GND]] pin second from the bottom on the right side. It is already wired inside the board to the left-side GND, so electrically they are identical — use whichever side keeps your wires shorter.',
    analogy:
      'A second shared drain on the opposite side of the house so your plumbing stays neat.',
    misuseWarning:
      'It sits right next to the [[vcc_3v3|3V3]] pin below it! Look closely when plugging jumper wires so the two never touch and cause a [[short_circuit|short circuit]].',
    functions: ['0V Reference (GND)', 'Internally linked to left GND'],
  },
  '3V3': {
    shortMemo: '3.3V Power · Powers potentiometer, sensors, OLED',
    role: 'Outputs a clean, regulated 3.3V produced by the board’s [[regulator|voltage regulator]] (AMS1117). Use this [[vcc_3v3|3V3]] pin to power your [[potentiometer|potentiometer]], light sensor, DHT11, and OLED display.',
    analogy:
      'A clean filtered-water faucet set to the exact 3.3V pressure your sensors love.',
    misuseWarning:
      'Touching the [[gnd|GND]] pin right above it causes a [[short_circuit|short circuit]] that can shut down or damage the board. Also avoid powering heavy motors directly from 3V3.',
    functions: ['Regulated 3.3V Power Out'],
  },
};

export const EN_COMPONENT_GUIDES: Record<
  ComponentGuideId,
  Omit<ComponentGuideEntry, 'id'>
> = {
  led: {
    name: 'LED (Light-Emitting Diode)',
    subtitle: 'A tiny light bulb that glows when electricity flows through it',
    shortTip:
      'Lights up when current flows from the long leg (+) to the short leg (-). Always pair it with a 220Ω resistor.',
    whyNeeded:
      'It gives you instant visual proof that invisible electricity is flowing and your code is running. It is the star of digital [[output|output]] and [[pwm|PWM]] dimming lessons.',
    analogy:
      'Like a glass lantern with a one-way revolving door — it only shines brightly when electricity enters from the (+) side and exits the (-) side.',
    howToPlug:
      'Compare the two legs first to tell the long leg (+) from the short leg (-). Plug the two legs into two different rows on the breadboard (for example, long leg in G16, short leg in G17), and place a 220[[ohm|Ω]] [[resistance|resistor]] in series on either leg.',
    ifMistake:
      'If you plug it in backwards, do not worry! Because of [[led_polarity|one-way polarity]], current is simply blocked so it stays dark — neither the LED nor the ESP32 is harmed. Putting both legs in the same row also just bypasses the LED without damage. However, skipping the [[resistance|resistor]] lets too much [[current|current]] rush through and can burn out the LED or stress the pin, so always include the resistor.',
    tips: [
      'Red, yellow, and green LEDs all use the exact same wiring and 220Ω resistor.',
      'If an LED does not light up, check leg direction and whether both legs are accidentally in the same row before debugging code — that solves more than half of beginner issues.',
    ],
  },
  led_anode: {
    name: 'LED Long Leg (+ Anode)',
    subtitle: 'The entrance leg where electricity flows in',
    shortTip:
      'The longer leg of an LED is the (+) entrance. Connect it toward the ESP32 signal pin (e.g., D26) or 3V3.',
    whyNeeded:
      'Because an LED has [[led_polarity|polarity]], electricity must enter through a specific door. Connecting the long leg to the higher [[voltage|voltage]] (3.3V) pushes current through the light-emitting chip in the right direction.',
    analogy:
      'Like the entrance sign of a one-way tunnel — electric traffic must enter here to pass through.',
    howToPlug:
      'Plug the long leg into its own row (e.g., G16) and connect the ESP32 pin (e.g., D26) to another hole in that same row (e.g., J16). If the legs are bent and hard to compare, peek inside the clear dome: the smaller, thinner metal post is the (+) side.',
    ifMistake:
      'Swapping the long leg and short leg will not fry or pop the board — electricity simply cannot flow backwards, so the LED stays off. Pull it out, flip it around, and it will light right up.',
    tips: [
      'Remember "Long is Plus (+)" — the plus sign has an extra stroke, so it is longer.',
      'Placing the 220Ω resistor before the long leg is just as safe as placing it after the short leg.',
    ],
  },
  led_cathode: {
    name: 'LED Short Leg (- Cathode)',
    subtitle: 'The exit leg where electricity flows out',
    shortTip:
      'The shorter leg of an LED is the (-) exit. Route it through a 220Ω resistor to GND (0V).',
    whyNeeded:
      'After creating light inside the LED, electricity needs a path back to [[gnd|GND]]. Connecting this leg through a [[resistance|resistor]] to the 0V floor completes the loop.',
    analogy:
      'The exit of a one-way tunnel, leading out past the brake (resistor) and into the drain (GND).',
    howToPlug:
      'Plug the short leg into its own row (e.g., G17) and plug one leg of the 220Ω resistor into the same row (e.g., I17). You can also feel the rim of the plastic LED base — the slightly flat edge marks the short (-) side.',
    ifMistake:
      'If you plug the short leg into the same row as the long leg (e.g., both in row 16), the [[breadboard_strip|hidden metal strip]] shorts them together so electricity skips the LED. Just move the short leg down one row to row 17.',
    tips: [
      'Inside the clear dome, the wider flag-shaped metal piece belongs to the short (-) leg.',
      'Orienting the short leg closer to the blue (-) rail keeps your resistor wiring tidy.',
    ],
  },
  resistor: {
    name: '220Ω Resistor',
    subtitle: 'The electrical brake protecting your LED and ESP32 pin',
    shortTip:
      'Limits electricity to a safe flow so nothing overheats. It has no polarity — either direction works.',
    whyNeeded:
      'Once an LED starts conducting, it tries to drink as much [[current|current]] as it can. Putting a 220[[ohm|Ω]] [[resistance|resistor]] in line holds the current to a gentle ~6 mA at 3.3V, keeping the LED bright while protecting both the LED and the ESP32 pin.',
    analogy:
      'Like bicycle brakes on a downhill slope, or a narrow pipe neck that calms a rushing stream of water.',
    howToPlug:
      'A resistor has no [[led_polarity|polarity]], so flipping it left-to-right makes zero difference. Just make sure its two legs go into different rows — for example, one leg in the LED short-leg row (I17) and the other leg in the blue [[power_rail|(-) rail]].',
    ifMistake:
      'Using a much larger resistor like 10kΩ (10,000Ω) will not hurt anything — the LED will just look very dim or appear off. Skipping the resistor altogether, however, causes overcurrent that can shorten LED life or harm the ESP32 pin.',
    tips: [
      'A 220Ω color code is Red-Red-Black-Black-Brown (5-band) or Red-Red-Brown-Gold (4-band).',
      'If your kit resistors are taped to paper strips with printed numbers, reading the label is even faster than decoding color bands.',
    ],
  },
  button: {
    name: 'Push Button (Tact Switch)',
    subtitle: 'A 4-leg switch that connects electricity only while pressed',
    shortTip:
      'Pressing it bridges D27 to GND through an internal metal contact. Straddle it across the center groove so orientation is never confusing.',
    whyNeeded:
      'It is the simplest [[input|input]] part for telling the ESP32 "turn the LED on now!" Pressing the button connects D27 to [[gnd|GND]] (0V / LOW), which the ESP32 detects in code.',
    analogy:
      'Like a drawbridge over a river: raised and disconnected when released, lowered to let electricity cross the moment you press it.',
    howToPlug:
      'Straddle the four legs across the breadboard’s center ravine so two legs sit in column E and two in column F (e.g., E18, F18, E20, F20). Connect D27 to the top row (18) and [[gnd|GND]] to the bottom row (20) so the switch works cleanly.',
    ifMistake:
      'Forgetting the [[gnd|GND]] wire means pressing the button does nothing, though the board stays completely safe. Rotating the button 90° the wrong way can make the LED stay stuck on — again completely harmless; pull it out, turn it 90°, and plug it back in.',
    tips: [
      'If the legs do not line up comfortably with the holes, never force them — rotate the button 90° and it will drop right in.',
      'Because we use [[input_pullup|INPUT_PULLUP]] in code, you do not need any external resistor beside the button.',
    ],
  },
  potentiometer: {
    name: 'Potentiometer (10kΩ Rotary Dial)',
    subtitle: 'A knob that creates any smooth voltage from 0V to 3.3V',
    shortTip:
      'Connect the outer legs to 3.3V and GND, turn the knob, and the middle leg outputs a smooth voltage between 0V and 3.3V.',
    whyNeeded:
      'While a button only reports ON or OFF, a [[potentiometer|potentiometer]] gives you 4,096 smooth steps from 0 to 4095 as you turn it — perfect for experiencing [[adc|analog input]] firsthand.',
    analogy:
      'Like a slider moving up and down a ramp between 3.3V at the top and 0V at the floor: turn higher for more voltage, lower for less.',
    howToPlug:
      'Plug the three legs vertically into three different rows (e.g., H9, H11, H13). Wire the top leg to the red [[power_rail|(+) rail]] ([[vcc_3v3|3V3]]), the bottom leg to the blue (-) rail ([[gnd|GND]]), and the middle leg to ESP32 D34.',
    ifMistake:
      'Swapping the top (3.3V) and bottom (GND) legs will not damage anything — it just reverses whether turning clockwise increases or decreases the number. However, never connect it to 5V [[vin|VIN]], because feeding over 3.3V into D34 can harm the pin.',
    tips: [
      'If the middle leg is loose or unplugged, [[floating|floating]] noise will make the readings jump around wildly.',
      'Slight flat spots right near 0 or 4095 at the very ends of the turn are a normal trait of the ESP32 [[adc|ADC]], not a defect.',
    ],
  },
  wire: {
    name: 'Jumper Wire',
    subtitle: 'Flexible wire linking ESP32 pins and breadboard holes',
    shortTip:
      'Carries electricity and signals through copper inside. Outer insulation colors are just for organization — electrically they are all identical.',
    whyNeeded:
      'Because the ESP32 and breadboard sit side by side, jumper wires build the bridges between them. Female-to-Male (F-M) wires link ESP32 pins to breadboard holes; Male-to-Male (M-M) wires link breadboard holes to each other.',
    analogy:
      'Like bridges connecting islands — whether a bridge is painted red or yellow, traffic crosses it the exact same way.',
    howToPlug:
      'Push the female (socket) end firmly all the way onto an ESP32 gold pin, and push the male (metal pin) end straight down into a breadboard hole until it seats snugly.',
    ifMistake:
      'Using a different wire color than the diagram will never break your circuit! Still, using red for 3.3V and black or blue for [[gnd|GND]] is a great habit that prevents accidental [[short_circuit|short circuits]].',
    tips: [
      'If a circuit stops working, look straight down from above to verify a wire did not land one row off.',
      'Sorting F-M and M-M wires before you start makes wiring much faster.',
    ],
  },
  breadboard_row: {
    name: 'Breadboard Horizontal Strip (A–E / F–J)',
    subtitle: 'Workspace rows where 5 holes are linked underneath',
    shortTip:
      'In each numbered row, A–E (5 holes) are linked together and F–J (5 holes) are linked together by hidden metal clips.',
    whyNeeded:
      'Lets you connect component legs cleanly and safely just by plugging them into the same row — no twisting wires or soldering needed.',
    analogy:
      'Like thirty tiny 5-outlet power strips stacked neatly from row 1 to row 30.',
    howToPlug:
      'Put two legs you want connected (like LED short leg G17 and resistor I17) in the same row on the same side (F–J). Put legs that must stay separate (like LED long and short legs) in different rows (16 and 17).',
    ifMistake:
      'Plugging both legs of a part into the same row will not burn the board, but electricity takes a shortcut through the [[breadboard_strip|metal strip]] underneath and skips the part. Turn on X-ray mode in 3D to see the hidden clips clearly.',
    tips: [
      'A–E and F–J are separated by the center ravine — E16 and F16 are NOT connected even though they share row 16.',
      'You do not have to use the exact same row numbers as the diagram; as long as the right legs share rows, any row works.',
    ],
  },
  breadboard_rail_plus: {
    name: 'Red (+) Power Rail',
    subtitle: 'Long vertical column for sharing 3.3V power top to bottom',
    shortTip:
      'Every hole along the red line is connected vertically from top to bottom. Use it to share 3.3V across multiple parts.',
    whyNeeded:
      'The ESP32 only has one [[vcc_3v3|3V3]] pin. Running a single jumper wire from 3V3 to this red column turns the entire rail into a shared 3.3V power strip for all your sensors and [[potentiometer|potentiometers]].',
    analogy:
      'A shared 3.3V water main running the full length of your workbench so every component can tap in nearby.',
    howToPlug:
      'Run one F-M wire from ESP32 [[vcc_3v3|3V3]] to any hole in this red (+) rail. Every other hole in that same vertical rail now has 3.3V.',
    ifMistake:
      'Plugging parts into the red rail without wiring 3V3 to it leaves them unpowered. Also remember the left red rail and right red rail are separate, and never bridge a red (+) rail directly to a blue (-) rail — that causes a [[short_circuit|short circuit]].',
    tips: [
      'Keep 3.3V on the red rail for 3.3V parts and wire 5V parts (like PIR or relay) separately to VIN so the two voltages never mix.',
    ],
  },
  breadboard_rail_minus: {
    name: 'Blue (-) GND Rail',
    subtitle: 'Long vertical column for sharing 0V Ground top to bottom',
    shortTip:
      'Every hole along the blue line is connected vertically from top to bottom. Gather every component’s (-) ground wire here.',
    whyNeeded:
      'Even a simple LED + button circuit needs multiple connections to [[gnd|GND]]. Running one wire from ESP32 GND to this blue column turns the whole strip into a shared 0V return line.',
    analogy:
      'A shared drainpipe running along your workbench so current from LEDs, buttons, and sensors all flows back to ESP32 GND together.',
    howToPlug:
      'Connect ESP32 [[gnd|GND]] to any hole in this blue (-) rail with an F-M wire, then plug every component’s (-) leg or ground wire into nearby holes along the same column.',
    ifMistake:
      'The single most common beginner mistake is plugging all components into this rail and forgetting the final black wire back to ESP32 GND! Nothing gets damaged — the circuit just sits quiet until you add that one wire.',
    tips: [
      'The left (-) rail and right (-) rail are not connected internally. Make sure ESP32 GND is plugged into the same side your components use.',
    ],
  },
  breadboard_ravine: {
    name: 'Breadboard Center Ravine',
    subtitle: 'Insulating groove separating left (A–E) from right (F–J)',
    shortTip:
      'Left (A–E) and right (F–J) do not conduct across this center trench. Straddle buttons and chips right over it.',
    whyNeeded:
      'Parts with legs on both sides — like [[tact_switch|push buttons]] and IC chips — must keep their left and right legs electrically separate. Straddling the ravine gives each side its own independent [[breadboard_strip|horizontal strip]].',
    analogy:
      'A narrow river keeping two banks safely apart so a drawbridge (button) can span cleanly across.',
    howToPlug:
      'Place a 4-leg push button across the center groove with two legs in column E and two in column F so top, bottom, left, and right stay neatly separated.',
    ifMistake:
      'Squeezing a button onto one side only (e.g., B–E) ties both sides onto the same row, making it act stuck on. Simply straddling the center ravine prevents that completely.',
    tips: [
      'Even though E18 and F18 are right next to each other, the ravine breaks all electrical contact between them. Check X-ray mode to see the gap!',
    ],
  },
  ldr: {
    name: 'Light Sensor Module (LDR)',
    subtitle: 'An electronic eye that measures room brightness as a number',
    shortTip:
      'Changes resistance with light and reports brightness as a 0–4095 number on D34 (ADC1).',
    whyNeeded:
      'To turn on a nightlamp automatically when a desk gets dark — or dim it in bright daylight — the ESP32 needs to measure ambient light. Wiring its analog output (`AO`) to an [[adc|ADC1]] pin (`D34`) keeps readings working even with Wi-Fi on.',
    analogy:
      'Like automatic sunglasses that open wide in bright light and narrow down in the dark.',
    howToPlug:
      'Connect the three pins: `VCC -> 3V3 (3.3V)`, `AO (SIG) -> D34`, and `GND -> blue (-) rail`. `D34` is an [[input_only_pin|input-only ADC1 pin]] so it never conflicts with Wi-Fi.',
    ifMistake:
      'Wiring the signal pin to an ADC2 pin like `D26` or `D27` stops analog reads whenever Wi-Fi turns on. Also avoid `VIN (5V)` for `VCC` so the output never exceeds 3.3V.',
    tips: [
      'Cup your hand over the sensor and watch the reading jump or drop live in the Serial Monitor.',
    ],
  },
  dht11: {
    name: 'DHT11 Temperature & Humidity Sensor',
    subtitle: 'Mini weather station sending °C and % humidity digitally',
    shortTip:
      'Measures room temperature and humidity behind its light-blue grille and sends both over D32.',
    whyNeeded:
      'Lets your project display room comfort on an OLED or let AI suggest a break when your desk gets hot or dry — all through a single digital `DATA` wire.',
    analogy:
      'Like a tiny digital thermometer-hygrometer texting the ESP32 every 2 seconds: "26°C, 55% humidity!"',
    howToPlug:
      'On a 3-pin module, wire `VCC (+) -> 3V3`, `DATA (OUT) -> D32`, and `GND (-) -> blue (-) rail`. Because it communicates bidirectionally on one wire, use a full [[gpio|GPIO]] like `D32`.',
    ifMistake:
      'Reversing `VCC` and `GND` can overheat and damage the sensor, so double-check the `+`, `OUT`, and `-` labels first. Reading faster than once every 1–2 seconds can also cause failed reads.',
    tips: [
      'DHT11 will NOT work on `D34–D39` (input-only pins) because the ESP32 must send a wake-up pulse first. Always use an I/O-capable pin like `D32`.',
    ],
  },
  pir: {
    name: 'PIR Motion Sensor (HC-SR501)',
    subtitle: 'White dome sensor that detects human body heat movement',
    shortTip:
      'Detects movement through its white dome and pulls D33 HIGH (3.3V). Needs 5V (VIN) power!',
    whyNeeded:
      'Detects whether someone is at the desk or walks into an entryway — turning lights on automatically without a camera and with zero privacy worries.',
    analogy:
      'The exact same motion detector built into automatic hallway and porch lights.',
    howToPlug:
      'Key detail: because the PIR module has its own internal 3.3V regulator, wire **`VCC` to `VIN (5V)`**, NOT `3V3`. Its `OUT` pin already outputs safe 3.3V logic, so connect `OUT -> D33` and `GND -> blue (-) rail`.',
    ifMistake:
      'Powering `VCC` from `3V3` causes weak or erratic detection (though it will not harm the board). Conversely, `OUT` is 3.3V-safe, so plugging it straight into `D33` is 100% safe for the ESP32.',
    tips: [
      'Give the sensor 10–30 seconds after power-on to warm up and calibrate to room infrared levels.',
    ],
  },
  buzzer: {
    name: 'Piezo Buzzer (Active / Passive)',
    subtitle: 'Mini speaker for crisp alert beeps and simple melodies',
    shortTip:
      'Vibrates a thin disc when driven by D25 to produce crisp "beep!" alerts or tunes.',
    whyNeeded:
      'Adds audio feedback alongside LEDs (visual) and OLED (text), so your project can gently remind you to stretch or warn of nearby obstacles even when you are not looking.',
    analogy:
      'Just like the tiny chime inside a microwave or kitchen timer that beeps when time is up.',
    howToPlug:
      'Connect the longer leg marked `+` on top to `D25`, and the `-` leg to the blue `(-)` GND rail.',
    ifMistake:
      'Reversing a polarized active buzzer simply makes it stay silent without breaking at 3.3V — flip it around and it will sound right away.',
    tips: [
      'With a passive buzzer, `tone(25, 880, 120)` lets you pick exact pitch (Hz) and duration (ms) for pleasant chimes.',
    ],
  },
  oled: {
    name: '0.96" I2C OLED Display',
    subtitle: 'Mini crisp screen for AI faces, readings, and short messages',
    shortTip:
      'Needs only 4 wires (GND, 3V3, SCL=D22, SDA=D21) to show sharp text, sensor values, and expressive faces.',
    whyNeeded:
      'Lets your ESP32 stand alone on your desk without a PC Serial Monitor — displaying live temperature, light levels, AI status (`Tev1`/`LFM3`/`Gemma 4`), and cute faces directly.',
    analogy:
      'Like plugging a miniature smartwatch screen onto your ESP32 — thanks to [[i2c|I2C]], just two signal wires (`D21`, `D22`) draw everything.',
    howToPlug:
      'Check the printed pin order (`GND`, `VCC`, `SCL`, `SDA`) on the module, then wire **`VCC -> 3V3 (3.3V)`**, `GND -> blue (-) rail`, `SCL -> D22`, and `SDA -> D21`.',
    ifMistake:
      'Swapping `SDA (D21)` and `SCL (D22)` or mixing up `GND`/`VCC` leaves the screen blank. Some OLED boards swap the order of `GND` and `VCC`, so always read the printed labels before plugging in!',
    tips: [
      'Most 0.96" SSD1306 OLEDs use I2C address `0x3C`. If the screen stays dark, double-check `D21/D22` and `3V3` power first.',
    ],
  },
  obstacle: {
    name: 'IR Obstacle Sensor',
    subtitle: 'Contactless proximity sensor using reflected infrared light',
    shortTip:
      'Lights its red LED and pulls OUT LOW (0) when an object comes close (Active LOW · 3.3V power).',
    whyNeeded:
      'Triggers alarms, touchless switches, or robot wall-avoidance whenever a hand or object comes near — no physical button press required.',
    analogy:
      'Like shining a flashlight at a wall in the dark and noticing the reflected glow — except it uses invisible [[obstacle_sensor|infrared light]].',
    howToPlug:
      'Wire `VCC` to **`3V3 (3.3V)`**, `GND` to the blue `(-)` rail, and `OUT` to a standard [[gpio|GPIO]] like `D33`. Point the front clear and dark LEDs toward the detection area.',
    ifMistake:
      'Because it is Active LOW (`1/HIGH` when clear, `0/LOW` when an object is close), flipping the `if` condition in code makes the alarm ring nonstop! Over-turning the blue trimpot screw can also lock it permanently triggered.',
    tips: [
      'If the range is too short or the red indicator stays stuck on, gently turn the small blue cross-head potentiometer with a screwdriver to tune the threshold.',
    ],
  },
  rgb_led: {
    name: 'RGB LED (4-Pin Common Cathode)',
    subtitle: 'Mixes red, green, and blue light into any rainbow mood color',
    shortTip:
      'Longest leg goes to GND (-); put one 220Ω resistor on each of the R, G, and B legs and mix colors with PWM.',
    whyNeeded:
      'Lets a single lamp glow red, yellow, green, cyan, blue, purple, or white smoothly without wiring three separate LEDs.',
    analogy:
      'Like a stage-lighting mixer with red, green, and blue dimmer sliders combining the [[rgb_led|three primary colors of light]].',
    howToPlug:
      'Connect the **longest leg (second pin)** — the common cathode (`-`) — to the blue `(-)` [[gnd|GND]] rail. Wire `R (D25)`, `G (D26)`, and `B (D27)` through **one [[resistance|220Ω resistor]] each** in series.',
    ifMistake:
      'Omitting resistors on R, G, and B causes overcurrent and makes red overpower the other colors. Sharing a single resistor on the common leg also dims mixed colors, so always use three separate 220Ω resistors.',
    tips: [
      'Mapping a potentiometer (`D34`) to R, G, and B [[pwm|PWM]] ratios lets you sweep through a full rainbow with one knob.',
    ],
  },
  relay: {
    name: '5V 2-Channel Relay Module',
    subtitle: 'Electromagnetic switch toggled with a crisp click by ESP32',
    shortTip:
      'Power from VIN (5V) and control 2 independent magnetic switches via IN1 (D26) and IN2 (D27). Never wire 220V mains!',
    whyNeeded:
      'An ESP32 pin alone cannot drive high-current loads like DC motors or small pumps. A [[relay|relay]] lets a tiny control signal physically open and close a heavier switch.',
    analogy:
      'Like a tiny remote finger powered by an electromagnet that clicks a physical wall switch inside the blue box for you.',
    howToPlug:
      'Because the internal coil needs 5V, wire **`VCC` to `VIN (5V)`**, `GND` to the blue `(-)` rail, `IN1` to `D26`, and `IN2` to `D27`. (Most kit relays are Active LOW, turning ON when driven `LOW`.)',
    ifMistake:
      '⚠️ **Safety First!** In beginner labs, **NEVER connect household 120V/220V AC wall power to the relay screw terminals!** Shock and fire hazards are serious. Leave the screw terminals empty and safely observe the CH1/CH2 status LEDs and audible "click". Also, powering `VCC` from `3V3` may not give the coil enough force to click.',
    tips: [
      'When the status LED lights up and you hear a crisp "click!" inside the blue cube, the relay is working properly.',
    ],
  },
};

export const EN_GLOSSARY_CATEGORIES: Record<
  GlossaryCategory,
  { label: string; description: string }
> = {
  power: {
    label: 'Power & Ground',
    description: 'How 3.3V, 5V, and GND supply and return electricity',
  },
  concept: {
    label: 'Core Electricity',
    description:
      'Voltage, current, resistance, and short circuits across the whole circuit',
  },
  pin: {
    label: 'ESP32 Pins & Signals',
    description: 'How board pins send and read digital numbers and signals',
  },
  breadboard: {
    label: 'Breadboard Structure',
    description:
      'Hidden metal strips that connect parts without any soldering',
  },
  component: {
    label: 'Components & Sensors',
    description: 'What LEDs, resistors, buttons, sensors, and modules do',
  },
  code: {
    label: 'Code & Protocols',
    description:
      'How code talks to hardware via PWM, ADC, I2C, UART, and Serial Monitor',
  },
};

export const EN_GLOSSARY_ENTRIES: Record<
  string,
  Omit<GlossaryEntry, 'id' | 'category'>
> = {
  gnd: {
    term: 'GND (Ground)',
    shortTip:
      'The 0V reference floor of a circuit — the destination electricity must return to after passing through components.',
    analogy:
      'Like the drain in a sink: water from the faucet can only keep flowing if it has a drain to exit through, and electricity must return to GND to complete a loop.',
    detail:
      'Electricity flows from higher [[voltage|voltage]] to lower voltage in a closed loop. Current leaving [[vcc_3v3|3.3V]] or an output pin passes through LEDs or sensors and must return to the 0V reference (GND) for the circuit to come alive. Tying every component’s (-) side to the same GND ensures the board and parts share the exact same 0V floor.',
    caution:
      'Missing just one GND wire blocks the return path so LEDs stay dark or buttons stop responding — but it will not fry the board, so just double-check the wire.',
  },
  vcc_3v3: {
    term: '3V3 / VCC (3.3V Power)',
    shortTip:
      'The 3.3V power source for the ESP32 and most sensors — the standard safe voltage for this board.',
    analogy:
      'Like a steady household water pipe feeding your faucet at a gentle, regulated 3.3V pressure.',
    detail:
      'The ESP32 chip is built for 3.3V, not 5V. The onboard [[regulator|voltage regulator]] steps USB’s 5V down to a clean 3.3V and sends it to the 3V3 pin. Connect the (+) power pin of 3.3V parts like a [[potentiometer|potentiometer]], light sensor, DHT11, or OLED display here.',
    caution:
      'Connecting 3V3 directly to [[gnd|GND]] causes a [[short_circuit|short circuit]] that can shut down or heat up the board. Avoid powering heavy motors directly from 3V3 as well.',
  },
  vin: {
    term: 'VIN (5V Power Pin)',
    shortTip:
      'Supplies ~5V when USB is plugged in. Use it for 5V parts like PIR sensors and relay modules.',
    analogy:
      'Like the stronger main water pipe before the filter — giving you 5V pressure instead of [[vcc_3v3|3.3V]].',
    detail:
      'When powered over USB, roughly 5V appears on the bottom-left VIN pin. Parts that need 5V — such as the PIR motion sensor or 2-channel relay — take their VCC power from here. VIN can also serve as a 5V power input when running the board without USB.',
    caution:
      'ESP32 [[gpio|GPIO]] signal pins only tolerate up to 3.3V. Never route 5V from VIN through a [[potentiometer|potentiometer]] or switch into a GPIO pin — use [[vcc_3v3|3V3]] instead.',
  },
  voltage: {
    term: 'Voltage (V)',
    shortTip:
      'The electrical pressure difference that pushes current along, measured in volts (V) — mostly 0V to 3.3V on ESP32.',
    analogy:
      'Like the height of a water tank: the higher the tank sits above the drain, the stronger the push pushing water downhill.',
    detail:
      'Voltage is always a height difference between two points. We usually treat [[gnd|GND]] as 0V and measure heights like 3.3V or 5V above it. If two points are at the same voltage, no [[current|current]] flows; when one side is 3.3V and the other is 0V, electricity flows from high to low.',
    caution:
      'Applying more voltage than a chip is rated for damages it. Always keep signals entering ESP32 pins at or below 3.3V.',
  },
  current: {
    term: 'Current (A / mA)',
    shortTip:
      'The actual amount of electricity flowing through a wire or part, usually measured in milliamps (mA, 1/1000 A) in small circuits.',
    analogy:
      'Like how much water flows through a pipe every second: even with high pressure ([[voltage|voltage]]), a half-closed valve lets only a trickle through, while a wide-open pipe lets water rush.',
    detail:
      'LEDs glow and motors spin because current flows through them. Each ESP32 [[gpio|GPIO]] pin is happiest delivering around 10–20 mA. Without a [[resistance|resistor]], an LED pulls far too much current at once, so a 220[[ohm|Ω]] resistor keeps the flow at a gentle ~6 mA.',
    caution:
      'Excessive current heats up wires and chips. If the board ever feels too hot to touch, unplug USB immediately and check for a [[short_circuit|short circuit]].',
  },
  resistance: {
    term: 'Resistance',
    shortTip:
      'Opposition to electrical flow — and the component (resistor) that keeps current at a safe level.',
    analogy:
      'Like bicycle brakes on a hill or a narrow section of pipe that keeps flow under control.',
    detail:
      'If [[voltage|voltage]] is the push, resistance is the safety brake that shapes the flow to a healthy amount. Because LEDs cannot limit their own [[current|current]], a series resistor is essential. Resistors have no polarity, so either direction works identically.',
  },
  ohm: {
    term: 'Ohm (Ω)',
    shortTip:
      'The unit measuring how strongly a resistor blocks current. Bigger numbers mean less current flows.',
    analogy:
      'Like brake-strength marks: 220Ω is a light, steady brake, while 10kΩ (10,000Ω) squeezes the pipe down to a tiny trickle.',
    detail:
      'A 220Ω resistor at 3.3V passes a safe ~6 mA [[current|current]] so an LED shines brightly without stress. The "k" in 10kΩ means thousand (10,000Ω), commonly used in [[potentiometer|potentiometers]] and signal circuits where you want to measure [[voltage|voltage]] while drawing almost no current.',
  },
  short_circuit: {
    term: 'Short Circuit',
    shortTip:
      'A dangerous shortcut where power (+) touches GND (-) directly with no resistor or load in between, causing runaway current.',
    analogy:
      'Like knocking down a dam gate so all the water blasts straight into the drain without passing through the waterwheel.',
    detail:
      'Normally electricity passes through an LED or [[resistance|resistor]] before returning to [[gnd|GND]]. If [[vcc_3v3|3.3V]] or [[vin|5V]] touches GND directly with zero brake in between, massive [[current|current]] rushes through. The red power LED may go out, USB may disconnect, and chips can overheat or break.',
    caution:
      'Make it a habit to unplug the USB cable before rewiring — that completely eliminates accidental shorts while moving wires.',
  },
  gpio: {
    term: 'GPIO (General Purpose I/O Pin)',
    shortTip:
      'Multi-purpose ESP32 pins whose job you can change in code, addressed by number (e.g., GPIO 26).',
    analogy:
      'Like a multi-tool slot that can act as a hand (sending signals out) today and an ear (listening to buttons) tomorrow.',
    detail:
      'GPIO stands for General Purpose Input/Output: your code decides whether a pin acts as an [[output|output]] or an [[input|input]]. Printed label `D26` is written `26` in code, and `VP` is `36`. A few pins are [[input_only_pin|input-only]] or boot-sensitive [[strapping_pin|strapping pins]], so checking the color-coded safety tiers makes picking pins easy.',
  },
  output: {
    term: 'OUTPUT Mode',
    shortTip:
      'Sets an ESP32 pin to actively push an electrical signal (3.3V HIGH or 0V LOW) out to external parts.',
    analogy:
      'Like the ESP32 taking hold of the faucet handle itself to turn water on and off.',
    detail:
      'Calling `pinMode(26, OUTPUT)` prepares pin 26 to command external hardware. `digitalWrite(26, HIGH)` drives it to 3.3V to light an LED or sound a buzzer; `LOW` drops it to 0V. [[input_only_pin|Input-only pins]] (34–39) lack output circuits and cannot use OUTPUT.',
  },
  input: {
    term: 'INPUT Mode',
    shortTip:
      'Sets an ESP32 pin to quietly listen and measure whether incoming voltage is HIGH or LOW.',
    analogy:
      'Like pressing your ear to a door to hear if someone knocks — listening only, never pushing electricity out.',
    detail:
      'Use `INPUT` when reading sensors that actively drive a clean [[high_low|HIGH/LOW]] signal (like a PIR sensor). For a [[tact_switch|push button]] that leaves the wire disconnected when released, plain `INPUT` causes [[floating|floating]] noise — use [[input_pullup|INPUT_PULLUP]] instead.',
  },
  input_pullup: {
    term: 'INPUT_PULLUP (Internal Pull-Up)',
    shortTip:
      'Turns on a tiny internal resistor inside the ESP32 that gently holds an unpressed button pin steady at 3.3V (HIGH).',
    analogy:
      'Like a light upward spring: when you let go, the spring holds the pin at HIGH (1); when you press the button to GND, it pulls down cleanly to LOW (0).',
    detail:
      'This is the easiest way for beginners to wire a button. With `pinMode(27, INPUT_PULLUP)`, you wire a button directly between D27 and [[gnd|GND]] with zero external resistors. Released = HIGH (1), pressed = LOW (0), so code checks `digitalRead(27) == LOW` to detect a press.',
    caution:
      '[[input_only_pin|Input-only pins]] (D34, D35, VP, VN) do not have this internal pull-up spring. Use a regular [[gpio|GPIO]] like D27 for buttons.',
  },
  input_pulldown: {
    term: 'INPUT_PULLDOWN (Internal Pull-Down)',
    shortTip:
      'Turns on a tiny internal resistor that gently holds an unpressed button pin steady at 0V (GND / LOW).',
    analogy:
      'Like a light downward spring: released sits calmly on the floor at LOW (0); pressing the button to 3.3V lifts it cleanly to HIGH (1).',
    detail:
      'The exact mirror of [[input_pullup|INPUT_PULLUP]]. With `pinMode(27, INPUT_PULLDOWN)`, the internal resistor prevents [[floating|floating]] by anchoring D27 to 0V (LOW). Wiring the other side of the button to [[vcc_3v3|3V3]] makes pressing read `HIGH (1)` and releasing read `LOW (0)` — matching everyday intuition.',
    caution:
      '[[input_only_pin|Input-only pins]] (D34, D35, VP, VN) lack internal pull-down resistors too. Also always wire an `INPUT_PULLDOWN` button to `3V3 (3.3V)`, never `VIN (5V)`.',
  },
  floating: {
    term: 'Floating (Unconnected Input)',
    shortTip:
      'An input pin connected to neither 3.3V nor GND — hovering in mid-air so random electrical noise makes readings jump wildly.',
    analogy:
      'Like an untied balloon or a weathervane in the wind: nothing holds it steady, so even bringing your hand near flips it between HIGH and LOW.',
    detail:
      'It feels like an empty wire should read 0, but digital input pins are so sensitive that they pick up tiny static charges from the air and your body. Enabling [[input_pullup|INPUT_PULLUP]] (or `INPUT_PULLDOWN`) anchors the pin cleanly and eliminates floating noise.',
  },
  high_low: {
    term: 'HIGH / LOW (Digital Logic)',
    shortTip:
      'The two-state digital language: HIGH (~3.3V, 1) and LOW (0V, 0).',
    analogy:
      'Like a room light switch with only two positions — ON or OFF, with nothing in between.',
    detail:
      'As a digital computer, the ESP32 reads voltages near 3.3V as `HIGH` (1) and near 0V as `LOW` (0). Driving an LED uses `HIGH` for ON and `LOW` for OFF, while [[input_pullup|INPUT_PULLUP]] buttons intentionally use the reverse (`LOW` = pressed, `HIGH` = released).',
  },
  breadboard_strip: {
    term: 'Breadboard Metal Strip',
    shortTip:
      'Hidden spring-metal clips under the holes linking A–E (5 holes) and F–J (5 holes) horizontally in each row.',
    analogy:
      'Like a row of tiny 5-hole power strips — plugging two legs into the same row connects them automatically.',
    detail:
      'Breadboards let you prototype without soldering. On each row, the 5 holes A–E share one metal clip and F–J share another, separated by the center trench. Plugging an LED’s short leg in G17 and a resistor in I17 connects them automatically because both sit in row 17’s right strip.',
    caution:
      'Plugging both legs of an LED or resistor into the same row (e.g., G16 and H16) lets current take a shortcut through the clip underneath, so the part does nothing.',
  },
  power_rail: {
    term: 'Power Rail (+ / - Vertical Rail)',
    shortTip:
      'The long red (+) and blue (-) columns along both edges of the breadboard, connected vertically from top to bottom.',
    analogy:
      'Like a shared water pipe (+) and drainpipe (-) running down a hallway so every room can tap in right outside its door.',
    detail:
      'Once you wire more than two parts, you run out of [[vcc_3v3|3V3]] and [[gnd|GND]] pins on the ESP32. Connecting ESP32 GND to one hole in the blue (-) rail turns the whole column into a shared 0V return line. Remember the left and right rails are separate, so power the side you use.',
    caution:
      'Never connect the red (+) rail directly to the blue (-) rail — that causes a [[short_circuit|short circuit]]. Color-coding red for 3.3V and black/blue for GND helps prevent mix-ups.',
  },
  led_polarity: {
    term: 'LED Polarity (Long + / Short -)',
    shortTip:
      'LEDs only light when current flows one way: in through the long leg (+ anode) and out the short leg (- cathode).',
    analogy:
      'Like a one-way revolving door: push from the right side (+ to -) and it spins smoothly; push from the wrong side and it locks shut.',
    detail:
      'Unlike an old filament bulb, an LED is a directional semiconductor. Connect the longer leg (+ anode) toward higher [[voltage|voltage]] (e.g., D26) and the shorter leg (- cathode) through a [[resistance|resistor]] to [[gnd|GND]]. If the legs were trimmed, the flat rim edge or larger internal metal flag marks (-).',
    caution:
      'Plugging an LED in backwards will not fry it — it just stays dark. If your circuit does not light up, flipping the LED is the first thing to try.',
  },
  tact_switch: {
    term: 'Push Button (Tact Switch)',
    shortTip:
      'A 4-leg momentary switch that bridges its contacts only while you hold it down.',
    analogy:
      'Like a drawbridge that stays open until you press down to let electricity cross.',
    detail:
      'Its 4 legs can look confusing at first: internally, two pairs are already connected, and pressing bridges the two pairs together. Straddling the button across the breadboard’s center ravine and wiring D27 and [[gnd|GND]] to diagonally opposite legs (or top row and bottom row) guarantees it works every time.',
    caution:
      'Rotating the button 90° the wrong way bridges the permanently connected legs so it acts stuck pressed. Simply pull it out and rotate it 90°.',
  },
  potentiometer: {
    term: 'Potentiometer (Variable Resistor)',
    shortTip:
      'A 3-leg rotary dial that smoothly varies the voltage on its middle leg between 0V and 3.3V.',
    analogy:
      'Like a stereo volume knob sliding up and down a ramp between 3.3V at the top and 0V at the bottom.',
    detail:
      'Inside sits a resistive track with its ends wired to [[vcc_3v3|3.3V]] and [[gnd|GND]]. As you turn the knob, the middle wiper sweeps along the track, outputting a smooth voltage between 0V and 3.3V that an ESP32 [[adc|ADC]] pin (D34) converts into 0–4095.',
    caution:
      'Swapping the two outer legs (3.3V and GND) is harmless and only reverses the turn direction, but avoid wiring 3.3V or GND directly to the middle leg.',
  },
  adc: {
    term: 'ADC (Analog-to-Digital Converter)',
    shortTip:
      'Measures a smooth 0V–3.3V analog voltage and turns it into a number (0–4095) your code can work with.',
    analogy:
      'Like measuring water depth with a 4,096-tick ruler instead of just saying "empty" or "full".',
    detail:
      'Sensors like a [[potentiometer|potentiometer]] or light sensor vary smoothly rather than just [[high_low|HIGH/LOW]]. Calling `analogRead(34)` uses the ESP32’s 12-bit ADC to return 0 at 0V, ~2048 at 1.65V, and 4095 at 3.3V.',
    caution:
      'ESP32 has ADC1 (D32–D35, VP, VN) and ADC2 (D4, D12–D15, D25–D27). Turning Wi-Fi on disables ADC2 reads, so get in the habit of wiring analog sensors to ADC1 pins (especially D34, D35, D32, D33).',
  },
  pwm: {
    term: 'PWM (Pulse Width Modulation)',
    shortTip:
      'Switches a pin ON and OFF thousands of times per second to smoothly dim LEDs or control motor speed.',
    analogy:
      'Like flickering a lamp 5,000 times per second: if it spends half the time ON, your eyes see a steady, smooth 50% glow.',
    detail:
      'Digital [[gpio|GPIO]] pins can only output 3.3V or 0V, yet by pulsing at 5000 Hz and varying the ON-time ratio (duty cycle, 0–255), an LED breathes smoothly from dark to bright. On ESP32 Arduino core 3.x+, use `ledcAttach(pin, freq, bits)` and `ledcWrite(pin, duty)`.',
  },
  serial: {
    term: 'Serial Monitor',
    shortTip:
      'A live text window on your PC that shows messages and numbers sent by the ESP32 over USB — your eyes into the circuit.',
    analogy:
      'Like a real-time chat window with your ESP32 where it texts you sensor numbers and button presses.',
    detail:
      'Put `Serial.begin(115200)` in `setup()` and call `Serial.println(...)` anywhere in your code to send text over [[uart|UART]] and USB straight to your screen. It is the best tool for verifying button presses and [[potentiometer|potentiometer]] values.',
    caution:
      'If the baud rate in code (`115200`) does not match the dropdown at the bottom-right of the Serial Monitor, you will see garbled symbols — set both to `115200`.',
  },
  uart: {
    term: 'UART (Serial Communication · TX / RX)',
    shortTip:
      'Sends text and code one bit after another over two wires: a talking wire (TX) and a listening wire (RX).',
    analogy:
      'Like two walkie-talkies linked by wire so one’s mouth (TX) connects to the other’s ear (RX).',
    detail:
      'Both uploading sketches and reading the [[serial|Serial Monitor]] rely on UART. The onboard CP2102/CH340 chip bridges PC USB to ESP32 TX0 (GPIO 1) and RX0 (GPIO 3). A second port (TX2/GPIO 17, RX2/GPIO 16) is also free for GPS or Bluetooth modules.',
    caution:
      'Because TX0 and RX0 carry PC uploads and serial logs, keep them free of LEDs or sensors so uploads never break.',
  },
  regulator: {
    term: 'Voltage Regulator (AMS1117)',
    shortTip:
      'Steps down 5V from USB or VIN to a steady, safe 3.3V for the ESP32 and 3V3 pin.',
    analogy:
      'Like a pressure-reducing valve that protects household faucets from bursting under high street water pressure.',
    detail:
      'USB delivers 5V, while the ESP32 brain requires 3.3V. The black rectangular AMS1117 chip near the USB port absorbs the extra voltage as gentle warmth and outputs clean [[vcc_3v3|3.3V]] to the chip and 3V3 pin.',
    caution:
      'Mild warmth during Wi-Fi use is normal, but drawing too much current (such as motors or many LEDs) from 3V3 can overload it and cause sudden reboots.',
  },
  strapping_pin: {
    term: 'Strapping Pin',
    shortTip:
      'Special pins the ESP32 peeks at during the split second of power-on to decide how to boot.',
    analogy:
      'Like holding F2 or Del while turning on a PC to enter BIOS — if one is held the wrong way at startup, the board may not boot normally.',
    detail:
      'On DOIT ESP32 DEVKIT V1, the exposed strapping pins are D2, D5, D12, and D15 (GPIO 0 is on the BOOT button). After booting they act like regular [[gpio|GPIO]] pins, but holding D12 [[high_low|HIGH]] at startup breaks flash voltage selection and holding D2 HIGH blocks uploads.',
    caution:
      'Beginners can avoid boot headaches completely by sticking to green recommended pins like D26, D27, D32, D33, and D25 first.',
  },
  input_only_pin: {
    term: 'Input-Only Pin',
    shortTip:
      'Four pins (VP, VN, D34, D35) that can only read external signals and can never output electricity.',
    analogy:
      'Like a headset with only a microphone and no speaker — great at listening, impossible to play sound out of.',
    detail:
      'GPIO 34, 35, 36 (VP), and 39 (VN) have no output driver and no [[input_pullup|internal pull-up resistor]]. However, all four support Wi-Fi-friendly [[adc|ADC1]], making them the smartest place to plug analog sensors like a [[potentiometer|potentiometer]] or light sensor so you save full I/O pins for outputs.',
    caution:
      'An LED wired to an input-only pin will never light up, and a bare [[tact_switch|push button]] will suffer from [[floating|floating]] noise.',
  },
  dac: {
    term: 'DAC (Digital-to-Analog Converter)',
    shortTip:
      'Outputs a true smooth analog voltage between 0V and 3.3V — not fast blinking like PWM.',
    analogy:
      'Unlike [[pwm|PWM]] (which flickers a switch rapidly), a DAC turns a real dimmer dial to set the exact voltage height.',
    detail:
      'Only two ESP32 pins — D25 (DAC1) and D26 (DAC2) — can generate true analog [[voltage|voltage]]. Calling `dacWrite(25, 128)` outputs ~1.65V smoothly (half of 3.3V), useful for simple audio waveforms or smooth analog signals.',
  },
  i2c: {
    term: 'I2C (Two-Wire Bus · SDA / SCL)',
    shortTip:
      'A smart 2-wire protocol (SDA data + SCL clock) that lets an OLED display and multiple sensors share the same two pins.',
    analogy:
      'Like an orchestra where a conductor (SCL) keeps the beat while instruments with name tags take turns speaking on one shared lane (SDA).',
    detail:
      'Instead of burning a dozen pins, I2C uses just D21 (SDA) and D22 (SCL) by default on ESP32. Call `Wire.begin(21, 22)` and you can drive a 0.96" OLED screen and other I2C sensors simultaneously as long as each device has its own address.',
  },
  wifi_http: {
    term: 'Wi-Fi / HTTP (Wireless Web Requests)',
    shortTip:
      'The wireless bridge letting ESP32 POST sensor readings to a local PC AI server and receive LED or OLED commands back.',
    analogy:
      'Like the ESP32 acting as eyes and hands — texting the PC brain "the desk is dark!" and getting back "turn the LED on!"',
    detail:
      'With Wi-Fi built right into the ESP32, `WiFi.begin(ssid, password)` joins your router and `HTTPClient` sends JSON sensor readings to your local PC (`http://PC-IP:8000/think`), getting an AI decision back in under a tenth of a second.',
  },
  tool_calling: {
    term: 'Tool Calling (AI Hardware Commands)',
    shortTip:
      'Lets an AI output structured JSON commands like `{"tool":"set_led","state":"on"}` to control real hardware instead of just chatting.',
    analogy:
      'Instead of a diner walking into the kitchen to cook, the AI checks boxes on a standardized order ticket (JSON) and hands it to the chef (ESP32).',
    detail:
      'Physical AI needs exact actions for LEDs, buzzers, and OLED screens, not loose paragraphs. Models like LFM3 return agreed-upon JSON tool calls, and the ESP32 parses them to drive real pins.',
  },
  ldr: {
    term: 'LDR Light Sensor (Photoresistor)',
    shortTip:
      'A light-sensitive resistor whose resistance drops in bright light, reporting room brightness as an analog voltage.',
    analogy:
      'Like automatic curtains that open wide in daylight and narrow at night, changing how much electricity passes through.',
    detail:
      'A 3-pin light sensor module (VCC 3.3V, SIG/AO, GND) connects to an ESP32 [[adc|ADC1]] pin like D34 so `analogRead()` measures desk brightness from 0 to 4095 — acting as a Physical AI’s first eye.',
  },
  dht11: {
    term: 'DHT11 Temperature & Humidity Sensor',
    shortTip:
      'A blue-grille digital sensor that reports both temperature (°C) and humidity (%) over a single data wire.',
    analogy:
      'Like a mini desk weather station reading "24°C, 50% humidity!" aloud to the ESP32 every 2 seconds.',
    detail:
      'Wire VCC (3.3V), DATA, and GND to a normal [[gpio|GPIO]] pin (such as D32). Because it uses timed digital pulses rather than analog voltage, read it no faster than once every 1–2 seconds for reliable data.',
  },
  pir: {
    term: 'PIR Motion Sensor (HC-SR501)',
    shortTip:
      'Detects tiny infrared heat shifts from moving people through its white dome and pulls OUT HIGH.',
    analogy:
      'The exact same motion detector inside an automatic entryway light.',
    detail:
      'Because of its internal regulator, power VCC from **VIN (5V)**; its OUT pin already outputs safe 3.3V logic so it connects directly to an ESP32 [[gpio|GPIO]] pin (like D33) to wake up DeskMind when you return.',
  },
  buzzer: {
    term: 'Piezo Buzzer',
    shortTip:
      'A tiny speaker whose vibrating disc plays crisp "beep!" alerts or simple melodies when driven by a signal.',
    analogy:
      'The same little beeper that tells you when a microwave or timer has finished.',
    detail:
      'Connect the `+` side marked on top of the black cylinder to an ESP32 pin (e.g., D25) and `-` to [[gnd|GND]]. Calling `tone(25, 1000, 200)` sets pitch (Hz) and length (ms) for friendly reminders.',
  },
  oled: {
    term: 'OLED Display (SSD1306)',
    shortTip:
      'A crisp 0.96" monochrome screen where each pixel lights itself up to show text, readings, and faces.',
    analogy:
      'Like plugging a miniature smartwatch display straight into your breadboard.',
    detail:
      'Uses just 4 wires — GND, VCC (3.3V), SCL (D22), and SDA (D21) — over [[i2c|I2C]] to display the active AI model, expressive faces, and status messages in real time. Always power it from 3.3V, not 5V.',
  },
  obstacle_sensor: {
    term: 'IR Obstacle Sensor',
    shortTip:
      'Shines invisible infrared light and detects the reflection when a hand or object comes close.',
    analogy:
      'Like shining a flashlight at a nearby wall to see the bounce-back — using invisible infrared light instead.',
    detail:
      'Its clear LED emits infrared and the dark LED receives reflections. Remember it is **Active LOW**: `HIGH (1)` when clear, `LOW (0)` with the red LED lit when an object is nearby. Turn the blue cross-head screw to tune detection distance (2–30 cm).',
  },
  rgb_led: {
    term: 'RGB LED (3-Color LED)',
    shortTip:
      'Packs Red, Green, and Blue LEDs inside one clear dome so mixing their brightness creates any rainbow color.',
    analogy:
      'Like overlapping red, green, and blue spotlights on a stage to mix yellow, cyan, purple, or white light.',
    detail:
      'Its longest leg is the common pin (common cathode `-` -> [[gnd|GND]] in this kit). Put **one [[resistance|220Ω resistor]] on each** of the R, G, and B legs and drive them with [[pwm|PWM]] pins (`D25`, `D26`, `D27`) using `ledcWrite` for smooth color blending.',
  },
  relay: {
    term: 'Relay Module (Electromagnetic Switch)',
    shortTip:
      'Uses a tiny 3.3V ESP32 signal to energize an internal electromagnet that clicks a physical switch open or closed.',
    analogy:
      'Like a tiny remote-controlled finger flipping a heavy wall switch inside the blue box for you.',
    detail:
      'An ESP32 pin alone can only drive small LEDs, whereas a relay’s 5V ([[vin|VIN]]) coil switches thicker metal contacts. Many 5V relay modules are Active LOW (turning ON when driven `LOW`) and make an audible "click!" when toggled.',
    caution:
      'In beginner practice, NEVER wire household 120V/220V AC mains to a relay! Practice safely with 5V/12V low-voltage loads or simply watch the status LEDs and listen for the click.',
  },
  active_buzzer: {
    term: 'Active Buzzer',
    shortTip:
      'Has a built-in tone generator, so simply applying power (`HIGH`) makes it emit a fixed "beep!" automatically.',
    analogy:
      'Like a doorbell that rings on its own as soon as you press the button — just turn it `HIGH` or `LOW`.',
    detail:
      'Looks nearly identical to a [[passive_buzzer|passive buzzer]], but usually has a sealed black bottom or a white sticker on top. Driving `digitalWrite(PIN, HIGH)` sounds an instant alarm, though you cannot freely change its musical pitch.',
  },
  passive_buzzer: {
    term: 'Passive Buzzer',
    shortTip:
      'Has no built-in oscillator, so the ESP32 drives it at any frequency (Hz) — letting you play Do-Re-Mi melodies.',
    analogy:
      'Like a mini electric-piano speaker that plays high or low notes depending on how fast you pulse it.',
    detail:
      'Flip it over and you will usually see a green PCB underside. Plain `digitalWrite(HIGH)` only makes a faint tick, but `tone(25, 523, 180)` (C=523 Hz, E=659 Hz, G=784 Hz) plays crisp welcome chimes and short tunes.',
  },
};
