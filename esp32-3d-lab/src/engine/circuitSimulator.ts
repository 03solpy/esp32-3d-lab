import {
  ActiveCurrentPath,
  AiChoiceProb,
  AiPipelineState,
  BreadboardHole,
  ButtonComponent,
  BuzzerComponent,
  CircuitComponent,
  CircuitDiagnostic,
  CurrentPathSegment,
  Dht11Component,
  DiagnosticSeverity,
  Endpoint,
  Esp32PinId,
  LdrComponent,
  LedComponent,
  ObstacleSensorComponent,
  OledComponent,
  OledDisplayState,
  PinRuntimeState,
  PirComponent,
  PotentiometerComponent,
  ProgramMode,
  RelayChannelState,
  RelayComponent,
  ResistorComponent,
  RgbColorState,
  RgbLedComponent,
  SerialLogEntry,
  SimulationInput,
  SimulationState,
  VisionScenario,
  WireDef,
  endpointKey,
  getBreadboardStripId,
  isRailCol,
} from '../types/circuit';
import { t } from '../i18n/lang';

// ============================================================================
// Constants & Pin Capabilities
// ============================================================================

const INPUT_ONLY_PINS = new Set<Esp32PinId>(['VP', 'VN', 'D34', 'D35']);
const AVOID_SERIAL_PINS = new Set<Esp32PinId>(['TX0', 'RX0']);
const POWER_PINS = new Set<Esp32PinId>(['3V3', 'VIN']);
const GND_PINS = new Set<Esp32PinId>(['GND1', 'GND2']);

const LED_FORWARD_VOLTAGE = 2.0; // Typical red/yellow/green LED Vf
const MIN_SAFE_LED_RESISTANCE = 47; // Ohms; below this triggers overcurrent error
const TEV1_GATE_THRESHOLD = 0.75;

const AI_MODES = new Set<ProgramMode>([
  '09_ai_wifi_led',
  '10_ai_sensor_router',
  '11_ai_memory_oled',
  '12_ai_multimodal_gemma',
  '13_ai_deskmind_full',
]);

const SENSOR_MODES = new Set<ProgramMode>([
  's1_light_nightlamp',
  's2_obstacle_alarm',
  's3_pir_motion_light',
  's4_dht11_oled_monitor',
  's5_rgb_mood_lamp',
  's6_relay_smart_switch',
]);

// ============================================================================
// Disjoint Set Union (Union-Find) for Zero-Resistance Conductive Nets
// ============================================================================

class UnionFind {
  private parent = new Map<string, string>();

  find(x: string): string {
    if (!this.parent.has(x)) {
      this.parent.set(x, x);
      return x;
    }
    let root = x;
    while (this.parent.get(root) !== root) {
      root = this.parent.get(root)!;
    }
    let cur = x;
    while (cur !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) {
      this.parent.set(rb, ra);
    }
  }

  connected(a: string, b: string): boolean {
    return this.find(a) === this.find(b);
  }
}

// ============================================================================
// Physical Endpoint Graph (for exact 3D Current Path Reconstruction)
// ============================================================================

interface PhysEdge {
  to: Endpoint;
  segment: CurrentPathSegment;
  isButtonSwitch?: boolean;
}

class PhysicalGraph {
  private adj = new Map<string, PhysEdge[]>();
  private epByKey = new Map<string, Endpoint>();

  addNode(ep: Endpoint): void {
    const k = endpointKey(ep);
    if (!this.epByKey.has(k)) {
      this.epByKey.set(k, ep);
      this.adj.set(k, []);
    }
  }

  addUndirected(
    a: Endpoint,
    b: Endpoint,
    meta: Omit<CurrentPathSegment, 'from' | 'to'>,
    isButtonSwitch = false
  ): void {
    this.addNode(a);
    this.addNode(b);
    this.adj.get(endpointKey(a))!.push({
      to: b,
      segment: { ...meta, from: a, to: b },
      isButtonSwitch,
    });
    this.adj.get(endpointKey(b))!.push({
      to: a,
      segment: { ...meta, from: b, to: a },
      isButtonSwitch,
    });
  }

  findPath(start: Endpoint, targetKeys: Set<string>): CurrentPathSegment[] | null {
    const startKey = endpointKey(start);
    if (targetKeys.has(startKey)) {
      return [];
    }

    const visited = new Set<string>([startKey]);
    const queue: string[] = [startKey];
    const prevEdge = new Map<string, { fromKey: string; segment: CurrentPathSegment }>();

    while (queue.length > 0) {
      const cur = queue.shift()!;
      const edges = this.adj.get(cur) ?? [];
      for (const edge of edges) {
        const nextKey = endpointKey(edge.to);
        if (visited.has(nextKey)) continue;
        visited.add(nextKey);
        prevEdge.set(nextKey, { fromKey: cur, segment: edge.segment });
        if (targetKeys.has(nextKey)) {
          const path: CurrentPathSegment[] = [];
          let trace = nextKey;
          while (trace !== startKey) {
            const step = prevEdge.get(trace)!;
            path.push(step.segment);
            trace = step.fromKey;
          }
          path.reverse();
          return path;
        }
        queue.push(nextKey);
      }
    }
    return null;
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

function bbEp(hole: BreadboardHole): Endpoint {
  return { kind: 'breadboard', hole };
}

function pinEp(pin: Esp32PinId): Endpoint {
  return { kind: 'esp32', pin };
}

function isButtonPressed(btn: ButtonComponent, input: SimulationInput): boolean {
  if (btn.id in input.buttonPressed) {
    return Boolean(input.buttonPressed[btn.id]);
  }
  if ('default' in input.buttonPressed) {
    return Boolean(input.buttonPressed['default']);
  }
  return Object.values(input.buttonPressed).some(Boolean);
}

function getPotAngle(pot: PotentiometerComponent, input: SimulationInput): number {
  let raw = 0.5;
  if (pot.id in input.potAngle) {
    raw = input.potAngle[pot.id];
  } else if ('default' in input.potAngle) {
    raw = input.potAngle['default'];
  } else {
    const first = Object.values(input.potAngle)[0];
    if (typeof first === 'number') raw = first;
  }
  return Math.max(0, Math.min(1, raw));
}

function netIdForEndpoint(ep: Endpoint): string {
  if (ep.kind === 'esp32') {
    if (ep.pin === 'GND1' || ep.pin === 'GND2') return 'esp32:GND_COMMON';
    return `esp32:${ep.pin}`;
  }
  return getBreadboardStripId(ep.hole);
}

function buttonPairs(btn: ButtonComponent): [
  [BreadboardHole, BreadboardHole],
  [BreadboardHole, BreadboardHole]
] {
  const axis: 'horizontal' | 'vertical' =
    btn.orientation !== undefined
      ? btn.orientation === 90 || btn.orientation === 270
        ? 'vertical'
        : 'horizontal'
      : (btn.internalPairAxis ?? 'horizontal');
  if (axis === 'horizontal') {
    return [
      [btn.topLeft, btn.topRight],
      [btn.bottomLeft, btn.bottomRight],
    ];
  }
  return [
    [btn.topLeft, btn.bottomLeft],
    [btn.topRight, btn.bottomRight],
  ];
}

function sampleFloatingNoiseHigh(elapsedMs: number): boolean {
  const tick = Math.floor(elapsedMs / 200);
  const x = Math.sin(tick * 12.9898 + 78.233) * 43758.5453;
  const frac = x - Math.floor(x);
  return frac > 0.47;
}

interface Tev1Eval {
  intent: 'dark_boost' | 'heat_warn' | 'focus_ok' | 'idle_away';
  choices: AiChoiceProb[];
  topProb: number;
  gatePassed: boolean;
}

function evaluateTev1Router(
  lightPct: number,
  tempC: number,
  motion: boolean
): Tev1Eval {
  let sDark = 0.1;
  let sHeat = 0.08;
  let sFocus = 0.15;
  let sIdle = 0.08;

  if (!motion) {
    sIdle = 0.86;
    sFocus = 0.07;
    sDark = 0.04;
    sHeat = 0.03;
  } else if (tempC >= 30) {
    sHeat = Math.min(0.94, 0.8 + (tempC - 30) * 0.025);
    sDark = lightPct <= 35 ? 0.12 : 0.04;
    sFocus = 0.06;
    sIdle = 0.02;
  } else if (lightPct <= 35) {
    sDark = Math.min(0.93, 0.8 + (35 - lightPct) * 0.004);
    sFocus = 0.08;
    sHeat = 0.04;
    sIdle = 0.02;
  } else if (lightPct >= 62) {
    sFocus = Math.min(0.91, 0.79 + (lightPct - 62) * 0.003);
    sDark = 0.06;
    sHeat = 0.05;
    sIdle = 0.04;
  } else {
    // Ambiguous lighting band (36..61%) -> intentionally below 75% safety gate!
    sFocus = 0.56;
    sDark = 0.34;
    sHeat = 0.06;
    sIdle = 0.04;
  }

  const total = sDark + sHeat + sFocus + sIdle;
  const rawList: Array<{
    intent: Tev1Eval['intent'];
    label: string;
    prob: number;
  }> = [
    { intent: 'dark_boost', label: t('어두움 · 조명 올리기', 'Dark · Boost Light'), prob: sDark / total },
    { intent: 'heat_warn', label: t('고온 주의 · 환기 알림', 'Hot · Ventilate Alert'), prob: sHeat / total },
    { intent: 'focus_ok', label: t('쾌적 · 집중 유지', 'Comfy · Keep Focus'), prob: sFocus / total },
    { intent: 'idle_away', label: t('자리 비움 · 절전', 'Away · Power Save'), prob: sIdle / total },
  ];

  rawList.sort((a, b) => b.prob - a.prob);
  const top = rawList[0];
  const topProb = Number(top.prob.toFixed(2));
  const choices: AiChoiceProb[] = rawList.map((item, idx) => ({
    label: item.label,
    prob: Number(item.prob.toFixed(2)),
    chosen: idx === 0,
  }));

  return {
    intent: top.intent,
    choices,
    topProb,
    gatePassed: topProb >= TEV1_GATE_THRESHOLD,
  };
}

interface VisionEval {
  pwm: number;
  buzzer: boolean;
  oled: OledDisplayState;
  note: string;
  toolJson: string;
}

function evaluateGemma4Vision(scenario: VisionScenario): VisionEval {
  switch (scenario) {
    case 'sleepy':
      return {
        pwm: 245,
        buzzer: true,
        oled: {
          modelTag: 'GEMMA4',
          face: '(o_O)!',
          line1: 'Stretch Time!',
          line2: 'LED 96% + Beep',
        },
        note: t(
          '웹캠 분석: 고개가 숙여져 졸고 있는 모습이에요! 밝은 LED(245)와 짧은 버저로 기지개를 권할게요.',
          'Webcam: Looks sleepy! Boosting LED (245) and sounding a short beep for a stretch break.'
        ),
        toolJson: '{"tool":"gemma4_vision_advise","args":{"scene":"sleepy","pwm":245,"buzzer_ms":250}}',
      };
    case 'empty_cup':
      return {
        pwm: 185,
        buzzer: true,
        oled: {
          modelTag: 'GEMMA4',
          face: '(u_u)',
          line1: 'Cup is Empty',
          line2: 'Refill Water~',
        },
        note: t(
          '웹캠 분석: 책상 위 물컵이 비어 있어요. 잠깐 일어나 물 한 잔 채우고 오면 집중력이 올라가요!',
          'Webcam: Your water cup is empty. Stand up and grab a refill to stay focused!'
        ),
        toolJson: '{"tool":"gemma4_vision_advise","args":{"scene":"empty_cup","pwm":185,"buzzer_ms":120}}',
      };
    case 'dark_desk':
      return {
        pwm: 255,
        buzzer: false,
        oled: {
          modelTag: 'GEMMA4',
          face: '(*_*)',
          line1: 'Desk Too Dark',
          line2: 'LED Boost 100%',
        },
        note: t(
          '웹캠 분석: 책상 주변이 너무 어두워 눈이 피로할 수 있어요. LED 밝기를 최대(255)로 높여 드릴게요!',
          'Webcam: The desk is too dark and may strain your eyes. Boosting LED to 100% (255)!'
        ),
        toolJson: '{"tool":"gemma4_vision_advise","args":{"scene":"dark_desk","pwm":255,"buzzer_ms":0}}',
      };
    case 'focus':
    default:
      return {
        pwm: 140,
        buzzer: false,
        oled: {
          modelTag: 'GEMMA4',
          face: '(^_^)',
          line1: 'Great Focus!',
          line2: 'Steady LED 55%',
        },
        note: t(
          '웹캠 분석: 바른 자세로 집중하고 계시네요! 눈이 편안한 55%(140) 밝기로 조용히 응원할게요.',
          'Webcam: Great posture and focus! Keeping a comfortable 55% (140) LED glow.'
        ),
        toolJson: '{"tool":"gemma4_vision_advise","args":{"scene":"focus","pwm":140,"buzzer_ms":0}}',
      };
  }
}

interface NetResistiveEdge {
  toNet: string;
  resistor: ResistorComponent;
  fromHole: BreadboardHole;
  toHole: BreadboardHole;
}

interface NetReachResult {
  sourcePin: Esp32PinId;
  totalOhms: number;
  resistors: Array<{
    resistor: ResistorComponent;
    fromHole: BreadboardHole;
    toHole: BreadboardHole;
  }>;
  netChain: string[];
}

function findResistivePath(
  startPins: Array<{ pin: Esp32PinId; net: string }>,
  targetNet: string,
  resistorAdj: Map<string, NetResistiveEdge[]>,
  forbiddenNet?: string
): NetReachResult | null {
  interface State {
    net: string;
    sourcePin: Esp32PinId;
    ohms: number;
    resistors: NetReachResult['resistors'];
    netChain: string[];
  }

  const bestOhms = new Map<string, number>();
  const queue: State[] = [];

  for (const sp of startPins) {
    if (sp.net === forbiddenNet) continue;
    if (!bestOhms.has(sp.net) || 0 < bestOhms.get(sp.net)!) {
      bestOhms.set(sp.net, 0);
      queue.push({
        net: sp.net,
        sourcePin: sp.pin,
        ohms: 0,
        resistors: [],
        netChain: [sp.net],
      });
    }
  }

  let bestResult: NetReachResult | null = null;

  while (queue.length > 0) {
    let minIdx = 0;
    for (let i = 1; i < queue.length; i++) {
      if (queue[i].ohms < queue[minIdx].ohms) minIdx = i;
    }
    const cur = queue.splice(minIdx, 1)[0];

    if (cur.net === targetNet) {
      if (!bestResult || cur.ohms < bestResult.totalOhms) {
        bestResult = {
          sourcePin: cur.sourcePin,
          totalOhms: cur.ohms,
          resistors: cur.resistors,
          netChain: cur.netChain,
        };
      }
      continue;
    }

    if (cur.ohms > (bestOhms.get(cur.net) ?? Infinity)) continue;

    const edges = resistorAdj.get(cur.net) ?? [];
    for (const e of edges) {
      if (e.toNet === forbiddenNet) continue;
      if (cur.netChain.includes(e.toNet)) continue;
      const nextOhms = cur.ohms + e.resistor.ohms;
      if (nextOhms < (bestOhms.get(e.toNet) ?? Infinity)) {
        bestOhms.set(e.toNet, nextOhms);
        queue.push({
          net: e.toNet,
          sourcePin: cur.sourcePin,
          ohms: nextOhms,
          resistors: [
            ...cur.resistors,
            { resistor: e.resistor, fromHole: e.fromHole, toHole: e.toHole },
          ],
          netChain: [...cur.netChain, e.toNet],
        });
      }
    }
  }

  return bestResult;
}

function buildPhysicalSegments(
  startEp: Endpoint,
  endEp: Endpoint,
  resistors: NetReachResult['resistors'],
  physGraph: PhysicalGraph
): CurrentPathSegment[] {
  const allSegments: CurrentPathSegment[] = [];
  let currentEp = startEp;

  for (const rStep of resistors) {
    const targetEp = bbEp(rStep.fromHole);
    const sub = physGraph.findPath(currentEp, new Set([endpointKey(targetEp)]));
    if (sub) {
      allSegments.push(...sub);
    }
    allSegments.push({
      kind: 'component',
      componentId: rStep.resistor.id,
      from: bbEp(rStep.fromHole),
      to: bbEp(rStep.toHole),
    });
    currentEp = bbEp(rStep.toHole);
  }

  const finalSub = physGraph.findPath(currentEp, new Set([endpointKey(endEp)]));
  if (finalSub) {
    allSegments.push(...finalSub);
  }

  return allSegments;
}

function segmentsToNodes(segments: CurrentPathSegment[]): Endpoint[] {
  if (segments.length === 0) return [];
  const nodes: Endpoint[] = [segments[0].from];
  for (const seg of segments) {
    nodes.push(seg.to);
  }
  return nodes;
}

function collectActiveStrips(paths: ActiveCurrentPath[]): string[] {
  const strips = new Set<string>();
  for (const p of paths) {
    for (const seg of p.segments) {
      if (seg.kind === 'strip' && seg.stripId) {
        strips.add(seg.stripId);
      }
      if (seg.from.kind === 'breadboard') {
        strips.add(getBreadboardStripId(seg.from.hole));
      }
      if (seg.to.kind === 'breadboard') {
        strips.add(getBreadboardStripId(seg.to.hole));
      }
    }
  }
  return Array.from(strips);
}

// ============================================================================
// Main Pure Circuit Simulator
// ============================================================================

export function simulateCircuit(
  components: CircuitComponent[],
  wires: WireDef[],
  input: SimulationInput
): SimulationState {
  const powerOn = input.powerOn ?? true;
  const diagnostics: CircuitDiagnostic[] = [];
  const activeCurrentPaths: ActiveCurrentPath[] = [];
  const ledBrightness: Record<string, number> = {};
  const ledOvercurrent: Record<string, boolean> = {};
  const pinStates: Partial<Record<Esp32PinId, PinRuntimeState>> = {};
  const serialLogs: SerialLogEntry[] = [];

  for (const comp of components) {
    if (comp.type === 'led') {
      ledBrightness[comp.id] = 0;
      ledOvercurrent[comp.id] = false;
    }
  }

  if (!powerOn) {
    return {
      health: 'ok',
      healthSummary: t('USB 전원이 꺼져 있어요 — 전원을 켜면 시뮬레이션이 시작됩니다', 'USB power is OFF — turn power on to start simulation'),
      builtinLedBrightness: 0,
      powerLedOn: false,
      ledBrightness,
      ledOvercurrent,
      activeCurrentPaths: [],
      diagnostics: [
        {
          id: 'power_off',
          severity: 'ok',
          title: t('전원 꺼짐', 'Power Off'),
          message: t('USB 전원이 꺼져 있어 회로를 안전하게 변경할 수 있어요.', 'USB power is off, so it is safe to modify wiring.'),
        },
      ],
      serialLogs: [],
      adcValue: null,
      adcMilliVolts: null,
      pwmDuty: null,
      buttonLogicalPressed: false,
      floatingReadLogic: null,
      pinStates: {},
      activeStripIds: [],
      buzzerActive: false,
      pirMotionActive: false,
      obstacleActive: false,
      rgbColors: {},
      relayStates: {},
      oledDisplay: null,
      aiPipeline: null,
    };
  }

  pinStates['3V3'] = { pin: '3V3', mode: 'POWER', voltage: 3.3, logic: 'HIGH' };
  pinStates['VIN'] = { pin: 'VIN', mode: 'POWER', voltage: 5.0, logic: 'HIGH' };
  pinStates['GND1'] = { pin: 'GND1', mode: 'GND', voltage: 0, logic: 'LOW' };
  pinStates['GND2'] = { pin: 'GND2', mode: 'GND', voltage: 0, logic: 'LOW' };

  const uf = new UnionFind();
  const ufReleased = new UnionFind();
  const physGraph = new PhysicalGraph();

  uf.union('esp32:GND_COMMON', 'esp32:GND_COMMON');
  ufReleased.union('esp32:GND_COMMON', 'esp32:GND_COMMON');

  const holesByStrip = new Map<string, BreadboardHole[]>();
  const registerHole = (hole: BreadboardHole) => {
    const sid = getBreadboardStripId(hole);
    const list = holesByStrip.get(sid) ?? [];
    if (!list.some((h) => h.row === hole.row && h.col === hole.col)) {
      list.push(hole);
      holesByStrip.set(sid, list);
    }
    physGraph.addNode(bbEp(hole));
  };

  for (const w of wires) {
    if (w.from.kind === 'breadboard') registerHole(w.from.hole);
    if (w.to.kind === 'breadboard') registerHole(w.to.hole);
    physGraph.addUndirected(w.from, w.to, { kind: 'wire', wireId: w.id });
    uf.union(netIdForEndpoint(w.from), netIdForEndpoint(w.to));
    ufReleased.union(netIdForEndpoint(w.from), netIdForEndpoint(w.to));
  }

  const leds: LedComponent[] = [];
  const resistors: ResistorComponent[] = [];
  const buttons: ButtonComponent[] = [];
  const pots: PotentiometerComponent[] = [];
  const ldrs: LdrComponent[] = [];
  const dhts: Dht11Component[] = [];
  const pirs: PirComponent[] = [];
  const buzzers: BuzzerComponent[] = [];
  const oleds: OledComponent[] = [];
  const obstacles: ObstacleSensorComponent[] = [];
  const rgbLeds: RgbLedComponent[] = [];
  const relays: RelayComponent[] = [];

  for (const comp of components) {
    if (comp.type === 'led') {
      leds.push(comp);
      registerHole(comp.anode);
      registerHole(comp.cathode);
    } else if (comp.type === 'resistor') {
      resistors.push(comp);
      registerHole(comp.pinA);
      registerHole(comp.pinB);
    } else if (comp.type === 'button') {
      buttons.push(comp);
      registerHole(comp.topLeft);
      registerHole(comp.topRight);
      registerHole(comp.bottomLeft);
      registerHole(comp.bottomRight);

      const [[p1a, p1b], [p2a, p2b]] = buttonPairs(comp);
      uf.union(getBreadboardStripId(p1a), getBreadboardStripId(p1b));
      uf.union(getBreadboardStripId(p2a), getBreadboardStripId(p2b));
      ufReleased.union(getBreadboardStripId(p1a), getBreadboardStripId(p1b));
      ufReleased.union(getBreadboardStripId(p2a), getBreadboardStripId(p2b));

      physGraph.addUndirected(bbEp(p1a), bbEp(p1b), {
        kind: 'component',
        componentId: comp.id,
      });
      physGraph.addUndirected(bbEp(p2a), bbEp(p2b), {
        kind: 'component',
        componentId: comp.id,
      });

      if (isButtonPressed(comp, input)) {
        uf.union(getBreadboardStripId(p1a), getBreadboardStripId(p2a));
        physGraph.addUndirected(
          bbEp(p1a),
          bbEp(p2a),
          { kind: 'component', componentId: comp.id },
          true
        );
        physGraph.addUndirected(
          bbEp(p1b),
          bbEp(p2b),
          { kind: 'component', componentId: comp.id },
          true
        );
      }
    } else if (comp.type === 'potentiometer') {
      pots.push(comp);
      registerHole(comp.leftPin);
      registerHole(comp.wiperPin);
      registerHole(comp.rightPin);
    } else if (comp.type === 'ldr') {
      ldrs.push(comp);
      registerHole(comp.vcc);
      registerHole(comp.sig);
      registerHole(comp.gnd);
    } else if (comp.type === 'dht11') {
      dhts.push(comp);
      registerHole(comp.vcc);
      registerHole(comp.data);
      registerHole(comp.gnd);
    } else if (comp.type === 'pir') {
      pirs.push(comp);
      registerHole(comp.vcc);
      registerHole(comp.out);
      registerHole(comp.gnd);
    } else if (comp.type === 'buzzer') {
      buzzers.push(comp);
      registerHole(comp.pos);
      registerHole(comp.neg);
    } else if (comp.type === 'oled') {
      oleds.push(comp);
      registerHole(comp.gnd);
      registerHole(comp.vcc);
      registerHole(comp.scl);
      registerHole(comp.sda);
    } else if (comp.type === 'obstacle') {
      obstacles.push(comp);
      registerHole(comp.vcc);
      registerHole(comp.out);
      registerHole(comp.gnd);
    } else if (comp.type === 'rgb_led') {
      rgbLeds.push(comp);
      registerHole(comp.r);
      registerHole(comp.common);
      registerHole(comp.g);
      registerHole(comp.b);
    } else if (comp.type === 'relay') {
      relays.push(comp);
      registerHole(comp.vcc);
      registerHole(comp.in1);
      registerHole(comp.in2);
      registerHole(comp.gnd);
    }
  }

  for (const [stripId, holes] of holesByStrip.entries()) {
    for (let i = 0; i < holes.length; i++) {
      for (let j = i + 1; j < holes.length; j++) {
        physGraph.addUndirected(bbEp(holes[i]), bbEp(holes[j]), {
          kind: 'strip',
          stripId,
        });
      }
    }
  }

  const resistorAdj = new Map<string, NetResistiveEdge[]>();
  const addResEdge = (
    fromNet: string,
    toNet: string,
    resistor: ResistorComponent,
    fromHole: BreadboardHole,
    toHole: BreadboardHole
  ) => {
    if (fromNet === toNet) return;
    const list = resistorAdj.get(fromNet) ?? [];
    list.push({ toNet, resistor, fromHole, toHole });
    resistorAdj.set(fromNet, list);
  };

  for (const r of resistors) {
    const stripA = getBreadboardStripId(r.pinA);
    const stripB = getBreadboardStripId(r.pinB);
    const netA = uf.find(stripA);
    const netB = uf.find(stripB);
    if (netA === netB) {
      const sameHorizontalRow = stripA === stripB && !isRailCol(r.pinA.col);
      diagnostics.push({
        id: `resistor_same_strip_${r.id}`,
        severity: 'warn',
        title: sameHorizontalRow
          ? t(`${r.label}의 두 다리가 같은 가로줄(${r.pinA.row}번 줄)에 꽂혀 있어요`, `Both leads of ${r.label} are in the same row (Row ${r.pinA.row})`)
          : t(`${r.label}의 양쪽 다리가 같은 전기 줄에 연결되어 있어요`, `Both leads of ${r.label} are shorted on the same net`),
        message: sameHorizontalRow
          ? t(
              `[[breadboard_strip|브레드보드]]의 같은 가로줄(${r.pinA.row}번 줄)은 아래 금속판으로 이어져 있어요. 저항 두 다리가 같은 줄에 꽂히면 전기가 저항을 지나지 않고 아래 금속판으로 바로 빠져나가 버려요.`,
              `Holes in the same [[breadboard_strip|breadboard row]] (Row ${r.pinA.row}) are joined underneath by a metal clip, so current bypasses the resistor.`
            )
          : t(
              '[[breadboard_strip|브레드보드 가로 줄]]이나 전선으로 저항 양쪽이 이미 이어져 있어요. 이 상태에서는 전기가 저항을 거치지 않고 우회해 버려요.',
              'Both sides of the resistor are already linked by a [[breadboard_strip|breadboard strip]] or wire, bypassing the resistor.'
            ),
        fixHint: t('저항을 90° 회전(R)하거나 한쪽 다리를 다른 번호 줄로 옮겨 꽂아 주세요.', 'Rotate the resistor 90° (R) or move one lead to a different row.'),
        affectedComponents: [r.id],
      });
    } else {
      addResEdge(netA, netB, r, r.pinA, r.pinB);
      addResEdge(netB, netA, r, r.pinB, r.pinA);
    }
  }

  const gndNet = uf.find('esp32:GND_COMMON');
  const v33Net = uf.find('esp32:3V3');
  const vinNet = uf.find('esp32:VIN');

  const usedGndPins = new Set<Esp32PinId>();
  for (const w of wires) {
    if (w.from.kind === 'esp32' && GND_PINS.has(w.from.pin)) usedGndPins.add(w.from.pin);
    if (w.to.kind === 'esp32' && GND_PINS.has(w.to.pin)) usedGndPins.add(w.to.pin);
  }
  const targetGndKeys = new Set<string>(
    usedGndPins.size > 0
      ? Array.from(usedGndPins).map((p) => endpointKey(pinEp(p)))
      : [endpointKey(pinEp('GND2')), endpointKey(pinEp('GND1'))]
  );

  // ==========================================================================
  // 1. Direct Power-to-GND Short Circuit Detection
  // ==========================================================================

  let hasFatalShort = false;

  if (v33Net === gndNet) {
    hasFatalShort = true;
    diagnostics.push({
      id: 'short_3v3_gnd',
      severity: 'error',
      title: t('위험! 3.3V 전원과 GND가 바로 붙었어요 (합선 / 쇼트)', 'Danger! Direct 3.3V-to-GND Short Circuit'),
      message: t(
        '[[vcc_3v3|3.3V]] 핀과 [[gnd|GND]] 핀이 부품이나 [[resistance|저항]] 없이 전선으로 직접 이어져 있어요. 실제로 이렇게 꽂으면 [[short_circuit|합선(쇼트)]]이 일어나 보드가 뜨거워지거나 전원이 꺼질 수 있어요.',
        '[[vcc_3v3|3.3V]] and [[gnd|GND]] are wired together with no load or [[resistance|resistor]]. This causes a [[short_circuit|short circuit]] that can overheat or shut down the board.'
      ),
      fixHint: t('3V3과 GND를 직접 잇는 전선을 즉시 제거해 주세요.', 'Remove the wire directly connecting 3V3 to GND immediately.'),
      affectedPins: ['3V3', 'GND1', 'GND2'],
    });
    const shortSegs = physGraph.findPath(pinEp('3V3'), targetGndKeys);
    if (shortSegs && shortSegs.length > 0) {
      activeCurrentPaths.push({
        id: 'path_short_3v3_gnd',
        label: t('위험! 3V3 → GND 직접 합선', 'Danger! 3V3 → GND Short'),
        intensity: 1,
        color: '#ef4444',
        isOvercurrent: true,
        nodes: segmentsToNodes(shortSegs),
        segments: shortSegs,
      });
    }
  }

  if (vinNet === gndNet) {
    hasFatalShort = true;
    diagnostics.push({
      id: 'short_vin_gnd',
      severity: 'error',
      title: t('위험! 5V(VIN) 전원과 GND가 바로 붙었어요 (합선 / 쇼트)', 'Danger! Direct 5V (VIN)-to-GND Short Circuit'),
      message: t(
        '[[vin|VIN(5V)]] 핀과 [[gnd|GND]] 핀이 직접 이어져 [[short_circuit|합선(쇼트)]]이 발생했어요. PC의 USB 포트 보호 기능이 작동하거나 보드가 손상될 수 있어요.',
        '[[vin|VIN (5V)]] is directly connected to [[gnd|GND]], causing a [[short_circuit|short circuit]] that can trip USB protection or damage the board.'
      ),
      fixHint: t('VIN과 GND를 직접 연결한 전선을 즉시 제거해 주세요.', 'Remove the wire directly connecting VIN to GND immediately.'),
      affectedPins: ['VIN', 'GND1', 'GND2'],
    });
    const shortSegs = physGraph.findPath(pinEp('VIN'), targetGndKeys);
    if (shortSegs && shortSegs.length > 0) {
      activeCurrentPaths.push({
        id: 'path_short_vin_gnd',
        label: t('위험! VIN(5V) → GND 직접 합선', 'Danger! VIN (5V) → GND Short'),
        intensity: 1,
        color: '#ef4444',
        isOvercurrent: true,
        nodes: segmentsToNodes(shortSegs),
        segments: shortSegs,
      });
    }
  }

  if (v33Net === vinNet) {
    hasFatalShort = true;
    diagnostics.push({
      id: 'short_vin_3v3',
      severity: 'error',
      title: t('위험! 5V(VIN)와 3.3V(3V3) 핀이 서로 연결되었어요', 'Danger! 5V (VIN) Connected to 3.3V (3V3)'),
      message: t(
        '5V가 나오는 [[vin|VIN]] 핀과 3.3V 전용인 [[vcc_3v3|3V3]] 핀이 이어지면 ESP32 칩에 과전압이 들어가 고장 날 수 있어요.',
        'Connecting 5V [[vin|VIN]] to the 3.3V [[vcc_3v3|3V3]] rail sends overvoltage into the ESP32 chip and can permanently damage it.'
      ),
      fixHint: t('VIN과 3V3을 잇는 연결을 끊어 주세요.', 'Disconnect the wire between VIN and 3V3.'),
      affectedPins: ['VIN', '3V3'],
    });
  }

  for (const w of wires) {
    const pinsToCheck: Esp32PinId[] = [];
    if (w.from.kind === 'esp32') pinsToCheck.push(w.from.pin);
    if (w.to.kind === 'esp32') pinsToCheck.push(w.to.pin);
    for (const p of pinsToCheck) {
      if (AVOID_SERIAL_PINS.has(p)) {
        diagnostics.push({
          id: `warn_serial_pin_${p}`,
          severity: 'warn',
          title: t(`${p} 핀은 USB 업로드용이라 비워 두는 게 좋아요`, `Keep ${p} free — used for USB upload`),
          message: t(
            'TX0과 RX0은 PC와 코드를 주고받는 [[uart|USB 시리얼]] 전용 선이에요. 여기에 부품을 꽂으면 Arduino IDE 업로드가 실패할 수 있어요.',
            'TX0 and RX0 are used by [[uart|USB Serial]] for uploading code. Wiring components here can break Arduino IDE uploads.'
          ),
          fixHint: t('D26, D27, D32, D33처럼 안전한 일반 GPIO 핀으로 옮겨 보세요.', 'Move to a safe general-purpose GPIO like D26, D27, D32, or D33.'),
          affectedPins: [p],
          affectedWires: [w.id],
        });
      }
    }
  }

  // ==========================================================================
  // 2. Program Mode Execution (00..08 + 09..13 DeskMind Physical AI)
  // ==========================================================================

  let builtinLedBrightness = 0;
  let buttonLogicalPressed = false;
  let floatingReadLogic: 'HIGH' | 'LOW' | null = null;
  let adcValue: number | null = null;
  let adcMilliVolts: number | null = null;
  let pwmDuty: number | null = null;
  let buzzerActive = false;
  let pirMotionActive = false;
  let obstacleActive = false;
  const rgbColors: Record<string, RgbColorState> = {};
  const relayStates: Record<string, RelayChannelState> = {};
  let oledDisplay: OledDisplayState | null = null;
  let aiPipeline: AiPipelineState | null = null;
  const isSensorMode = SENSOR_MODES.has(input.programMode);

  interface DriverSource {
    pin: Esp32PinId;
    voltage: number;
    active: boolean;
    brightnessScale: number;
  }

  const driverSources: DriverSource[] = [
    { pin: '3V3', voltage: 3.3, active: !hasFatalShort, brightnessScale: 1 },
    { pin: 'VIN', voltage: 5.0, active: !hasFatalShort, brightnessScale: 1 },
  ];

  const d27Net = uf.find('esp32:D27');
  const d27NetReleased = ufReleased.find('esp32:D27');
  const gndNetReleased = ufReleased.find('esp32:GND_COMMON');
  const v33NetReleased = ufReleased.find('esp32:3V3');
  const vinNetReleased = ufReleased.find('esp32:VIN');

  const hasButtonWiredToD27 = buttons.some((btn) => {
    const legs = [btn.topLeft, btn.topRight, btn.bottomLeft, btn.bottomRight];
    return legs.some((h) => ufReleased.connected('esp32:D27', getBreadboardStripId(h)));
  });

  // --- Mode 00: 00_blink ---
  if (input.programMode === '00_blink') {
    const isHigh = Math.floor(input.elapsedMs / 500) % 2 === 0;
    builtinLedBrightness = isHigh && !hasFatalShort ? 1 : 0;
    pinStates['D2'] = {
      pin: 'D2',
      mode: 'OUTPUT',
      voltage: isHigh ? 3.3 : 0,
      logic: isHigh ? 'HIGH' : 'LOW',
    };
    driverSources.push({
      pin: 'D2',
      voltage: 3.3,
      active: isHigh && !hasFatalShort,
      brightnessScale: 1,
    });
    serialLogs.push({ timestampMs: 0, text: 'ESP32 시작!' });
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: isHigh ? 'LED 켜짐' : 'LED 꺼짐',
    });
  }

