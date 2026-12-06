// Shared TypeScript contract for ESP32 3D Circuit Learning Lab
// Owned by @architect — consumed by @modeler-3d, @content-guide, and @ui-builder.

// ============================================================================
// 1. ESP32 Board & Pin Metadata (DOIT ESP32 DEVKIT V1, 30-pin)
// ============================================================================

export type Esp32PinSide = 'L' | 'R';

export type Esp32PinId =
  // Left column (top -> bottom, antenna at top, USB at bottom)
  | 'EN'
  | 'VP'
  | 'VN'
  | 'D34'
  | 'D35'
  | 'D32'
  | 'D33'
  | 'D25'
  | 'D26'
  | 'D27'
  | 'D14'
  | 'D12'
  | 'D13'
  | 'GND1'
  | 'VIN'
  // Right column (top -> bottom)
  | 'D23'
  | 'D22'
  | 'TX0'
  | 'RX0'
  | 'D21'
  | 'D19'
  | 'D18'
  | 'D5'
  | 'TX2'
  | 'RX2'
  | 'D4'
  | 'D2'
  | 'D15'
  | 'GND2'
  | '3V3';

export type Esp32PartId =
  | 'mcu_shield'
  | 'wifi_antenna'
  | 'usb_port'
  | 'uart_chip'
  | 'voltage_regulator'
  | 'btn_en'
  | 'btn_boot'
  | 'led_power'
  | 'led_builtin'
  | 'pcb_board';

export type PinSafetyTier =
  | 'safe'
  | 'input_only'
  | 'caution'
  | 'power'
  | 'gnd'
  | 'ctrl'
  | 'avoid';

export interface Esp32PinInfo {
  id: Esp32PinId;
  label: string;
  gpio: number | null;
  side: Esp32PinSide;
  /** 0..14 top-to-bottom (0 = near Wi-Fi antenna, 14 = near Micro-USB) */
  row: number;
  tier: PinSafetyTier;
  /** Short 1-line beginner summary for hover tooltip */
  shortMemo: string;
  /** Plain Korean role explanation (may contain [[termId|표시텍스트]] tokens) */
  role: string;
  /** Everyday analogy for beginners */
  analogy: string;
  /** What happens if misused */
  misuseWarning: string;
  /** Hardware capabilities (e.g. ['PWM', 'ADC1_CH6']) */
  functions: string[];
  /** Lesson preset IDs that use this pin */
  lessons: string[];
}

export interface Esp32PartInfo {
  id: Esp32PartId;
  name: string;
  subtitle: string;
  /** Short 1-line tip for hover tooltip */
  shortTip: string;
  /** Plain Korean explanation (may contain [[termId|표시텍스트]] tokens) */
  description: string;
  /** Everyday analogy */
  analogy: string;
  /** When beginners interact with or look at this part */
  whenUsed: string;
  tips: string[];
  caution?: string;
}

// ============================================================================
// 2. Breadboard Coordinates & Endpoints (Half-size 30-row breadboard)
// ============================================================================

export type BreadboardMainCol =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J';

export type BreadboardRailCol = 'L+' | 'L-' | 'R+' | 'R-';

export type BreadboardCol = BreadboardMainCol | BreadboardRailCol;

export interface BreadboardHole {
  /** Row number 1..30 */
  row: number;
  col: BreadboardCol;
}

export type Endpoint =
  | { kind: 'esp32'; pin: Esp32PinId }
  | { kind: 'breadboard'; hole: BreadboardHole };

export const BREADBOARD_ROWS = 30;
export const BREADBOARD_LEFT_COLS: readonly BreadboardMainCol[] = ['A', 'B', 'C', 'D', 'E'];
export const BREADBOARD_RIGHT_COLS: readonly BreadboardMainCol[] = ['F', 'G', 'H', 'I', 'J'];
export const BREADBOARD_RAIL_COLS: readonly BreadboardRailCol[] = ['L+', 'L-', 'R+', 'R-'];

export function isRailCol(col: BreadboardCol): col is BreadboardRailCol {
  return col === 'L+' || col === 'L-' || col === 'R+' || col === 'R-';
}