  // --- Mode 01: 01_led_always_on ---
  if (input.programMode === '01_led_always_on') {
    serialLogs.push({ timestampMs: 0, text: '01. LED 상시 점등 실습 시작!' });
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: '3.3V 전원이 LED와 220옴 저항을 거쳐 GND로 흐르는 중...',
    });
  }

  // --- Mode 02: 02_led_output_blink ---
  if (input.programMode === '02_led_output_blink') {
    const isHigh = Math.floor(input.elapsedMs / 500) % 2 === 0;
    pinStates['D26'] = {
      pin: 'D26',
      mode: 'OUTPUT',
      voltage: isHigh ? 3.3 : 0,
      logic: isHigh ? 'HIGH' : 'LOW',
    };
    driverSources.push({
      pin: 'D26',
      voltage: 3.3,
      active: isHigh && !hasFatalShort,
      brightnessScale: 1,
    });
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: isHigh ? 'D26 = HIGH (3.3V) → LED 켜짐' : 'D26 = LOW  (0V)   → LED 꺼짐',
    });
  }

  // --- Mode 03: 03_input_floating ---
  if (input.programMode === '03_input_floating') {
    const probe = input.floatingProbe ?? 'floating';
    const d27To3v3Phys = findResistivePath([{ pin: 'D27', net: d27Net }], v33Net, resistorAdj);
    const d27ToGndPhys = findResistivePath([{ pin: 'D27', net: d27Net }], gndNet, resistorAdj);
    const d27ToVinPhys = findResistivePath([{ pin: 'D27', net: d27Net }], vinNet, resistorAdj);

    if (d27ToVinPhys && d27ToVinPhys.totalOhms <= 5000) {
      diagnostics.push({
        id: 'input_5v_danger_d27',
        severity: 'error',
        title: t('위험! 5V(VIN)를 D27 입력 핀에 직접 꽂으면 안 돼요', 'Danger! Do not connect 5V (VIN) to input pin D27'),
        message: t(
          'ESP32 입력 핀은 최대 [[vcc_3v3|3.3V]]까지만 안전해요. [[vin|VIN(5V)]]을 D27에 대면 칩이 손상될 수 있으니 반드시 3V3 핀을 사용하세요.',
          'ESP32 input pins tolerate at most [[vcc_3v3|3.3V]]. Applying [[vin|VIN (5V)]] to D27 can damage the chip — always use 3V3.'
        ),
        fixHint: t('VIN 대신 3V3 핀에 연결해 주세요.', 'Connect to 3V3 instead of VIN.'),
        affectedPins: ['VIN', 'D27'],
      });
    }

    const effectiveHigh =
      (d27To3v3Phys !== null && d27To3v3Phys.totalOhms <= 5000) || probe === '3v3';
    const effectiveLow =
      !effectiveHigh &&
      ((d27ToGndPhys !== null && d27ToGndPhys.totalOhms <= 5000) || probe === 'gnd');

    const probeWire = wires.find(
      (w) =>
        (w.from.kind === 'esp32' && w.from.pin === 'D27') ||
        (w.to.kind === 'esp32' && w.to.pin === 'D27')
    );

    if (effectiveHigh) {
      floatingReadLogic = 'HIGH';
      pinStates['D27'] = { pin: 'D27', mode: 'INPUT', voltage: 3.3, logic: 'HIGH' };
      serialLogs.push({ timestampMs: input.elapsedMs, text: 'D27 읽은 값: 1 (HIGH)' });

      if (probeWire && !hasFatalShort) {
        const fromEp =
          probeWire.from.kind === 'esp32' && probeWire.from.pin === 'D27'
            ? probeWire.to
            : probeWire.from;
        const seg: CurrentPathSegment = {
          kind: 'wire',
          wireId: probeWire.id,
          from: fromEp,
          to: pinEp('D27'),
        };
        activeCurrentPaths.push({
          id: 'path_probe_3v3',
          label: '3.3V 접촉 → D27 (1 · HIGH 고정!)',
          intensity: 0.75,
          color: '#f59e0b',
          nodes: [fromEp, pinEp('D27')],
          segments: [seg],
        });
      }
    } else if (effectiveLow) {
      floatingReadLogic = 'LOW';
      pinStates['D27'] = { pin: 'D27', mode: 'INPUT', voltage: 0, logic: 'LOW' };
      serialLogs.push({ timestampMs: input.elapsedMs, text: 'D27 읽은 값: 0 (LOW)' });

      if (probeWire && !hasFatalShort) {
        const toEp =
          probeWire.from.kind === 'esp32' && probeWire.from.pin === 'D27'
            ? probeWire.to
            : probeWire.from;
        const seg: CurrentPathSegment = {
          kind: 'wire',
          wireId: probeWire.id,
          from: pinEp('D27'),
          to: toEp,
        };
        activeCurrentPaths.push({
          id: 'path_probe_gnd',
          label: 'D27 → GND 접촉 (0 · LOW 고정!)',
          intensity: 0.55,
          color: '#38bdf8',
          nodes: [pinEp('D27'), toEp],
          segments: [seg],
        });
      }
    } else {
      const noisyHigh = sampleFloatingNoiseHigh(input.elapsedMs);
      floatingReadLogic = noisyHigh ? 'HIGH' : 'LOW';
      pinStates['D27'] = {
        pin: 'D27',
        mode: 'INPUT',
        voltage: noisyHigh ? 2.4 : 0.7,
        logic: 'FLOATING',
      };
      serialLogs.push({
        timestampMs: input.elapsedMs,
        text: noisyHigh ? 'D27 읽은 값: 1 (HIGH)' : 'D27 읽은 값: 0 (LOW)',
      });
      diagnostics.push({
        id: 'input_floating_noise',
        severity: 'warn',
        title: t('플로팅(Floating) 발생! D27 값이 0과 1 사이에서 제멋대로 흔들려요', 'Floating Pin! D27 fluctuates randomly between 0 and 1'),
        message: t(
          '그냥 [[input|INPUT]] 모드만 켜 두고 전선 끝을 허공에 두면 전선이 안테나처럼 주변 정전기를 주워 먹어 [[floating|플로팅]] 현상이 생겨요. 아무것도 안 눌렀는데 0과 1이 계속 바뀌니 버튼용으로 쓸 수 없어요!',
          'In plain [[input|INPUT]] mode with an unconnected wire, the wire acts like an antenna picking up static noise ([[floating|floating]]). Because 0 and 1 flip randomly, it cannot reliably read a button.'
        ),
        fixHint: t(
          '아래 버튼에서 [3.3V 대기]나 [GND 대기]를 눌러 숫자가 딱 고정되는 걸 확인한 뒤, 04번(INPUT_PULLUP) · 05번(INPUT_PULLDOWN)으로 해결해 보세요.',
          'Try [Touch 3.3V] or [Touch GND] below to see the value stabilize, then move to Lesson 04 (INPUT_PULLUP) or 05 (INPUT_PULLDOWN).'
        ),
        affectedPins: ['D27'],
      });
    }
  }

  // --- Mode 04, 06, custom with button, and AI stages that include a button ---
  const isAiMode = AI_MODES.has(input.programMode);
  const isPullupMode =
    input.programMode === '04_input_pullup' ||
    input.programMode === '06_button_led' ||
    (input.programMode === 'custom' && buttons.length > 0) ||
    (isAiMode && buttons.length > 0);

  if (isPullupMode) {
    const d27ToGnd = findResistivePath([{ pin: 'D27', net: d27Net }], gndNet, resistorAdj);
    const pulledLow = d27ToGnd !== null && d27ToGnd.totalOhms <= 5000;
    buttonLogicalPressed = pulledLow && !hasFatalShort;

    pinStates['D27'] = {
      pin: 'D27',
      mode: 'INPUT_PULLUP',
      voltage: buttonLogicalPressed ? 0 : 3.3,
      logic: buttonLogicalPressed ? 'LOW' : 'HIGH',
    };

    for (const btn of buttons) {
      const [[p1a], [p2a]] = buttonPairs(btn);
      const pair1Net = ufReleased.find(getBreadboardStripId(p1a));
      const pair2Net = ufReleased.find(getBreadboardStripId(p2a));

      const pair1ToD27 = pair1Net === d27NetReleased;
      const pair2ToD27 = pair2Net === d27NetReleased;
      const pair1ToGnd = pair1Net === gndNetReleased;
      const pair2ToGnd = pair2Net === gndNetReleased;
      const pair1To3v3 = pair1Net === v33NetReleased;
      const pair2To3v3 = pair2Net === v33NetReleased;

      if ((pair1ToD27 && pair1ToGnd) || (pair2ToD27 && pair2ToGnd)) {
        diagnostics.push({
          id: `button_always_shorted_${btn.id}`,
          severity: 'warn',
          title: t('버튼의 이미 붙어 있는 같은 쪽 다리에 선을 꽂았어요', 'Wires are on the same already-joined side of the button'),
          message: t(
            '[[tact_switch|푸시 버튼]]의 4개 다리 중 같은 쪽 2개는 안쪽에서 이미 이어져 있어요. 그래서 버튼을 누르지 않아도 [[gpio|D27]]이 계속 [[gnd|GND]]에 닿아 항상 눌린 상태(LOW)가 돼요.',
            'Two legs on the same side of a [[tact_switch|push button]] are permanently connected inside, so [[gpio|D27]] stays shorted to [[gnd|GND]] (always LOW).'
          ),
          fixHint: t('한쪽 선을 버튼의 대각선 반대쪽 다리 줄로 옮겨 꽂아 보세요.', 'Move one wire to the diagonally opposite button leg row.'),
          affectedComponents: [btn.id],
          affectedPins: ['D27'],
        });
      } else if ((pair1ToD27 && pair2To3v3) || (pair2ToD27 && pair1To3v3)) {
        diagnostics.push({
          id: `button_pullup_wrong_3v3_${btn.id}`,
          severity: 'warn',
          title: t('INPUT_PULLUP에서는 버튼 반대쪽을 GND에 연결해야 해요', 'With INPUT_PULLUP, connect the other button side to GND'),
          message: t(
            '[[input_pullup|INPUT_PULLUP]]은 평소에도 D27을 이미 3.3V(HIGH)로 끌어올려 두고 있어요. 버튼 반대쪽을 [[vcc_3v3|3V3]]에 연결하면 눌러도 계속 1(HIGH)이라 변화가 없어요! 반대쪽을 [[gnd|GND]]에 연결해야 누를 때 0(LOW)으로 내려가요.',
            '[[input_pullup|INPUT_PULLUP]] already pulls D27 up to 3.3V (HIGH). Wiring the other side to [[vcc_3v3|3V3]] changes nothing on press — wire it to [[gnd|GND]] so pressing pulls it to 0 (LOW).'
          ),
          fixHint: t('버튼 반대쪽 다리의 선을 3V3 대신 GND로 옮겨 꽂아 주세요.', 'Move the other button wire from 3V3 to GND.'),
          affectedComponents: [btn.id],
          affectedPins: ['D27', 'GND2'],
        });
      } else if ((pair1ToD27 && !pair2ToGnd) || (pair2ToD27 && !pair1ToGnd)) {
        diagnostics.push({
          id: `button_missing_gnd_${btn.id}`,
          severity: 'warn',
          title: t('버튼 반대쪽의 GND(-) 선이 빠져 있어요', 'Missing GND (-) wire on the other side of the button'),
          message: t(
            '[[gpio|D27]] 핀은 [[input_pullup|INPUT_PULLUP]] 덕분에 평소엔 [[high_low|HIGH]](3.3V)로 올라가 있어요. 버튼을 눌렀을 때 이 전기가 [[gnd|GND]]로 빠져나가야 "눌렸다(LOW)"고 알아채는데, 반대쪽 GND 선이 빠져 있어서 아무리 눌러도 반응이 없어요. (다행히 보드가 고장 나거나 위험하지는 않아요!)',
            '[[gpio|D27]] sits at [[high_low|HIGH]] (3.3V) via [[input_pullup|INPUT_PULLUP]]. Pressing must drain it to [[gnd|GND]] to read LOW, but the GND wire is missing. (Harmless to the board, just unresponsive!)'
          ),
          fixHint: t(
            '버튼의 대각선 반대쪽 다리가 꽂힌 브레드보드 줄에서 파란색 (-) 레일 또는 ESP32 GND 핀으로 검은 전선을 연결해 주세요.',
            'Run a black wire from the diagonally opposite button leg row to the blue (-) rail or an ESP32 GND pin.'
          ),
          affectedComponents: [btn.id],
          affectedPins: ['D27', 'GND2'],
        });
      } else if (
        !pair1ToD27 &&
        !pair2ToD27 &&
        (input.programMode === '04_input_pullup' || input.programMode === '06_button_led')
      ) {
        diagnostics.push({
          id: `button_missing_d27_${btn.id}`,
          severity: 'warn',
          title: t('버튼이 ESP32 D27 핀과 연결되지 않았어요', 'Button is not connected to ESP32 D27'),
          message: t(
            '코드에서는 `BUTTON_PIN = 27`을 읽고 있지만, 지금 회로에서 [[tact_switch|푸시 버튼]]이 [[gpio|D27]] 핀과 이어져 있지 않아요.',
            'The code reads `BUTTON_PIN = 27`, but the [[tact_switch|push button]] is not wired to [[gpio|D27]].'
          ),
          fixHint: t('ESP32의 D27 핀에서 버튼 한쪽 다리가 꽂힌 줄로 점퍼선을 연결해 주세요.', 'Connect a wire from ESP32 D27 to one leg row of the button.'),
          affectedComponents: [btn.id],
          affectedPins: ['D27'],
        });
      }
    }

    if (
      (input.programMode === '04_input_pullup' || input.programMode === '06_button_led') &&
      buttons.length === 0
    ) {
      diagnostics.push({
        id: 'missing_button_component',
        severity: 'warn',
        title: t('회로에 버튼 부품이 없어요', 'No push button in circuit'),
        message: t('이 실습은 [[tact_switch|푸시 버튼]]을 눌러 [[gpio|D27]] 신호를 읽는 회로예요.', 'This lesson reads a [[tact_switch|push button]] on [[gpio|D27]].'),
        fixHint: t('버튼을 브레드보드 가운데 홈을 가로질러 꽂고 D27과 GND에 연결해 주세요.', 'Place a button across the center ravine and wire it to D27 and GND.'),
      });
    }

    if (buttonLogicalPressed) {
      const btnSegs = physGraph.findPath(pinEp('D27'), targetGndKeys);
      if (btnSegs && btnSegs.length > 0) {
        activeCurrentPaths.push({
          id: 'path_button_pullup',
          label: 'D27 (INPUT_PULLUP) → 버튼 → GND (0 · LOW 감지!)',
          intensity: 0.65,
          color: '#38bdf8',
          nodes: segmentsToNodes(btnSegs),
          segments: btnSegs,
        });
      }
    }

    if (input.programMode === '06_button_led' || input.programMode === 'custom') {
      const d26Active = buttonLogicalPressed && !hasFatalShort;
      pinStates['D26'] = {
        pin: 'D26',
        mode: 'OUTPUT',
        voltage: d26Active ? 3.3 : 0,
        logic: d26Active ? 'HIGH' : 'LOW',
      };
      driverSources.push({
        pin: 'D26',
        voltage: 3.3,
        active: d26Active,
        brightnessScale: 1,
      });
    }

    if (input.programMode === '04_input_pullup') {
      serialLogs.push({
        timestampMs: input.elapsedMs,
        text: buttonLogicalPressed
          ? 'D27 값: 0 (LOW)  → 버튼 눌림!'
          : 'D27 값: 1 (HIGH) → 버튼 뗌 (평소 상태)',
      });
    } else if (!isAiMode) {
      serialLogs.push({
        timestampMs: input.elapsedMs,
        text: buttonLogicalPressed ? '버튼 눌림 → LED 켜짐' : '버튼 뗌 → LED 꺼짐',
      });
    }
  }

  // --- Mode 05: 05_input_pulldown ---
  if (input.programMode === '05_input_pulldown') {
    const d27To3v3 = findResistivePath([{ pin: 'D27', net: d27Net }], v33Net, resistorAdj);
    const d27ToVin = findResistivePath([{ pin: 'D27', net: d27Net }], vinNet, resistorAdj);
    const pulledHigh = d27To3v3 !== null && d27To3v3.totalOhms <= 5000;
    buttonLogicalPressed = pulledHigh && !hasFatalShort;

    pinStates['D27'] = {
      pin: 'D27',
      mode: 'INPUT_PULLDOWN',
      voltage: buttonLogicalPressed ? 3.3 : 0,
      logic: buttonLogicalPressed ? 'HIGH' : 'LOW',
    };

    if (d27ToVin && d27ToVin.totalOhms <= 5000) {
      diagnostics.push({
        id: 'button_pulldown_vin_danger',
        severity: 'error',
        title: t('위험! 버튼에 5V(VIN)를 꽂으면 D27 핀이 손상될 수 있어요', 'Danger! 5V (VIN) on the button can damage D27'),
        message: t(
          'ESP32의 [[gpio|D27]] 입력 핀은 최대 [[vcc_3v3|3.3V]]까지만 안전해요. [[vin|VIN(5V)]]을 버튼에 연결하면 누르는 순간 5V가 입력 핀으로 들어가 칩이 고장 날 수 있어요.',
          'ESP32 [[gpio|D27]] only tolerates up to [[vcc_3v3|3.3V]]. Wiring [[vin|VIN (5V)]] to the button sends 5V into D27 when pressed.'
        ),
        fixHint: t('VIN 선을 반드시 3V3 핀으로 옮겨 주세요.', 'Move the wire from VIN to 3V3.'),
        affectedPins: ['VIN', 'D27'],
      });
    }

    for (const btn of buttons) {
      const [[p1a], [p2a]] = buttonPairs(btn);
      const pair1Net = ufReleased.find(getBreadboardStripId(p1a));
      const pair2Net = ufReleased.find(getBreadboardStripId(p2a));

      const pair1ToD27 = pair1Net === d27NetReleased;
      const pair2ToD27 = pair2Net === d27NetReleased;
      const pair1To3v3 = pair1Net === v33NetReleased;
      const pair2To3v3 = pair2Net === v33NetReleased;
      const pair1ToGnd = pair1Net === gndNetReleased;
      const pair2ToGnd = pair2Net === gndNetReleased;
      const pair1ToVin = pair1Net === vinNetReleased;
      const pair2ToVin = pair2Net === vinNetReleased;

      if ((pair1ToD27 && pair1To3v3) || (pair2ToD27 && pair2To3v3)) {
        diagnostics.push({
          id: `button_always_shorted_${btn.id}`,
          severity: 'warn',
          title: t('버튼의 이미 붙어 있는 같은 쪽 다리에 선을 꽂았어요', 'Wires are on the same already-joined side of the button'),
          message: t(
            '[[tact_switch|푸시 버튼]]의 같은 쪽 다리 둘은 안쪽에서 이미 이어져 있어요. 그래서 버튼을 누르지 않아도 [[vcc_3v3|3V3]] 전기가 [[gpio|D27]]로 계속 들어가 항상 1(HIGH) 상태가 돼요.',
            'Two legs on the same side of a [[tact_switch|push button]] are internally joined, so [[vcc_3v3|3V3]] feeds [[gpio|D27]] continuously (always HIGH).'
          ),
          fixHint: t('한쪽 선을 버튼의 대각선 반대쪽 다리 줄로 옮겨 꽂아 보세요.', 'Move one wire to the diagonally opposite button leg row.'),
          affectedComponents: [btn.id],
          affectedPins: ['D27', '3V3'],
        });
      } else if ((pair1ToD27 && pair2ToGnd) || (pair2ToD27 && pair1ToGnd)) {
        diagnostics.push({
          id: `button_pulldown_wrong_gnd_${btn.id}`,
          severity: 'warn',
          title: t('PULLDOWN에서는 버튼 반대쪽을 3V3에 연결해야 누를 때 HIGH가 돼요!', 'With PULLDOWN, connect the other side to 3V3!'),
          message: t(
            '[[input_pulldown|INPUT_PULLDOWN]]은 안쪽 아래 용수철이 D27을 이미 0V(GND)에 붙들고 있어요. 버튼 반대쪽을 [[gnd|GND]]에 꽂으면 눌러도 0V에서 0V로 이어질 뿐이라 변화가 없어요! 반대쪽을 [[vcc_3v3|3V3]]에 연결해야 누를 때 [[high_low|HIGH(1)]]로 올라가요.',
            '[[input_pulldown|INPUT_PULLDOWN]] already holds D27 at 0V (GND). Connecting the other side to [[gnd|GND]] changes nothing on press — connect it to [[vcc_3v3|3V3]] so pressing reads [[high_low|HIGH (1)]].'
          ),
          fixHint: t('버튼 대각선 반대쪽 다리 선을 GND 대신 ESP32 3V3 핀으로 옮겨 꽂아 주세요.', 'Move the other button wire from GND to ESP32 3V3.'),
          affectedComponents: [btn.id],
          affectedPins: ['D27', '3V3'],
        });
      } else if (
        (pair1ToD27 && !pair2To3v3 && !pair2ToVin) ||
        (pair2ToD27 && !pair1To3v3 && !pair1ToVin)
      ) {
        diagnostics.push({
          id: `button_missing_3v3_${btn.id}`,
          severity: 'warn',
          title: t('버튼 반대쪽의 3V3(+) 선이 빠져 있어요', 'Missing 3V3 (+) wire on the other side of the button'),
          message: t(
            '[[input_pulldown|INPUT_PULLDOWN]] 모드에서는 버튼을 눌렀을 때 [[vcc_3v3|3.3V]] 전기가 D27로 들어와야 "눌렸다(HIGH)"고 알아채요. 반대쪽 3V3 선이 빠져 있어서 눌러도 계속 0(LOW)으로 남아 있어요.',
            'In [[input_pulldown|INPUT_PULLDOWN]] mode, pressing must bring [[vcc_3v3|3.3V]] to D27 to read HIGH. Without the 3V3 wire, it stays 0 (LOW).'
          ),
          fixHint: t('버튼 대각선 반대쪽 다리 줄에서 ESP32의 3V3 핀으로 빨간 점퍼선을 연결해 주세요.', 'Connect a red wire from the diagonally opposite button leg row to ESP32 3V3.'),
          affectedComponents: [btn.id],
          affectedPins: ['D27', '3V3'],
        });
      } else if (!pair1ToD27 && !pair2ToD27) {
        diagnostics.push({
          id: `button_missing_d27_${btn.id}`,
          severity: 'warn',
          title: t('버튼이 ESP32 D27 핀과 연결되지 않았어요', 'Button is not connected to ESP32 D27'),
          message: t(
            '코드에서는 `BUTTON_PIN = 27`을 읽고 있지만, 지금 회로에서 [[tact_switch|푸시 버튼]]이 [[gpio|D27]] 핀과 이어져 있지 않아요.',
            'The code reads `BUTTON_PIN = 27`, but the [[tact_switch|push button]] is not wired to [[gpio|D27]].'
          ),
          fixHint: t('ESP32의 D27 핀에서 버튼 한쪽 다리가 꽂힌 줄로 점퍼선을 연결해 주세요.', 'Connect a wire from ESP32 D27 to one leg row of the button.'),
          affectedComponents: [btn.id],
          affectedPins: ['D27'],
        });
      }
    }

    if (buttons.length === 0) {
      diagnostics.push({
        id: 'missing_button_component',
        severity: 'warn',
        title: t('회로에 버튼 부품이 없어요', 'No push button in circuit'),
        message: t('05번 실습은 [[tact_switch|푸시 버튼]]을 `D27 ↔ 3V3`에 연결해 [[input_pulldown|INPUT_PULLDOWN]]을 체험하는 회로예요.', 'Lesson 05 wires a [[tact_switch|push button]] between `D27 ↔ 3V3` for [[input_pulldown|INPUT_PULLDOWN]].'),
        fixHint: t('버튼을 브레드보드 가운데 홈을 가로질러 꽂고 D27과 3V3에 연결해 주세요.', 'Place a button across the center ravine and wire it to D27 and 3V3.'),
      });
    }

    if (buttonLogicalPressed) {
      const btnSegs = physGraph.findPath(pinEp('3V3'), new Set([endpointKey(pinEp('D27'))]));
      if (btnSegs && btnSegs.length > 0) {
        activeCurrentPaths.push({
          id: 'path_button_pulldown',
          label: '3V3 → 버튼 → D27 (INPUT_PULLDOWN · 1 HIGH 감지!)',
          intensity: 0.72,
          color: '#f59e0b',
          nodes: segmentsToNodes(btnSegs),
          segments: btnSegs,
        });
      }
    }

    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: buttonLogicalPressed
        ? 'D27 값: 1 (HIGH) → 버튼 눌림!'
        : 'D27 값: 0 (LOW)  → 버튼 뗌 (평소 상태)',
    });
  }

  // --- Mode 07: 07_potentiometer (or S5 RGB / custom with potentiometer) ---
  if (
    input.programMode === '07_potentiometer' ||
    input.programMode === 's5_rgb_mood_lamp' ||
    (input.programMode === 'custom' && pots.length > 0)
  ) {
    pinStates['D34'] = {
      pin: 'D34',
      mode: 'ANALOG',
      voltage: 0,
      logic: 'FLOATING',
    };

    if (pots.length === 0 && input.programMode === '07_potentiometer') {
      diagnostics.push({
        id: 'missing_pot_component',
        severity: 'warn',
        title: t('회로에 가변저항 부품이 없어요', 'No potentiometer in circuit'),
        message: t('07번 실습은 [[potentiometer|가변저항]]을 돌려 [[adc|아날로그 값]]을 읽는 회로예요.', 'Lesson 07 reads [[adc|analog values]] by turning a [[potentiometer|potentiometer]].'),
        fixHint: t('가변저항을 추가하고 양쪽 다리를 3V3·GND에, 가운데 다리를 D34에 연결해 주세요.', 'Add a potentiometer and wire outer pins to 3V3 & GND, center wiper to D34.'),
      });
    }

    for (const pot of pots) {
      const leftNet = uf.find(getBreadboardStripId(pot.leftPin));
      const wiperNet = uf.find(getBreadboardStripId(pot.wiperPin));
      const rightNet = uf.find(getBreadboardStripId(pot.rightPin));
      const d34Net = uf.find('esp32:D34');
      const angle = getPotAngle(pot, input);

      const leftIs3v3 = leftNet === v33Net;
      const rightIs3v3 = rightNet === v33Net;
      const leftIsVin = leftNet === vinNet;
      const rightIsVin = rightNet === vinNet;
      const leftIsGnd = leftNet === gndNet;
      const rightIsGnd = rightNet === gndNet;
      const wiperToD34 = wiperNet === d34Net;

      if (leftIsVin || rightIsVin) {
        diagnostics.push({
          id: `pot_5v_danger_${pot.id}`,
          severity: 'error',
          title: t('위험! 가변저항에 5V(VIN)를 꽂으면 ESP32 핀이 손상될 수 있어요', 'Danger! 5V (VIN) on the potentiometer can damage D34'),
          message: t(
            'ESP32의 [[adc|아날로그 입력 핀]](D34)은 최대 3.3V까지만 안전하게 읽을 수 있어요. [[vin|VIN(5V)]]을 연결하면 손잡이를 돌렸을 때 3.3V를 넘는 전압이 D34로 들어가 칩이 고장 날 수 있어요.',
            'ESP32 [[adc|ADC pin]] D34 only tolerates up to 3.3V. Connecting [[vin|VIN (5V)]] can feed >3.3V into D34 and damage the chip.'
          ),
          fixHint: t('VIN에 꽂힌 빨간 선을 3V3 핀으로 옮겨 주세요.', 'Move the red power wire from VIN to 3V3.'),
          affectedComponents: [pot.id],
          affectedPins: ['VIN', 'D34'],
        });
      }

      if (!wiperToD34) {
        diagnostics.push({
          id: `pot_missing_wiper_${pot.id}`,
          severity: 'warn',
          title: t('가변저항 가운데 다리가 D34에 연결되지 않았어요', 'Potentiometer center wiper is not connected to D34'),
          message: t(
            '[[potentiometer|가변저항]]의 가운데 다리에서 바뀌는 전압이 나와요. 이 다리가 [[gpio|D34]]에 연결되지 않으면 손잡이를 돌려도 값이 [[floating|불안정하게 흔들려요]].',
            'The [[potentiometer|potentiometer]] center wiper outputs the variable voltage. Without connecting it to [[gpio|D34]], readings stay [[floating|noisy]].'
          ),
          fixHint: t('가변저항 가운데 다리 줄에서 ESP32의 D34 핀으로 전선을 연결해 주세요.', 'Connect the center wiper row to ESP32 D34.'),
          affectedComponents: [pot.id],
          affectedPins: ['D34'],
        });
      }

      const validPower =
        ((leftIs3v3 || leftIsVin) && rightIsGnd) || ((rightIs3v3 || rightIsVin) && leftIsGnd);

      if (!validPower) {
        diagnostics.push({
          id: `pot_missing_power_${pot.id}`,
          severity: 'warn',
          title: t('가변저항 양쪽 다리의 3.3V 또는 GND 연결을 확인해 주세요', 'Check 3.3V and GND on the potentiometer outer pins'),
          message: t(
            '[[potentiometer|가변저항]]이 전압을 0V~3.3V 사이로 나누려면 한쪽 끝은 [[vcc_3v3|3V3]], 반대쪽 끝은 [[gnd|GND]]에 모두 연결되어야 해요.',
            'To divide voltage between 0V and 3.3V, one outer pin of the [[potentiometer|potentiometer]] must connect to [[vcc_3v3|3V3]] and the other to [[gnd|GND]].'
          ),
          fixHint: t('왼쪽 다리를 3V3에, 오른쪽 다리를 GND에 연결해 주세요.', 'Connect one outer pin to 3V3 and the other to GND.'),
          affectedComponents: [pot.id],
          affectedPins: ['3V3', 'GND2'],
        });
      } else if (!hasFatalShort) {
        const highVolts = leftIsVin || rightIsVin ? 5.0 : 3.3;
        const ratio = leftIs3v3 || leftIsVin ? angle : 1 - angle;
        const wiperVolts = Math.min(3.3, highVolts * ratio);

        if (wiperToD34) {
          adcMilliVolts = Math.round(wiperVolts * 1000);
          adcValue = Math.round((wiperVolts / 3.3) * 4095);
          pinStates['D34'] = {
            pin: 'D34',
            mode: 'ANALOG',
            voltage: Number(wiperVolts.toFixed(2)),
            logic: 'ANALOG',
          };
          serialLogs.push({
            timestampMs: input.elapsedMs,
            text: `값:${adcValue}\t전압(mV):${adcMilliVolts}`,
          });
        }

        const highPin: Esp32PinId = leftIsVin || rightIsVin ? 'VIN' : '3V3';
        const highLeg = leftIs3v3 || leftIsVin ? pot.leftPin : pot.rightPin;
        const lowLeg = leftIs3v3 || leftIsVin ? pot.rightPin : pot.leftPin;

        const segsToPot = physGraph.findPath(pinEp(highPin), new Set([endpointKey(bbEp(highLeg))]));
        const segsFromPot = physGraph.findPath(bbEp(lowLeg), targetGndKeys);
        if (segsToPot && segsFromPot) {
          const fullSegs: CurrentPathSegment[] = [
            ...segsToPot,
            {
              kind: 'component',
              componentId: pot.id,
              from: bbEp(highLeg),
              to: bbEp(lowLeg),
            },
            ...segsFromPot,
          ];
          activeCurrentPaths.push({
            id: `path_pot_power_${pot.id}`,
            label: `${highPin} → 가변저항(전압 분배) → GND`,
            intensity: 0.55,
            color: '#a855f7',
            nodes: segmentsToNodes(fullSegs),
            segments: fullSegs,
          });
        }

        if (wiperToD34 && ratio > 0.03) {
          const segsSignal = physGraph.findPath(
            bbEp(pot.wiperPin),
            new Set([endpointKey(pinEp('D34'))])
          );
          if (segsSignal && segsSignal.length > 0) {
            activeCurrentPaths.push({
              id: `path_pot_signal_${pot.id}`,
              label: `가변저항 가운데 다리 → D34 (${adcMilliVolts}mV 읽기)`,
              intensity: Math.max(0.2, ratio),
              color: '#38bdf8',
              nodes: segmentsToNodes(segsSignal),
              segments: segsSignal,
            });
          }
        }
      }
    }
  }

  // --- Mode 08: 08_pwm_fade ---
  if (input.programMode === '08_pwm_fade') {
    const periodMs = 4096;
    const phase = (input.elapsedMs % periodMs) / periodMs;
    const tri = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
    pwmDuty = Math.round(tri * 255);
    const dutyRatio = pwmDuty / 255;

    pinStates['D26'] = {
      pin: 'D26',
      mode: 'PWM',
      voltage: Number((3.3 * dutyRatio).toFixed(2)),
      logic: pwmDuty > 0 ? 'HIGH' : 'LOW',
      duty: pwmDuty,
    };

    driverSources.push({
      pin: 'D26',
      voltage: 3.3,
      active: dutyRatio > 0.02 && !hasFatalShort,
      brightnessScale: dutyRatio,
    });

    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: `PWM 밝기(duty): ${pwmDuty} / 255 (${Math.round(dutyRatio * 100)}%)`,
    });
  }

  // ==========================================================================
  // 2B. DeskMind New Sensors & Actuators Electrical Checks (LDR, DHT11, PIR, OLED)
  // ==========================================================================

  const ambientLight = Math.max(0, Math.min(100, input.ambientLight ?? 30));
  const temperatureC = Math.max(18, Math.min(36, input.temperatureC ?? 24));
  const humidityPct = Math.max(20, Math.min(90, input.humidityPct ?? 50));
  const motionDetected = input.motionDetected ?? true;

  let ldrReady = false;
  for (const ldr of ldrs) {
    const vccNet = uf.find(getBreadboardStripId(ldr.vcc));
    const sigNet = uf.find(getBreadboardStripId(ldr.sig));
    const gndLdrNet = uf.find(getBreadboardStripId(ldr.gnd));
    const d34Net = uf.find('esp32:D34');

    if (vccNet === vinNet) {
      diagnostics.push({
        id: `ldr_5v_danger_${ldr.id}`,
        severity: 'error',
        title: t('위험! 광센서에 5V(VIN)를 꽂으면 D34 핀이 손상될 수 있어요', 'Danger! 5V (VIN) on LDR can damage D34'),
        message: t(
          '광센서 출력(AO)은 최대 3.3V여야 [[adc|D34(ADC1)]] 핀이 안전해요. VCC를 [[vcc_3v3|3V3]]에 연결해 주세요.',
          'LDR analog output must stay within 3.3V to keep [[adc|D34 (ADC1)]] safe. Connect VCC to [[vcc_3v3|3V3]].'
        ),
        fixHint: t('광센서 VCC 선을 VIN 대신 3V3으로 옮겨 주세요.', 'Move LDR VCC wire from VIN to 3V3.'),
        affectedComponents: [ldr.id],
        affectedPins: ['VIN', 'D34'],
      });
    } else if (vccNet !== v33Net || gndLdrNet !== gndNet) {
      diagnostics.push({
        id: `ldr_missing_power_${ldr.id}`,
        severity: 'warn',
        title: t(`${ldr.label}의 3.3V 전원 또는 GND 선을 확인해 주세요`, `Check 3.3V power or GND on ${ldr.label}`),
        message: t('광센서가 밝기를 재려면 VCC는 [[vcc_3v3|3V3]], GND는 [[gnd|GND]]에 연결되어야 해요.', 'LDR needs VCC on [[vcc_3v3|3V3]] and GND on [[gnd|GND]].'),
        fixHint: t('광센서 VCC를 3V3 레일에, GND를 파란색 (-) 레일에 이어 주세요.', 'Connect LDR VCC to 3V3 and GND to the blue (-) rail.'),
        affectedComponents: [ldr.id],
      });
    } else if (sigNet !== d34Net) {
      diagnostics.push({
        id: `ldr_missing_sig_${ldr.id}`,
        severity: 'warn',
        title: t(`${ldr.label} 신호(SIG) 다리가 D34에 연결되지 않았어요`, `${ldr.label} SIG pin is not connected to D34`),
        message: t('Wi-Fi를 켜도 아날로그 밝기를 읽으려면 [[adc|ADC1]] 핀인 `D34`에 신호 선을 연결해야 해요.', 'Connect the analog signal to `D34` ([[adc|ADC1]]) so it works even with Wi-Fi enabled.'),
        fixHint: t('광센서 가운데 다리(SIG)를 ESP32 D34 핀에 연결해 주세요.', 'Connect LDR center pin (SIG) to ESP32 D34.'),
        affectedComponents: [ldr.id],
        affectedPins: ['D34'],
      });
    } else if (!hasFatalShort) {
      ldrReady = true;
      adcValue = Math.round((ambientLight / 100) * 4095);
      adcMilliVolts = Math.round((ambientLight / 100) * 3300);
      pinStates['D34'] = {
        pin: 'D34',
        mode: 'ANALOG',
        voltage: Number(((ambientLight / 100) * 3.3).toFixed(2)),
        logic: 'ANALOG',
      };
      const segsIn = physGraph.findPath(pinEp('3V3'), new Set([endpointKey(bbEp(ldr.vcc))]));
      const segsOut = physGraph.findPath(bbEp(ldr.gnd), targetGndKeys);
      if (segsIn && segsOut) {
        const fullSegs: CurrentPathSegment[] = [
          ...segsIn,
          { kind: 'component', componentId: ldr.id, from: bbEp(ldr.vcc), to: bbEp(ldr.gnd) },
          ...segsOut,
        ];
        activeCurrentPaths.push({
          id: `path_ldr_pwr_${ldr.id}`,
          label: `3V3 → 광센서(${ambientLight}%) → GND`,
          intensity: 0.4,
          color: '#a855f7',
          nodes: segmentsToNodes(fullSegs),
          segments: fullSegs,
        });
      }
    }
  }

  let dhtReady = false;
  for (const dht of dhts) {
    const vccNet = uf.find(getBreadboardStripId(dht.vcc));
    const dataNet = uf.find(getBreadboardStripId(dht.data));
    const gndDhtNet = uf.find(getBreadboardStripId(dht.gnd));
    const d32Net = uf.find('esp32:D32');

    if (vccNet !== v33Net || gndDhtNet !== gndNet) {
      diagnostics.push({
        id: `dht_missing_power_${dht.id}`,
        severity: 'warn',
        title: t(`${dht.label}의 3.3V 전원 또는 GND 선을 확인해 주세요`, `Check 3.3V power or GND on ${dht.label}`),
        message: t('DHT11 온습도 센서는 [[vcc_3v3|3V3]]과 [[gnd|GND]]에 연결해야 온도와 습도를 읽을 수 있어요.', 'DHT11 requires [[vcc_3v3|3V3]] and [[gnd|GND]] to measure temperature and humidity.'),
        fixHint: t('DHT11 VCC를 3V3에, GND를 파란색 (-) 레일에 연결해 주세요.', 'Connect DHT11 VCC to 3V3 and GND to the blue (-) rail.'),
        affectedComponents: [dht.id],
      });
    } else if (dataNet !== d32Net) {
      diagnostics.push({
        id: `dht_missing_data_${dht.id}`,
        severity: 'warn',
        title: t(`${dht.label} DATA 다리가 D32에 연결되지 않았어요`, `${dht.label} DATA pin is not connected to D32`),
        message: t('코드에서 `DHT_PIN = 32`로 온습도 신호를 읽고 있어요.', 'The code reads DHT11 data on `DHT_PIN = 32`.'),
        fixHint: t('DHT11 가운데 다리(DATA)를 ESP32 D32 핀에 연결해 주세요.', 'Connect DHT11 center pin (DATA) to ESP32 D32.'),
        affectedComponents: [dht.id],
        affectedPins: ['D32'],
      });
    } else if (!hasFatalShort) {
      dhtReady = true;
      pinStates['D32'] = {
        pin: 'D32',
        mode: 'INPUT',
        voltage: 3.3,
        logic: 'HIGH',
      };
    }
  }

  let pirReady = false;
  for (const pir of pirs) {
    const vccNet = uf.find(getBreadboardStripId(pir.vcc));
    const outNet = uf.find(getBreadboardStripId(pir.out));
    const gndPirNet = uf.find(getBreadboardStripId(pir.gnd));
    const d33Net = uf.find('esp32:D33');

    if (vccNet === v33Net) {
      diagnostics.push({
        id: `pir_needs_5v_vin_${pir.id}`,
        severity: 'warn',
        title: t('PIR 센서는 5V(VIN) 전원이 필요해요', 'PIR sensor requires 5V (VIN) power'),
        message: t(
          '[[pir|PIR 인체감지 센서]](HC-SR501)는 내부에 5V용 레귤레이터가 들어 있어 3.3V에서는 감도가 떨어지거나 오작동할 수 있어요. VCC를 5V가 나오는 [[vin|VIN]] 핀에 꽂아 주세요! (출력 신호 OUT은 3.3V라 D33에 안전해요.)',
          'The [[pir|PIR motion sensor]] (HC-SR501) has an onboard regulator requiring 5V. Connect VCC to [[vin|VIN (5V)]] — its OUT signal is already 3.3V-safe for D33.'
        ),
        fixHint: t('PIR 센서의 VCC 선을 3V3 대신 ESP32 VIN(5V) 핀으로 옮겨 주세요.', 'Move PIR VCC wire from 3V3 to ESP32 VIN (5V).'),
        affectedComponents: [pir.id],
        affectedPins: ['VIN', '3V3'],
      });
    } else if (vccNet !== vinNet || gndPirNet !== gndNet) {
      diagnostics.push({
        id: `pir_missing_power_${pir.id}`,
        severity: 'warn',
        title: t(`${pir.label}의 5V(VIN) 전원 또는 GND 선을 확인해 주세요`, `Check 5V (VIN) power or GND on ${pir.label}`),
        message: t('[[pir|PIR 센서]]가 움직임을 감지하려면 VCC는 [[vin|VIN(5V)]], GND는 [[gnd|GND]]에 연결되어야 해요.', '[[pir|PIR sensor]] needs VCC on [[vin|VIN (5V)]] and GND on [[gnd|GND]].'),
        fixHint: t('PIR VCC를 ESP32 VIN에, GND를 파란색 (-) 레일에 연결해 주세요.', 'Connect PIR VCC to ESP32 VIN and GND to the blue (-) rail.'),
        affectedComponents: [pir.id],
        affectedPins: ['VIN'],
      });
    } else if (outNet !== d33Net) {
      diagnostics.push({
        id: `pir_missing_out_${pir.id}`,
        severity: 'warn',
        title: t(`${pir.label} OUT 다리가 D33에 연결되지 않았어요`, `${pir.label} OUT pin is not connected to D33`),
        message: t('코드에서 `PIR_PIN = 33`으로 사람 움직임을 감지하고 있어요.', 'The code reads motion on `PIR_PIN = 33`.'),
        fixHint: t('PIR 가운데 다리(OUT)를 ESP32 D33 핀에 연결해 주세요.', 'Connect PIR center pin (OUT) to ESP32 D33.'),
        affectedComponents: [pir.id],
        affectedPins: ['D33'],
      });
    } else if (!hasFatalShort) {
      pirReady = true;
      pirMotionActive = motionDetected;
      pinStates['D33'] = {
        pin: 'D33',
        mode: 'INPUT',
        voltage: motionDetected ? 3.3 : 0,
        logic: motionDetected ? 'HIGH' : 'LOW',
      };
      if (motionDetected) {
        const segsSig = physGraph.findPath(bbEp(pir.out), new Set([endpointKey(pinEp('D33'))]));
        if (segsSig && segsSig.length > 0) {
          activeCurrentPaths.push({
            id: `path_pir_motion_${pir.id}`,
            label: 'PIR 인체 감지 → D33 (HIGH · 자리 있음)',
            intensity: 0.65,
            color: '#eab308',
            nodes: segmentsToNodes(segsSig),
            segments: segsSig,
          });
        }
      }
    }
  }

  let oledReady = false;
  for (const oled of oleds) {
    const vccNet = uf.find(getBreadboardStripId(oled.vcc));
    const gndOledNet = uf.find(getBreadboardStripId(oled.gnd));
    const sclNet = uf.find(getBreadboardStripId(oled.scl));
    const sdaNet = uf.find(getBreadboardStripId(oled.sda));
    const d22Net = uf.find('esp32:D22');
    const d21Net = uf.find('esp32:D21');

    if (vccNet === vinNet) {
      diagnostics.push({
        id: `oled_5v_danger_${oled.id}`,
        severity: 'error',
        title: t('주의! OLED는 3.3V(3V3) 전원에 연결해 주세요', 'Caution! Power OLED from 3.3V (3V3)'),
        message: t('[[oled|0.96" I2C OLED]]는 ESP32와 같은 [[vcc_3v3|3V3]] 전원에 연결해야 I2C 신호 레벨이 안전하게 맞아요.', 'Power the [[oled|0.96" I2C OLED]] from [[vcc_3v3|3V3]] so its I2C voltage levels match ESP32 safely.'),
        fixHint: t('OLED VCC 선을 VIN 대신 3V3으로 옮겨 주세요.', 'Move OLED VCC wire from VIN to 3V3.'),
        affectedComponents: [oled.id],
        affectedPins: ['VIN', '3V3'],
      });
    } else if (vccNet !== v33Net || gndOledNet !== gndNet) {
      diagnostics.push({
        id: `oled_missing_power_${oled.id}`,
        severity: 'warn',
        title: t(`${oled.label}의 3.3V 전원 또는 GND 선을 확인해 주세요`, `Check 3.3V power or GND on ${oled.label}`),
        message: t('[[oled|OLED 화면]]을 켜려면 VCC는 [[vcc_3v3|3V3]], GND는 [[gnd|GND]]에 연결해야 해요.', '[[oled|OLED]] needs VCC on [[vcc_3v3|3V3]] and GND on [[gnd|GND]].'),
        fixHint: t('OLED GND를 파란색 (-) 레일에, VCC를 빨간색 (+) 3V3 레일에 연결해 주세요.', 'Connect OLED GND to the blue (-) rail and VCC to the red (+) 3V3 rail.'),
        affectedComponents: [oled.id],
      });
    } else if (sclNet !== d22Net || sdaNet !== d21Net) {
      diagnostics.push({
        id: `oled_missing_i2c_${oled.id}`,
        severity: 'warn',
        title: t(`${oled.label}의 I2C 선(SCL=D22, SDA=D21)을 확인해 주세요`, `Check ${oled.label} I2C wires (SCL=D22, SDA=D21)`),
        message: t('[[i2c|I2C]] 통신은 두 선(SCL=D22, SDA=D21)이 정확히 꽂혀야 화면에 글자가 나와요.', '[[i2c|I2C]] requires both SCL=D22 and SDA=D21 to display text.'),
        fixHint: t('OLED SCL은 D22에, SDA는 D21에 연결해 주세요.', 'Connect OLED SCL to D22 and SDA to D21.'),
        affectedComponents: [oled.id],
        affectedPins: ['D21', 'D22'],
      });
    } else if (!hasFatalShort) {
      oledReady = true;
      pinStates['D21'] = { pin: 'D21', mode: 'OUTPUT', voltage: 3.3, logic: 'HIGH' };
      pinStates['D22'] = { pin: 'D22', mode: 'OUTPUT', voltage: 3.3, logic: 'HIGH' };
      const segsIn = physGraph.findPath(pinEp('3V3'), new Set([endpointKey(bbEp(oled.vcc))]));
      const segsOut = physGraph.findPath(bbEp(oled.gnd), targetGndKeys);
      if (segsIn && segsOut) {
        const fullSegs: CurrentPathSegment[] = [
          ...segsIn,
          { kind: 'component', componentId: oled.id, from: bbEp(oled.vcc), to: bbEp(oled.gnd) },
          ...segsOut,
        ];
        activeCurrentPaths.push({
          id: `path_oled_pwr_${oled.id}`,
          label: '3V3 → OLED 디스플레이(I2C) → GND',
          intensity: 0.45,
          color: '#06b6d4',
          nodes: segmentsToNodes(fullSegs),
          segments: fullSegs,
        });
      }
    }
  }

  // ==========================================================================
  // 2B-2. Obstacle Sensor Check (3.3V, Active LOW on D33)
  // ==========================================================================

  let obstacleReady = false;
  const obstacleDetected = Boolean(input.obstacleDetected);
  for (const obs of obstacles) {
    const vccNet = uf.find(getBreadboardStripId(obs.vcc));
    const outNet = uf.find(getBreadboardStripId(obs.out));
    const gndObsNet = uf.find(getBreadboardStripId(obs.gnd));
    const d33Net = uf.find('esp32:D33');

    if (vccNet === vinNet) {
      diagnostics.push({
        id: `obstacle_5v_danger_${obs.id}`,
        severity: 'error',
        title: t('위험! 장애물 센서는 3.3V(3V3)에 연결해 주세요', 'Danger! Power IR obstacle sensor from 3.3V (3V3)'),
        message: t(
          '[[obstacle_sensor|적외선 장애물 센서]]의 OUT 신호가 ESP32 [[gpio|D33]]으로 직접 들어가므로, VCC는 반드시 [[vcc_3v3|3V3]]에 연결해야 핀이 안전해요.',
          'Since [[obstacle_sensor|IR obstacle sensor]] OUT connects directly to [[gpio|D33]], power VCC from [[vcc_3v3|3V3]] to protect the pin.'
        ),
        fixHint: t('장애물 센서 VCC 선을 VIN 대신 3V3으로 옮겨 주세요.', 'Move obstacle sensor VCC from VIN to 3V3.'),
        affectedComponents: [obs.id],
        affectedPins: ['VIN', '3V3'],
      });
    } else if (vccNet !== v33Net || gndObsNet !== gndNet) {
      diagnostics.push({
        id: `obstacle_missing_power_${obs.id}`,
        severity: 'warn',
        title: t(`${obs.label}의 3.3V 전원 또는 GND 선을 확인해 주세요`, `Check 3.3V power or GND on ${obs.label}`),
        message: t(
          '[[obstacle_sensor|장애물 감지 센서]]가 적외선을 쏘려면 VCC는 [[vcc_3v3|3V3]], GND는 [[gnd|GND]]에 연결되어야 해요.',
          '[[obstacle_sensor|IR obstacle sensor]] needs VCC on [[vcc_3v3|3V3]] and GND on [[gnd|GND]].'
        ),
        fixHint: t('장애물 센서 VCC를 3V3 레일에, GND를 파란색 (-) 레일에 이어 주세요.', 'Connect obstacle sensor VCC to 3V3 and GND to the blue (-) rail.'),
        affectedComponents: [obs.id],
      });
    } else if (outNet !== d33Net) {
      diagnostics.push({
        id: `obstacle_missing_out_${obs.id}`,
        severity: 'warn',
        title: t(`${obs.label} OUT 다리가 D33에 연결되지 않았어요`, `${obs.label} OUT pin is not connected to D33`),
        message: t('코드에서 `OBSTACLE_PIN = 33`으로 장애물 감지 신호(Active LOW)를 읽고 있어요.', 'The code reads the Active-LOW signal on `OBSTACLE_PIN = 33`.'),
        fixHint: t('장애물 센서 가운데 다리(OUT)를 ESP32 D33 핀에 연결해 주세요.', 'Connect obstacle sensor center pin (OUT) to ESP32 D33.'),
        affectedComponents: [obs.id],
        affectedPins: ['D33'],
      });
    } else if (!hasFatalShort) {
      obstacleReady = true;
      obstacleActive = obstacleDetected;
      // Active LOW: detected => 0V (LOW), clear => 3.3V (HIGH)
      pinStates['D33'] = {
        pin: 'D33',
        mode: 'INPUT',
        voltage: obstacleDetected ? 0 : 3.3,
        logic: obstacleDetected ? 'LOW' : 'HIGH',
      };
      const segsIn = physGraph.findPath(pinEp('3V3'), new Set([endpointKey(bbEp(obs.vcc))]));
      const segsOut = physGraph.findPath(bbEp(obs.gnd), targetGndKeys);
      if (segsIn && segsOut) {
        const fullSegs: CurrentPathSegment[] = [
          ...segsIn,
          { kind: 'component', componentId: obs.id, from: bbEp(obs.vcc), to: bbEp(obs.gnd) },
          ...segsOut,
        ];
        activeCurrentPaths.push({
          id: `path_obs_pwr_${obs.id}`,
          label: '3V3 → 적외선 장애물 센서 → GND',
          intensity: 0.45,
          color: '#a855f7',
          nodes: segmentsToNodes(fullSegs),
          segments: fullSegs,
        });
      }
      if (obstacleDetected) {
        const segsSig = physGraph.findPath(bbEp(obs.out), new Set([endpointKey(pinEp('D33'))]));
        if (segsSig && segsSig.length > 0) {
          activeCurrentPaths.push({
            id: `path_obs_sig_${obs.id}`,
            label: '장애물 감지! (OUT = LOW → D33)',
            intensity: 0.85,
            color: '#ef4444',
            nodes: segmentsToNodes(segsSig),
            segments: segsSig,
          });
        }
      }
    }
  }

  // ==========================================================================
  // 2C. DeskMind 5-Stage AI + S1~S6 Sensor Track Execution
  // ==========================================================================

  let desiredAiPwm: number | null = null;
  let desiredBuzzer = false;
  let desiredOled: OledDisplayState | null = null;
  let relayDesiredCh1 = false;
  let relayDesiredCh2 = false;

  // --- Sensor Track S1: 광센서 자동 무드등 ---
  if (input.programMode === 's1_light_nightlamp') {
    const isDark = ldrReady && ambientLight <= 40;
    pinStates['D26'] = {
      pin: 'D26',
      mode: 'OUTPUT',
      voltage: isDark && !hasFatalShort ? 3.3 : 0,
      logic: isDark && !hasFatalShort ? 'HIGH' : 'LOW',
    };
    driverSources.push({
      pin: 'D26',
      voltage: 3.3,
      active: isDark && !hasFatalShort,
      brightnessScale: 1,
    });
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: t(
        `밝기: ${ambientLight}% (ADC ${adcValue ?? 0}) → ${isDark ? '어두움! 무드등 켜짐' : '밝음 · 무드등 꺼짐'}`,
        `Light: ${ambientLight}% (ADC ${adcValue ?? 0}) → ${isDark ? 'Dark! Night-lamp ON' : 'Bright · Night-lamp OFF'}`
      ),
    });
  }

  // --- Sensor Track S2: 적외선 장애물 근접 경보기 (Active LOW!) ---
  if (input.programMode === 's2_obstacle_alarm') {
    const alarmOn = obstacleReady && obstacleActive && !hasFatalShort;
    pinStates['D26'] = {
      pin: 'D26',
      mode: 'OUTPUT',
      voltage: alarmOn ? 3.3 : 0,
      logic: alarmOn ? 'HIGH' : 'LOW',
    };
    driverSources.push({
      pin: 'D26',
      voltage: 3.3,
      active: alarmOn,
      brightnessScale: 1,
    });
    desiredBuzzer = alarmOn;
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: alarmOn
        ? t('⚠ 장애물 감지! (OUT=LOW) → LED + 버저 경보!', '⚠ Obstacle detected! (OUT=LOW) → LED + Buzzer alarm!')
        : t('안전 · 장애물 없음 (OUT=HIGH)', 'Clear · No obstacle (OUT=HIGH)'),
    });
  }

  // --- Sensor Track S3: PIR 현관 자동 센서등 & 웰컴 차임벨 ---
  if (input.programMode === 's3_pir_motion_light') {
    const active = pirReady && pirMotionActive && !hasFatalShort;
    pinStates['D26'] = {
      pin: 'D26',
      mode: 'OUTPUT',
      voltage: active ? 3.3 : 0,
      logic: active ? 'HIGH' : 'LOW',
    };
    driverSources.push({
      pin: 'D26',
      voltage: 3.3,
      active,
      brightnessScale: 1,
    });
    desiredBuzzer = active;
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: active
        ? t('움직임 감지! (PIR=HIGH) → 초록 LED 점등 + 도-미-솔 웰컴 차임!', 'Motion detected! (PIR=HIGH) → Green LED ON + welcome chime!')
        : t('움직임 없음 (PIR=LOW) → 현관등 소등', 'No motion (PIR=LOW) → Light OFF'),
    });
  }

  // --- Sensor Track S4: DHT11 + OLED 실시간 온습도계 대시보드 ---
  if (input.programMode === 's4_dht11_oled_monitor') {
    if (dhtReady) {
      const statusText =
        temperatureC >= 30
          ? 'Warm! Ventilate'
          : temperatureC <= 20
            ? 'Cool & Crisp'
            : 'Comfy Desk';
      const face = temperatureC >= 30 ? '(o_o)!' : temperatureC <= 20 ? '(>_<)' : '(^_^)';
      desiredOled = {
        modelTag: 'DHT11',
        face,
        line1: `${temperatureC.toFixed(1)}C  ${humidityPct}% RH`,
        line2: statusText,
      };
      serialLogs.push({
        timestampMs: input.elapsedMs,
        text: t(
          `온도: ${temperatureC.toFixed(1)}°C | 습도: ${humidityPct}% | 상태: ${statusText}`,
          `Temp: ${temperatureC.toFixed(1)}°C | Humidity: ${humidityPct}% | Status: ${statusText}`
        ),
      });
    } else {
      serialLogs.push({
        timestampMs: input.elapsedMs,
        text: t('읽기 실패: DHT11 배선(3V3/D32/GND)을 확인하세요', 'Read failed: check DHT11 wiring (3V3/D32/GND)'),
      });
    }
  }

  // --- Sensor Track S5: 가변저항 + 4핀 RGB LED 무지개 무드등 ---
  if (input.programMode === 's5_rgb_mood_lamp') {
    if (adcValue !== null && !hasFatalShort) {
      const hue = Math.round((adcValue / 4095) * 359);
      let r = 0;
      let g = 0;
      let b = 0;
      if (hue < 120) {
        r = (119 - hue) / 119;
        g = hue / 119;
      } else if (hue < 240) {
        g = (239 - hue) / 119;
        b = (hue - 120) / 119;
      } else {
        b = (359 - hue) / 119;
        r = (hue - 240) / 119;
      }
      const r255 = Math.round(r * 255);
      const g255 = Math.round(g * 255);
      const b255 = Math.round(b * 255);
      pwmDuty = Math.max(r255, g255, b255);

      pinStates['D25'] = { pin: 'D25', mode: 'PWM', voltage: Number((3.3 * r).toFixed(2)), logic: r255 > 0 ? 'HIGH' : 'LOW', duty: r255 };
      pinStates['D26'] = { pin: 'D26', mode: 'PWM', voltage: Number((3.3 * g).toFixed(2)), logic: g255 > 0 ? 'HIGH' : 'LOW', duty: g255 };
      pinStates['D27'] = { pin: 'D27', mode: 'PWM', voltage: Number((3.3 * b).toFixed(2)), logic: b255 > 0 ? 'HIGH' : 'LOW', duty: b255 };

      driverSources.push({ pin: 'D25', voltage: 3.3, active: r > 0.02, brightnessScale: r });
      driverSources.push({ pin: 'D26', voltage: 3.3, active: g > 0.02, brightnessScale: g });
      driverSources.push({ pin: 'D27', voltage: 3.3, active: b > 0.02, brightnessScale: b });

      serialLogs.push({
        timestampMs: input.elapsedMs,
        text: t(`손잡이:${adcValue} (Hue ${hue}°) → R:${r255} G:${g255} B:${b255}`, `Knob:${adcValue} (Hue ${hue}°) → R:${r255} G:${g255} B:${b255}`),
      });
    }
  }

  // --- Sensor Track S6: 5V 2채널 릴레이 스마트 스위치 (Button on D14 INPUT_PULLUP) ---
  if (input.programMode === 's6_relay_smart_switch') {
    const d14Net = uf.find('esp32:D14');
    const d14NetReleased = ufReleased.find('esp32:D14');
    const d14ToGnd = findResistivePath([{ pin: 'D14', net: d14Net }], gndNet, resistorAdj);
    buttonLogicalPressed = d14ToGnd !== null && d14ToGnd.totalOhms <= 5000 && !hasFatalShort;

    pinStates['D14'] = {
      pin: 'D14',
      mode: 'INPUT_PULLUP',
      voltage: buttonLogicalPressed ? 0 : 3.3,
      logic: buttonLogicalPressed ? 'LOW' : 'HIGH',
    };

    for (const btn of buttons) {
      const [[p1a], [p2a]] = buttonPairs(btn);
      const pair1Net = ufReleased.find(getBreadboardStripId(p1a));
      const pair2Net = ufReleased.find(getBreadboardStripId(p2a));
      const pair1ToD14 = pair1Net === d14NetReleased;
      const pair2ToD14 = pair2Net === d14NetReleased;
      const pair1ToGnd = pair1Net === gndNetReleased;
      const pair2ToGnd = pair2Net === gndNetReleased;

      if ((pair1ToD14 && pair1ToGnd) || (pair2ToD14 && pair2ToGnd)) {
        diagnostics.push({
          id: `button_always_shorted_${btn.id}`,
          severity: 'warn',
        title: t('버튼의 이미 붙어 있는 같은 쪽 다리에 선을 꽂았어요', 'Wires are on the same already-joined side of the button'),
        message: t('[[tact_switch|푸시 버튼]]의 대각선 반대쪽 다리를 써야 누를 때만 릴레이가 켜져요.', 'Use diagonally opposite legs of the [[tact_switch|push button]] so the relay toggles only on press.'),
        fixHint: t('한쪽 선을 대각선 반대쪽 다리 줄로 옮겨 보세요.', 'Move one wire to the diagonally opposite button leg row.'),
        affectedComponents: [btn.id],
        affectedPins: ['D14'],
      });
    } else if ((pair1ToD14 && !pair2ToGnd) || (pair2ToD14 && !pair1ToGnd)) {
      diagnostics.push({
        id: `button_missing_gnd_${btn.id}`,
        severity: 'warn',
        title: t('버튼 반대쪽의 GND(-) 선이 빠져 있어요', 'Missing GND (-) wire on the other side of the button'),
        message: t('D14(`INPUT_PULLUP`) 버튼 반대쪽을 [[gnd|GND]]에 연결해야 눌림을 감지해 릴레이를 켤 수 있어요.', 'Connect the other side of the D14 (`INPUT_PULLUP`) button to [[gnd|GND]] to trigger the relay.'),
        fixHint: t('버튼 대각선 반대쪽 다리 줄에서 GND 레일로 검은 전선을 연결해 주세요.', 'Connect a black wire from the diagonally opposite button leg row to the GND rail.'),
          affectedComponents: [btn.id],
          affectedPins: ['D14'],
        });
      }
    }

    if (buttonLogicalPressed) {
      const btnSegs = physGraph.findPath(pinEp('D14'), targetGndKeys);
      if (btnSegs && btnSegs.length > 0) {
        activeCurrentPaths.push({
          id: 'path_button_d14',
          label: 'D14 (INPUT_PULLUP) → 버튼 → GND (릴레이 작동!)',
          intensity: 0.7,
          color: '#38bdf8',
          nodes: segmentsToNodes(btnSegs),
          segments: btnSegs,
        });
      }
    }

    relayDesiredCh1 = buttonLogicalPressed;
    relayDesiredCh2 = buttonLogicalPressed;
    // Active LOW relay outputs on D26 & D27
    pinStates['D26'] = { pin: 'D26', mode: 'OUTPUT', voltage: relayDesiredCh1 ? 0 : 3.3, logic: relayDesiredCh1 ? 'LOW' : 'HIGH' };
    pinStates['D27'] = { pin: 'D27', mode: 'OUTPUT', voltage: relayDesiredCh2 ? 0 : 3.3, logic: relayDesiredCh2 ? 'LOW' : 'HIGH' };

    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: buttonLogicalPressed
        ? t('딸깍! 릴레이 상태 → CH1:ON (LOW) | CH2:ON (LOW)', 'Click! Relay → CH1:ON (LOW) | CH2:ON (LOW)')
        : t('대기 · 릴레이 상태 → CH1:OFF (HIGH) | CH2:OFF (HIGH)', 'Idle · Relay → CH1:OFF (HIGH) | CH2:OFF (HIGH)'),
    });
  }

  if (input.programMode === '09_ai_wifi_led') {
    const baseDuty = buttonLogicalPressed ? 240 : Math.round(((100 - ambientLight) / 100) * 195 + 40);
    desiredAiPwm = Math.max(0, Math.min(255, baseDuty));
    aiPipeline = {
      activeModel: 'lfm3',
      tev1GatePassed: true,
      lfm3ToolCall: JSON.stringify({
        tool: 'set_led_pwm',
        args: { pin: 26, duty: desiredAiPwm, trigger: buttonLogicalPressed ? 'button_short' : 'wifi_sync' },
      }),
      latencyMs: 175,
    };
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: t(
        `[LFM3 응답] PWM=${desiredAiPwm}/255 (${Math.round((desiredAiPwm / 255) * 100)}%)`,
        `[LFM3 Reply] PWM=${desiredAiPwm}/255 (${Math.round((desiredAiPwm / 255) * 100)}%)`
      ),
    });
  } else if (input.programMode === '10_ai_sensor_router') {
    const effLight = ldrReady ? ambientLight : 50;
    const effTemp = dhtReady ? temperatureC : 24;
    const effMotion = pirReady ? motionDetected : true;
    const tev = evaluateTev1Router(effLight, effTemp, effMotion);

    let duty = 0;
    if (tev.gatePassed) {
      if (tev.intent === 'idle_away') duty = 0;
      else if (tev.intent === 'heat_warn') duty = 225;
      else if (tev.intent === 'dark_boost') duty = Math.min(255, Math.round(145 + (35 - effLight) * 3.1));
      else duty = 55;
    } else {
      duty = 0;
    }

    desiredAiPwm = duty;
    aiPipeline = {
      activeModel: tev.gatePassed ? 'lfm3' : 'tev1',
      tev1Choices: tev.choices,
      tev1GatePassed: tev.gatePassed,
      lfm3ToolCall: tev.gatePassed
        ? JSON.stringify({ tool: 'set_led_pwm', args: { intent: tev.intent, pwm: duty } })
        : JSON.stringify({ gate: 'hold', confidence: tev.topProb, required: TEV1_GATE_THRESHOLD }),
      latencyMs: tev.gatePassed ? 198 : 38,
    };
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: t(
        `[Tev1 ${Math.round(tev.topProb * 100)}%] 밝기:${effLight}% 온도:${effTemp}°C 움직임:${effMotion ? 1 : 0} → PWM:${duty}`,
        `[Tev1 ${Math.round(tev.topProb * 100)}%] Light:${effLight}% Temp:${effTemp}°C Motion:${effMotion ? 1 : 0} → PWM:${duty}`
      ),
    });
  } else if (input.programMode === '11_ai_memory_oled') {
    const effLight = ldrReady ? ambientLight : 50;
    const effTemp = dhtReady ? temperatureC : 24;
    const effMotion = pirReady ? motionDetected : true;
    const tev = evaluateTev1Router(effLight, effTemp, effMotion);

    let duty = 0;
    if (!tev.gatePassed) {
      desiredOled = {
        modelTag: 'TEV1 GATE',
        face: '(-_-)?',
        line1: `Hold (${Math.round(tev.topProb * 100)}%)`,
        line2: 'Wait >= 75% gate',
      };
    } else if (tev.intent === 'idle_away') {
      duty = 0;
      desiredOled = {
        modelTag: 'LFM3 MEM',
        face: '(-_-)zZ',
        line1: 'Away · Sleep Mode',
        line2: 'LED OFF · Saved',
      };
    } else if (tev.intent === 'heat_warn') {
      duty = 230;
      desiredBuzzer = true;
      desiredOled = {
        modelTag: 'LFM3 MEM',
        face: '(o_o)!',
        line1: `Warm ${effTemp}C Alert!`,
        line2: 'Ventilate + Beep',
      };
    } else if (tev.intent === 'dark_boost') {
      duty = Math.min(255, Math.round(155 + (35 - effLight) * 2.8));
      desiredBuzzer = effLight <= 15;
      desiredOled = {
        modelTag: 'LFM3 MEM',
        face: '(^_^)',
        line1: `Dark Boost ${Math.round((duty / 255) * 100)}%`,
        line2: `${effTemp}C · Mem Loop`,
      };
    } else {
      duty = 65;
      desiredOled = {
        modelTag: 'LFM3 MEM',
        face: '(^_^)',
        line1: `Focus OK ${effTemp}C`,
        line2: `Light ${effLight}% · Calm`,
      };
    }

    desiredAiPwm = duty;
    aiPipeline = {
      activeModel: tev.gatePassed ? 'lfm3' : 'tev1',
      tev1Choices: tev.choices,
      tev1GatePassed: tev.gatePassed,
      lfm3ToolCall: tev.gatePassed
        ? JSON.stringify({
            tool: 'set_desk_state',
            args: { pwm: duty, buzzer_ms: desiredBuzzer ? 200 : 0, face: desiredOled.face },
          })
        : JSON.stringify({ gate: 'hold', confidence: tev.topProb, required: TEV1_GATE_THRESHOLD }),
      latencyMs: tev.gatePassed ? 215 : 41,
    };
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: `[${desiredOled.modelTag}] PWM=${duty} BUZ=${desiredBuzzer ? 'ON' : 'OFF'} | ${desiredOled.line1}`,
    });
  } else if (input.programMode === '12_ai_multimodal_gemma') {
    const scenario: VisionScenario = input.visionScenario ?? 'focus';
    if (buttonLogicalPressed && !input.buttonLongPress) {
      desiredAiPwm = 220;
      desiredBuzzer = false;
      desiredOled = {
        modelTag: 'LFM3',
        face: '(^o^)',
        line1: 'Short Press Boost',
        line2: 'LED PWM 220/255',
      };
      aiPipeline = {
        activeModel: 'lfm3',
        tev1GatePassed: true,
        lfm3ToolCall: '{"tool":"set_desk_state","args":{"trigger":"button_short","pwm":220}}',
        latencyMs: 165,
      };
    } else {
      const vis = evaluateGemma4Vision(scenario);
      desiredAiPwm = vis.pwm;
      desiredBuzzer = vis.buzzer;
      desiredOled = vis.oled;
      aiPipeline = {
        activeModel: 'gemma4',
        tev1GatePassed: true,
        lfm3ToolCall: vis.toolJson,
        gemma4VisionNote: vis.note,
        latencyMs: 640,
      };
    }
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: `[${desiredOled.modelTag}] ${desiredOled.line1} — ${desiredOled.line2}`,
    });
  } else if (input.programMode === '13_ai_deskmind_full') {
    const scenario: VisionScenario = input.visionScenario ?? 'focus';
    const effLight = ldrReady ? ambientLight : 50;
    const effTemp = dhtReady ? temperatureC : 24;
    const effMotion = pirReady ? motionDetected : true;
    const tev = evaluateTev1Router(effLight, effTemp, effMotion);

    if (input.buttonLongPress) {
      const vis = evaluateGemma4Vision(scenario);
      desiredAiPwm = vis.pwm;
      desiredBuzzer = vis.buzzer;
      desiredOled = vis.oled;
      aiPipeline = {
        activeModel: 'gemma4',
        tev1Choices: tev.choices,
        tev1GatePassed: true,
        lfm3ToolCall: vis.toolJson,
        gemma4VisionNote: vis.note,
        latencyMs: 680,
      };
    } else if (buttonLogicalPressed) {
      desiredAiPwm = 235;
      desiredBuzzer = false;
      desiredOled = {
        modelTag: 'LFM3',
        face: '(^o^)',
        line1: 'Manual Boost 92%',
        line2: `${effTemp}C · ${effLight}% Lux`,
      };
      aiPipeline = {
        activeModel: 'lfm3',
        tev1Choices: tev.choices,
        tev1GatePassed: true,
        lfm3ToolCall: JSON.stringify({
          tool: 'set_desk_state',
          args: { trigger: 'button_short', pwm: 235, buzzer_ms: 0 },
        }),
        latencyMs: 190,
      };
    } else if (!tev.gatePassed) {
      desiredAiPwm = 0;
      desiredBuzzer = false;
      desiredOled = {
        modelTag: 'TEV1 GATE',
        face: '(-_-)?',
        line1: `Hold (${Math.round(tev.topProb * 100)}%)`,
        line2: 'Below 75% Gate',
      };
      aiPipeline = {
        activeModel: 'tev1',
        tev1Choices: tev.choices,
        tev1GatePassed: false,
        lfm3ToolCall: JSON.stringify({ gate: 'blocked', prob: tev.topProb, min: TEV1_GATE_THRESHOLD }),
        latencyMs: 39,
      };
    } else {
      let duty = 65;
      if (tev.intent === 'idle_away') {
        duty = 0;
        desiredOled = {
          modelTag: 'LFM3',
          face: '(-_-)zZ',
          line1: 'Away · Auto Sleep',
          line2: 'PIR=0 · LED OFF',
        };
      } else if (tev.intent === 'heat_warn') {
        duty = 230;
        desiredBuzzer = true;
        desiredOled = {
          modelTag: 'LFM3',
          face: '(o_o)!',
          line1: `Hot ${effTemp}C Alert!`,
          line2: 'Buzzer + Fan Tip',
        };
      } else if (tev.intent === 'dark_boost') {
        duty = Math.min(255, Math.round(155 + (35 - effLight) * 2.8));
        desiredBuzzer = effLight <= 12;
        desiredOled = {
          modelTag: 'LFM3',
          face: '(^_^)',
          line1: `Auto LED ${Math.round((duty / 255) * 100)}%`,
          line2: `Lux ${effLight}% · ${effTemp}C`,
        };
      } else {
        duty = 70;
        desiredOled = {
          modelTag: 'LFM3',
          face: '(^_^)',
          line1: 'DeskMind Active',
          line2: `${effTemp}C · ${humidityPct}% RH`,
        };
      }
      desiredAiPwm = duty;
      aiPipeline = {
        activeModel: 'lfm3',
        tev1Choices: tev.choices,
        tev1GatePassed: true,
        lfm3ToolCall: JSON.stringify({
          tool: 'set_desk_state',
          args: { intent: tev.intent, pwm: duty, buzzer_ms: desiredBuzzer ? 200 : 0 },
        }),
        latencyMs: 210,
      };
    }
    serialLogs.push({
      timestampMs: input.elapsedMs,
      text: `[${desiredOled.modelTag}] PWM=${desiredAiPwm} BUZ=${desiredBuzzer ? 'ON' : 'OFF'} | ${desiredOled.line1}`,
    });
  }

  // Apply AI-controlled PWM to D26
  if (desiredAiPwm !== null) {
    pwmDuty = desiredAiPwm;
    const dutyRatio = pwmDuty / 255;
    pinStates['D26'] = {
      pin: 'D26',
      mode: 'PWM',
      voltage: Number((3.3 * dutyRatio).toFixed(2)),
      logic: pwmDuty > 0 ? 'HIGH' : 'LOW',
      duty: pwmDuty,
    };
    driverSources.push({
      pin: 'D26',
      voltage: 3.3,
      active: dutyRatio > 0.02 && !hasFatalShort,
      brightnessScale: dutyRatio,
    });
  }

  // Apply OLED display output only when OLED is electrically wired!
  if (desiredOled && oledReady && !hasFatalShort) {
    oledDisplay = desiredOled;
  }

  // Apply Buzzer electrical verification & current path (D25 -> Buzzer -> GND)
  for (const buz of buzzers) {
    const posNet = uf.find(getBreadboardStripId(buz.pos));
    const negNet = uf.find(getBreadboardStripId(buz.neg));
    const d25Net = uf.find('esp32:D25');

    if (posNet === negNet) {
      diagnostics.push({
        id: `buzzer_same_strip_${buz.id}`,
        severity: 'warn',
        title: t(`${buz.label} 두 다리가 같은 줄에 꽂혀 있어요`, `Both pins of ${buz.label} are in the same row`),
        message: t('버저의 (+) 다리와 (-) 다리가 같은 줄에 꽂히면 소리가 나지 않아요. 서로 다른 번호 줄에 꽂아 주세요.', 'If (+) and (-) share the same row, current bypasses the buzzer. Place them in different rows.'),
        fixHint: t('버저를 90° 회전하거나 다른 번호 줄에 꽂아 주세요.', 'Rotate the buzzer 90° or move one pin to another row.'),
        affectedComponents: [buz.id],
      });
      continue;
    }

    const wiredToD25 = posNet === d25Net && negNet === gndNet;
    if (!wiredToD25 && (isAiMode || isSensorMode)) {
      diagnostics.push({
        id: `buzzer_missing_wire_${buz.id}`,
        severity: 'warn',
        title: t(`${buz.label} 배선(D25 ↔ GND)을 확인해 주세요`, `Check ${buz.label} wiring (D25 ↔ GND)`),
        message: t('버저가 울리려면 (+) 다리는 `D25`, (-) 다리는 [[gnd|GND]]에 연결되어야 해요.', 'The buzzer needs (+) on `D25` and (-) on [[gnd|GND]].'),
        fixHint: t('버저 (+)를 D25에, (-)를 파란색 (-) 레일에 연결해 주세요.', 'Connect buzzer (+) to D25 and (-) to the blue (-) rail.'),
        affectedComponents: [buz.id],
        affectedPins: ['D25'],
      });
    } else if (wiredToD25 && desiredBuzzer && !hasFatalShort) {
      buzzerActive = true;
      pinStates['D25'] = { pin: 'D25', mode: 'OUTPUT', voltage: 3.3, logic: 'HIGH' };
      const segsIn = physGraph.findPath(pinEp('D25'), new Set([endpointKey(bbEp(buz.pos))]));
      const segsOut = physGraph.findPath(bbEp(buz.neg), targetGndKeys);
      if (segsIn && segsOut) {
        const fullSegs: CurrentPathSegment[] = [
          ...segsIn,
          { kind: 'component', componentId: buz.id, from: bbEp(buz.pos), to: bbEp(buz.neg) },
          ...segsOut,
        ];
        activeCurrentPaths.push({
          id: `path_buzzer_${buz.id}`,
          label: 'D25 → 피에조 버저(+) → (-) → GND (알림음!)',
          intensity: 0.9,
          color: '#10b981',
          nodes: segmentsToNodes(fullSegs),
          segments: fullSegs,
        });
      }
    } else if (wiredToD25) {
      pinStates['D25'] = { pin: 'D25', mode: 'OUTPUT', voltage: 0, logic: 'LOW' };
    }
  }

  // --- Mode: custom without button -> drive D26 HIGH so beginner LED tests light right up ---
  if (input.programMode === 'custom' && buttons.length === 0) {
    const d26Used = wires.some(
      (w) =>
        (w.from.kind === 'esp32' && w.from.pin === 'D26') ||
        (w.to.kind === 'esp32' && w.to.pin === 'D26')
    );
    if (d26Used) {
      pinStates['D26'] = {
        pin: 'D26',
        mode: 'OUTPUT',
        voltage: hasFatalShort ? 0 : 3.3,
        logic: hasFatalShort ? 'LOW' : 'HIGH',
      };
      driverSources.push({
        pin: 'D26',
        voltage: 3.3,
        active: !hasFatalShort,
        brightnessScale: 1,
      });
    }
  }

  for (const src of driverSources) {
    if (POWER_PINS.has(src.pin)) continue;
    const srcNet = uf.find(`esp32:${src.pin}`);
    if (srcNet === gndNet) {
      hasFatalShort = true;
      diagnostics.push({
        id: `short_gpio_gnd_${src.pin}`,
        severity: 'error',
        title: t(`위험! ${src.pin} 출력 핀이 GND에 바로 연결되었어요`, `Danger! Output pin ${src.pin} is shorted directly to GND`),
        message: t(
          `[[output|출력 핀]](${src.pin})에서 전기가 나올 때 부하([[led_polarity|LED]]나 [[resistance|저항]]) 없이 바로 [[gnd|GND]]에 닿으면 과전류가 흘러 핀이 손상될 수 있어요.`,
          `Shorting [[output|output pin]] ${src.pin} directly to [[gnd|GND]] without a load or [[resistance|resistor]] can burn out the GPIO pin.`
        ),
        fixHint: t(`${src.pin}과 GND 사이에 LED와 220Ω 저항을 거쳐 연결해 주세요.`, `Insert an LED and 220Ω resistor in series between ${src.pin} and GND.`),
        affectedPins: [src.pin, 'GND1', 'GND2'],
      });
    }
  }

  // ==========================================================================
  // 3. LED Polarity, Resistor Protection & Current Path Analysis
  // ==========================================================================

  const allDriverStartPins = driverSources.map((d) => ({
    pin: d.pin,
    net: uf.find(`esp32:${d.pin}`),
  }));

  const inputOnlyPinNets = Array.from(INPUT_ONLY_PINS).map((pin) => ({
    pin,
    net: uf.find(`esp32:${pin}`),
  }));

  for (const led of leds) {
    const anodeStrip = getBreadboardStripId(led.anode);
    const cathodeStrip = getBreadboardStripId(led.cathode);
    const anodeNet = uf.find(anodeStrip);
    const cathodeNet = uf.find(cathodeStrip);

    if (anodeStrip === cathodeStrip) {
      const sameHorizontalRow = !isRailCol(led.anode.col);
      diagnostics.push({
        id: `led_same_strip_${led.id}`,
        severity: 'warn',
        title: sameHorizontalRow
          ? t(`${led.label}의 두 다리가 같은 가로줄(${led.anode.row}번 줄)에 꽂혀 있어요`, `Both legs of ${led.label} are in the same row (Row ${led.anode.row})`)
          : t(`${led.label}의 두 다리가 같은 세로 전원 레일에 꽂혀 있어요`, `Both legs of ${led.label} are on the same power rail`),
        message: sameHorizontalRow
          ? t(
              `[[led_polarity|LED]] 두 다리가 같은 가로줄(${led.anode.row}번 줄)에 꽂혀 있어 전기가 LED를 지나지 않고 [[breadboard_strip|아래 금속판]]으로 바로 빠져나가요! LED를 90° 회전해 서로 다른 줄에 꽂아 보세요.`,
              `Both [[led_polarity|LED]] legs are in Row ${led.anode.row}, so current bypasses the LED through the [[breadboard_strip|internal metal strip]]. Rotate the LED 90° across different rows.`
            )
          : t(
              '[[led_polarity|LED]] 두 다리가 같은 [[power_rail|전원 레일]]에 꽂혀 있어 전기가 LED를 지나지 않고 금속 레일로 바로 빠져나가요!',
              'Both [[led_polarity|LED]] legs are on the same [[power_rail|power rail]], shorting them together.'
            ),
        fixHint: sameHorizontalRow
          ? t('부품 이동·배치 트레이에서 90° 회전(R)을 눌러 긴 다리(+)와 짧은 다리(-)가 서로 다른 번호 줄에 꽂히도록 바꿔 보세요.', 'Press R (Rotate 90°) so anode (+) and cathode (-) sit in different rows.')
          : t('LED를 가운데 일반 구멍(A~E 또는 F~J)의 서로 다른 번호 줄로 옮겨 꽂아 주세요.', 'Move the LED into two different main-grid rows (A–E or F–J).'),
        affectedComponents: [led.id],
      });
      continue;
    }

    if (anodeNet === cathodeNet) {
      diagnostics.push({
        id: `led_same_strip_${led.id}`,
        severity: 'warn',
        title: t(`${led.label}의 두 다리가 전선으로 서로 이어져 있어요`, `Both legs of ${led.label} are shorted together`),
        message: t(
          '[[led_polarity|LED]]의 긴 다리(+)와 짧은 다리(-)가 같은 전기 줄로 이어져 있어 전기가 LED를 지나지 않고 우회해서 불이 안 켜져요.',
          'The [[led_polarity|LED]] anode (+) and cathode (-) are wired to the same net, bypassing the LED.'
        ),
        fixHint: t('LED의 긴 다리(+)와 짧은 다리(-)가 서로 다른 줄에 분리되도록 배선을 확인해 주세요.', 'Separate the anode (+) and cathode (-) onto different nets.'),
        affectedComponents: [led.id],
      });
      continue;
    }

    const inputOnlyHit = findResistivePath(inputOnlyPinNets, anodeNet, resistorAdj, cathodeNet);
    if (inputOnlyHit) {
      diagnostics.push({
        id: `led_on_input_only_${led.id}`,
        severity: 'warn',
        title: t(`${inputOnlyHit.sourcePin} 핀은 입력 전용이라 LED를 켤 수 없어요`, `${inputOnlyHit.sourcePin} is input-only and cannot drive an LED`),
        message: t(
          '[[input_only_pin|GPIO 34~39(VP, VN, D34, D35)]] 핀은 센서 값을 읽기만 할 수 있고 전기를 내보내는 [[output|출력]] 기능이 없어요.',
          '[[input_only_pin|GPIO 34–39 (VP, VN, D34, D35)]] are input-only and cannot act as [[output|OUTPUT]] pins.'
        ),
        fixHint: t('LED 연결선을 D26, D25, D32 같은 출력 가능한 안전 핀으로 옮겨 주세요.', 'Move the LED wire to an output-capable pin like D26, D25, or D32.'),
        affectedComponents: [led.id],
        affectedPins: [inputOnlyHit.sourcePin],
      });
    }

    const fwdToAnode = findResistivePath(allDriverStartPins, anodeNet, resistorAdj, cathodeNet);
    const fwdCathodeToGnd = findResistivePath(
      [{ pin: 'GND2', net: cathodeNet }],
      gndNet,
      resistorAdj,
      anodeNet
    );

    if (fwdToAnode && fwdCathodeToGnd) {
      const driver = driverSources.find((d) => d.pin === fwdToAnode.sourcePin)!;
      const totalOhms = fwdToAnode.totalOhms + fwdCathodeToGnd.totalOhms;
      const hasResistor = totalOhms >= MIN_SAFE_LED_RESISTANCE;

      if (!hasResistor) {
        diagnostics.push({
          id: `led_no_resistor_${led.id}`,
          severity: 'error',
          title: t('위험! 저항 없이 LED를 바로 연결했어요 (과전류 · 소손 주의)', 'Danger! LED wired without a resistor (Overcurrent!)'),
          message: t(
            '[[led_polarity|LED]]는 전류를 스스로 제한하지 못해요. [[resistance|220Ω 저항]](브레이크) 없이 바로 연결하면 허용치보다 훨씬 큰 [[current|전류]]가 쏟아져 들어가 LED가 순식간에 타 버리거나 ESP32 핀이 고장 날 수 있어요.',
            'An [[led_polarity|LED]] cannot limit its own current. Without a [[resistance|220Ω resistor]] (the brake), excessive [[current|current]] can burn out the LED or damage the ESP32 pin.'
          ),
          fixHint: t(
            'LED의 짧은 다리(-)와 GND 사이에 220Ω 저항(빨강·빨강·검정·검정·갈색)을 꼭 끼워 주세요.',
            'Insert a 220Ω resistor in series between the LED cathode (-) and GND.'
          ),
          affectedComponents: [led.id],
          affectedPins: [driver.pin],
        });
      }

      if (driver.active && !hasFatalShort) {
        let brightness = driver.brightnessScale;
        if (hasResistor) {
          const effVolts = Math.max(0, driver.voltage - LED_FORWARD_VOLTAGE);
          const currentMa = (effVolts / totalOhms) * 1000;
          const currentFactor = Math.min(1, Math.max(0.18, currentMa / 5.5));
          brightness = Math.min(1, brightness * currentFactor);
        } else {
          ledOvercurrent[led.id] = true;
          brightness = 1.0;
        }

        ledBrightness[led.id] = Number(brightness.toFixed(3));

        const segsBefore = buildPhysicalSegments(
          pinEp(driver.pin),
          bbEp(led.anode),
          fwdToAnode.resistors,
          physGraph
        );

        const lastAfterRes =
          fwdCathodeToGnd.resistors.length > 0
            ? bbEp(fwdCathodeToGnd.resistors[fwdCathodeToGnd.resistors.length - 1].toHole)
            : bbEp(led.cathode);
        const segsToGndOnly = physGraph.findPath(lastAfterRes, targetGndKeys) ?? [];
        const reachedGndEp =
          segsToGndOnly.length > 0 ? segsToGndOnly[segsToGndOnly.length - 1].to : pinEp('GND2');

        const segsAfter = buildPhysicalSegments(
          bbEp(led.cathode),
          reachedGndEp,
          fwdCathodeToGnd.resistors,
          physGraph
        );

        const fullSegments: CurrentPathSegment[] = [
          ...segsBefore,
          {
            kind: 'component',
            componentId: led.id,
            from: bbEp(led.anode),
            to: bbEp(led.cathode),
          },
          ...segsAfter,
        ];

        if (fullSegments.length > 0) {
          activeCurrentPaths.push({
            id: `path_led_${led.id}`,
            label: hasResistor
              ? `${driver.pin} → ${led.label}(+) → ${led.label}(-) → 저항(${totalOhms}Ω) → GND`
              : `위험! ${driver.pin} → ${led.label}(+) → ${led.label}(-) → GND (저항 없음!)`,
            intensity: hasResistor ? Math.max(0.25, brightness) : 1.0,
            color: hasResistor ? '#f59e0b' : '#ef4444',
            isOvercurrent: !hasResistor,
            nodes: segmentsToNodes(fullSegments),
            segments: fullSegments,
          });
        }
      }
      continue;
    }

    const revToCathode = findResistivePath(allDriverStartPins, cathodeNet, resistorAdj, anodeNet);
    const revAnodeToGnd = findResistivePath(
      [{ pin: 'GND2', net: anodeNet }],
      gndNet,
      resistorAdj,
      cathodeNet
    );

    if (revToCathode && revAnodeToGnd) {
      ledBrightness[led.id] = 0;
      diagnostics.push({
        id: `led_reversed_${led.id}`,
        severity: 'warn',
        title: t(`${led.label} 다리가 거꾸로 꽂혀 있어요 (극성 반대)`, `${led.label} is plugged in backwards (Reversed Polarity)`),
        message: t(
          '[[led_polarity|LED]]는 전기가 긴 다리(+)에서 짧은 다리(-)로만 흐르는 일방통행 부품이에요. 지금처럼 반대로 꽂혀 있으면 전기가 막혀서 불이 켜지지 않아요. (3.3V에서는 반대로 꽂아도 부품이 타지 않으니 안심하세요!)',
          'An [[led_polarity|LED]] is a one-way valve: current flows only from the long leg (+) to the short leg (-). Reversed polarity blocks current, so it stays off (harmless at 3.3V!).'
        ),
        fixHint: t(
          'LED를 뽑아서 긴 다리(+)가 전원/신호(3V3 또는 D26) 쪽으로, 짧은 다리(-)가 220Ω 저항과 GND 쪽으로 가도록 180도 돌려 꽂아 보세요.',
          'Rotate the LED 180° so the long anode (+) faces 3V3/D26 and the short cathode (-) faces the 220Ω resistor and GND.'
        ),
        affectedComponents: [led.id],
      });
      continue;
    }

    if (!fwdToAnode && !revToCathode) {
      diagnostics.push({
        id: `led_open_source_${led.id}`,
        severity: 'warn',
        title: t(`${led.label}가 ESP32 출력 핀(또는 전원)과 연결되지 않았어요`, `${led.label} is not connected to an ESP32 power/output pin`),
        message: t(
          '전기가 들어오는 길(+)이 끊어져 있어요. [[led_polarity|LED의 긴 다리(+)]]가 ESP32의 3V3이나 D26 같은 핀과 같은 브레드보드 줄에 이어져 있는지 확인해 주세요.',
          'The (+) supply path is open. Check that the [[led_polarity|LED anode (+)]] connects to 3V3 or D26.'
        ),
        fixHint: t('ESP32 3V3 또는 D26 핀에서 LED 긴 다리(+)가 꽂힌 가로 줄로 점퍼선을 연결해 주세요.', 'Connect ESP32 3V3 or D26 to the LED anode (+) row.'),
        affectedComponents: [led.id],
      });
    } else if (!fwdCathodeToGnd && !revAnodeToGnd) {
      diagnostics.push({
        id: `led_open_gnd_${led.id}`,
        severity: 'warn',
        title: t(`${led.label}의 전기 출구(GND)가 끊어져 있어요`, `${led.label} has no return path to GND`),
        message: t(
          '전기는 [[gnd|GND(-)]]까지 한 바퀴 돌아야 흐를 수 있어요. 지금 LED 짧은 다리(-) 쪽이 220Ω 저항을 거쳐 GND로 이어지지 않아서 불이 켜지지 않아요.',
          'Current must complete a full loop back to [[gnd|GND (-)]]. The LED cathode (-) is not reaching GND through the 220Ω resistor.'
        ),
        fixHint: t('LED 짧은 다리(-) → 220Ω 저항 → 파란색 (-) 레일 → ESP32 GND 순으로 이어 주세요.', 'Wire LED cathode (-) → 220Ω resistor → blue (-) rail → ESP32 GND.'),
        affectedComponents: [led.id],
      });
    }
  }

  // ==========================================================================
  // 3B. RGB LED (4-pin Common Cathode) & 5V 2-Channel Relay Evaluation
  // ==========================================================================

  for (const rgb of rgbLeds) {
    const commonNet = uf.find(getBreadboardStripId(rgb.common));
    const rNet = uf.find(getBreadboardStripId(rgb.r));
    const gNet = uf.find(getBreadboardStripId(rgb.g));
    const bNet = uf.find(getBreadboardStripId(rgb.b));
    const commonConnected = commonNet === gndNet;

    if (!commonConnected) {
      diagnostics.push({
        id: `rgb_missing_common_gnd_${rgb.id}`,
        severity: 'warn',
        title: t(`${rgb.label}의 공통 음극(-) 가장 긴 다리가 GND에 연결되지 않았어요`, `${rgb.label} common cathode (-) longest leg is not wired to GND`),
        message: t(
          '4핀 [[rgb_led|RGB LED]]는 가장 긴 다리(공통 -)를 [[gnd|GND]]에 연결해야 R·G·B 3가지 빛이 켜져요.',
          'A 4-pin common-cathode [[rgb_led|RGB LED]] needs its longest leg connected to [[gnd|GND]].'
        ),
        fixHint: t('RGB LED의 두 번째(가장 긴) 다리 줄에서 파란색 (-) 레일로 검은 전선을 연결해 주세요.', 'Connect the longest (2nd) pin row of the RGB LED to the blue (-) GND rail.'),
        affectedComponents: [rgb.id],
      });
      rgbColors[rgb.id] = { r: 0, g: 0, b: 0 };
      continue;
    }

    const evalChannel = (
      chan: 'r' | 'g' | 'b',
      chanHole: BreadboardHole,
      chanNet: string,
      colorHex: string,
      chanName: string
    ): number => {
      if (chanNet === commonNet) {
        diagnostics.push({
          id: `rgb_same_strip_${rgb.id}_${chan}`,
          severity: 'warn',
          title: t(`${rgb.label}의 ${chanName} 다리가 공통(-) 다리와 같은 줄에 꽂혀 있어요`, `${rgb.label} ${chanName} leg shares a row with common (-)`),
          message: t('같은 가로줄에 꽂히면 전기가 LED를 거치지 않고 우회해 버려요.', 'Sharing a row shorts the channel directly to GND.'),
          fixHint: t('RGB LED 다리가 서로 다른 번호 줄에 꽂히도록 확인해 주세요.', 'Make sure each RGB LED pin sits in its own row.'),
          affectedComponents: [rgb.id],
        });
        return 0;
      }
      const reach = findResistivePath(allDriverStartPins, chanNet, resistorAdj, commonNet);
      if (!reach) return 0;
      const driver = driverSources.find((d) => d.pin === reach.sourcePin)!;
      if (reach.totalOhms < MIN_SAFE_LED_RESISTANCE) {
        diagnostics.push({
          id: `rgb_no_resistor_${rgb.id}_${chan}`,
          severity: 'error',
          title: t(`위험! RGB LED의 ${chanName} 다리에 220Ω 저항이 빠져 있어요`, `Danger! Missing 220Ω resistor on RGB ${chanName} channel`),
          message: t(
            '[[rgb_led|RGB LED]] 안에는 작은 LED 3개가 들어 있어서 R·G·B 다리마다 [[resistance|220Ω 저항]]을 1개씩 꼭 끼워야 타지 않아요.',
            'An [[rgb_led|RGB LED]] contains 3 separate LEDs — each R/G/B leg needs its own [[resistance|220Ω resistor]].'
          ),
          fixHint: t(`${chanName} 다리와 ESP32 핀 사이에 220Ω 저항을 직렬로 끼워 주세요.`, `Insert a 220Ω resistor in series between the ${chanName} leg and its ESP32 pin.`),
          affectedComponents: [rgb.id],
          affectedPins: [driver.pin],
        });
      }
      if (!driver.active || hasFatalShort) return 0;
      const brightness = Number(Math.min(1, Math.max(0, driver.brightnessScale)).toFixed(3));
      const segsBefore = buildPhysicalSegments(
        pinEp(driver.pin),
        bbEp(chanHole),
        reach.resistors,
        physGraph
      );
      const segsAfter = physGraph.findPath(bbEp(rgb.common), targetGndKeys) ?? [];
      const fullSegs: CurrentPathSegment[] = [
        ...segsBefore,
        { kind: 'component', componentId: rgb.id, from: bbEp(chanHole), to: bbEp(rgb.common) },
        ...segsAfter,
      ];
      if (fullSegs.length > 0 && brightness > 0.05) {
        activeCurrentPaths.push({
          id: `path_rgb_${rgb.id}_${chan}`,
          label: `${driver.pin} → 220Ω → RGB(${chanName}) → GND`,
          intensity: Math.max(0.25, brightness),
          color: colorHex,
          isOvercurrent: reach.totalOhms < MIN_SAFE_LED_RESISTANCE,
          nodes: segmentsToNodes(fullSegs),
          segments: fullSegs,
        });
      }
      return brightness;
    };

    const rVal = evalChannel('r', rgb.r, rNet, '#ef4444', t('빨강 R', 'Red R'));
    const gVal = evalChannel('g', rgb.g, gNet, '#22c55e', t('초록 G', 'Green G'));
    const bVal = evalChannel('b', rgb.b, bNet, '#3b82f6', t('파랑 B', 'Blue B'));
    rgbColors[rgb.id] = { r: rVal, g: gVal, b: bVal };
  }

  for (const rel of relays) {
    const vccNet = uf.find(getBreadboardStripId(rel.vcc));
    const in1Net = uf.find(getBreadboardStripId(rel.in1));
    const in2Net = uf.find(getBreadboardStripId(rel.in2));
    const gndRelNet = uf.find(getBreadboardStripId(rel.gnd));
    const d26Net = uf.find('esp32:D26');
    const d27NetRel = uf.find('esp32:D27');

    if (vccNet === v33Net) {
      diagnostics.push({
        id: `relay_needs_5v_vin_${rel.id}`,
        severity: 'warn',
        title: t('5V 릴레이 모듈은 VIN(5V) 전원이 필요해요', '5V Relay module requires VIN (5V) power'),
        message: t(
          '[[relay|5V 2채널 릴레이]] 안쪽 전자석 코일은 5V 힘으로 스위치를 당겨요. 3.3V(3V3)에서는 힘이 부족해 "딸깍" 소리가 안 날 수 있으니 VCC를 [[vin|VIN(5V)]]에 꽂아 주세요!',
          'The [[relay|5V 2-channel relay]] coils need 5V to click reliably. Move VCC from 3V3 to [[vin|VIN (5V)]].'
        ),
        fixHint: t('릴레이 VCC 선을 3V3 대신 ESP32 VIN(5V) 핀으로 옮겨 주세요.', 'Move relay VCC wire from 3V3 to ESP32 VIN (5V).'),
        affectedComponents: [rel.id],
        affectedPins: ['VIN', '3V3'],
      });
      relayStates[rel.id] = { ch1: false, ch2: false };
    } else if (vccNet !== vinNet || gndRelNet !== gndNet) {
      diagnostics.push({
        id: `relay_missing_power_${rel.id}`,
        severity: 'warn',
        title: t(`${rel.label}의 5V(VIN) 전원 또는 GND 선을 확인해 주세요`, `Check 5V (VIN) power or GND on ${rel.label}`),
        message: t('[[relay|5V 릴레이]]가 작동하려면 VCC는 [[vin|VIN(5V)]], GND는 [[gnd|GND]]에 연결되어야 해요.', '[[relay|5V Relay]] needs VCC on [[vin|VIN (5V)]] and GND on [[gnd|GND]].'),
        fixHint: t('릴레이 VCC를 ESP32 VIN에, GND를 파란색 (-) 레일에 연결해 주세요.', 'Connect relay VCC to ESP32 VIN and GND to the blue (-) rail.'),
        affectedComponents: [rel.id],
        affectedPins: ['VIN'],
      });
      relayStates[rel.id] = { ch1: false, ch2: false };
    } else {
      const in1Connected = in1Net === d26Net;
      const in2Connected = in2Net === d27NetRel;
      if (!in1Connected && !in2Connected) {
        diagnostics.push({
          id: `relay_missing_signal_${rel.id}`,
          severity: 'warn',
          title: t(`${rel.label}의 제어 선(IN1=D26, IN2=D27)을 연결해 주세요`, `Connect control wires (IN1=D26, IN2=D27) on ${rel.label}`),
          message: t('ESP32가 릴레이를 켜고 끄려면 IN1은 `D26`, IN2는 `D27` 핀에 연결되어야 해요.', 'Connect IN1 to `D26` and IN2 to `D27` so ESP32 can switch the relays.'),
          fixHint: t('릴레이 IN1을 D26에, IN2를 D27에 연결해 주세요.', 'Connect relay IN1 to D26 and IN2 to D27.'),
          affectedComponents: [rel.id],
          affectedPins: ['D26', 'D27'],
        });
      }
      const ch1 = in1Connected && relayDesiredCh1 && !hasFatalShort;
      const ch2 = in2Connected && relayDesiredCh2 && !hasFatalShort;
      relayStates[rel.id] = { ch1, ch2 };

      const segsIn = physGraph.findPath(pinEp('VIN'), new Set([endpointKey(bbEp(rel.vcc))]));
      const segsOut = physGraph.findPath(bbEp(rel.gnd), targetGndKeys);
      if (segsIn && segsOut && !hasFatalShort) {
        const fullSegs: CurrentPathSegment[] = [
          ...segsIn,
          { kind: 'component', componentId: rel.id, from: bbEp(rel.vcc), to: bbEp(rel.gnd) },
          ...segsOut,
        ];
        activeCurrentPaths.push({
          id: `path_relay_pwr_${rel.id}`,
          label: ch1 || ch2 ? 'VIN(5V) → 릴레이 전자석 코일(딸깍 ON!) → GND' : 'VIN(5V) → 릴레이 대기 전원 → GND',
          intensity: ch1 || ch2 ? 0.9 : 0.35,
          color: ch1 || ch2 ? '#f97316' : '#a855f7',
          nodes: segmentsToNodes(fullSegs),
          segments: fullSegs,
        });
      }
    }
  }

  // ==========================================================================
  // 4. Overall Health Banner Summary
  // ==========================================================================

  let health: DiagnosticSeverity = 'ok';
  if (diagnostics.some((d) => d.severity === 'error')) {
    health = 'error';
  } else if (diagnostics.some((d) => d.severity === 'warn')) {
    health = 'warn';
  }

  let healthSummary = t('안전! 회로 배선이 정상이에요', 'Safe! Circuit wiring looks good');
  if (health === 'error') {
    const firstErr = diagnostics.find((d) => d.severity === 'error')!;
    healthSummary = firstErr.title;
  } else if (health === 'warn') {
    const firstWarn = diagnostics.find((d) => d.severity === 'warn')!;
    healthSummary = t(`확인 필요: ${firstWarn.title}`, `Check: ${firstWarn.title}`);
  } else {
    if (input.programMode === '00_blink') {
      healthSummary = t('안전! 보드 내장 파란 LED(GPIO 2)가 0.5초마다 깜빡이고 있어요', 'Safe! Built-in blue LED (GPIO 2) blinks every 0.5s');
    } else if (input.programMode === '01_led_always_on') {
      healthSummary = t('안전! 3.3V 전원이 LED와 220Ω 저항을 거쳐 GND로 계속 흐르고 있어요', 'Safe! 3.3V flows steadily through LED & 220Ω resistor to GND');
    } else if (input.programMode === '02_led_output_blink') {
      const isHigh = pinStates['D26']?.logic === 'HIGH';
      healthSummary = isHigh
        ? t('안전! D26이 HIGH(3.3V)를 내보내 외부 LED가 켜졌어요', 'Safe! D26 outputs HIGH (3.3V) — external LED is ON')
        : t('안전! D26이 LOW(0V)로 잠겨 외부 LED가 꺼졌어요', 'Safe! D26 outputs LOW (0V) — external LED is OFF');
    } else if (input.programMode === '03_input_floating') {
      healthSummary =
        floatingReadLogic === 'HIGH'
          ? t('안정! D27 선 끝이 3.3V에 닿아 1(HIGH)로 딱 고정되었어요', 'Stable! D27 touches 3.3V — locked at 1 (HIGH)')
          : t('안정! D27 선 끝이 GND(0V)에 닿아 0(LOW)으로 딱 고정되었어요', 'Stable! D27 touches GND (0V) — locked at 0 (LOW)');
    } else if (input.programMode === '04_input_pullup') {
      healthSummary = buttonLogicalPressed
        ? t('안전! 버튼이 눌려 D27이 GND와 닿았어요 → 0 (LOW) 감지!', 'Safe! Button pressed: D27 connects to GND → 0 (LOW)!')
        : t('안전! 내부 위쪽 용수철(INPUT_PULLUP) 덕분에 평소 1 (HIGH)로 안정적이에요', 'Safe! Internal pull-up keeps D27 steady at 1 (HIGH)');
    } else if (input.programMode === '05_input_pulldown') {
      healthSummary = buttonLogicalPressed
        ? t('안전! 버튼이 눌려 3V3 전기가 D27로 들어왔어요 → 1 (HIGH) 감지!', 'Safe! Button pressed: 3V3 reaches D27 → 1 (HIGH)!')
        : t('안전! 내부 아래쪽 용수철(INPUT_PULLDOWN) 덕분에 평소 0 (LOW)로 안정적이에요', 'Safe! Internal pull-down keeps D27 steady at 0 (LOW)');
    } else if (input.programMode === '06_button_led') {
      healthSummary = buttonLogicalPressed
        ? t('안전! 버튼이 눌려 D26 → LED → 220Ω 저항 → GND로 전류가 흐르고 있어요', 'Safe! Button pressed: current flows D26 → LED → 220Ω → GND')
        : t('안전! 배선이 정상이에요 — 버튼을 꾹 눌러 LED를 켜 보세요', 'Safe! Wiring OK — hold the button to light the LED');
    } else if (input.programMode === '07_potentiometer') {
      healthSummary =
        adcValue !== null
          ? t(`안전! 가변저항 값을 읽고 있어요 (${adcValue} / 4095 · ${adcMilliVolts}mV)`, `Safe! Reading potentiometer (${adcValue} / 4095 · ${adcMilliVolts}mV)`)
          : t('안전! 가변저항 손잡이를 돌려 보세요', 'Safe! Turn the potentiometer knob');
    } else if (input.programMode === '08_pwm_fade') {
      healthSummary = t(
        `안전! PWM으로 LED 밝기를 부드럽게 조절 중이에요 (${Math.round(((pwmDuty ?? 0) / 255) * 100)}%)`,
        `Safe! Smoothly fading LED via PWM (${Math.round(((pwmDuty ?? 0) / 255) * 100)}%)`
      );
    } else if (input.programMode === 's1_light_nightlamp') {
      healthSummary =
        ambientLight <= 40
          ? t(`안전! 주변이 어두워(${ambientLight}%) 노란 무드등이 자동으로 켜졌어요`, `Safe! Dark (${ambientLight}%) — night-lamp auto ON`)
          : t(`안전! 주변이 밝아(${ambientLight}%) 노란 무드등이 대기 중이에요`, `Safe! Bright (${ambientLight}%) — night-lamp standby`);
    } else if (input.programMode === 's2_obstacle_alarm') {
      healthSummary = obstacleActive
        ? t('안전! 장애물 감지(OUT=LOW) → 빨간 LED + 액티브 버저 경보 작동!', 'Safe! Obstacle detected (OUT=LOW) → LED + Buzzer alarm!')
        : t('안전! 장애물 없음(OUT=HIGH) — 아래 [장애물 감지] 버튼을 눌러 테스트해 보세요', 'Safe! Clear (OUT=HIGH) — click [Obstacle] below to test');
    } else if (input.programMode === 's3_pir_motion_light') {
      healthSummary = pirMotionActive
        ? t('안전! PIR 움직임 감지 → 초록 현관등 점등 + 도-미-솔 웰컴 차임!', 'Safe! PIR motion detected → Green LED + welcome chime!')
        : t('안전! PIR 대기 중 — [움직임]을 켜면 현관등과 차임벨이 작동해요', 'Safe! PIR idle — toggle [Motion] below to trigger');
    } else if (input.programMode === 's4_dht11_oled_monitor') {
      healthSummary = oledDisplay
        ? t(`안전! DHT11 → OLED 실시간 표시 중 (${oledDisplay.line1})`, `Safe! DHT11 → OLED live (${oledDisplay.line1})`)
        : t('안전! DHT11 온습도 센서 읽기 정상', 'Safe! DHT11 readings OK');
    } else if (input.programMode === 's5_rgb_mood_lamp') {
      const c = Object.values(rgbColors)[0];
      healthSummary = c
        ? t(
            `안전! RGB 무지개 무드등 작동 중 (R:${Math.round(c.r * 255)} G:${Math.round(c.g * 255)} B:${Math.round(c.b * 255)})`,
            `Safe! RGB rainbow lamp active (R:${Math.round(c.r * 255)} G:${Math.round(c.g * 255)} B:${Math.round(c.b * 255)})`
          )
        : t('안전! 가변저항 손잡이를 돌려 RGB 색상을 바꿔 보세요', 'Safe! Turn the knob to sweep RGB colors');
    } else if (input.programMode === 's6_relay_smart_switch') {
      const rState = Object.values(relayStates)[0];
      healthSummary =
        rState?.ch1 || rState?.ch2
          ? t('안전! 딸깍! 5V 릴레이 CH1/CH2 전자석 스위치가 켜졌어요 (220V 연결 금지)', 'Safe! Click! 5V Relay CH1/CH2 ON (Never wire AC mains)')
          : t('안전! 5V 릴레이 대기 중 — 버튼을 눌러 딸깍 토글해 보세요', 'Safe! 5V Relay standby — press button to click ON');
    } else if (input.programMode === '09_ai_wifi_led') {
      healthSummary = t(
        `안전! Wi-Fi → LFM3가 LED 밝기를 ${Math.round(((pwmDuty ?? 0) / 255) * 100)}%로 제어 중이에요`,
        `Safe! Wi-Fi → LFM3 driving LED at ${Math.round(((pwmDuty ?? 0) / 255) * 100)}%`
      );
    } else if (input.programMode === '10_ai_sensor_router') {
      healthSummary = aiPipeline?.tev1GatePassed
        ? t(`안전! Tev1 75% 게이트 통과 → LFM3가 LED PWM ${pwmDuty ?? 0} 적용`, `Safe! Tev1 75% gate passed → LFM3 sets LED PWM ${pwmDuty ?? 0}`)
        : t('안전! Tev1 안전 게이트 대기 중 (확신도 75% 미만이라 AI 오작동 방지)', 'Safe! Tev1 safety gate holding (<75% confidence)');
    } else if (input.programMode === '11_ai_memory_oled') {
      healthSummary = oledDisplay
        ? t(`안전! LFM3 장기기억 루프 실행 중 — OLED: "${oledDisplay.line1}"`, `Safe! LFM3 memory loop active — OLED: "${oledDisplay.line1}"`)
        : t('안전! LFM3 장기기억 루프 실행 중', 'Safe! LFM3 memory loop active');
    } else if (input.programMode === '12_ai_multimodal_gemma') {
      healthSummary =
        aiPipeline?.activeModel === 'gemma4'
          ? t(`안전! Gemma 4 웹캠 비전 해석 완료 — OLED: "${oledDisplay?.line1 ?? ''}"`, `Safe! Gemma 4 vision complete — OLED: "${oledDisplay?.line1 ?? ''}"`)
          : t('안전! LFM3 버튼 즉시 제어 동작 중', 'Safe! LFM3 instant button control active');
    } else if (input.programMode === '13_ai_deskmind_full') {
      const mLabel =
        aiPipeline?.activeModel === 'gemma4'
          ? t('Gemma 4 비전', 'Gemma 4 Vision')
          : aiPipeline?.activeModel === 'tev1'
            ? t('Tev1 안전 게이트 대기', 'Tev1 Gate Hold')
            : t('Tev1 → LFM3 제어', 'Tev1 → LFM3 Control');
      healthSummary = t(`안전! DeskMind 3-두뇌 풀 파이프라인 가동 중 (${mLabel})`, `Safe! DeskMind 3-Brain Pipeline active (${mLabel})`);
    } else if (activeCurrentPaths.length > 0) {
      healthSummary = t('안전! 전기가 정상적으로 흐르고 있어요', 'Safe! Current is flowing normally');
    } else if (hasButtonWiredToD27) {
      healthSummary = t('안전! 버튼을 누르면 회로가 닫혀 전류가 흐릅니다', 'Safe! Press the button to close the circuit');
    }
  }

  if (diagnostics.length === 0) {
    diagnostics.push({
      id: 'circuit_ok',
      severity: 'ok',
      title: t('회로 상태 정상', 'Circuit Status OK'),
      message: t(
        '[[short_circuit|합선]]이나 [[resistance|저항]] 누락 없이 안전하게 연결되어 있어요. 보드와 부품 모두 안전합니다!',
        'No [[short_circuit|short circuits]] or missing [[resistance|resistors]] detected. Board and components are safe!'
      ),
    });
  }

  return {
    health,
    healthSummary,
    builtinLedBrightness,
    powerLedOn: !hasFatalShort,
    ledBrightness,
    ledOvercurrent,
    activeCurrentPaths,
    diagnostics,
    serialLogs,
    adcValue,
    adcMilliVolts,
    pwmDuty,
    buttonLogicalPressed,
    floatingReadLogic,
    pinStates,
    activeStripIds: collectActiveStrips(activeCurrentPaths),
    buzzerActive,
    pirMotionActive,
    obstacleActive,
    rgbColors,
    relayStates,
    oledDisplay,
    aiPipeline,
  };
}