export function isLeftMainCol(col: BreadboardCol): boolean {
  return col === 'A' || col === 'B' || col === 'C' || col === 'D' || col === 'E';
}

export function isRightMainCol(col: BreadboardCol): boolean {
  return col === 'F' || col === 'G' || col === 'H' || col === 'I' || col === 'J';
}

/** Unique string key for a breadboard hole, e.g. "E12" or "L-15" */
export function holeKey(hole: BreadboardHole): string {
  return `${hole.col}${hole.row}`;
}

/** Human-readable Korean label for a breadboard hole */
export function formatHoleLabel(hole: BreadboardHole): string {
  if (hole.col === 'L+') return `왼쪽 (+) 빨간 레일 ${hole.row}번`;
  if (hole.col === 'L-') return `왼쪽 (-) 파란 레일 ${hole.row}번`;
  if (hole.col === 'R+') return `오른쪽 (+) 빨간 레일 ${hole.row}번`;
  if (hole.col === 'R-') return `오른쪽 (-) 파란 레일 ${hole.row}번`;
  return `브레드보드 ${hole.col}${hole.row}`;
}

export function formatEndpointLabel(ep: Endpoint): string {
  if (ep.kind === 'esp32') {
    if (ep.pin === 'GND1') return 'ESP32 GND (왼쪽)';
    if (ep.pin === 'GND2') return 'ESP32 GND (오른쪽)';
    return `ESP32 ${ep.pin}`;
  }
  return formatHoleLabel(ep.hole);
}

/**
 * Returns the internal electrical strip ID of a breadboard hole.
 * - Rows 1..30 cols A-E share `strip:L:<row>`
 * - Rows 1..30 cols F-J share `strip:R:<row>`
 * - Vertical power rails share `rail:L+`, `rail:L-`, `rail:R+`, `rail:R-`
 */
export function getBreadboardStripId(hole: BreadboardHole): string {
  if (isRailCol(hole.col)) {
    return `rail:${hole.col}`;
  }
  const side = isLeftMainCol(hole.col) ? 'L' : 'R';
  return `strip:${side}:${hole.row}`;
}

/** Returns all holes electrically connected to the given hole inside the breadboard */
export function getConnectedStripHoles(hole: BreadboardHole): BreadboardHole[] {
  if (isRailCol(hole.col)) {
    const out: BreadboardHole[] = [];
    for (let r = 1; r <= BREADBOARD_ROWS; r++) {
      out.push({ row: r, col: hole.col });
    }
    return out;
  }
  const cols = isLeftMainCol(hole.col) ? BREADBOARD_LEFT_COLS : BREADBOARD_RIGHT_COLS;
  return cols.map((c) => ({ row: hole.row, col: c }));
}

export function endpointKey(ep: Endpoint): string {
  return ep.kind === 'esp32' ? `esp32:${ep.pin}` : `bb:${holeKey(ep.hole)}`;
}

export function sameHole(a: BreadboardHole, b: BreadboardHole): boolean {
  return a.row === b.row && a.col === b.col;
}

export function sameEndpoint(a: Endpoint, b: Endpoint): boolean {
  return endpointKey(a) === endpointKey(b);
}

// ============================================================================
// 3. Electronic Components & Wires
// ============================================================================

export type ComponentType =
  | 'led'
  | 'resistor'
  | 'button'
  | 'potentiometer'
  | 'ldr'
  | 'dht11'
  | 'pir'
  | 'buzzer'
  | 'oled'
  | 'obstacle'
  | 'rgb_led'
  | 'relay';

export type ComponentOrientation = 0 | 90 | 180 | 270;

export type LedColor = 'red' | 'yellow' | 'green' | 'blue';

export interface LedComponent {
  id: string;
  type: 'led';
  label: string;
  color: LedColor;
  /** Long leg (+) */
  anode: BreadboardHole;
  /** Short leg (-) */
  cathode: BreadboardHole;
}

export interface ResistorComponent {
  id: string;
  type: 'resistor';
  label: string;
  /** Resistance in ohms (e.g. 220, 1000, 10000) */
  ohms: number;
  pinA: BreadboardHole;
  pinB: BreadboardHole;
}

export interface ButtonComponent {
  id: string;
  type: 'button';
  label: string;
  /** 4 legs of a tactile push-button switch (typically straddling center ravine E/F) */
  topLeft: BreadboardHole;
  topRight: BreadboardHole;
  bottomLeft: BreadboardHole;
  bottomRight: BreadboardHole;
  /**
   * Internal permanently bridged leg pairs when released:
   * - 'horizontal' (default): (topLeft <-> topRight) & (bottomLeft <-> bottomRight) are always connected;
   *   pressing bridges top pair <-> bottom pair.
   * - 'vertical': (topLeft <-> bottomLeft) & (topRight <-> bottomRight) are always connected;
   *   pressing bridges left pair <-> right pair.
   * In both cases, diagonal legs (topLeft <-> bottomRight, topRight <-> bottomLeft) are ALWAYS switched.
   */
  internalPairAxis?: 'horizontal' | 'vertical';
  /**
   * 90° step rotation (defaults to 0):
   * - 0 | 180: left<->right legs are internally connected, top<->bottom are switched.
   * - 90 | 270: top<->bottom legs are internally connected, left<->right are switched.
   */
  orientation?: ComponentOrientation;
}

export interface PotentiometerComponent {
  id: string;
  type: 'potentiometer';
  label: string;
  /** Max resistance in ohms (default 10000 = 10kΩ) */
  maxOhms: number;
  /** Left pin (typically 3.3V) */
  leftPin: BreadboardHole;
  /** Middle wiper pin (typically GPIO 34 ADC) */
  wiperPin: BreadboardHole;
  /** Right pin (typically GND) */
  rightPin: BreadboardHole;
  /** 90° step rotation (defaults to 0) */
  orientation?: ComponentOrientation;
}

export interface LdrComponent {
  id: string;
  type: 'ldr';
  label: string;
  /** 3.3V power pin */
  vcc: BreadboardHole;
  /** Analog output (AO) signal pin (e.g. D34) */
  sig: BreadboardHole;
  /** Ground pin */
  gnd: BreadboardHole;
  orientation?: ComponentOrientation;
}

export interface Dht11Component {
  id: string;
  type: 'dht11';
  label: string;
  /** 3.3V power pin */
  vcc: BreadboardHole;
  /** Digital data pin (e.g. D32) */
  data: BreadboardHole;
  /** Ground pin */
  gnd: BreadboardHole;
  orientation?: ComponentOrientation;
}

export interface PirComponent {
  id: string;
  type: 'pir';
  label: string;
  /** 5V power pin (connect to VIN!) */
  vcc: BreadboardHole;
  /** Digital motion output pin (3.3V logic, e.g. D33) */
  out: BreadboardHole;
  /** Ground pin */
  gnd: BreadboardHole;
  orientation?: ComponentOrientation;
}

export interface BuzzerComponent {
  id: string;
  type: 'buzzer';
  label: string;
  /** Positive (+) signal pin (e.g. D25) */
  pos: BreadboardHole;
  /** Negative (-) ground pin */
  neg: BreadboardHole;
  orientation?: ComponentOrientation;
}

export interface OledComponent {
  id: string;
  type: 'oled';
  label: string;
  /** Ground pin */
  gnd: BreadboardHole;
  /** 3.3V power pin */
  vcc: BreadboardHole;
  /** I2C clock pin (default D22) */
  scl: BreadboardHole;
  /** I2C data pin (default D21) */
  sda: BreadboardHole;
  orientation?: ComponentOrientation;
}

export interface ObstacleSensorComponent {
  id: string;
  type: 'obstacle';
  label: string;
  /** 3.3V power pin */
  vcc: BreadboardHole;
  /** Digital Active-LOW output pin (LOW when obstacle detected, e.g. D33) */
  out: BreadboardHole;
  /** Ground pin */
  gnd: BreadboardHole;
  orientation?: ComponentOrientation;
}

export interface RgbLedComponent {
  id: string;
  type: 'rgb_led';
  label: string;
  /** Red anode pin (connect through 220Ω resistor, e.g. D25) */
  r: BreadboardHole;
  /** Common cathode (-) longest pin (connect to GND) */
  common: BreadboardHole;
  /** Green anode pin (connect through 220Ω resistor, e.g. D26) */
  g: BreadboardHole;
  /** Blue anode pin (connect through 220Ω resistor, e.g. D27) */
  b: BreadboardHole;
  orientation?: ComponentOrientation;
}