// ============================================================================
// Stateful Serial Monitor Session Helper (for smooth live UI logs)
// ============================================================================

export class CircuitSimulationSession {
  private logs: SerialLogEntry[] = [];
  private lastMode: ProgramMode | null = null;
  private lastBlinkHigh: boolean | null = null;
  private lastExternalBlinkHigh: boolean | null = null;
  private lastButtonPressed: boolean | null = null;
  private lastAlwaysOnLogMs = -3000;
  private lastFloatingLogMs = -1000;
  private lastAdcLogMs = -1000;
  private lastPwmLogMs = -1000;
  private lastAiSignature = '';
  private readonly maxLogs = 30;

  reset(mode: ProgramMode): void {
    this.logs = [];
    this.lastMode = mode;
    this.lastBlinkHigh = null;
    this.lastExternalBlinkHigh = null;
    this.lastButtonPressed = null;
    this.lastAlwaysOnLogMs = -3000;
    this.lastFloatingLogMs = -1000;
    this.lastAdcLogMs = -1000;
    this.lastPwmLogMs = -1000;
    this.lastAiSignature = '';

    if (mode === '00_blink') {
      this.pushLog(0, t('ESP32 시작!', 'ESP32 Started!'));
    } else if (mode === '01_led_always_on') {
      this.pushLog(0, t('01. LED 상시 점등 실습 시작! (3V3 → LED → 220Ω → GND)', '01. Always-On LED started! (3V3 → LED → 220Ω → GND)'));
    } else if (mode === '02_led_output_blink') {
      this.pushLog(0, t('02. D26 OUTPUT으로 외부 LED 깜빡이기 시작!', '02. Blinking external LED on D26 OUTPUT!'));
    } else if (mode === '03_input_floating') {
      this.pushLog(0, t('03. INPUT 플로팅 체험 시작! (허공 / 3.3V / GND 비교)', '03. INPUT Floating demo started! (Air / 3.3V / GND)'));
    } else if (mode === '04_input_pullup') {
      this.pushLog(0, t('04. INPUT_PULLUP 버튼 읽기 시작! (안 누름=1 HIGH, 누름=0 LOW)', '04. INPUT_PULLUP button started! (Idle=1 HIGH, Pressed=0 LOW)'));
    } else if (mode === '05_input_pulldown') {
      this.pushLog(0, t('05. INPUT_PULLDOWN 버튼 읽기 시작! (안 누름=0 LOW, 누름=1 HIGH)', '05. INPUT_PULLDOWN button started! (Idle=0 LOW, Pressed=1 HIGH)'));
    } else if (mode === '06_button_led') {
      this.pushLog(0, t('06. 버튼으로 LED 켜기 시작! (115200 baud)', '06. Button-Controlled LED started! (115200 baud)'));
    } else if (mode === '07_potentiometer') {
      this.pushLog(0, t('07. 가변저항 아날로그 읽기 시작! (12비트: 0~4095)', '07. Potentiometer ADC reading started! (12-bit: 0–4095)'));
    } else if (mode === '08_pwm_fade') {
      this.pushLog(0, t('08. PWM LED 숨쉬기 밝기 조절 시작! (5000Hz, 0~255)', '08. PWM LED Breathing started! (5000Hz, 0–255)'));
    } else if (mode === 's1_light_nightlamp') {
      this.pushLog(0, t('S1. 광센서 자동 무드등 시작! (밝기 40% 이하일 때 점등)', 'S1. LDR Auto Night-Lamp started! (Turns ON <= 40% light)'));
    } else if (mode === 's2_obstacle_alarm') {
      this.pushLog(0, t('S2. 적외선 장애물 경보기 시작! (감지 시 OUT = LOW)', 'S2. IR Obstacle Alarm started! (Detected -> OUT = LOW)'));
    } else if (mode === 's3_pir_motion_light') {
      this.pushLog(0, t('S3. PIR 현관 자동 센서등 시작! (PIR 전원 = VIN 5V 확인)', 'S3. PIR Motion Light started! (Verify PIR VCC = VIN 5V)'));
    } else if (mode === 's4_dht11_oled_monitor') {
      this.pushLog(0, t('S4. DHT11 + OLED 실시간 온습도계 시작!', 'S4. DHT11 + OLED Live Monitor started!'));
    } else if (mode === 's5_rgb_mood_lamp') {
      this.pushLog(0, t('S5. RGB 무지개 무드등 시작! 가변저항을 돌려 색을 바꿔 보세요.', 'S5. RGB Rainbow Lamp started! Turn the knob to shift colors.'));
    } else if (mode === 's6_relay_smart_switch') {
      this.pushLog(0, t('S6. 5V 2채널 릴레이 스마트 스위치 시작! (220V 연결 절대 금지)', 'S6. 5V 2-Ch Relay Switch started! (Never connect AC mains)'));
    } else if (mode === '09_ai_wifi_led') {
      this.pushLog(0, t('09. DeskMind Wi-Fi 연결 완료! → llama.cpp LFM3 대기', '09. DeskMind Wi-Fi connected! -> Waiting for llama.cpp LFM3'));
    } else if (mode === '10_ai_sensor_router') {
      this.pushLog(0, t('10. 3종 센서(LDR·DHT11·PIR) + Tev1 75% 라우터 시작!', '10. 3 Sensors (LDR/DHT11/PIR) + Tev1 75% Router started!'));
    } else if (mode === '11_ai_memory_oled') {
      this.pushLog(0, t('11. OLED(I2C 0x3C) + 버저 + LFM3 장기기억 루프 시작!', '11. OLED (I2C 0x3C) + Buzzer + LFM3 Memory Loop started!'));
    } else if (mode === '12_ai_multimodal_gemma') {
      this.pushLog(0, t('12. Gemma 4 멀티모달 비전 대기 중 (버튼 길게 누름 / 장면 선택)', '12. Gemma 4 Multimodal Vision ready (Long press / choose scene)'));
    } else if (mode === '13_ai_deskmind_full') {
      this.pushLog(0, t('13. DeskMind 3-두뇌 풀 파이프라인 온라인 (Tev1 + LFM3 + Gemma4)', '13. DeskMind 3-Brain Full Pipeline Online (Tev1 + LFM3 + Gemma4)'));
    }
  }