export interface RelayComponent {
  id: string;
  type: 'relay';
  label: string;
  /** 5V power pin (connect to VIN!) */
  vcc: BreadboardHole;
  /** Channel 1 control input (e.g. D26) */
  in1: BreadboardHole;
  /** Channel 2 control input (e.g. D27) */
  in2: BreadboardHole;
  /** Ground pin */
  gnd: BreadboardHole;
  orientation?: ComponentOrientation;
}

export type CircuitComponent =
  | LedComponent
  | ResistorComponent
  | ButtonComponent
  | PotentiometerComponent
  | LdrComponent
  | Dht11Component
  | PirComponent
  | BuzzerComponent
  | OledComponent
  | ObstacleSensorComponent
  | RgbLedComponent
  | RelayComponent;

export type WireColor =
  | 'red'
  | 'black'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'orange'
  | 'purple'
  | 'white';

export interface WireDef {
  id: string;
  from: Endpoint;
  to: Endpoint;
  color: WireColor;
  label: string;
  description?: string;
}

// ============================================================================
// 4. Circuit Presets, Guided Steps & JSON Persistence
// ============================================================================

export type PresetCategory = 'lesson' | 'sensor' | 'ai' | 'mistake' | 'custom';

export type ProgramMode =
  | '00_blink'
  | '01_led_always_on'
  | '02_led_output_blink'
  | '03_input_floating'
  | '04_input_pullup'
  | '05_input_pulldown'
  | '06_button_led'
  | '07_potentiometer'
  | '08_pwm_fade'
  | 's1_light_nightlamp'
  | 's2_obstacle_alarm'
  | 's3_pir_motion_light'
  | 's4_dht11_oled_monitor'
  | 's5_rgb_mood_lamp'
  | 's6_relay_smart_switch'
  | '09_ai_wifi_led'
  | '10_ai_sensor_router'
  | '11_ai_memory_oled'
  | '12_ai_multimodal_gemma'
  | '13_ai_deskmind_full'
  | 'custom';

export type FloatingProbeMode = 'floating' | '3v3' | 'gnd';

export type VisionScenario = 'focus' | 'sleepy' | 'empty_cup' | 'dark_desk';

export interface AiControlFlags {
  light?: boolean;
  dht?: boolean;
  pir?: boolean;
  obstacle?: boolean;
  longPress?: boolean;
  vision?: boolean;
}

export type CameraPresetId = 'overview' | 'esp32' | 'breadboard' | 'top' | 'xray';

export interface CircuitStep {
  id: string;
  title: string;
  /** Plain Korean step explanation (may contain [[termId|표시텍스트]] tokens) */
  description: string;
  /** Beginner explanation of WHY this step or path works */
  why: string;
  highlightWires?: string[];
  highlightComponents?: string[];
  highlightPins?: Esp32PinId[];
  highlightHoles?: BreadboardHole[];
  cameraPreset?: CameraPresetId;
}

export interface CircuitPreset {
  id: string;
  title: string;
  subtitle: string;
  category: PresetCategory;
  programMode: ProgramMode;
  summary: string;
  code: string;
  codeFilename: string;
  components: CircuitComponent[];
  wires: WireDef[];
  steps: CircuitStep[];
  notes: string[];
  safetyNote?: string;
  hasButton?: boolean;
  hasPotentiometer?: boolean;
  /** True for 03_input_floating probe interactive controls */
  hasFloatingProbe?: boolean;
  /** Interactive environment / vision controls for DeskMind AI presets (09..13) */
  aiControls?: AiControlFlags;
}

export interface SerializedCircuit {
  version: 1;
  title: string;
  subtitle?: string;
  programMode: ProgramMode;
  code?: string;
  components: CircuitComponent[];
  wires: WireDef[];
  notes?: string[];
}

// ============================================================================
// 5. Simulation Input & Output
// ============================================================================

export interface SimulationInput {
  /** Button press state keyed by component ID (or 'default' fallback) */
  buttonPressed: Record<string, boolean>;
  /** Potentiometer rotation 0..1 keyed by component ID (or 'default' fallback) */
  potAngle: Record<string, number>;
  /** Elapsed time in milliseconds for animations (blink, PWM fade) */
  elapsedMs: number;
  programMode: ProgramMode;
  /** Whether ESP32 USB power is plugged in (defaults to true) */
  powerOn?: boolean;
  /** Interactive probe contact mode for 03_input_floating (defaults to 'floating') */
  floatingProbe?: FloatingProbeMode;
  /** Ambient room light 0..100 (0 = very dark, 100 = bright) for LDR sensor */
  ambientLight?: number;
  /** Ambient temperature in Celsius (18..36, default 24) for DHT11 */
  temperatureC?: number;
  /** Relative humidity in % (20..90, default 50) for DHT11 */
  humidityPct?: number;
  /** PIR human motion detection state */
  motionDetected?: boolean;
  /** IR obstacle sensor detection state (true = obstacle nearby -> Active LOW output) */
  obstacleDetected?: boolean;
  /** Long-press trigger for Gemma 4 multimodal vision call */
  buttonLongPress?: boolean;
  /** Simulated webcam scenario for Gemma 4 vision presets */
  visionScenario?: VisionScenario;
}

export type DiagnosticSeverity = 'ok' | 'warn' | 'error';

export interface CircuitDiagnostic {
  id: string;
  severity: DiagnosticSeverity;
  title: string;
  /** Beginner Korean explanation (may contain [[termId|표시텍스트]] tokens) */
  message: string;
  fixHint?: string;
  affectedComponents?: string[];
  affectedWires?: string[];
  affectedPins?: Esp32PinId[];
}

export interface CurrentPathSegment {
  kind: 'wire' | 'strip' | 'component';
  from: Endpoint;
  to: Endpoint;
  wireId?: string;
  componentId?: string;
  stripId?: string;
}

export interface ActiveCurrentPath {
  id: string;
  label: string;
  /** 0..1 visual intensity/speed */
  intensity: number;
  /** Hex color for glowing particles */
  color: string;
  /** True when path has dangerous overcurrent or short circuit */
  isOvercurrent?: boolean;
  /** Ordered endpoints from positive source (+) to ground (-) for 3D particle animation */
  nodes: Endpoint[];
  /** Explicit segment breakdown (wire vs internal breadboard strip vs component) */
  segments: CurrentPathSegment[];
}

export interface PinRuntimeState {
  pin: Esp32PinId;
  mode:
    | 'OUTPUT'
    | 'INPUT'
    | 'INPUT_PULLUP'
    | 'INPUT_PULLDOWN'
    | 'ANALOG'
    | 'PWM'
    | 'POWER'
    | 'GND'
    | 'UNUSED';
  voltage: number;
  logic: 'HIGH' | 'LOW' | 'ANALOG' | 'FLOATING';
  duty?: number;
}

export interface SerialLogEntry {
  timestampMs: number;
  text: string;
}

export interface OledDisplayState {
  modelTag: string;
  face: string;
  line1: string;
  line2: string;
}

export interface AiChoiceProb {
  label: string;
  prob: number;
  chosen: boolean;
}

export interface AiPipelineState {
  activeModel: 'tev1' | 'lfm3' | 'gemma4' | 'idle';
  tev1Choices?: AiChoiceProb[];
  tev1GatePassed?: boolean;
  lfm3ToolCall?: string;
  gemma4VisionNote?: string;
  latencyMs?: number;
}

export interface RgbColorState {
  r: number;
  g: number;
  b: number;
}

export interface RelayChannelState {
  ch1: boolean;
  ch2: boolean;
}