  private pushLog(timestampMs: number, text: string): void {
    this.logs.push({ timestampMs: Math.round(timestampMs), text });
    if (this.logs.length > this.maxLogs) {
      this.logs.splice(0, this.logs.length - this.maxLogs);
    }
  }

  step(
    components: CircuitComponent[],
    wires: WireDef[],
    input: SimulationInput
  ): SimulationState {
    if (this.lastMode !== input.programMode) {
      this.reset(input.programMode);
    }

    const state = simulateCircuit(components, wires, input);

    if (input.programMode === '00_blink') {
      const isHigh = state.builtinLedBrightness > 0.5;
      if (this.lastBlinkHigh !== isHigh) {
        this.lastBlinkHigh = isHigh;
        this.pushLog(input.elapsedMs, isHigh ? t('LED 켜짐', 'LED ON') : t('LED 꺼짐', 'LED OFF'));
      }
    } else if (input.programMode === '01_led_always_on') {
      if (input.elapsedMs - this.lastAlwaysOnLogMs >= 2600) {
        this.lastAlwaysOnLogMs = input.elapsedMs;
        const anyLit = Object.values(state.ledBrightness).some((v) => v > 0.05);
        this.pushLog(
          input.elapsedMs,
          anyLit
            ? t('3.3V 전원이 LED와 220옴 저항을 거쳐 GND로 흐르는 중...', '3.3V flowing through LED and 220Ω resistor to GND...')
            : t('LED가 꺼져 있어요 — 다리 방향(+/-)이나 배선을 확인해 보세요', 'LED is OFF — check polarity (+/-) or wiring')
        );
      }
    } else if (input.programMode === '02_led_output_blink') {
      const isHigh = state.pinStates['D26']?.logic === 'HIGH';
      if (this.lastExternalBlinkHigh !== isHigh) {
        this.lastExternalBlinkHigh = isHigh;
        this.pushLog(
          input.elapsedMs,
          isHigh ? t('D26 = HIGH (3.3V) → LED 켜짐', 'D26 = HIGH (3.3V) → LED ON') : t('D26 = LOW  (0V)   → LED 꺼짐', 'D26 = LOW  (0V)   → LED OFF')
        );
      }
    } else if (input.programMode === '03_input_floating') {
      if (input.elapsedMs - this.lastFloatingLogMs >= 280) {
        this.lastFloatingLogMs = input.elapsedMs;
        const isHigh = state.floatingReadLogic === 'HIGH';
        const suffix = state.pinStates['D27']?.logic === 'FLOATING' ? t('  [플로팅!]', '  [FLOATING!]') : t('  [안정]', '  [STABLE]');
        this.pushLog(
          input.elapsedMs,
          t(`D27 읽은 값: ${isHigh ? '1 (HIGH)' : '0 (LOW)'}${suffix}`, `D27 read: ${isHigh ? '1 (HIGH)' : '0 (LOW)'}${suffix}`)
        );
      }
    } else if (input.programMode === '04_input_pullup') {
      if (this.lastButtonPressed !== state.buttonLogicalPressed) {
        this.lastButtonPressed = state.buttonLogicalPressed;
        this.pushLog(
          input.elapsedMs,
          state.buttonLogicalPressed
            ? t('D27 값: 0 (LOW)  → 버튼 눌림!', 'D27: 0 (LOW)  → Button PRESSED!')
            : t('D27 값: 1 (HIGH) → 버튼 뗌 (평소 상태)', 'D27: 1 (HIGH) → Button Released (Idle)')
        );
      }
    } else if (input.programMode === '05_input_pulldown') {
      if (this.lastButtonPressed !== state.buttonLogicalPressed) {
        this.lastButtonPressed = state.buttonLogicalPressed;
        this.pushLog(
          input.elapsedMs,
          state.buttonLogicalPressed
            ? t('D27 값: 1 (HIGH) → 버튼 눌림!', 'D27: 1 (HIGH) → Button PRESSED!')
            : t('D27 값: 0 (LOW)  → 버튼 뗌 (평소 상태)', 'D27: 0 (LOW)  → Button Released (Idle)')
        );
      }
    } else if (input.programMode === '06_button_led') {
      if (this.lastButtonPressed === null) {
        this.lastButtonPressed = state.buttonLogicalPressed;
      } else if (this.lastButtonPressed !== state.buttonLogicalPressed) {
        this.lastButtonPressed = state.buttonLogicalPressed;
        this.pushLog(
          input.elapsedMs,
          state.buttonLogicalPressed ? t('버튼 눌림 → LED 켜짐', 'Button Pressed → LED ON') : t('버튼 뗌 → LED 꺼짐', 'Button Released → LED OFF')
        );
      }
    } else if (input.programMode === '07_potentiometer') {
      if (state.adcValue !== null && input.elapsedMs - this.lastAdcLogMs >= 450) {
        this.lastAdcLogMs = input.elapsedMs;
        this.pushLog(
          input.elapsedMs,
          t(`값:${state.adcValue}\t전압(mV):${state.adcMilliVolts ?? 0}`, `ADC:${state.adcValue}\tmV:${state.adcMilliVolts ?? 0}`)
        );
      }
    } else if (input.programMode === '08_pwm_fade') {
      if (state.pwmDuty !== null && input.elapsedMs - this.lastPwmLogMs >= 600) {
        this.lastPwmLogMs = input.elapsedMs;
        this.pushLog(
          input.elapsedMs,
          t(
            `ledcWrite(26, ${state.pwmDuty})  // 밝기 ${Math.round((state.pwmDuty / 255) * 100)}%`,
            `ledcWrite(26, ${state.pwmDuty})  // brightness ${Math.round((state.pwmDuty / 255) * 100)}%`
          )
        );
      }
    } else if (AI_MODES.has(input.programMode) || SENSOR_MODES.has(input.programMode)) {
      const latestText = state.serialLogs[state.serialLogs.length - 1]?.text ?? '';
      if (latestText && latestText !== this.lastAiSignature) {
        this.lastAiSignature = latestText;
        this.pushLog(input.elapsedMs, latestText);
      }
    }

    return {
      ...state,
      serialLogs: [...this.logs],
    };
  }
}