export interface SimulationState {
  health: DiagnosticSeverity;
  healthSummary: string;
  /** Onboard blue LED on GPIO 2 (0..1) */
  builtinLedBrightness: number;
  /** Onboard red power LED */
  powerLedOn: boolean;
  /** External LED brightness keyed by componentId (0..1) */
  ledBrightness: Record<string, number>;
  /** True for LEDs currently conducting without a protective series resistor */
  ledOvercurrent: Record<string, boolean>;
  /** Active current flow paths for 3D particle visualization */
  activeCurrentPaths: ActiveCurrentPath[];
  /** Safety & mistake diagnostics in beginner Korean */
  diagnostics: CircuitDiagnostic[];
  /** Live simulated Serial Monitor output lines */
  serialLogs: SerialLogEntry[];
  /** ADC 12-bit reading 0..4095 (null if not active) */
  adcValue: number | null;
  /** ADC voltage in mV 0..3300 (null if not active) */
  adcMilliVolts: number | null;
  /** PWM duty 0..255 (null if not active) */
  pwmDuty: number | null;
  /** Whether ESP32 detects an active button press (LOW for PULLUP, HIGH for PULLDOWN) */
  buttonLogicalPressed: boolean;
  /** Live digitalRead(D27) level for 03_input_floating (null for other lessons) */
  floatingReadLogic?: 'HIGH' | 'LOW' | null;
  /** Runtime state of active ESP32 pins */
  pinStates: Partial<Record<Esp32PinId, PinRuntimeState>>;
  /** Active breadboard strip IDs currently carrying current or voltage */
  activeStripIds: string[];
  /** True when piezo buzzer is sounding */
  buzzerActive?: boolean;
  /** True when powered PIR sensor detects human motion (lights PIR status LED) */
  pirMotionActive?: boolean;
  /** True when powered IR obstacle sensor detects a nearby object */
  obstacleActive?: boolean;
  /** RGB LED per-channel brightness (0..1 each) keyed by componentId */
  rgbColors?: Record<string, RgbColorState>;
  /** 2-channel relay activation state keyed by componentId */
  relayStates?: Record<string, RelayChannelState>;
  /** Live 0.96" I2C OLED canvas content */
  oledDisplay?: OledDisplayState | null;
  /** Local llama.cpp 3-brain AI pipeline telemetry for inspector */
  aiPipeline?: AiPipelineState | null;
}

// ============================================================================
// 6. Glossary, Component Guides & 3D Interaction Targets
// ============================================================================

export type GlossaryCategory =
  | 'power'
  | 'pin'
  | 'component'
  | 'breadboard'
  | 'code'
  | 'concept';

export interface GlossaryEntry {
  id: string;
  term: string;
  category: GlossaryCategory;
  /** 1-2 sentence instant hover tooltip text */
  shortTip: string;
  /** Everyday analogy */
  analogy: string;
  /** Detailed beginner explanation */
  detail: string;
  caution?: string;
}

export type ComponentGuideId =
  | 'led'
  | 'led_anode'
  | 'led_cathode'
  | 'resistor'
  | 'button'
  | 'potentiometer'
  | 'ldr'
  | 'dht11'
  | 'pir'
  | 'buzzer'
  | 'oled'
  | 'obstacle'
  | 'rgb_led'
  | 'relay'
  | 'wire'
  | 'breadboard_row'
  | 'breadboard_rail_plus'
  | 'breadboard_rail_minus'
  | 'breadboard_ravine';

export interface ComponentGuideEntry {
  id: ComponentGuideId;
  name: string;
  subtitle: string;
  shortTip: string;
  /** 왜 필요할까? */
  whyNeeded: string;
  /** 쉬운 비유 */
  analogy: string;
  /** 꽂을 때 주의할 점 */
  howToPlug: string;
  /** 잘못 꽂으면 어떻게 될까? */
  ifMistake: string;
  tips: string[];
}

export type InspectTarget =
  | { kind: 'esp32-part'; partId: Esp32PartId }
  | { kind: 'esp32-pin'; pinId: Esp32PinId }
  | {
      kind: 'breadboard-hole';
      hole: BreadboardHole;
      stripId: string;
      connectedHoles: BreadboardHole[];
    }
  | {
      kind: 'breadboard-region';
      guideId:
        | 'breadboard_row'
        | 'breadboard_rail_plus'
        | 'breadboard_rail_minus'
        | 'breadboard_ravine';
    }
  | {
      kind: 'component';
      componentId: string;
      componentType: ComponentType;
      subPart?: 'anode' | 'cathode' | 'cap' | 'knob';
    }
  | { kind: 'wire'; wireId: string };

export type AppMode = 'learn' | 'anatomy' | 'editor';
export type ThemeMode = 'light' | 'dark';
