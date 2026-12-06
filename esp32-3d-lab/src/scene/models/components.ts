import * as THREE from 'three';
import {
  endpointKey,
  type ActiveCurrentPath,
  type BreadboardHole,
  type ButtonComponent,
  type BuzzerComponent,
  type CircuitComponent,
  type Dht11Component,
  type Endpoint,
  type InspectTarget,
  type LdrComponent,
  type LedColor,
  type LedComponent,
  type ObstacleSensorComponent,
  type OledComponent,
  type OledDisplayState,
  type PirComponent,
  type PotentiometerComponent,
  type RelayChannelState,
  type RelayComponent,
  type ResistorComponent,
  type RgbColorState,
  type RgbLedComponent,
  type SimulationState,
  type ThemeMode,
  type WireColor,
  type WireDef,
} from '../../types/circuit';
import { t } from '../../i18n/lang';

const WIRE_COLOR_HEX: Record<WireColor, number> = {
  red: 0xd7382b,
  black: 0x24272b,
  yellow: 0xe6b525,
  green: 0x2b9a54,
  blue: 0x2e71d4,
  orange: 0xec7e24,
  purple: 0x8654d8,
  white: 0xe8ecea,
};

const LED_PALETTE: Record<LedColor, { body: number; emissive: number; glow: number }> = {
  red: { body: 0xd82c26, emissive: 0xff3b2a, glow: 0xff4c38 },
  yellow: { body: 0xe2b118, emissive: 0xffd02e, glow: 0xffda4c },
  green: { body: 0x20a452, emissive: 0x2ee870, glow: 0x45f286 },
  blue: { body: 0x2270e0, emissive: 0x3b94ff, glow: 0x5aa6ff },
};

const RESISTOR_DIGIT_COLORS = [
  '#1A1A1A', // 0 black
  '#7A4322', // 1 brown
  '#D22D25', // 2 red
  '#EC7D1C', // 3 orange
  '#EBC523', // 4 yellow
  '#279647', // 5 green
  '#2668C8', // 6 blue
  '#7D44B8', // 7 violet
  '#7A8085', // 8 gray
  '#F2F4F2', // 9 white
];

function compute5BandColors(ohms: number): string[] {
  const safeOhms = Math.max(1, Math.round(ohms));
  // Express safeOhms as d1 d2 d3 * 10^mult (for >= 100 ohm; for <100 handle gracefully)
  if (safeOhms < 100) {
    const s = String(safeOhms).padStart(2, '0');
    const d1 = Number(s[0]);
    const d2 = Number(s[1]);
    return [
      RESISTOR_DIGIT_COLORS[d1],
      RESISTOR_DIGIT_COLORS[d2],
      RESISTOR_DIGIT_COLORS[0],
      '#C89E38', // gold (x0.1)
      '#7A4322', // brown 1%
    ];
  }
  const str = String(safeOhms);
  const d1 = Number(str[0]);
  const d2 = Number(str[1]);
  const d3 = Number(str[2]);
  const mult = Math.max(0, Math.min(7, str.length - 3));
  return [
    RESISTOR_DIGIT_COLORS[d1],
    RESISTOR_DIGIT_COLORS[d2],
    RESISTOR_DIGIT_COLORS[d3],
    RESISTOR_DIGIT_COLORS[mult],
    '#7A4322', // brown 1% metal film tolerance
  ];
}

function makeGlowSprite(color: number, size: number): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.58)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    color,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0,
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(size, size, 1);
  return s;
}

function makeMicroBadgeSprite(text: string, bg: string, fg: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.font = '700 28px "JetBrains Mono", "IBM Plex Sans KR", sans-serif';
  const w = Math.min(120, Math.max(46, ctx.measureText(text).width + 20));
  const h = 42;
  const x = (c.width - w) / 2;
  const y = (c.height - h) / 2;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 1);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(4.1, 2.05, 1);
  s.renderOrder = 22;
  return s;
}

function makeSmokePuffSprite(): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(65, 62, 60, 0.72)');
  g.addColorStop(0.55, 'rgba(95, 90, 88, 0.35)');
  g.addColorStop(1, 'rgba(95, 90, 88, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  return new THREE.Sprite(mat);
}

function createResistorTexture(ohms: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;

  // Classic sky-blue 1% metal film resistor body
  const g = ctx.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#5FA7D8');
  g.addColorStop(0.5, '#4A93C6');
  g.addColorStop(1, '#3B7EB0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);

  // 5 accurate color bands along cylinder height (mapped along V or U depending on rotation)
  // Note: CylinderGeometry maps U around circumference, V along length (top=1, bottom=0)
  // So horizontal stripes across the canvas (varying Y) wrap cleanly as rings around the cylinder!
  const bands = compute5BandColors(ohms);
  const bandPositions = [0.16, 0.30, 0.44, 0.58, 0.80];
  const bandHeight = 6;
  bands.forEach((color, i) => {
    const y = Math.round(bandPositions[i] * c.height - bandHeight / 2);
    ctx.fillStyle = color;
    ctx.fillRect(0, y, c.width, bandHeight);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface LedVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  domeMat: THREE.MeshPhysicalMaterial;
  coreMat: THREE.MeshStandardMaterial;
  glowSprite: THREE.Sprite;
  sparkSprite: THREE.Sprite;
  light: THREE.PointLight;
  smokePuffs: Array<{ sprite: THREE.Sprite; phase: number; driftX: number; driftZ: number }>;
  palette: { body: number; emissive: number; glow: number };
  brightness: number;
  overcurrent: boolean;
  labelSprites: THREE.Sprite[];
}

interface ButtonVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  capGroup: THREE.Group;
  capRestY: number;
  pressed: boolean;
  currentOffset: number;
  bodyMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
}

interface PotVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  knobGroup: THREE.Group;
  baseRotationY: number;
  targetAngle01: number;
  currentAngle01: number;
  bodyMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
}

interface ResistorVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
}

interface LdrVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
}

interface Dht11Visual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  labelSprite: THREE.Sprite;
}

interface PirVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  domeMat: THREE.MeshStandardMaterial;
  statusLedMat: THREE.MeshStandardMaterial;
  statusGlow: THREE.Sprite;
  motionActive: boolean;
  labelSprite: THREE.Sprite;
}

interface BuzzerVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  soundOrigin: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  waveRings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }>;
  active: boolean;
  labelSprite: THREE.Sprite;
}

interface OledVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  screenCanvas: HTMLCanvasElement;
  screenCtx: CanvasRenderingContext2D;
  screenTexture: THREE.CanvasTexture;
  screenMat: THREE.MeshStandardMaterial;
  lastRenderSig: string;
  labelSprite: THREE.Sprite;
}

interface ObstacleVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  detectLedMat: THREE.MeshStandardMaterial;
  detectGlow: THREE.Sprite;
  irRings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }>;
  active: boolean;
  labelSprite: THREE.Sprite;
}

interface RgbLedVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  domeMat: THREE.MeshPhysicalMaterial;
  coreMat: THREE.MeshStandardMaterial;
  glowSprite: THREE.Sprite;
  light: THREE.PointLight;
  targetColor: RgbColorState;
  currentColor: RgbColorState;
  labelSprites: THREE.Sprite[];
}

interface RelayVisual {
  id: string;
  group: THREE.Group;
  centerWorld: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  ch1CubeMat: THREE.MeshStandardMaterial;
  ch2CubeMat: THREE.MeshStandardMaterial;
  ch1LedMat: THREE.MeshStandardMaterial;
  ch2LedMat: THREE.MeshStandardMaterial;
  ch1Glow: THREE.Sprite;
  ch2Glow: THREE.Sprite;
  state: RelayChannelState;
  labelSprite: THREE.Sprite;
}

interface WireVisual {
  def: WireDef;
  mesh: THREE.Mesh;
  sleeves: THREE.Mesh[];
  mat: THREE.MeshStandardMaterial;
  curve: THREE.CatmullRomCurve3;
  tubeCurve: THREE.CatmullRomCurve3;
  startWorld: THREE.Vector3;
  endWorld: THREE.Vector3;
  dupontHeight: number;
  fromKey: string;
  toKey: string;
  baseHex: number;
}

interface FlowParticle {
  pathId: string;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  curve: THREE.Curve<THREE.Vector3>;
  curveLen: number;
  t: number;
  speed: number;
  isOvercurrent: boolean;
}

export interface EndpointResolver {
  resolveEndpoint(ep: Endpoint): THREE.Vector3;
  resolveStripPoint(hole: BreadboardHole): THREE.Vector3;
}

export interface ComponentPreviewState {
  /** Previewed component specification with target coordinates / orientation */
  component: CircuitComponent;
  /** True for valid placement (emerald/brass ghost), false for out-of-bounds or collision (red warning ghost) */
  valid: boolean;
  /** Original component ID when moving an existing component (dims original & draws move guide) */
  sourceComponentId?: string;
  /** Optional floating label shown above the ghost (e.g. "D12 ~ D14 (미리보기)") */
  label?: string;
}

export interface WirePreviewState {
  /** Previewed wire definition (from -> to, color) */
  wire: WireDef;
  /** True for valid distinct endpoints (green/gold ghost), false for same endpoint/invalid (red warning) */
  valid: boolean;
  /** Original wire ID when relocating an existing wire (dims original wire to 0.25 opacity) */
  sourceWireId?: string;
  /** Optional floating label shown above the wire arch */
  label?: string;
}

export function getComponentHoles(comp: CircuitComponent): BreadboardHole[] {
  switch (comp.type) {
    case 'led':
      return [comp.anode, comp.cathode];
    case 'resistor':
      return [comp.pinA, comp.pinB];
    case 'button':
      return [comp.topLeft, comp.topRight, comp.bottomLeft, comp.bottomRight];
    case 'potentiometer':
      return [comp.leftPin, comp.wiperPin, comp.rightPin];
    case 'ldr':
      return [comp.vcc, comp.sig, comp.gnd];
    case 'dht11':
      return [comp.vcc, comp.data, comp.gnd];
    case 'pir':
      return [comp.vcc, comp.out, comp.gnd];
    case 'buzzer':
      return [comp.pos, comp.neg];
    case 'oled':
      return [comp.gnd, comp.vcc, comp.scl, comp.sda];
    case 'obstacle':
      return [comp.vcc, comp.out, comp.gnd];
    case 'rgb_led':
      return [comp.r, comp.common, comp.g, comp.b];
    case 'relay':
      return [comp.vcc, comp.in1, comp.in2, comp.gnd];
  }
}

function createRelayCubeTexture(channelLabel: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1B78D0';
  ctx.fillRect(0, 0, 160, 128);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 152, 120);

  ctx.fillStyle = '#EAF6FF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(channelLabel, 80, 34);
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText('SRD-05VDC', 80, 66);
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillStyle = '#CBE6FF';
  ctx.fillText('5V · 10A', 80, 96);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLdrDiscTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F1E2C8';
  ctx.fillRect(0, 0, 128, 128);

  // Outer ceramic rim
  ctx.strokeStyle = '#C8A882';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.stroke();

  // Iconic orange-brown wavy CdS zigzag photoresistor track
  ctx.strokeStyle = '#C74F1D';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const y = 24 + i * 16;
    const xL = 22 + (i === 0 || i === 5 ? 14 : 0);
    const xR = 106 - (i === 0 || i === 5 ? 14 : 0);
    if (i === 0) ctx.moveTo(xL, y);
    else ctx.lineTo(i % 2 === 1 ? xR : xL, y);
    ctx.lineTo(i % 2 === 1 ? xL : xR, y);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDht11GridTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#2F9CE8';
  ctx.fillRect(0, 0, 128, 160);

  // Subtle plastic border frame
  ctx.strokeStyle = '#62B8F4';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 120, 152);

  // Iconic 4x5 vented sensor grid
  const cols = 4;
  const rows = 5;
  const padX = 16;
  const padY = 18;
  const cellW = (128 - padX * 2) / cols;
  const cellH = (120 - padY) / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const rx = padX + col * cellW + 4;
      const ry = padY + r * cellH + 4;
      ctx.fillStyle = '#0F2A42';
      ctx.fillRect(rx, ry, cellW - 8, cellH - 8);
      ctx.strokeStyle = '#1D6FA8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, cellW - 8, cellH - 8);
    }
  }

  ctx.fillStyle = '#E6F4FF';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DHT11', 64, 144);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBuzzerTopTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#1C1F23';
  ctx.fillRect(0, 0, 128, 128);

  // Rim bevel ring
  ctx.strokeStyle = '#363C42';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.stroke();

  // Center acoustic sound hole with metallic piezo diaphragm glimpse
  ctx.fillStyle = '#090A0C';
  ctx.beginPath();
  ctx.arc(64, 64, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#B8A068';
  ctx.beginPath();
  ctx.arc(64, 64, 9, 0, Math.PI * 2);
  ctx.fill();

  // Crisp "+" polarity engraving near top (+Z / pos side)
  ctx.fillStyle = '#E6ECEA';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+', 64, 24);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawOledScreenCanvas(
  ctx: CanvasRenderingContext2D,
  display: OledDisplayState | null,
  powered: boolean,
): void {
  const W = 256;
  const H = 128;

  // Deep glassy black OLED substrate
  ctx.fillStyle = '#070B10';
  ctx.fillRect(0, 0, W, H);

  if (!powered || !display) {
    // Subtle dark pixel-off bezel sheen
    ctx.strokeStyle = 'rgba(70, 95, 115, 0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.fillStyle = 'rgba(110, 140, 160, 0.35)';
    ctx.font = '600 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('OLED STANDBY', W / 2, H / 2);
    return;
  }

  // Classic 0.96" dual-color SSD1306 top amber/yellow header zone (0..30px)
  ctx.fillStyle = 'rgba(255, 204, 51, 0.12)';
  ctx.fillRect(0, 0, W, 30);
  ctx.strokeStyle = 'rgba(255, 204, 51, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, 30);
  ctx.lineTo(W - 4, 30);
  ctx.stroke();

  // Model tag in top yellow band
  ctx.fillStyle = '#FFD24D';
  ctx.font = '700 15px "JetBrains Mono", "IBM Plex Sans KR", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const tagText = display.modelTag.length > 20 ? `${display.modelTag.slice(0, 19)}…` : display.modelTag;
  ctx.fillText(tagText, 10, 15);

  // Small active I2C dot on top right
  ctx.fillStyle = '#4CE6FF';
  ctx.beginPath();
  ctx.arc(W - 14, 15, 4, 0, Math.PI * 2);
  ctx.fill();

  // Expressive pixel face in bright cyan/white
  ctx.fillStyle = '#6CF3FF';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(display.face || '(^‿^)', W / 2, 56);

  // Line 1 (bright white)
  ctx.fillStyle = '#F0FAFF';
  ctx.font = '700 16px "IBM Plex Sans KR", "JetBrains Mono", sans-serif';
  const l1 = display.line1.length > 22 ? `${display.line1.slice(0, 21)}…` : display.line1;
  ctx.fillText(l1, W / 2, 88);

  // Line 2 (soft cyan)
  ctx.fillStyle = '#8BEBFF';
  ctx.font = '500 13.5px "IBM Plex Sans KR", "JetBrains Mono", sans-serif';
  const l2 = display.line2.length > 26 ? `${display.line2.slice(0, 25)}…` : display.line2;
  ctx.fillText(l2, W / 2, 111);

  // Subtle CRT/OLED pixel scanline overlay for crisp authenticity
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }
}

interface SavedMatState {
  transparent: boolean;
  opacity: number;
  depthWrite: boolean;
}

function makePreviewLabelSprite(text: string, valid: boolean, dark: boolean): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 72;
  const ctx = c.getContext('2d')!;
  ctx.font = '700 24px "IBM Plex Sans KR", "JetBrains Mono", sans-serif';
  const w = Math.min(372, Math.max(120, ctx.measureText(text).width + 32));
  const h = 48;
  const x = (c.width - w) / 2;
  const y = (c.height - h) / 2;

  ctx.fillStyle = valid
    ? dark
      ? 'rgba(16, 36, 26, 0.94)'
      : 'rgba(244, 252, 247, 0.96)'
    : dark
      ? 'rgba(48, 16, 16, 0.95)'
      : 'rgba(254, 242, 242, 0.96)';
  ctx.strokeStyle = valid ? (dark ? '#3DBE7E' : '#1F8A57') : '#EF4444';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = valid
    ? dark
      ? '#C6F6D5'
      : '#115E3B'
    : dark
      ? '#FCA5A5'
      : '#B91C1C';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(19, 3.6, 1);
  s.renderOrder = 25;
  return s;
}

export class CircuitComponentsLayer {
  public readonly group = new THREE.Group();
  public readonly hitTargets: THREE.Object3D[] = [];

  private readonly resolver: EndpointResolver;
  private readonly componentsGroup = new THREE.Group();
  private readonly wiresGroup = new THREE.Group();
  private readonly flowGroup = new THREE.Group();
  private readonly previewGroup = new THREE.Group();
  private readonly selectionFxGroup = new THREE.Group();
  private readonly ghostPreviewGroup = new THREE.Group();
  private readonly wireGhostGroup = new THREE.Group();

  private readonly leds = new Map<string, LedVisual>();
  private readonly buttons = new Map<string, ButtonVisual>();
  private readonly pots = new Map<string, PotVisual>();
  private readonly resistors = new Map<string, ResistorVisual>();
  private readonly ldrs = new Map<string, LdrVisual>();
  private readonly dht11s = new Map<string, Dht11Visual>();
  private readonly pirs = new Map<string, PirVisual>();
  private readonly buzzers = new Map<string, BuzzerVisual>();
  private readonly oleds = new Map<string, OledVisual>();
  private readonly obstacles = new Map<string, ObstacleVisual>();
  private readonly rgbLeds = new Map<string, RgbLedVisual>();
  private readonly relays = new Map<string, RelayVisual>();
  private readonly wires = new Map<string, WireVisual>();
  private readonly componentCenters = new Map<string, THREE.Vector3>();
  private readonly componentGroups = new Map<string, THREE.Group>();
  private readonly componentMeshes = new Map<string, THREE.Mesh[]>();

  private circuitDisposables: Array<{ dispose: () => void }> = [];
  private flowDisposables: Array<{ dispose: () => void }> = [];
  private selectionFxDisposables: Array<{ dispose: () => void }> = [];
  private ghostDisposables: Array<{ dispose: () => void }> = [];
  private wireGhostDisposables: Array<{ dispose: () => void }> = [];
  private dimmedSourceMats = new Map<THREE.Material, SavedMatState>();
  private dimmedSourceWireMats = new Map<THREE.Material, SavedMatState>();
  private activePreviewState: ComponentPreviewState | null = null;
  private activeWirePreviewState: WirePreviewState | null = null;
  private activeWireEnd: { wireId: string; end: 'from' | 'to' } | null = null;
  private selectionPulseObjects: THREE.Object3D[] = [];
  private ghostPulseObjects: THREE.Object3D[] = [];
  private wireGhostPulseObjects: THREE.Object3D[] = [];
  private flowParticles: FlowParticle[] = [];
  private lastFlowSignature = '';

  private previewWireMesh: THREE.Mesh | null = null;
  private previewWireGeo: THREE.BufferGeometry | null = null;
  private previewWireMat: THREE.MeshBasicMaterial;

  private sharedLeadMat: THREE.MeshStandardMaterial;
  private sharedDupontMat: THREE.MeshStandardMaterial;
  private sharedParticleGeo: THREE.SphereGeometry;

  private showCurrentFlow = true;
  private labelsVisible = false;
  private theme: ThemeMode = 'light';
  private hoveredTarget: InspectTarget | null = null;
  private selectedTarget: InspectTarget | null = null;
  private highlightedComponentIds = new Set<string>();
  private highlightedWireIds = new Set<string>();

  constructor(resolver: EndpointResolver) {
    this.resolver = resolver;
    this.group.name = 'CIRCUIT_COMPONENTS_LAYER';
    this.group.add(this.componentsGroup);
    this.group.add(this.wiresGroup);
    this.group.add(this.flowGroup);
    this.group.add(this.previewGroup);
    this.group.add(this.selectionFxGroup);
    this.group.add(this.ghostPreviewGroup);
    this.group.add(this.wireGhostGroup);

    this.sharedLeadMat = new THREE.MeshStandardMaterial({
      color: 0xd4d9de,
      metalness: 0.92,
      roughness: 0.24,
    });
    this.sharedDupontMat = new THREE.MeshStandardMaterial({
      color: 0x181b1e,
      roughness: 0.58,
      metalness: 0.08,
    });
    this.sharedParticleGeo = new THREE.SphereGeometry(0.68, 12, 10);
    this.previewWireMat = new THREE.MeshBasicMaterial({
      color: 0xe3b547,
      transparent: true,
      opacity: 0.72,
    });
  }

  private trackCircuit<T extends { dispose: () => void }>(d: T): T {
    this.circuitDisposables.push(d);
    return d;
  }

  private clearCircuit(): void {
    this.clearFlow();
    this.clearSelectionFx();
    this.clearComponentPreview();
    this.clearWirePreview();
    this.hitTargets.length = 0;
    this.leds.clear();
    this.buttons.clear();
    this.pots.clear();
    this.resistors.clear();
    this.ldrs.clear();
    this.dht11s.clear();
    this.pirs.clear();
    this.buzzers.clear();
    this.oleds.clear();
    this.obstacles.clear();
    this.rgbLeds.clear();
    this.relays.clear();
    this.wires.clear();
    this.componentCenters.clear();
    this.componentGroups.clear();
    this.componentMeshes.clear();

    this.componentsGroup.clear();
    this.wiresGroup.clear();

    for (const d of this.circuitDisposables) {
      d.dispose();
    }
    this.circuitDisposables = [];
  }

  private clearSelectionFx(): void {
    this.selectionFxGroup.clear();
    this.selectionPulseObjects = [];
    for (const d of this.selectionFxDisposables) {
      d.dispose();
    }
    this.selectionFxDisposables = [];
  }

  private clearFlow(): void {
    this.flowGroup.clear();
    this.flowParticles = [];
    for (const d of this.flowDisposables) {
      d.dispose();
    }
    this.flowDisposables = [];
    this.lastFlowSignature = '';
  }

  public setCircuit(components: CircuitComponent[], wires: WireDef[]): void {
    this.clearCircuit();

    for (const comp of components) {
      switch (comp.type) {
        case 'led':
          this.buildLed(comp);
          break;
        case 'resistor':
          this.buildResistor(comp);
          break;
        case 'button':
          this.buildButton(comp);
          break;
        case 'potentiometer':
          this.buildPotentiometer(comp);
          break;
        case 'ldr':
          this.buildLdr(comp);
          break;
        case 'dht11':
          this.buildDht11(comp);
          break;
        case 'pir':
          this.buildPir(comp);
          break;
        case 'buzzer':
          this.buildBuzzer(comp);
          break;
        case 'oled':
          this.buildOled(comp);
          break;
        case 'obstacle':
          this.buildObstacle(comp);
          break;
        case 'rgb_led':
          this.buildRgbLed(comp);
          break;
        case 'relay':
          this.buildRelay(comp);
          break;
      }
    }

    wires.forEach((wire, idx) => {
      this.buildWire(wire, idx);
    });

    this.refreshLabelVisibility();
    this.refreshHighlights();
    this.rebuildSelectionFx();
  }

  private registerComponentMesh(
    componentId: string,
    mesh: THREE.Mesh,
    target: InspectTarget,
  ): void {
    mesh.userData.inspectTarget = target;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.hitTargets.push(mesh);
    const list = this.componentMeshes.get(componentId) ?? [];
    list.push(mesh);
    this.componentMeshes.set(componentId, list);
  }

  // ---------------------------------------------------------------------------
  // 1. LED Model (with long anode leg + / short cathode leg - & flat rim edge)
  // ---------------------------------------------------------------------------
  private buildLed(comp: LedComponent): void {
    const anodePos = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.anode });
    const cathodePos = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.cathode });
    const mid = anodePos.clone().add(cathodePos).multiplyScalar(0.5);

    const g = new THREE.Group();
    g.name = `LED_${comp.id}`;
    const bodyBaseY = mid.y + 6.4;
    const centerWorld = new THREE.Vector3(mid.x, bodyBaseY + 2.8, mid.z);
    this.componentCenters.set(comp.id, centerWorld);

    const palette = LED_PALETTE[comp.color] ?? LED_PALETTE.red;

    // Direction vector from cathode (-) to anode (+) in XZ plane
    const dir = new THREE.Vector3(anodePos.x - cathodePos.x, 0, anodePos.z - cathodePos.z);
    const dist = Math.max(0.5, dir.length());
    const dirNorm = dir.clone().normalize();
    const angleY = Math.atan2(dirNorm.x, dirNorm.z);

    // Metallic legs descending cleanly into anode (+) and cathode (-) holes
    // Anode leg has an explicit visible dog-leg kink & taller span so beginners see "긴 다리(+)"
    const buildLeadTube = (
      points: THREE.Vector3[],
      subPart: 'anode' | 'cathode',
      radius = 0.24,
    ) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const geo = this.trackCircuit(new THREE.TubeGeometry(curve, 12, radius, 8, false));
      const mesh = new THREE.Mesh(geo, this.sharedLeadMat);
      this.registerComponentMesh(comp.id, mesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'led',
        subPart,
      });
      g.add(mesh);

      // Generous invisible hit cylinder on the leg so hovering/clicking the leg is effortless
      const hitGeo = this.trackCircuit(new THREE.CylinderGeometry(0.95, 0.95, 6.2, 8));
      const hitMat = this.trackCircuit(new THREE.MeshBasicMaterial({ visible: false }));
      const hit = new THREE.Mesh(hitGeo, hitMat);
      const p0 = points[0];
      hit.position.set(p0.x, p0.y + 3.0, p0.z);
      hit.userData.inspectTarget = {
        kind: 'component',
        componentId: comp.id,
        componentType: 'led',
        subPart,
      } satisfies InspectTarget;
      this.hitTargets.push(hit);
      g.add(hit);
    };

    const legTopOffset = Math.min(1.15, dist * 0.42);
    const anodeTop = new THREE.Vector3(
      mid.x + dirNorm.x * legTopOffset,
      bodyBaseY + 0.5,
      mid.z + dirNorm.z * legTopOffset,
    );
    const cathodeTop = new THREE.Vector3(
      mid.x - dirNorm.x * legTopOffset,
      bodyBaseY + 0.5,
      mid.z - dirNorm.z * legTopOffset,
    );

    // Anode (+): slight outward bend illustrating longer leg
    const anodeMid = new THREE.Vector3(
      anodePos.x + dirNorm.x * 0.45,
      mid.y + 3.4,
      anodePos.z + dirNorm.z * 0.45,
    );
    buildLeadTube([anodePos.clone().add(new THREE.Vector3(0, -1.2, 0)), anodePos, anodeMid, anodeTop], 'anode');

    // Cathode (-): straight shorter leg
    const cathodeMid = new THREE.Vector3(cathodePos.x, mid.y + 3.2, cathodePos.z);
    buildLeadTube(
      [cathodePos.clone().add(new THREE.Vector3(0, -1.2, 0)), cathodePos, cathodeMid, cathodeTop],
      'cathode',
    );

    // LED Housing (5mm dome + base flange with subtle flat cathode side indicator)
    const headGroup = new THREE.Group();
    headGroup.position.set(mid.x, bodyBaseY, mid.z);
    headGroup.rotation.y = angleY;
    g.add(headGroup);

    // Internal metallic anvil (cathode, larger flag) and post (anode, thinner)
    const internalMetal = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xcfd5dc, metalness: 0.9, roughness: 0.25 }),
    );
    const anvil = new THREE.Mesh(this.trackCircuit(new THREE.BoxGeometry(0.9, 2.2, 1.3)), internalMetal);
    anvil.position.set(0, 1.5, -0.55); // cathode side (-Z in local space)
    headGroup.add(anvil);

    const post = new THREE.Mesh(this.trackCircuit(new THREE.BoxGeometry(0.5, 2.0, 0.5)), internalMetal);
    post.position.set(0, 1.4, 0.65); // anode side (+Z in local space)
    headGroup.add(post);

    // Emissive inner LED die core
    const coreMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: palette.emissive,
        emissive: palette.emissive,
        emissiveIntensity: 0.05,
        roughness: 0.2,
      }),
    );
    const core = new THREE.Mesh(this.trackCircuit(new THREE.SphereGeometry(0.95, 14, 12)), coreMat);
    core.position.set(0, 2.4, 0);
    headGroup.add(core);

    // Translucent 5mm epoxy dome
    const domeMat = this.trackCircuit(
      new THREE.MeshPhysicalMaterial({
        color: palette.body,
        emissive: palette.emissive,
        emissiveIntensity: 0.04,
        roughness: 0.14,
        metalness: 0.0,
        transmission: 0.35,
        transparent: true,
        opacity: 0.86,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      }),
    );

    const rim = new THREE.Mesh(this.trackCircuit(new THREE.CylinderGeometry(2.75, 2.85, 0.85, 22)), domeMat);
    rim.position.set(0, 0.425, 0);
    this.registerComponentMesh(comp.id, rim, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'led',
    });
    headGroup.add(rim);

    // Subtle dark collar marker on cathode flat side (-Z) so flat edge is visibly distinguishable
    const flatMark = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(2.6, 0.88, 0.35)),
      this.trackCircuit(new THREE.MeshStandardMaterial({ color: 0x26292d, roughness: 0.6 })),
    );
    flatMark.position.set(0, 0.43, -2.55);
    headGroup.add(flatMark);

    const barrel = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(2.45, 2.48, 3.6, 22)),
      domeMat,
    );
    barrel.position.set(0, 2.55, 0);
    this.registerComponentMesh(comp.id, barrel, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'led',
    });
    headGroup.add(barrel);

    const topCap = new THREE.Mesh(
      this.trackCircuit(new THREE.SphereGeometry(2.45, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
      domeMat,
    );
    topCap.position.set(0, 4.35, 0);
    this.registerComponentMesh(comp.id, topCap, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'led',
    });
    headGroup.add(topCap);

    // Restrained radial glow sprite + subtle local point light
    const glowSprite = makeGlowSprite(palette.glow, 17);
    glowSprite.position.set(mid.x, bodyBaseY + 3.4, mid.z);
    g.add(glowSprite);
    this.trackCircuit(glowSprite.material.map!);
    this.trackCircuit(glowSprite.material);

    // Overcurrent warning spark & rising smoke puffs
    const sparkSprite = makeGlowSprite(0xff521b, 20);
    sparkSprite.position.set(mid.x, bodyBaseY + 4.4, mid.z);
    g.add(sparkSprite);
    this.trackCircuit(sparkSprite.material.map!);
    this.trackCircuit(sparkSprite.material);

    const smokePuffs: LedVisual['smokePuffs'] = [];
    for (let i = 0; i < 5; i++) {
      const puff = makeSmokePuffSprite();
      puff.position.set(mid.x, bodyBaseY + 6.5, mid.z);
      puff.scale.set(4, 4, 1);
      g.add(puff);
      this.trackCircuit(puff.material.map!);
      this.trackCircuit(puff.material);
      smokePuffs.push({
        sprite: puff,
        phase: i / 5,
        driftX: (i % 2 === 0 ? 1 : -1) * (0.6 + i * 0.25),
        driftZ: ((i + 1) % 3 - 1) * 0.65,
      });
    }

    const light = new THREE.PointLight(palette.emissive, 0, 26, 2);
    light.position.set(mid.x, bodyBaseY + 4.2, mid.z);
    g.add(light);

    // +/- Polarity labels oriented cleanly for both vertical (0°/180°) and horizontal (90°/270°) LEDs
    const isHorizontal = Math.abs(dirNorm.x) > Math.abs(dirNorm.z);
    const plusBadge = makeMicroBadgeSprite(t('+(긴)', '+(Long)'), 'rgba(215, 56, 43, 0.92)', '#FFFFFF');
    const minusBadge = makeMicroBadgeSprite(t('-(짧)', '-(Short)'), 'rgba(46, 111, 212, 0.92)', '#FFFFFF');
    if (isHorizontal) {
      plusBadge.position.set(anodePos.x + dirNorm.x * 1.4, mid.y + 5.2, anodePos.z - 2.6);
      minusBadge.position.set(cathodePos.x - dirNorm.x * 1.4, mid.y + 4.5, cathodePos.z - 2.6);
    } else {
      plusBadge.position.set(anodePos.x + 2.8, mid.y + 5.4, anodePos.z + dirNorm.z * 0.9);
      minusBadge.position.set(cathodePos.x + 3.0, mid.y + 4.4, cathodePos.z - dirNorm.z * 0.9);
    }
    g.add(plusBadge);
    this.trackCircuit(plusBadge.material.map!);
    this.trackCircuit(plusBadge.material);
    g.add(minusBadge);
    this.trackCircuit(minusBadge.material.map!);
    this.trackCircuit(minusBadge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.leds.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      domeMat,
      coreMat,
      glowSprite,
      sparkSprite,
      light,
      smokePuffs,
      palette,
      brightness: 0,
      overcurrent: false,
      labelSprites: [plusBadge, minusBadge],
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Axial Metal-Film Resistor (accurate color bands + cleanly bent leads)
  // ---------------------------------------------------------------------------
  private buildResistor(comp: ResistorComponent): void {
    const posA = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.pinA });
    const posB = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.pinB });
    const mid = posA.clone().add(posB).multiplyScalar(0.5);
    const bodyY = mid.y + 3.0;
    const centerWorld = new THREE.Vector3(mid.x, bodyY, mid.z);
    this.componentCenters.set(comp.id, centerWorld);

    const g = new THREE.Group();
    g.name = `RES_${comp.id}`;

    const delta = new THREE.Vector3(posB.x - posA.x, 0, posB.z - posA.z);
    const span = Math.max(2.4, delta.length());
    const dir = delta.lengthSq() > 0.001 ? delta.clone().normalize() : new THREE.Vector3(0, 0, 1);
    const bodyLen = Math.min(6.4, Math.max(3.6, span - 1.2));

    // Bent axial leads: down into holes -> 90 deg bend -> into resistor body
    const makeLead = (endPos: THREE.Vector3, inwardDir: THREE.Vector3) => {
      const knee = new THREE.Vector3(endPos.x, bodyY, endPos.z);
      const bodyEdgeDist = Math.max(0.25, (span - bodyLen) / 2);
      const intoBody = knee.clone().addScaledVector(inwardDir, bodyEdgeDist + 0.35);
      const pts = [
        endPos.clone().add(new THREE.Vector3(0, -1.2, 0)),
        endPos.clone().add(new THREE.Vector3(0, 1.2, 0)),
        knee,
        intoBody,
      ];
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = this.trackCircuit(new THREE.TubeGeometry(curve, 12, 0.24, 8, false));
      const mesh = new THREE.Mesh(geo, this.sharedLeadMat);
      this.registerComponentMesh(comp.id, mesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'resistor',
      });
      g.add(mesh);
    };

    makeLead(posA, dir);
    makeLead(posB, dir.clone().negate());

    // Resistor body oriented cleanly along A -> B in all 4 directions (0°/90°/180°/270°)
    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(mid.x, bodyY, mid.z);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    bodyGroup.quaternion.copy(quat);
    g.add(bodyGroup);

    const tex = this.trackCircuit(createResistorTexture(comp.ohms));
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.38,
        metalness: 0.08,
      }),
    );

    const midCyl = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(1.12, 1.12, bodyLen, 18)),
      bodyMat,
    );
    this.registerComponentMesh(comp.id, midCyl, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'resistor',
    });
    bodyGroup.add(midCyl);

    // Classic slightly wider rounded ceramic end-caps
    const capGeo = this.trackCircuit(new THREE.CylinderGeometry(1.32, 1.32, 1.15, 18));
    const capMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x4b93c6, roughness: 0.36, metalness: 0.08 }),
    );
    for (const sgn of [-1, 1]) {
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = sgn * (bodyLen / 2 - 0.35);
      this.registerComponentMesh(comp.id, cap, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'resistor',
      });
      bodyGroup.add(cap);
    }

    const ohmLabel = comp.ohms >= 1000 ? `${comp.ohms / 1000}kΩ` : `${comp.ohms}Ω`;
    const badge = makeMicroBadgeSprite(ohmLabel, 'rgba(38, 104, 200, 0.92)', '#FFFFFF');
    const resHorizontal = Math.abs(dir.x) > Math.abs(dir.z);
    badge.position.set(
      mid.x + (resHorizontal ? 0 : -1.8),
      bodyY + 3.3,
      mid.z + (resHorizontal ? -2.2 : 0.9),
    );
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.resistors.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      bodyMat,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Tactile Push Button Switch (4-pin, clickable & physically depresses!)
  // ---------------------------------------------------------------------------
  private buildButton(comp: ButtonComponent): void {
    const pTL = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.topLeft });
    const pTR = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.topRight });
    const pBL = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.bottomLeft });
    const pBR = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.bottomRight });

    const center = pTL
      .clone()
      .add(pTR)
      .add(pBL)
      .add(pBR)
      .multiplyScalar(0.25);

    const g = new THREE.Group();
    g.name = `BTN_${comp.id}`;
    const centerWorld = new THREE.Vector3(center.x, center.y + 3.0, center.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 4 bent metallic legs plugging cleanly into each breadboard hole
    for (const legPos of [pTL, pTR, pBL, pBR]) {
      const knee = new THREE.Vector3(legPos.x, center.y + 1.5, legPos.z);
      const into = new THREE.Vector3(
        THREE.MathUtils.lerp(legPos.x, center.x, 0.35),
        center.y + 1.5,
        THREE.MathUtils.lerp(legPos.z, center.z, 0.35),
      );
      const curve = new THREE.CatmullRomCurve3([
        legPos.clone().add(new THREE.Vector3(0, -1.2, 0)),
        legPos.clone().add(new THREE.Vector3(0, 0.8, 0)),
        knee,
        into,
      ]);
      const mesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 10, 0.25, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, mesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'button',
      });
      g.add(mesh);
    }

    // Main square matte housing rotated by orientation (0 | 90 | 180 | 270)
    const btnOrientDeg =
      (comp as ButtonComponent & { orientation?: 0 | 90 | 180 | 270 }).orientation ??
      (comp.internalPairAxis === 'vertical' ? 90 : 0);
    const housingGroup = new THREE.Group();
    housingGroup.position.set(center.x, center.y, center.z);
    housingGroup.rotation.y = -(btnOrientDeg * Math.PI) / 180;
    g.add(housingGroup);

    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x202327, roughness: 0.55, metalness: 0.1 }),
    );
    const body = new THREE.Mesh(this.trackCircuit(new THREE.BoxGeometry(6.6, 3.2, 6.6)), bodyMat);
    body.position.set(0, 1.9, 0);
    this.registerComponentMesh(comp.id, body, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'button',
    });
    housingGroup.add(body);

    // Brushed steel top bezel plate
    const bezelMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xc2c8ce, metalness: 0.86, roughness: 0.3 }),
    );
    const bezel = new THREE.Mesh(this.trackCircuit(new THREE.BoxGeometry(6.1, 0.45, 6.1)), bezelMat);
    bezel.position.set(0, 3.62, 0);
    this.registerComponentMesh(comp.id, bezel, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'button',
    });
    housingGroup.add(bezel);

    // Subtle internal-bridge rail indicators on bezel (shows which pair of legs is internally linked!)
    const bridgeBarMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xcaa244, metalness: 0.78, roughness: 0.3 }),
    );
    const bridgeBarGeo = this.trackCircuit(new THREE.BoxGeometry(4.6, 0.12, 0.34));
    for (const bz of [-2.4, 2.4]) {
      const bar = new THREE.Mesh(bridgeBarGeo, bridgeBarMat);
      bar.position.set(0, 3.88, bz);
      housingGroup.add(bar);
    }

    // 4 corner black retaining pins
    const rivetGeo = this.trackCircuit(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10));
    for (const dx of [-2.3, 2.3]) {
      for (const dz of [-2.3, 2.3]) {
        const rivet = new THREE.Mesh(rivetGeo, bodyMat);
        rivet.position.set(dx, 3.92, dz);
        housingGroup.add(rivet);
      }
    }

    // Depressible round tactile cap (warm dark charcoal + crisp colored ring accent)
    const capGroup = new THREE.Group();
    const capRestY = center.y + 4.85;
    capGroup.position.set(center.x, capRestY, center.z);
    g.add(capGroup);

    const capMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0x2b3036,
        roughness: 0.38,
        metalness: 0.08,
      }),
    );
    const capMesh = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(2.15, 2.25, 2.2, 24)),
      capMat,
    );
    this.registerComponentMesh(comp.id, capMesh, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'button',
      subPart: 'cap',
    });
    capGroup.add(capMesh);

    const capTopAccent = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(1.72, 1.72, 0.16, 24)),
      this.trackCircuit(new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.42 })),
    );
    capTopAccent.position.y = 1.12;
    this.registerComponentMesh(comp.id, capTopAccent, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'button',
      subPart: 'cap',
    });
    capGroup.add(capTopAccent);

    const badge = makeMicroBadgeSprite(t('버튼', 'Button'), 'rgba(20, 28, 25, 0.9)', '#E3B547');
    badge.position.set(center.x, center.y + 8.6, center.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.buttons.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      capGroup,
      capRestY,
      pressed: false,
      currentOffset: 0,
      bodyMat,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4. Rotary Potentiometer (3-pin, knurled rotatable knob!)
  // ---------------------------------------------------------------------------
  private buildPotentiometer(comp: PotentiometerComponent): void {
    const pLeft = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.leftPin });
    const pWiper = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.wiperPin });
    const pRight = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.rightPin });

    const g = new THREE.Group();
    g.name = `POT_${comp.id}`;

    // Axis along the 3 pins (left -> right) & 4-way orientation support (0 | 90 | 180 | 270)
    const axis = pRight.clone().sub(pLeft);
    axis.y = 0;
    if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
    axis.normalize();
    // Perpendicular offset so pot body sits cleanly adjacent to the 3 pins in all 4 directions
    const perp = new THREE.Vector3(-axis.z, 0, axis.x);
    const bodyCenterXZ = pWiper.clone().addScaledVector(perp, -2.6);
    const baseY = pWiper.y;
    const baseRotationY = Math.atan2(axis.x, axis.z);
    const centerWorld = new THREE.Vector3(bodyCenterXZ.x, baseY + 5.5, bodyCenterXZ.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 3 metallic pins going from holes up into pot body
    for (const p of [pLeft, pWiper, pRight]) {
      const top = p.clone().add(new THREE.Vector3(0, 3.2, 0));
      const inward = top.clone().addScaledVector(perp, -1.6);
      const curve = new THREE.CatmullRomCurve3([
        p.clone().add(new THREE.Vector3(0, -1.2, 0)),
        p,
        top,
        inward,
      ]);
      const mesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 10, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, mesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'potentiometer',
      });
      g.add(mesh);
    }

    // Potentiometer housing (classic blue-teal B10K trim/rotary style)
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x226a9c, roughness: 0.42, metalness: 0.12 }),
    );
    const housing = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(5.6, 5.6, 5.2, 26)),
      bodyMat,
    );
    housing.position.set(bodyCenterXZ.x, baseY + 4.4, bodyCenterXZ.z);
    this.registerComponentMesh(comp.id, housing, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'potentiometer',
    });
    g.add(housing);

    // Metallic threaded bushing collar
    const bushingMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xc8cfd4, metalness: 0.88, roughness: 0.28 }),
    );
    const bushing = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(3.2, 3.4, 2.0, 20)),
      bushingMat,
    );
    bushing.position.set(bodyCenterXZ.x, baseY + 7.8, bodyCenterXZ.z);
    this.registerComponentMesh(comp.id, bushing, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'potentiometer',
    });
    g.add(bushing);

    // Rotatable knurled knob
    const knobGroup = new THREE.Group();
    knobGroup.position.set(bodyCenterXZ.x, baseY + 11.4, bodyCenterXZ.z);
    g.add(knobGroup);

    const knobMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x262c31, roughness: 0.42, metalness: 0.12 }),
    );
    const knobBody = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(3.9, 4.15, 5.6, 20)),
      knobMat,
    );
    this.registerComponentMesh(comp.id, knobBody, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'potentiometer',
      subPart: 'knob',
    });
    knobGroup.add(knobBody);

    // Subtle fluted knurling ribs around the knob perimeter
    const ribGeo = this.trackCircuit(new THREE.BoxGeometry(0.38, 4.8, 0.38));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, knobMat);
      rib.position.set(Math.cos(a) * 3.98, 0, Math.sin(a) * 3.98);
      rib.rotation.y = -a;
      knobGroup.add(rib);
    }

    // Crisp pointer indicator line on top of knob (brass/white high-contrast)
    const pointerMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0xf4e6be,
        emissive: 0xe3b547,
        emissiveIntensity: 0.25,
        roughness: 0.3,
      }),
    );
    const pointer = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(0.68, 0.45, 3.2)),
      pointerMat,
    );
    pointer.position.set(0, 2.86, -1.2);
    this.registerComponentMesh(comp.id, pointer, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'potentiometer',
      subPart: 'knob',
    });
    knobGroup.add(pointer);

    const badge = makeMicroBadgeSprite(t('가변저항', 'Pot'), 'rgba(20, 28, 25, 0.9)', '#E3B547');
    badge.position.set(bodyCenterXZ.x, baseY + 17.5, bodyCenterXZ.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.pots.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      knobGroup,
      baseRotationY,
      targetAngle01: 0.5,
      currentAngle01: 0.5,
      bodyMat,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4b. LDR Photoresistor Module (3-pin: vcc / sig / gnd)
  // ---------------------------------------------------------------------------
  private buildLdr(comp: LdrComponent): void {
    const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
    const pSig = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.sig });
    const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });

    const g = new THREE.Group();
    g.name = `LDR_${comp.id}`;

    const axis = pGnd.clone().sub(pVcc);
    axis.y = 0;
    const span = Math.max(5.08, axis.length());
    if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
    axis.normalize();
    const rotY = Math.atan2(axis.x, axis.z);
    const baseY = pSig.y;
    const centerWorld = new THREE.Vector3(pSig.x, baseY + 4.8, pSig.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 3 straight metallic header pins
    for (const pt of [pVcc, pSig, pGnd]) {
      const curve = new THREE.CatmullRomCurve3([
        pt.clone().add(new THREE.Vector3(0, -1.2, 0)),
        pt.clone().add(new THREE.Vector3(0, 3.3, 0)),
      ]);
      const pinMesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 6, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, pinMesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'ldr',
      });
      g.add(pinMesh);
    }

    const moduleGroup = new THREE.Group();
    moduleGroup.position.set(pSig.x, baseY + 3.4, pSig.z);
    moduleGroup.rotation.y = rotY;
    g.add(moduleGroup);

    // Compact dark-blue rectangular sensor PCB
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1d4e78, roughness: 0.45, metalness: 0.12 }),
    );
    const pcbLen = Math.max(8.6, span + 2.6);
    const pcb = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(7.2, 1.35, pcbLen)),
      bodyMat,
    );
    this.registerComponentMesh(comp.id, pcb, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'ldr',
    });
    moduleGroup.add(pcb);

    // Small SMD comparator chip + potentiometer detail on PCB
    const smdMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.5 }),
    );
    const smd = new THREE.Mesh(this.trackCircuit(new THREE.BoxGeometry(2.2, 0.7, 2.2)), smdMat);
    smd.position.set(-1.6, 1.0, 2.2);
    moduleGroup.add(smd);

    // Iconic CdS orange-brown zigzag photoresistor disc on top
    const discTex = this.trackCircuit(createLdrDiscTexture());
    const discSideMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xd8b88c, roughness: 0.42 }),
    );
    const discTopMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ map: discTex, roughness: 0.32, metalness: 0.06 }),
    );
    const disc = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(2.75, 2.75, 1.45, 24)),
      [discSideMat, discTopMat, discSideMat],
    );
    disc.position.set(0.5, 2.55, -0.6);
    this.registerComponentMesh(comp.id, disc, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'ldr',
    });
    moduleGroup.add(disc);

    // Two tiny metal legs supporting the photoresistor disc above the PCB
    const stubGeo = this.trackCircuit(new THREE.CylinderGeometry(0.18, 0.18, 1.5, 6));
    for (const dz of [-0.9, 0.9]) {
      const stub = new THREE.Mesh(stubGeo, this.sharedLeadMat);
      stub.position.set(0.5, 1.25, -0.6 + dz);
      moduleGroup.add(stub);
    }

    const badge = makeMicroBadgeSprite(t('광센서', 'LDR'), 'rgba(199, 79, 29, 0.92)', '#FFFFFF');
    badge.position.set(pSig.x, baseY + 10.2, pSig.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.ldrs.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      bodyMat,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4c. DHT11 Temperature & Humidity Sensor (3-pin: vcc / data / gnd)
  // ---------------------------------------------------------------------------
  private buildDht11(comp: Dht11Component): void {
    const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
    const pData = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.data });
    const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });

    const g = new THREE.Group();
    g.name = `DHT11_${comp.id}`;

    const axis = pGnd.clone().sub(pVcc);
    axis.y = 0;
    const span = Math.max(5.08, axis.length());
    if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
    axis.normalize();
    const rotY = Math.atan2(axis.x, axis.z);
    const baseY = pData.y;
    const centerWorld = new THREE.Vector3(pData.x, baseY + 7.2, pData.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 3 metallic leads
    for (const pt of [pVcc, pData, pGnd]) {
      const curve = new THREE.CatmullRomCurve3([
        pt.clone().add(new THREE.Vector3(0, -1.2, 0)),
        pt.clone().add(new THREE.Vector3(0, 3.0, 0)),
      ]);
      const pinMesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 6, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, pinMesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'dht11',
      });
      g.add(pinMesh);
    }

    const moduleGroup = new THREE.Group();
    moduleGroup.position.set(pData.x, baseY + 2.8, pData.z);
    moduleGroup.rotation.y = rotY;
    g.add(moduleGroup);

    // Small base carrier PCB
    const basePcbMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1a3f66, roughness: 0.48 }),
    );
    const basePcb = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(6.8, 1.1, Math.max(8.4, span + 2.4))),
      basePcbMat,
    );
    this.registerComponentMesh(comp.id, basePcb, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'dht11',
    });
    moduleGroup.add(basePcb);

    // Iconic sky-blue (#2F9CE8) gridded DHT11 vented casing
    const gridTex = this.trackCircuit(createDht11GridTexture());
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0x2f9ce8,
        roughness: 0.38,
        metalness: 0.05,
      }),
    );
    const gridFaceMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        map: gridTex,
        roughness: 0.42,
        metalness: 0.05,
      }),
    );
    const boxW = 5.6;
    const boxH = 10.2;
    const boxD = Math.max(8.6, span + 1.8);
    const housing = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(boxW, boxH, boxD)),
      [gridFaceMat, gridFaceMat, gridFaceMat, bodyMat, gridFaceMat, bodyMat],
    );
    housing.position.set(0, 0.55 + boxH / 2, 0);
    this.registerComponentMesh(comp.id, housing, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'dht11',
    });
    moduleGroup.add(housing);

    const badge = makeMicroBadgeSprite('DHT11', 'rgba(47, 156, 232, 0.94)', '#FFFFFF');
    badge.position.set(pData.x, baseY + 16.4, pData.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.dht11s.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      bodyMat,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4d. PIR Human Motion Sensor HC-SR501 (3-pin: vcc / out / gnd)
  // ---------------------------------------------------------------------------
  private buildPir(comp: PirComponent): void {
    const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
    const pOut = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.out });
    const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });

    const g = new THREE.Group();
    g.name = `PIR_${comp.id}`;

    const axis = pGnd.clone().sub(pVcc);
    axis.y = 0;
    if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
    axis.normalize();
    const rotY = Math.atan2(axis.x, axis.z);
    const baseY = pOut.y;
    const centerWorld = new THREE.Vector3(pOut.x, baseY + 6.8, pOut.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 3 metallic pins
    for (const pt of [pVcc, pOut, pGnd]) {
      const curve = new THREE.CatmullRomCurve3([
        pt.clone().add(new THREE.Vector3(0, -1.2, 0)),
        pt.clone().add(new THREE.Vector3(0, 3.4, 0)),
      ]);
      const pinMesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 6, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, pinMesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'pir',
      });
      g.add(pinMesh);
    }

    const moduleGroup = new THREE.Group();
    moduleGroup.position.set(pOut.x, baseY + 3.4, pOut.z);
    moduleGroup.rotation.y = rotY;
    g.add(moduleGroup);

    // Classic green PIR PCB
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1e7d4a, roughness: 0.48, metalness: 0.08 }),
    );
    const pcb = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(12.2, 1.35, 12.2)),
      bodyMat,
    );
    this.registerComponentMesh(comp.id, pcb, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'pir',
    });
    moduleGroup.add(pcb);

    // Two tiny orange sensitivity/time trimpots along PCB side
    const trimMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xe68422, roughness: 0.45 }),
    );
    const trimGeo = this.trackCircuit(new THREE.BoxGeometry(1.8, 1.1, 1.8));
    for (const dz of [-2.4, 2.4]) {
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.position.set(-4.8, 1.15, dz);
      moduleGroup.add(trim);
    }

    // White base collar + faceted translucent white Fresnel lens hemisphere dome
    const collarMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xf0f2f0, roughness: 0.4 }),
    );
    const collar = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(10.0, 1.2, 10.0)),
      collarMat,
    );
    collar.position.set(0.3, 1.25, 0);
    this.registerComponentMesh(comp.id, collar, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'pir',
    });
    moduleGroup.add(collar);

    const domeMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0xf7faf8,
        emissive: 0xff5a36,
        emissiveIntensity: 0,
        roughness: 0.32,
        metalness: 0.02,
        transparent: true,
        opacity: 0.88,
        flatShading: true,
      }),
    );
    const fresnelDome = new THREE.Mesh(
      this.trackCircuit(new THREE.IcosahedronGeometry(4.7, 1)),
      domeMat,
    );
    fresnelDome.scale.set(1, 0.78, 1);
    fresnelDome.position.set(0.3, 2.0, 0);
    this.registerComponentMesh(comp.id, fresnelDome, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'pir',
    });
    moduleGroup.add(fresnelDome);

    // Small red motion status LED right on the PCB corner beside the dome
    const statusLedMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0xcc2a24,
        emissive: 0xff2c1a,
        emissiveIntensity: 0.0,
        roughness: 0.28,
      }),
    );
    const statusLed = new THREE.Mesh(
      this.trackCircuit(new THREE.SphereGeometry(0.88, 12, 10)),
      statusLedMat,
    );
    statusLed.position.set(4.9, 1.25, 4.9);
    this.registerComponentMesh(comp.id, statusLed, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'pir',
    });
    moduleGroup.add(statusLed);

    const statusGlow = makeGlowSprite(0xff4230, 8.5);
    statusGlow.position.set(4.9, 2.0, 4.9);
    moduleGroup.add(statusGlow);
    this.trackCircuit(statusGlow.material.map!);
    this.trackCircuit(statusGlow.material);

    const badge = makeMicroBadgeSprite(t('PIR 센서', 'PIR'), 'rgba(30, 125, 74, 0.94)', '#FFFFFF');
    badge.position.set(pOut.x, baseY + 13.0, pOut.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.pirs.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      bodyMat,
      domeMat,
      statusLedMat,
      statusGlow,
      motionActive: false,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4e. Piezo Buzzer (2-pin: pos / neg) with animated brass soundwave rings
  // ---------------------------------------------------------------------------
  private buildBuzzer(comp: BuzzerComponent): void {
    const pPos = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.pos });
    const pNeg = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.neg });
    const mid = pPos.clone().add(pNeg).multiplyScalar(0.5);

    const g = new THREE.Group();
    g.name = `BUZ_${comp.id}`;

    const dir = new THREE.Vector3(pPos.x - pNeg.x, 0, pPos.z - pNeg.z);
    if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
    dir.normalize();
    const rotY = Math.atan2(dir.x, dir.z);

    const baseY = mid.y;
    const bodyH = 7.4;
    const centerWorld = new THREE.Vector3(mid.x, baseY + 4.4, mid.z);
    const soundOrigin = new THREE.Vector3(mid.x, baseY + bodyH + 1.4, mid.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 2 metallic pins descending into pos (+) and neg (-) holes
    for (const pt of [pPos, pNeg]) {
      const curve = new THREE.CatmullRomCurve3([
        pt.clone().add(new THREE.Vector3(0, -1.2, 0)),
        pt.clone().add(new THREE.Vector3(0, 2.2, 0)),
      ]);
      const pinMesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 6, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, pinMesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'buzzer',
      });
      g.add(pinMesh);
    }

    // Matte black cylindrical buzzer housing + acoustic hole & "+" engraved top texture
    const topTex = this.trackCircuit(createBuzzerTopTexture());
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1b1e22, roughness: 0.44, metalness: 0.1 }),
    );
    const topMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.4, metalness: 0.12 }),
    );
    const cyl = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(5.5, 5.5, bodyH, 28)),
      [bodyMat, topMat, bodyMat],
    );
    cyl.position.set(mid.x, baseY + bodyH / 2 + 0.8, mid.z);
    cyl.rotation.y = rotY;
    this.registerComponentMesh(comp.id, cyl, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'buzzer',
    });
    g.add(cyl);

    // 3 concentric animated brass soundwave rings rising from sound aperture when active
    const waveGeo = this.trackCircuit(new THREE.TorusGeometry(3.2, 0.26, 10, 32));
    const waveRings: BuzzerVisual['waveRings'] = [];
    for (let i = 0; i < 3; i++) {
      const mat = this.trackCircuit(
        new THREE.MeshBasicMaterial({
          color: 0xe3b547,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      const ring = new THREE.Mesh(waveGeo, mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.copy(soundOrigin);
      ring.visible = false;
      ring.renderOrder = 14;
      g.add(ring);
      waveRings.push({ mesh: ring, mat, phase: i / 3 });
    }

    const badge = makeMicroBadgeSprite(t('버저', 'Buzzer'), 'rgba(28, 32, 36, 0.94)', '#E3B547');
    badge.position.set(mid.x, baseY + bodyH + 4.4, mid.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.buzzers.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      soundOrigin,
      bodyMat,
      waveRings,
      active: false,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4f. 0.96" I2C OLED Display (4-pin: gnd / vcc / scl / sda) with live CanvasTexture
  // ---------------------------------------------------------------------------
  private buildOled(comp: OledComponent): void {
    const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
    const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
    const pScl = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.scl });
    const pSda = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.sda });
    const mid = pGnd.clone().add(pVcc).add(pScl).add(pSda).multiplyScalar(0.25);

    const g = new THREE.Group();
    g.name = `OLED_${comp.id}`;

    const axis = pSda.clone().sub(pGnd);
    axis.y = 0;
    const span = Math.max(7.62, axis.length());
    if (axis.lengthSq() < 0.01) axis.set(1, 0, 0);
    axis.normalize();
    const baseY = mid.y;
    const centerWorld = new THREE.Vector3(mid.x, baseY + 6.4, mid.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 4 metallic header pins descending cleanly into gnd, vcc, scl, sda
    for (const pt of [pGnd, pVcc, pScl, pSda]) {
      const top = new THREE.Vector3(pt.x, baseY + 4.8, pt.z);
      const curve = new THREE.CatmullRomCurve3([
        pt.clone().add(new THREE.Vector3(0, -1.2, 0)),
        pt.clone().add(new THREE.Vector3(0, 1.4, 0)),
        top,
      ]);
      const pinMesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 8, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, pinMesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'oled',
      });
      g.add(pinMesh);
    }

    // Keep OLED screen upright toward front (+Z) camera so live AI text is always right-side-up & legible!
    const orientDeg = comp.orientation ?? 0;
    const oledGroup = new THREE.Group();
    oledGroup.position.set(mid.x, baseY + 5.6, mid.z);
    oledGroup.rotation.order = 'YXZ';
    oledGroup.rotation.y = -(orientDeg * Math.PI) / 180;
    oledGroup.rotation.x = 0.24; // Ergonomic 14° tilt toward viewer
    g.add(oledGroup);

    const pcbW = 20.4;
    const pcbD = Math.max(15.6, span + 4.4);
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1655a8, roughness: 0.42, metalness: 0.14 }),
    );
    const pcb = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(pcbW, 1.4, pcbD)),
      bodyMat,
    );
    this.registerComponentMesh(comp.id, pcb, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'oled',
    });
    oledGroup.add(pcb);

    // 4 gold corner mounting rings
    const holeMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: 0.88, roughness: 0.28 }),
    );
    const holeGeo = this.trackCircuit(new THREE.CylinderGeometry(1.05, 1.05, 1.46, 14));
    for (const dx of [-pcbW / 2 + 1.6, pcbW / 2 - 1.6]) {
      for (const dz of [-pcbD / 2 + 1.6, pcbD / 2 - 1.6]) {
        const mh = new THREE.Mesh(holeGeo, holeMat);
        mh.position.set(dx, 0, dz);
        oledGroup.add(mh);
      }
    }

    // Glossy black glass OLED bezel
    const bezelMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.18, metalness: 0.12 }),
    );
    const bezel = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(pcbW - 1.8, 0.85, 11.4)),
      bezelMat,
    );
    bezel.position.set(0, 1.12, 0.5);
    this.registerComponentMesh(comp.id, bezel, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'oled',
    });
    oledGroup.add(bezel);

    // Real-time 256x128 CanvasTexture OLED pixel screen
    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 256;
    screenCanvas.height = 128;
    const screenCtx = screenCanvas.getContext('2d')!;
    drawOledScreenCanvas(screenCtx, null, false);

    const screenTexture = this.trackCircuit(new THREE.CanvasTexture(screenCanvas));
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    screenTexture.anisotropy = 4;

    const screenMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        map: screenTexture,
        emissiveMap: screenTexture,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.25,
        roughness: 0.2,
        metalness: 0.04,
      }),
    );
    const screenPlane = new THREE.Mesh(
      this.trackCircuit(new THREE.PlaneGeometry(pcbW - 3.0, 9.0)),
      screenMat,
    );
    screenPlane.rotation.x = -Math.PI / 2;
    screenPlane.position.set(0, 1.58, 0.45);
    this.registerComponentMesh(comp.id, screenPlane, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'oled',
    });
    oledGroup.add(screenPlane);

    const badge = makeMicroBadgeSprite('OLED', 'rgba(22, 85, 168, 0.94)', '#7CEEFF');
    badge.position.set(mid.x, baseY + 12.6, mid.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.oleds.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      bodyMat,
      screenCanvas,
      screenCtx,
      screenTexture,
      screenMat,
      lastRenderSig: '__init__',
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4g. IR Obstacle Avoidance Sensor (3-pin: vcc / out / gnd)
  // ---------------------------------------------------------------------------
  private buildObstacle(comp: ObstacleSensorComponent): void {
    const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
    const pOut = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.out });
    const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });

    const g = new THREE.Group();
    g.name = `OBSTACLE_${comp.id}`;

    const axis = pGnd.clone().sub(pVcc);
    axis.y = 0;
    const span = Math.max(5.08, axis.length());
    if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
    axis.normalize();
    const rotY = Math.atan2(axis.x, axis.z);
    const baseY = pOut.y;
    const centerWorld = new THREE.Vector3(pOut.x, baseY + 5.0, pOut.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 3 metallic pins
    for (const pt of [pVcc, pOut, pGnd]) {
      const curve = new THREE.CatmullRomCurve3([
        pt.clone().add(new THREE.Vector3(0, -1.2, 0)),
        pt.clone().add(new THREE.Vector3(0, 3.4, 0)),
      ]);
      const pinMesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 6, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, pinMesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'obstacle',
      });
      g.add(pinMesh);
    }

    const moduleGroup = new THREE.Group();
    moduleGroup.position.set(pOut.x, baseY + 3.4, pOut.z);
    moduleGroup.rotation.y = rotY;
    g.add(moduleGroup);

    // Classic cobalt-blue rectangular IR obstacle PCB
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1a5ca8, roughness: 0.44, metalness: 0.12 }),
    );
    const pcbLen = Math.max(9.6, span + 3.0);
    const pcb = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(13.2, 1.35, pcbLen)),
      bodyMat,
    );
    pcb.position.set(2.4, 0, 0);
    this.registerComponentMesh(comp.id, pcb, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'obstacle',
    });
    moduleGroup.add(pcb);

    // Blue cross-head sensitivity trimmer potentiometer
    const trimMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x2679d6, roughness: 0.4 }),
    );
    const trimBox = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(3.8, 2.6, 3.8)),
      trimMat,
    );
    trimBox.position.set(1.6, 1.9, -1.6);
    this.registerComponentMesh(comp.id, trimBox, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'obstacle',
    });
    moduleGroup.add(trimBox);

    const dialMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xedf2f5, roughness: 0.4 }),
    );
    const dial = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(1.15, 1.15, 0.35, 14)),
      dialMat,
    );
    dial.position.set(1.6, 3.25, -1.6);
    moduleGroup.add(dial);

    // Small LM393 comparator IC chip
    const icMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1b1f23, roughness: 0.5 }),
    );
    const ic = new THREE.Mesh(this.trackCircuit(new THREE.BoxGeometry(3.2, 0.9, 2.6)), icMat);
    ic.position.set(1.6, 1.1, 2.2);
    moduleGroup.add(ic);

    // Twin side-by-side IR LEDs protruding from the front (+X) edge:
    // 1) Clear translucent IR emitter LED
    const emitterMat = this.trackCircuit(
      new THREE.MeshPhysicalMaterial({
        color: 0xdcf0ff,
        roughness: 0.14,
        metalness: 0.02,
        transparent: true,
        opacity: 0.78,
        clearcoat: 1.0,
      }),
    );
    // 2) Dark glossy black IR receiver photodiode LED
    const receiverMat = this.trackCircuit(
      new THREE.MeshPhysicalMaterial({
        color: 0x12151a,
        roughness: 0.16,
        metalness: 0.12,
        clearcoat: 0.9,
      }),
    );

    const addHorizontalDiode = (zOffset: number, mat: THREE.Material) => {
      const diodeGrp = new THREE.Group();
      diodeGrp.position.set(8.6, 1.4, zOffset);
      diodeGrp.rotation.z = -Math.PI / 2; // Point forward along +X
      const cyl = new THREE.Mesh(
        this.trackCircuit(new THREE.CylinderGeometry(1.45, 1.45, 3.2, 16)),
        mat,
      );
      cyl.position.y = 1.6;
      const tip = new THREE.Mesh(
        this.trackCircuit(new THREE.SphereGeometry(1.45, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)),
        mat,
      );
      tip.position.y = 3.2;
      this.registerComponentMesh(comp.id, cyl, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'obstacle',
      });
      this.registerComponentMesh(comp.id, tip, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'obstacle',
      });
      diodeGrp.add(cyl, tip);
      moduleGroup.add(diodeGrp);
    };

    addHorizontalDiode(-2.0, emitterMat);
    addHorizontalDiode(2.0, receiverMat);

    // Red obstacle detection SMD LED on PCB + glow sprite
    const detectLedMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0xaa2622,
        emissive: 0xff2e20,
        emissiveIntensity: 0,
        roughness: 0.3,
      }),
    );
    const detectLed = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(1.3, 0.6, 0.85)),
      detectLedMat,
    );
    detectLed.position.set(5.4, 1.0, -2.8);
    moduleGroup.add(detectLed);

    const detectGlow = makeGlowSprite(0xff4234, 7.5);
    detectGlow.position.set(5.4, 1.7, -2.8);
    moduleGroup.add(detectGlow);
    this.trackCircuit(detectGlow.material.map!);
    this.trackCircuit(detectGlow.material);

    // Subtle green power SMD LED
    const pwrLed = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(1.3, 0.6, 0.85)),
      this.trackCircuit(
        new THREE.MeshStandardMaterial({
          color: 0x26b062,
          emissive: 0x26d470,
          emissiveIntensity: 0.9,
          roughness: 0.3,
        }),
      ),
    );
    pwrLed.position.set(5.4, 1.0, 2.8);
    moduleGroup.add(pwrLed);

    // Short animated IR reflection rings in front of twin IR LEDs when obstacleActive === true
    const irRingGeo = this.trackCircuit(new THREE.TorusGeometry(2.2, 0.22, 10, 28));
    const irRings: ObstacleVisual['irRings'] = [];
    for (let i = 0; i < 2; i++) {
      const mat = this.trackCircuit(
        new THREE.MeshBasicMaterial({
          color: 0xff5a45,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      const ring = new THREE.Mesh(irRingGeo, mat);
      ring.rotation.y = Math.PI / 2; // Face along +X front beam direction
      ring.position.set(13.6, 1.4, 0);
      ring.visible = false;
      ring.renderOrder = 15;
      moduleGroup.add(ring);
      irRings.push({ mesh: ring, mat, phase: i * 0.5 });
    }

    const badge = makeMicroBadgeSprite(t('장애물 센서', 'IR Sensor'), 'rgba(26, 92, 168, 0.94)', '#FFFFFF');
    badge.position.set(pOut.x, baseY + 10.6, pOut.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.obstacles.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      bodyMat,
      detectLedMat,
      detectGlow,
      irRings,
      active: false,
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 4h. 4-Pin Common Cathode RGB LED (r / common / g / b)
  // ---------------------------------------------------------------------------
  private buildRgbLed(comp: RgbLedComponent): void {
    const pR = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.r });
    const pCommon = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.common });
    const pG = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.g });
    const pB = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.b });
    const mid = pR.clone().add(pCommon).add(pG).add(pB).multiplyScalar(0.25);

    const g = new THREE.Group();
    g.name = `RGBLED_${comp.id}`;

    const axis = pB.clone().sub(pR);
    axis.y = 0;
    if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
    axis.normalize();

    const bodyBaseY = mid.y + 7.4;
    const centerWorld = new THREE.Vector3(mid.x, bodyBaseY + 2.8, mid.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 4 metallic legs (common cathode leg is visually distinct / straight & boldest to show longest leg!)
    const legSpecs: Array<{ pos: THREE.Vector3; offsetAlongAxis: number; isCommon: boolean }> = [
      { pos: pR, offsetAlongAxis: -1.5, isCommon: false },
      { pos: pCommon, offsetAlongAxis: -0.5, isCommon: true },
      { pos: pG, offsetAlongAxis: 0.5, isCommon: false },
      { pos: pB, offsetAlongAxis: 1.5, isCommon: false },
    ];
    for (const ls of legSpecs) {
      const topPt = new THREE.Vector3(
        mid.x + axis.x * ls.offsetAlongAxis,
        bodyBaseY + 0.5,
        mid.z + axis.z * ls.offsetAlongAxis,
      );
      const midPt = new THREE.Vector3(
        THREE.MathUtils.lerp(ls.pos.x, topPt.x, 0.35),
        mid.y + (ls.isCommon ? 4.2 : 3.2),
        THREE.MathUtils.lerp(ls.pos.z, topPt.z, 0.35),
      );
      const curve = new THREE.CatmullRomCurve3([
        ls.pos.clone().add(new THREE.Vector3(0, ls.isCommon ? -1.8 : -1.1, 0)),
        ls.pos,
        midPt,
        topPt,
      ]);
      const mesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 12, ls.isCommon ? 0.3 : 0.22, 8, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, mesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'rgb_led',
      });
      g.add(mesh);
    }

    // Frosted milky-translucent 5mm RGB LED dome + internal luminous die core
    const head = new THREE.Group();
    head.position.set(mid.x, bodyBaseY, mid.z);
    g.add(head);

    const coreMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x000000,
        emissiveIntensity: 0.05,
        roughness: 0.2,
      }),
    );
    const core = new THREE.Mesh(this.trackCircuit(new THREE.SphereGeometry(1.15, 16, 12)), coreMat);
    core.position.set(0, 2.5, 0);
    head.add(core);

    const domeMat = this.trackCircuit(
      new THREE.MeshPhysicalMaterial({
        color: 0xf4f7f8,
        emissive: 0x000000,
        emissiveIntensity: 0.04,
        roughness: 0.26,
        metalness: 0.0,
        transmission: 0.25,
        transparent: true,
        opacity: 0.9,
        clearcoat: 0.65,
        clearcoatRoughness: 0.16,
      }),
    );

    const rim = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(2.85, 2.95, 0.9, 24)),
      domeMat,
    );
    rim.position.y = 0.45;
    const barrel = new THREE.Mesh(
      this.trackCircuit(new THREE.CylinderGeometry(2.55, 2.58, 3.7, 24)),
      domeMat,
    );
    barrel.position.y = 2.65;
    const topCap = new THREE.Mesh(
      this.trackCircuit(new THREE.SphereGeometry(2.55, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
      domeMat,
    );
    topCap.position.y = 4.5;

    for (const part of [rim, barrel, topCap]) {
      this.registerComponentMesh(comp.id, part, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'rgb_led',
      });
      head.add(part);
    }

    const glowSprite = makeGlowSprite(0xffffff, 19);
    glowSprite.position.set(mid.x, bodyBaseY + 3.4, mid.z);
    g.add(glowSprite);
    this.trackCircuit(glowSprite.material.map!);
    this.trackCircuit(glowSprite.material);

    const light = new THREE.PointLight(0xffffff, 0, 28, 2);
    light.position.set(mid.x, bodyBaseY + 4.4, mid.z);
    g.add(light);

    const mainBadge = makeMicroBadgeSprite('RGB LED', 'rgba(28, 32, 36, 0.92)', '#F6F8F7');
    mainBadge.position.set(mid.x, bodyBaseY + 8.6, mid.z);
    g.add(mainBadge);
    this.trackCircuit(mainBadge.material.map!);
    this.trackCircuit(mainBadge.material);

    const commonBadge = makeMicroBadgeSprite(t('−(긴)', '−(Long)'), 'rgba(65, 76, 86, 0.94)', '#FFFFFF');
    commonBadge.scale.set(3.4, 1.8, 1);
    commonBadge.position.set(pCommon.x + 2.6, mid.y + 4.0, pCommon.z);
    g.add(commonBadge);
    this.trackCircuit(commonBadge.material.map!);
    this.trackCircuit(commonBadge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.rgbLeds.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      domeMat,
      coreMat,
      glowSprite,
      light,
      targetColor: { r: 0, g: 0, b: 0 },
      currentColor: { r: 0, g: 0, b: 0 },
      labelSprites: [mainBadge, commonBadge],
    });
  }

  // ---------------------------------------------------------------------------
  // 4i. 5V 2-Channel Relay Module (4-pin: vcc / in1 / in2 / gnd)
  // ---------------------------------------------------------------------------
  private buildRelay(comp: RelayComponent): void {
    const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
    const pIn1 = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.in1 });
    const pIn2 = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.in2 });
    const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
    const mid = pVcc.clone().add(pIn1).add(pIn2).add(pGnd).multiplyScalar(0.25);

    const g = new THREE.Group();
    g.name = `RELAY_${comp.id}`;

    const axis = pGnd.clone().sub(pVcc);
    axis.y = 0;
    const span = Math.max(7.62, axis.length());
    if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
    axis.normalize();
    const rotY = Math.atan2(axis.x, axis.z);
    const baseY = mid.y;
    const centerWorld = new THREE.Vector3(mid.x, baseY + 7.2, mid.z);
    this.componentCenters.set(comp.id, centerWorld);

    // 4 metallic front control pins
    for (const pt of [pVcc, pIn1, pIn2, pGnd]) {
      const curve = new THREE.CatmullRomCurve3([
        pt.clone().add(new THREE.Vector3(0, -1.2, 0)),
        pt.clone().add(new THREE.Vector3(0, 3.4, 0)),
      ]);
      const pinMesh = new THREE.Mesh(
        this.trackCircuit(new THREE.TubeGeometry(curve, 6, 0.28, 6, false)),
        this.sharedLeadMat,
      );
      this.registerComponentMesh(comp.id, pinMesh, {
        kind: 'component',
        componentId: comp.id,
        componentType: 'relay',
      });
      g.add(pinMesh);
    }

    const moduleGroup = new THREE.Group();
    moduleGroup.position.set(mid.x, baseY + 3.4, mid.z);
    moduleGroup.rotation.y = rotY;
    g.add(moduleGroup);

    // Dark matte black relay carrier PCB
    const pcbW = 16.8;
    const pcbD = Math.max(17.4, span + 6.4);
    const bodyMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1a1e22, roughness: 0.56, metalness: 0.1 }),
    );
    const pcb = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(pcbW, 1.45, pcbD)),
      bodyMat,
    );
    pcb.position.set(-4.6, 0, 0);
    this.registerComponentMesh(comp.id, pcb, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'relay',
    });
    moduleGroup.add(pcb);

    // Iconic twin sky-blue SRD-05VDC rectangular relay cubes side-by-side
    const cubeSideMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1b78d0, roughness: 0.36, metalness: 0.08 }),
    );
    const ch1Tex = this.trackCircuit(createRelayCubeTexture('CH1'));
    const ch2Tex = this.trackCircuit(createRelayCubeTexture('CH2'));
    const ch1CubeMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        map: ch1Tex,
        emissive: 0x22a6ff,
        emissiveIntensity: 0,
        roughness: 0.34,
        metalness: 0.08,
      }),
    );
    const ch2CubeMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        map: ch2Tex,
        emissive: 0x22a6ff,
        emissiveIntensity: 0,
        roughness: 0.34,
        metalness: 0.08,
      }),
    );
    const cubeGeo = this.trackCircuit(new THREE.BoxGeometry(7.8, 7.6, 6.4));

    const ch1Cube = new THREE.Mesh(cubeGeo, [
      cubeSideMat,
      cubeSideMat,
      ch1CubeMat,
      cubeSideMat,
      cubeSideMat,
      cubeSideMat,
    ]);
    ch1Cube.position.set(-4.6, 4.5, -3.7);
    this.registerComponentMesh(comp.id, ch1Cube, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'relay',
    });
    moduleGroup.add(ch1Cube);

    const ch2Cube = new THREE.Mesh(cubeGeo, [
      cubeSideMat,
      cubeSideMat,
      ch2CubeMat,
      cubeSideMat,
      cubeSideMat,
      cubeSideMat,
    ]);
    ch2Cube.position.set(-4.6, 4.5, 3.7);
    this.registerComponentMesh(comp.id, ch2Cube, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'relay',
    });
    moduleGroup.add(ch2Cube);

    // Green 6-port screw terminal block along the rear (-X) edge (NO / COM / NC × 2)
    const termMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0x1d8a4e, roughness: 0.45, metalness: 0.06 }),
    );
    const termBlock = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(3.8, 5.2, 14.4)),
      termMat,
    );
    termBlock.position.set(-10.8, 3.3, 0);
    this.registerComponentMesh(comp.id, termBlock, {
      kind: 'component',
      componentId: comp.id,
      componentType: 'relay',
    });
    moduleGroup.add(termBlock);

    // 6 metallic slotted brass screw heads on top of green terminal block
    const screwMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({ color: 0xd4c285, metalness: 0.88, roughness: 0.28 }),
    );
    const screwGeo = this.trackCircuit(new THREE.CylinderGeometry(0.72, 0.72, 0.35, 12));
    for (let i = 0; i < 6; i++) {
      const sz = -5.75 + i * 2.3;
      const screw = new THREE.Mesh(screwGeo, screwMat);
      screw.position.set(-10.8, 6.02, sz);
      moduleGroup.add(screw);
    }

    // CH1 & CH2 live status LEDs right near the front input pins (+X side of PCB)
    const ch1LedMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0x2a8c50,
        emissive: 0x2be876,
        emissiveIntensity: 0,
        roughness: 0.28,
      }),
    );
    const ch1Led = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(1.4, 0.7, 1.0)),
      ch1LedMat,
    );
    ch1Led.position.set(1.8, 1.05, -3.2);
    moduleGroup.add(ch1Led);

    const ch1Glow = makeGlowSprite(0x36f082, 7.5);
    ch1Glow.position.set(1.8, 1.85, -3.2);
    moduleGroup.add(ch1Glow);
    this.trackCircuit(ch1Glow.material.map!);
    this.trackCircuit(ch1Glow.material);

    const ch2LedMat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: 0xa82824,
        emissive: 0xff3b2d,
        emissiveIntensity: 0,
        roughness: 0.28,
      }),
    );
    const ch2Led = new THREE.Mesh(
      this.trackCircuit(new THREE.BoxGeometry(1.4, 0.7, 1.0)),
      ch2LedMat,
    );
    ch2Led.position.set(1.8, 1.05, 3.2);
    moduleGroup.add(ch2Led);

    const ch2Glow = makeGlowSprite(0xff4c3d, 7.5);
    ch2Glow.position.set(1.8, 1.85, 3.2);
    moduleGroup.add(ch2Glow);
    this.trackCircuit(ch2Glow.material.map!);
    this.trackCircuit(ch2Glow.material);

    const badge = makeMicroBadgeSprite(t('2채널 릴레이', '2-Ch Relay'), 'rgba(27, 120, 208, 0.94)', '#FFFFFF');
    badge.position.set(mid.x, baseY + 14.5, mid.z);
    g.add(badge);
    this.trackCircuit(badge.material.map!);
    this.trackCircuit(badge.material);

    this.componentsGroup.add(g);
    this.componentGroups.set(comp.id, g);
    this.relays.set(comp.id, {
      id: comp.id,
      group: g,
      centerWorld,
      bodyMat,
      ch1CubeMat,
      ch2CubeMat,
      ch1LedMat,
      ch2LedMat,
      ch1Glow,
      ch2Glow,
      state: { ch1: false, ch2: false },
      labelSprite: badge,
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Jumper Wires (smooth 3D arched CatmullRomCurve3 + black DuPont housings)
  // ---------------------------------------------------------------------------
  private buildWire(wire: WireDef, wireIndex: number): void {
    const start = this.resolver.resolveEndpoint(wire.from);
    const end = this.resolver.resolveEndpoint(wire.to);
    const dist = start.distanceTo(end);

    const dupontH = 5.4;
    const startExit = start.clone().add(new THREE.Vector3(0, dupontH, 0));
    const endExit = end.clone().add(new THREE.Vector3(0, dupontH, 0));

    // Natural graceful arch proportional to span + slight deterministic vertical separation
    const archH = Math.min(28, Math.max(7.5, dist * 0.28 + (wireIndex % 4) * 2.2));
    const topY = Math.max(startExit.y, endExit.y) + archH;

    // Subtle lateral bow so parallel wires don't overlap each other
    const dirXZ = new THREE.Vector3(end.x - start.x, 0, end.z - start.z);
    if (dirXZ.lengthSq() < 0.01) dirXZ.set(1, 0, 0);
    dirXZ.normalize();
    const sideXZ = new THREE.Vector3(-dirXZ.z, 0, dirXZ.x);
    const bow = ((wireIndex % 3) - 1) * Math.min(2.8, dist * 0.05);

    const ctrl1 = startExit
      .clone()
      .lerp(endExit, 0.25)
      .addScaledVector(sideXZ, bow * 0.7);
    ctrl1.y = THREE.MathUtils.lerp(startExit.y, topY, 0.85);

    const mid = startExit
      .clone()
      .lerp(endExit, 0.5)
      .addScaledVector(sideXZ, bow);
    mid.y = topY;

    const ctrl2 = startExit
      .clone()
      .lerp(endExit, 0.75)
      .addScaledVector(sideXZ, bow * 0.7);
    ctrl2.y = THREE.MathUtils.lerp(endExit.y, topY, 0.85);

    const curve = new THREE.CatmullRomCurve3([startExit, ctrl1, mid, ctrl2, endExit]);
    const tubeGeo = this.trackCircuit(new THREE.TubeGeometry(curve, 36, 0.58, 10, false));
    const baseHex = WIRE_COLOR_HEX[wire.color] ?? 0xec7e24;
    const mat = this.trackCircuit(
      new THREE.MeshStandardMaterial({
        color: baseHex,
        roughness: 0.42,
        metalness: 0.06,
      }),
    );

    const mesh = new THREE.Mesh(tubeGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.inspectTarget = { kind: 'wire', wireId: wire.id } satisfies InspectTarget;
    this.hitTargets.push(mesh);
    this.wiresGroup.add(mesh);

    // Black DuPont connector sleeves at both endpoints (with individual wireEnd hitboxes for grabbing/dragging)
    const sleeveGeo = this.trackCircuit(new THREE.BoxGeometry(2.1, dupontH, 2.1));
    const endHitGeo = this.trackCircuit(new THREE.BoxGeometry(3.8, dupontH + 2.4, 3.8));
    const endHitMat = this.trackCircuit(new THREE.MeshBasicMaterial({ visible: false }));
    const tipGeo = this.trackCircuit(new THREE.CylinderGeometry(0.28, 0.28, 1.4, 8));
    const wireSleeveMat = this.trackCircuit(this.sharedDupontMat.clone());
    const sleeves: THREE.Mesh[] = [];
    const endPairs: Array<['from' | 'to', THREE.Vector3]> = [
      ['from', start],
      ['to', end],
    ];
    for (const [endKind, pt] of endPairs) {
      const sleeve = new THREE.Mesh(sleeveGeo, wireSleeveMat);
      sleeve.position.set(pt.x, pt.y + dupontH / 2, pt.z);
      sleeve.castShadow = true;
      sleeve.userData.inspectTarget = { kind: 'wire', wireId: wire.id } satisfies InspectTarget;
      sleeve.userData.wireEnd = endKind;
      sleeve.userData.wireId = wire.id;
      this.hitTargets.push(sleeve);
      this.wiresGroup.add(sleeve);
      sleeves.push(sleeve);

      // Generous invisible grab hitbox around the DuPont connector head
      const endHit = new THREE.Mesh(endHitGeo, endHitMat);
      endHit.position.set(pt.x, pt.y + dupontH / 2 + 0.5, pt.z);
      endHit.userData.inspectTarget = { kind: 'wire', wireId: wire.id } satisfies InspectTarget;
      endHit.userData.wireEnd = endKind;
      endHit.userData.wireId = wire.id;
      this.hitTargets.push(endHit);
      this.wiresGroup.add(endHit);

      const tip = new THREE.Mesh(tipGeo, this.sharedLeadMat);
      tip.position.set(pt.x, pt.y - 0.3, pt.z);
      this.wiresGroup.add(tip);
    }

    // Full electrical curve including connector verticals for particle animation
    const fullCurve = new THREE.CatmullRomCurve3([
      start.clone(),
      startExit,
      ctrl1,
      mid,
      ctrl2,
      endExit,
      end.clone(),
    ]);

    this.wires.set(wire.id, {
      def: wire,
      mesh,
      sleeves,
      mat,
      curve: fullCurve,
      tubeCurve: curve,
      startWorld: start.clone(),
      endWorld: end.clone(),
      dupontHeight: dupontH,
      fromKey: endpointKey(wire.from),
      toKey: endpointKey(wire.to),
      baseHex,
    });
  }

  // ---------------------------------------------------------------------------
  // 6. Simulation & Current Flow Animation
  // ---------------------------------------------------------------------------
  public applySimulation(
    sim: SimulationState,
    buttonPressed?: Record<string, boolean>,
    potAngle?: Record<string, number>,
  ): void {
    // Update LED brightness & overcurrent visuals
    for (const [id, led] of this.leds.entries()) {
      led.brightness = sim.ledBrightness[id] ?? 0;
      led.overcurrent = Boolean(sim.ledOvercurrent[id]);
    }

    // Update tactile button physical press state
    if (buttonPressed) {
      for (const [id, btn] of this.buttons.entries()) {
        btn.pressed = Boolean(buttonPressed[id] ?? buttonPressed.default);
      }
    }

    // Update potentiometer knob target angle
    if (potAngle) {
      for (const [id, pot] of this.pots.entries()) {
        const val = potAngle[id] ?? potAngle.default;
        if (typeof val === 'number') {
          pot.targetAngle01 = Math.max(0, Math.min(1, val));
        }
      }
    }

    // Update PIR motion status LED
    const pirActive = Boolean(sim.pirMotionActive);
    for (const pir of this.pirs.values()) {
      pir.motionActive = pirActive;
    }

    // Update Piezo Buzzer soundwave animation state
    const buzActive = Boolean(sim.buzzerActive);
    for (const buz of this.buzzers.values()) {
      buz.active = buzActive;
    }

    // Update IR Obstacle Sensor detection LED & reflection ring
    const obsActive = Boolean(sim.obstacleActive);
    for (const obs of this.obstacles.values()) {
      obs.active = obsActive;
    }

    // Update 4-pin RGB LED smooth color target
    for (const [id, rgb] of this.rgbLeds.entries()) {
      const col = sim.rgbColors?.[id];
      rgb.targetColor = col
        ? {
            r: Math.max(0, Math.min(1, col.r)),
            g: Math.max(0, Math.min(1, col.g)),
            b: Math.max(0, Math.min(1, col.b)),
          }
        : { r: 0, g: 0, b: 0 };
    }

    // Update 2-Channel Relay CH1 / CH2 active LEDs
    for (const [id, relay] of this.relays.entries()) {
      const st = sim.relayStates?.[id];
      relay.state = st ? { ch1: Boolean(st.ch1), ch2: Boolean(st.ch2) } : { ch1: false, ch2: false };
    }

    // Update live 0.96" I2C OLED CanvasTexture screens (dirty-checked so zero wasted repaints)
    const oledData = sim.oledDisplay ?? null;
    const oledSig = oledData
      ? `${sim.powerLedOn ? 1 : 0}|${oledData.modelTag}|${oledData.face}|${oledData.line1}|${oledData.line2}`
      : `${sim.powerLedOn ? 1 : 0}|OFF`;
    for (const oled of this.oleds.values()) {
      if (oled.lastRenderSig !== oledSig) {
        oled.lastRenderSig = oledSig;
        drawOledScreenCanvas(oled.screenCtx, oledData, sim.powerLedOn);
        oled.screenTexture.needsUpdate = true;
        oled.screenMat.emissiveIntensity = sim.powerLedOn && oledData ? 1.05 : 0.15;
      }
    }

    this.syncCurrentPaths(sim.activeCurrentPaths);
  }

  public setButtonPressed(componentId: string, pressed: boolean): void {
    const btn = this.buttons.get(componentId);
    if (btn) btn.pressed = pressed;
  }

  public setPotAngle(componentId: string, angle01: number): void {
    const pot = this.pots.get(componentId);
    if (pot) pot.targetAngle01 = Math.max(0, Math.min(1, angle01));
  }

  private syncCurrentPaths(paths: ActiveCurrentPath[]): void {
    if (!this.showCurrentFlow || paths.length === 0) {
      if (this.flowParticles.length > 0) this.clearFlow();
      return;
    }

    // Build compact signature so we only rebuild geometry when active paths actually change
    const sig = paths
      .map(
        (p) =>
          `${p.id}:${p.color}:${p.isOvercurrent ? 1 : 0}:${p.segments
            .map((s) => `${s.kind}:${endpointKey(s.from)}>${endpointKey(s.to)}:${s.wireId ?? ''}`)
            .join('|')}`,
      )
      .join('||');

    if (sig === this.lastFlowSignature) {
      // Update particle speed & brightness smoothly in place (e.g. during 03_pwm_fade)
      const intensityByPath = new Map<string, { intensity: number; over: boolean }>();
      for (const path of paths) {
        intensityByPath.set(path.id, {
          intensity: path.intensity,
          over: Boolean(path.isOvercurrent),
        });
      }
      for (const p of this.flowParticles) {
        const info = intensityByPath.get(p.pathId);
        if (!info) continue;
        const speedBase = info.over ? 1.45 : 0.35 + Math.max(0.08, info.intensity) * 0.65;
        p.speed = speedBase * (24 / Math.max(10, p.curveLen));
        p.mat.opacity = info.over ? 0.98 : 0.32 + Math.max(0, Math.min(1, info.intensity)) * 0.68;
      }
      return;
    }

    this.clearFlow();
    this.lastFlowSignature = sig;

    for (const path of paths) {
      const colorHex = path.isOvercurrent ? '#FF3B24' : path.color || '#FFC845';
      const baseColor = new THREE.Color(colorHex);
      const speedBase = path.isOvercurrent ? 1.45 : 0.42 + Math.max(0.15, path.intensity) * 0.55;

      for (const seg of path.segments) {
        const curve = this.buildSegmentCurve(seg);
        if (!curve) continue;

        const len = curve.getLength();
        if (len < 0.5) continue;

        // Subtle glowing guide line along active breadboard strips so electricity path is unmistakably visible
        if (seg.kind === 'strip') {
          const stripTubeGeo = new THREE.TubeGeometry(curve, 12, 0.38, 6, false);
          const stripTubeMat = new THREE.MeshBasicMaterial({
            color: baseColor,
            transparent: true,
            opacity: path.isOvercurrent ? 0.85 : 0.55,
          });
          this.flowDisposables.push(stripTubeGeo, stripTubeMat);
          const stripTube = new THREE.Mesh(stripTubeGeo, stripTubeMat);
          stripTube.renderOrder = 8;
          this.flowGroup.add(stripTube);
        }

        const particleCount = Math.max(2, Math.min(10, Math.round(len / 9.5)));
        for (let i = 0; i < particleCount; i++) {
          const mat = new THREE.MeshBasicMaterial({
            color: baseColor.clone().lerp(new THREE.Color(0xffffff), 0.25),
            transparent: true,
            opacity: 0.95,
          });
          this.flowDisposables.push(mat);

          const mesh = new THREE.Mesh(this.sharedParticleGeo, mat);
          mesh.renderOrder = 12;
          if (path.isOvercurrent) {
            mesh.scale.setScalar(1.22);
          }
          this.flowGroup.add(mesh);

          this.flowParticles.push({
            pathId: path.id,
            mesh,
            mat,
            curve,
            curveLen: len,
            t: i / particleCount,
            speed: speedBase * (24 / Math.max(10, len)),
            isOvercurrent: Boolean(path.isOvercurrent),
          });
        }
      }
    }
  }

  private buildSegmentCurve(seg: ActiveCurrentPath['segments'][number]): THREE.Curve<THREE.Vector3> | null {
    if (seg.kind === 'wire' && seg.wireId) {
      const wv = this.wires.get(seg.wireId);
      if (wv) {
        const segFromKey = endpointKey(seg.from);
        const pts = wv.curve.getPoints(28);
        if (segFromKey === wv.toKey && segFromKey !== wv.fromKey) {
          pts.reverse();
        }
        return new THREE.CatmullRomCurve3(pts);
      }
    }

    if (seg.kind === 'strip' && seg.from.kind === 'breadboard' && seg.to.kind === 'breadboard') {
      const p0 = this.resolver.resolveStripPoint(seg.from.hole);
      const p1 = this.resolver.resolveStripPoint(seg.to.hole);
      if (p0.distanceTo(p1) < 0.2) return null;
      return new THREE.LineCurve3(p0, p1);
    }

    if (seg.kind === 'component') {
      const p0 = this.resolver.resolveEndpoint(seg.from);
      const p1 = this.resolver.resolveEndpoint(seg.to);
      const center = seg.componentId
        ? this.componentCenters.get(seg.componentId)
        : undefined;
      const mid = center
        ? center.clone()
        : p0.clone().add(p1).multiplyScalar(0.5).add(new THREE.Vector3(0, 4.5, 0));
      return new THREE.CatmullRomCurve3([p0, mid, p1]);
    }

    const p0 = this.resolver.resolveEndpoint(seg.from);
    const p1 = this.resolver.resolveEndpoint(seg.to);
    if (p0.distanceTo(p1) < 0.2) return null;
    return new THREE.LineCurve3(p0, p1);
  }

  /** Force-rebuild strip curves when toggling X-ray mode so particle height matches internal clips */
  public invalidateCurrentFlowCurves(): void {
    this.lastFlowSignature = '';
  }

  public setCurrentFlowVisible(enabled: boolean): void {
    this.showCurrentFlow = enabled;
    this.flowGroup.visible = enabled;
    if (!enabled) {
      this.clearFlow();
    }
  }

  public setLabelsVisible(visible: boolean): void {
    this.labelsVisible = visible;
    this.refreshLabelVisibility();
  }

  private refreshLabelVisibility(): void {
    for (const led of this.leds.values()) {
      for (const s of led.labelSprites) s.visible = this.labelsVisible;
    }
    for (const r of this.resistors.values()) r.labelSprite.visible = this.labelsVisible;
    for (const b of this.buttons.values()) b.labelSprite.visible = this.labelsVisible;
    for (const p of this.pots.values()) p.labelSprite.visible = this.labelsVisible;
    for (const l of this.ldrs.values()) l.labelSprite.visible = this.labelsVisible;
    for (const d of this.dht11s.values()) d.labelSprite.visible = this.labelsVisible;
    for (const p of this.pirs.values()) p.labelSprite.visible = this.labelsVisible;
    for (const b of this.buzzers.values()) b.labelSprite.visible = this.labelsVisible;
    for (const o of this.oleds.values()) o.labelSprite.visible = this.labelsVisible;
    for (const ob of this.obstacles.values()) ob.labelSprite.visible = this.labelsVisible;
    for (const rgb of this.rgbLeds.values()) {
      for (const s of rgb.labelSprites) s.visible = this.labelsVisible;
    }
    for (const rel of this.relays.values()) rel.labelSprite.visible = this.labelsVisible;
  }

  public setTheme(theme: ThemeMode): void {
    this.theme = theme;
    this.previewWireMat.color.setHex(theme === 'dark' ? 0xe3b547 : 0x946500);
    this.refreshHighlights();
    this.rebuildSelectionFx();
    if (this.activePreviewState) {
      this.setComponentPreview(this.activePreviewState);
    }
    if (this.activeWirePreviewState) {
      this.setWirePreview(this.activeWirePreviewState);
    }
  }

  private restoreDimmedSourceWire(): void {
    for (const [mat, saved] of this.dimmedSourceWireMats.entries()) {
      mat.transparent = saved.transparent;
      mat.opacity = saved.opacity;
      mat.depthWrite = saved.depthWrite;
      mat.needsUpdate = true;
    }
    this.dimmedSourceWireMats.clear();
  }

  private clearWirePreview(): void {
    this.restoreDimmedSourceWire();
    this.wireGhostGroup.clear();
    this.wireGhostPulseObjects = [];
    for (const d of this.wireGhostDisposables) {
      d.dispose();
    }
    this.wireGhostDisposables = [];
    this.activeWirePreviewState = null;
  }

  public setWirePreview(preview: WirePreviewState | null): void {
    this.clearWirePreview();
    if (!preview) return;
    this.activeWirePreviewState = preview;

    const track = <T extends { dispose: () => void }>(d: T): T => {
      this.wireGhostDisposables.push(d);
      return d;
    };

    // 1. Dim original wire & sleeves if relocating an existing wire
    if (preview.sourceWireId) {
      const orig = this.wires.get(preview.sourceWireId);
      if (orig) {
        const meshes = [orig.mesh, ...orig.sleeves];
        for (const m of meshes) {
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          for (const mat of mats) {
            if (!this.dimmedSourceWireMats.has(mat)) {
              this.dimmedSourceWireMats.set(mat, {
                transparent: mat.transparent,
                opacity: mat.opacity,
                depthWrite: mat.depthWrite,
              });
            }
            mat.transparent = true;
            mat.opacity = Math.min(mat.opacity, 0.25);
            mat.depthWrite = false;
            mat.needsUpdate = true;
          }
        }
      }
    }

    const start = this.resolver.resolveEndpoint(preview.wire.from);
    const end = this.resolver.resolveEndpoint(preview.wire.to);
    const dist = start.distanceTo(end);

    const statusHex = preview.valid
      ? this.theme === 'dark'
        ? 0x3dbe7e
        : 0x1f8a57
      : 0xef4444;
    const accentHex = preview.valid
      ? this.theme === 'dark'
        ? 0xf5c84c
        : 0xd99400
      : 0xef4444;
    const wireBaseHex = WIRE_COLOR_HEX[preview.wire.color] ?? accentHex;

    // Endpoint glowing rings
    const ringGeo = track(new THREE.TorusGeometry(2.05, 0.32, 10, 32));
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: preview.valid ? accentHex : 0xef4444,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
      }),
    );

    const dupontH = 5.4;
    const sleeveGeo = track(new THREE.BoxGeometry(2.35, dupontH, 2.35));
    const sleeveMat = track(
      new THREE.MeshStandardMaterial({
        color: preview.valid ? 0x262d33 : 0x7f1d1d,
        emissive: preview.valid ? accentHex : 0xef4444,
        emissiveIntensity: 0.75,
        transparent: true,
        opacity: 0.76,
        depthWrite: false,
      }),
    );

    const endPairs: Array<['from' | 'to', THREE.Vector3]> =
      dist < 0.2 ? [['from', start]] : [['from', start], ['to', end]];
    const activeEndKey =
      this.activeWireEnd &&
      (this.activeWireEnd.wireId === preview.sourceWireId ||
        this.activeWireEnd.wireId === preview.wire.id)
        ? this.activeWireEnd.end
        : null;

    const activeRingGeo = track(new THREE.TorusGeometry(2.75, 0.38, 12, 36));
    const activeRingMat = track(
      new THREE.MeshBasicMaterial({
        color: preview.valid ? 0x3dbe7e : 0xef4444,
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
      }),
    );
    const activeCapGeo = track(new THREE.SphereGeometry(1.38, 16, 12));

    for (const [endKind, pt] of endPairs) {
      const isActiveEnd = activeEndKey === endKind;
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(pt.x, pt.y + 0.3, pt.z);
      ring.renderOrder = 17;
      this.wireGhostGroup.add(ring);
      this.wireGhostPulseObjects.push(ring);

      if (isActiveEnd) {
        const outerRing = new THREE.Mesh(activeRingGeo, activeRingMat);
        outerRing.rotation.x = Math.PI / 2;
        outerRing.position.set(pt.x, pt.y + 0.36, pt.z);
        outerRing.renderOrder = 18;
        this.wireGhostGroup.add(outerRing);
        this.wireGhostPulseObjects.push(outerRing);

        const cap = new THREE.Mesh(activeCapGeo, activeRingMat);
        cap.position.set(pt.x, pt.y + dupontH + 0.95, pt.z);
        cap.renderOrder = 18;
        this.wireGhostGroup.add(cap);
        this.wireGhostPulseObjects.push(cap);
      }

      const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
      sleeve.position.set(pt.x, pt.y + dupontH / 2, pt.z);
      sleeve.renderOrder = 16;
      this.wireGhostGroup.add(sleeve);
    }

    let labelPos = start.clone().add(new THREE.Vector3(0, 12, 0));

    if (dist >= 0.2) {
      const startExit = start.clone().add(new THREE.Vector3(0, dupontH, 0));
      const endExit = end.clone().add(new THREE.Vector3(0, dupontH, 0));
      const archH = Math.min(30, Math.max(9.5, dist * 0.3 + 2.5));
      const topY = Math.max(startExit.y, endExit.y) + archH;

      const ctrl1 = startExit.clone().lerp(endExit, 0.25);
      ctrl1.y = THREE.MathUtils.lerp(startExit.y, topY, 0.85);
      const mid = startExit.clone().lerp(endExit, 0.5);
      mid.y = topY;
      const ctrl2 = startExit.clone().lerp(endExit, 0.75);
      ctrl2.y = THREE.MathUtils.lerp(endExit.y, topY, 0.85);

      const curve = new THREE.CatmullRomCurve3([startExit, ctrl1, mid, ctrl2, endExit]);

      // Inner ghost wire reflecting chosen color
      const wireGeo = track(new THREE.TubeGeometry(curve, 36, 0.66, 10, false));
      const wireMat = track(
        new THREE.MeshStandardMaterial({
          color: preview.valid ? wireBaseHex : 0xef4444,
          emissive: statusHex,
          emissiveIntensity: 0.62,
          roughness: 0.3,
          transparent: true,
          opacity: 0.86,
          depthWrite: false,
        }),
      );
      const wireMesh = new THREE.Mesh(wireGeo, wireMat);
      wireMesh.renderOrder = 16;
      this.wireGhostGroup.add(wireMesh);

      // Soft outer glow sheath
      const sheathGeo = track(new THREE.TubeGeometry(curve, 36, 1.15, 10, false));
      const sheathMat = track(
        new THREE.MeshBasicMaterial({
          color: preview.valid ? accentHex : 0xef4444,
          transparent: true,
          opacity: 0.36,
          depthWrite: false,
        }),
      );
      const sheath = new THREE.Mesh(sheathGeo, sheathMat);
      sheath.renderOrder = 15;
      this.wireGhostGroup.add(sheath);

      labelPos = mid.clone().add(new THREE.Vector3(0, 4.6, 0));
    }

    if (preview.label) {
      const badge = makePreviewLabelSprite(preview.label, preview.valid, this.theme === 'dark');
      badge.position.copy(labelPos);
      this.wireGhostGroup.add(badge);
      track(badge.material.map!);
      track(badge.material);
    }
  }

  private restoreDimmedSource(): void {
    for (const [mat, saved] of this.dimmedSourceMats.entries()) {
      mat.transparent = saved.transparent;
      mat.opacity = saved.opacity;
      mat.depthWrite = saved.depthWrite;
      mat.needsUpdate = true;
    }
    this.dimmedSourceMats.clear();
  }

  private clearComponentPreview(): void {
    this.restoreDimmedSource();
    this.ghostPreviewGroup.clear();
    this.ghostPulseObjects = [];
    for (const d of this.ghostDisposables) {
      d.dispose();
    }
    this.ghostDisposables = [];
    this.activePreviewState = null;
  }

  public setComponentPreview(preview: ComponentPreviewState | null): void {
    this.clearComponentPreview();
    if (!preview) return;
    this.activePreviewState = preview;

    const trackGhost = <T extends { dispose: () => void }>(d: T): T => {
      this.ghostDisposables.push(d);
      return d;
    };

    // 1. Dim original component if moving an existing component
    if (preview.sourceComponentId) {
      const srcGroup = this.componentGroups.get(preview.sourceComponentId);
      if (srcGroup) {
        srcGroup.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.visible) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const mat of mats) {
              if (!this.dimmedSourceMats.has(mat)) {
                this.dimmedSourceMats.set(mat, {
                  transparent: mat.transparent,
                  opacity: mat.opacity,
                  depthWrite: mat.depthWrite,
                });
              }
              mat.transparent = true;
              mat.opacity = Math.min(mat.opacity, 0.28);
              mat.depthWrite = false;
              mat.needsUpdate = true;
            }
          }
        });
      }
    }

    // 2. Build translucent glowing ghost matching the exact 3D component shape
    const tintHex = preview.valid
      ? this.theme === 'dark'
        ? 0x3dbe7e
        : 0x22995d
      : 0xef4444;
    const accentHex = preview.valid
      ? this.theme === 'dark'
        ? 0xe3b547
        : 0xd99400
      : 0xff5a5a;

    const ghostBodyMat = trackGhost(
      new THREE.MeshStandardMaterial({
        color: tintHex,
        emissive: tintHex,
        emissiveIntensity: 0.65,
        roughness: 0.3,
        metalness: 0.1,
        transparent: true,
        opacity: 0.64,
        depthWrite: false,
      }),
    );
    const ghostLeadMat = trackGhost(
      new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 0.75,
        roughness: 0.25,
        metalness: 0.4,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    );

    const comp = preview.component;
    let ghostCenter = new THREE.Vector3();
    let labelY = 16;

    const addGhostTube = (pts: THREE.Vector3[], radius = 0.28) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const mesh = new THREE.Mesh(
        trackGhost(new THREE.TubeGeometry(curve, 12, radius, 8, false)),
        ghostLeadMat,
      );
      mesh.renderOrder = 16;
      this.ghostPreviewGroup.add(mesh);
    };

    if (comp.type === 'led') {
      const anodePos = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.anode });
      const cathodePos = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.cathode });
      const mid = anodePos.clone().add(cathodePos).multiplyScalar(0.5);
      const bodyBaseY = mid.y + 6.4;
      ghostCenter.set(mid.x, bodyBaseY + 2.8, mid.z);
      labelY = bodyBaseY + 7.8;

      const dir = new THREE.Vector3(anodePos.x - cathodePos.x, 0, anodePos.z - cathodePos.z);
      const dist = Math.max(0.5, dir.length());
      const dirNorm = dir.clone().normalize();
      const legTopOffset = Math.min(1.15, dist * 0.42);

      // Long anode (+) leg with visible dog-leg kink + short straight cathode (-) leg
      const anodeTop = new THREE.Vector3(
        mid.x + dirNorm.x * legTopOffset,
        bodyBaseY + 0.5,
        mid.z + dirNorm.z * legTopOffset,
      );
      const cathodeTop = new THREE.Vector3(
        mid.x - dirNorm.x * legTopOffset,
        bodyBaseY + 0.5,
        mid.z - dirNorm.z * legTopOffset,
      );
      const anodeMid = new THREE.Vector3(
        anodePos.x + dirNorm.x * 0.45,
        mid.y + 3.4,
        anodePos.z + dirNorm.z * 0.45,
      );
      addGhostTube([anodePos, anodeMid, anodeTop], 0.28);
      addGhostTube([cathodePos, new THREE.Vector3(cathodePos.x, mid.y + 3.2, cathodePos.z), cathodeTop], 0.28);

      const ledTint = preview.valid ? (LED_PALETTE[comp.color]?.emissive ?? tintHex) : 0xef4444;
      const ledDomeMat = trackGhost(
        new THREE.MeshStandardMaterial({
          color: ledTint,
          emissive: preview.valid ? ledTint : 0xef4444,
          emissiveIntensity: 0.72,
          roughness: 0.2,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
        }),
      );
      const head = new THREE.Group();
      head.position.set(mid.x, bodyBaseY, mid.z);
      head.rotation.y = Math.atan2(dirNorm.x, dirNorm.z);
      const rim = new THREE.Mesh(trackGhost(new THREE.CylinderGeometry(2.75, 2.85, 0.85, 20)), ledDomeMat);
      rim.position.y = 0.425;
      const flatMark = new THREE.Mesh(
        trackGhost(new THREE.BoxGeometry(2.6, 0.88, 0.35)),
        ghostLeadMat,
      );
      flatMark.position.set(0, 0.43, -2.55);
      const barrel = new THREE.Mesh(trackGhost(new THREE.CylinderGeometry(2.45, 2.48, 3.6, 20)), ledDomeMat);
      barrel.position.y = 2.55;
      const dome = new THREE.Mesh(
        trackGhost(new THREE.SphereGeometry(2.45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
        ledDomeMat,
      );
      dome.position.y = 4.35;
      head.add(rim, flatMark, barrel, dome);
      head.traverse((o) => {
        if (o instanceof THREE.Mesh) o.renderOrder = 16;
      });
      this.ghostPreviewGroup.add(head);

      // Always show compact + / - polarity cues oriented cleanly for vertical (0°/180°) & horizontal (90°/270°) LEDs
      const isHoriz = Math.abs(dirNorm.x) > Math.abs(dirNorm.z);
      const plusTag = makeMicroBadgeSprite('+', 'rgba(215, 56, 43, 0.94)', '#FFFFFF');
      plusTag.scale.set(3.2, 1.8, 1);
      const minusTag = makeMicroBadgeSprite('−', 'rgba(46, 111, 212, 0.94)', '#FFFFFF');
      minusTag.scale.set(3.2, 1.8, 1);
      if (isHoriz) {
        plusTag.position.set(anodePos.x + dirNorm.x * 1.3, mid.y + 4.4, anodePos.z - 2.3);
        minusTag.position.set(cathodePos.x - dirNorm.x * 1.3, mid.y + 4.0, cathodePos.z - 2.3);
      } else {
        plusTag.position.set(anodePos.x + 2.2, mid.y + 4.4, anodePos.z + dirNorm.z * 0.6);
        minusTag.position.set(cathodePos.x + 2.2, mid.y + 4.0, cathodePos.z - dirNorm.z * 0.6);
      }
      this.ghostPreviewGroup.add(plusTag);
      trackGhost(plusTag.material.map!);
      trackGhost(plusTag.material);
      this.ghostPreviewGroup.add(minusTag);
      trackGhost(minusTag.material.map!);
      trackGhost(minusTag.material);
    } else if (comp.type === 'resistor') {
      const posA = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.pinA });
      const posB = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.pinB });
      const mid = posA.clone().add(posB).multiplyScalar(0.5);
      const bodyY = mid.y + 3.0;
      ghostCenter.set(mid.x, bodyY, mid.z);
      labelY = bodyY + 5.2;

      const delta = new THREE.Vector3(posB.x - posA.x, 0, posB.z - posA.z);
      const span = Math.max(2.4, delta.length());
      const dir = delta.lengthSq() > 0.001 ? delta.clone().normalize() : new THREE.Vector3(0, 0, 1);
      const bodyLen = Math.min(6.4, Math.max(3.6, span - 1.2));
      const bodyEdgeDist = Math.max(0.25, (span - bodyLen) / 2);

      addGhostTube([
        posA,
        posA.clone().add(new THREE.Vector3(0, 1.2, 0)),
        new THREE.Vector3(posA.x, bodyY, posA.z),
        new THREE.Vector3(posA.x, bodyY, posA.z).addScaledVector(dir, bodyEdgeDist + 0.35),
      ]);
      addGhostTube([
        posB,
        posB.clone().add(new THREE.Vector3(0, 1.2, 0)),
        new THREE.Vector3(posB.x, bodyY, posB.z),
        new THREE.Vector3(posB.x, bodyY, posB.z).addScaledVector(dir, -(bodyEdgeDist + 0.35)),
      ]);

      const bodyGroup = new THREE.Group();
      bodyGroup.position.set(mid.x, bodyY, mid.z);
      bodyGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const resTex = trackGhost(createResistorTexture(comp.ohms));
      const resGhostMat = trackGhost(
        new THREE.MeshStandardMaterial({
          map: resTex,
          color: preview.valid ? 0xd9ffea : 0xff9a9a,
          emissive: tintHex,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        }),
      );
      const cyl = new THREE.Mesh(trackGhost(new THREE.CylinderGeometry(1.18, 1.18, bodyLen, 16)), resGhostMat);
      cyl.renderOrder = 16;
      bodyGroup.add(cyl);
      this.ghostPreviewGroup.add(bodyGroup);
    } else if (comp.type === 'button') {
      const pTL = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.topLeft });
      const pTR = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.topRight });
      const pBL = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.bottomLeft });
      const pBR = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.bottomRight });
      const center = pTL.clone().add(pTR).add(pBL).add(pBR).multiplyScalar(0.25);
      ghostCenter.set(center.x, center.y + 3.0, center.z);
      labelY = center.y + 9.2;

      for (const legPos of [pTL, pTR, pBL, pBR]) {
        const knee = new THREE.Vector3(legPos.x, center.y + 1.5, legPos.z);
        const into = new THREE.Vector3(
          THREE.MathUtils.lerp(legPos.x, center.x, 0.35),
          center.y + 1.5,
          THREE.MathUtils.lerp(legPos.z, center.z, 0.35),
        );
        addGhostTube([legPos, knee, into]);
      }

      const btnOrientDeg =
        (comp as ButtonComponent & { orientation?: 0 | 90 | 180 | 270 }).orientation ??
        (comp.internalPairAxis === 'vertical' ? 90 : 0);
      const btnGhostGroup = new THREE.Group();
      btnGhostGroup.position.set(center.x, center.y, center.z);
      btnGhostGroup.rotation.y = -(btnOrientDeg * Math.PI) / 180;

      const body = new THREE.Mesh(trackGhost(new THREE.BoxGeometry(6.6, 3.2, 6.6)), ghostBodyMat);
      body.position.set(0, 1.9, 0);
      body.renderOrder = 16;
      const cap = new THREE.Mesh(trackGhost(new THREE.CylinderGeometry(2.15, 2.25, 2.2, 20)), ghostLeadMat);
      cap.position.set(0, 4.85, 0);
      cap.renderOrder = 16;
      const barGeo = trackGhost(new THREE.BoxGeometry(4.6, 0.16, 0.42));
      for (const bz of [-2.4, 2.4]) {
        const bar = new THREE.Mesh(barGeo, ghostLeadMat);
        bar.position.set(0, 3.68, bz);
        bar.renderOrder = 17;
        btnGhostGroup.add(bar);
      }
      btnGhostGroup.add(body, cap);
      this.ghostPreviewGroup.add(btnGhostGroup);
    } else if (comp.type === 'potentiometer') {
      const pLeft = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.leftPin });
      const pWiper = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.wiperPin });
      const pRight = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.rightPin });

      const axis = pRight.clone().sub(pLeft);
      axis.y = 0;
      if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
      axis.normalize();
      const perp = new THREE.Vector3(-axis.z, 0, axis.x);
      const bodyCenterXZ = pWiper.clone().addScaledVector(perp, -2.6);
      const baseY = pWiper.y;
      const baseRotY = Math.atan2(axis.x, axis.z);
      ghostCenter.set(bodyCenterXZ.x, baseY + 5.5, bodyCenterXZ.z);
      labelY = baseY + 17.8;

      for (const p of [pLeft, pWiper, pRight]) {
        const top = p.clone().add(new THREE.Vector3(0, 3.2, 0));
        const inward = top.clone().addScaledVector(perp, -1.6);
        addGhostTube([p, top, inward], 0.3);
      }

      const housing = new THREE.Mesh(
        trackGhost(new THREE.CylinderGeometry(5.6, 5.6, 5.2, 22)),
        ghostBodyMat,
      );
      housing.position.set(bodyCenterXZ.x, baseY + 4.4, bodyCenterXZ.z);
      housing.renderOrder = 16;

      const knobGroup = new THREE.Group();
      knobGroup.position.set(bodyCenterXZ.x, baseY + 11.4, bodyCenterXZ.z);
      knobGroup.rotation.y = baseRotY;
      const knob = new THREE.Mesh(
        trackGhost(new THREE.CylinderGeometry(3.9, 4.15, 5.6, 18)),
        ghostLeadMat,
      );
      knob.renderOrder = 16;
      const ptr = new THREE.Mesh(trackGhost(new THREE.BoxGeometry(0.7, 0.45, 3.2)), ghostLeadMat);
      ptr.position.set(0, 2.86, -1.2);
      ptr.renderOrder = 17;
      knobGroup.add(knob, ptr);
      this.ghostPreviewGroup.add(housing, knobGroup);
    } else if (comp.type === 'ldr') {
      const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
      const pSig = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.sig });
      const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
      const axis = pGnd.clone().sub(pVcc);
      axis.y = 0;
      const span = Math.max(5.08, axis.length());
      if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
      axis.normalize();
      const rotY = Math.atan2(axis.x, axis.z);
      const baseY = pSig.y;
      ghostCenter.set(pSig.x, baseY + 4.8, pSig.z);
      labelY = baseY + 11.2;

      for (const pt of [pVcc, pSig, pGnd]) {
        addGhostTube([pt, pt.clone().add(new THREE.Vector3(0, 3.3, 0))], 0.3);
      }
      const grp = new THREE.Group();
      grp.position.set(pSig.x, baseY + 3.4, pSig.z);
      grp.rotation.y = rotY;
      const pcb = new THREE.Mesh(
        trackGhost(new THREE.BoxGeometry(7.2, 1.35, Math.max(8.6, span + 2.6))),
        ghostBodyMat,
      );
      const disc = new THREE.Mesh(
        trackGhost(new THREE.CylinderGeometry(2.75, 2.75, 1.45, 20)),
        ghostLeadMat,
      );
      disc.position.set(0.5, 2.55, -0.6);
      pcb.renderOrder = 16;
      disc.renderOrder = 16;
      grp.add(pcb, disc);
      this.ghostPreviewGroup.add(grp);
    } else if (comp.type === 'dht11') {
      const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
      const pData = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.data });
      const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
      const axis = pGnd.clone().sub(pVcc);
      axis.y = 0;
      const span = Math.max(5.08, axis.length());
      if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
      axis.normalize();
      const rotY = Math.atan2(axis.x, axis.z);
      const baseY = pData.y;
      ghostCenter.set(pData.x, baseY + 7.2, pData.z);
      labelY = baseY + 16.5;

      for (const pt of [pVcc, pData, pGnd]) {
        addGhostTube([pt, pt.clone().add(new THREE.Vector3(0, 3.0, 0))], 0.3);
      }
      const grp = new THREE.Group();
      grp.position.set(pData.x, baseY + 2.8, pData.z);
      grp.rotation.y = rotY;
      const housing = new THREE.Mesh(
        trackGhost(new THREE.BoxGeometry(5.6, 10.2, Math.max(8.6, span + 1.8))),
        ghostBodyMat,
      );
      housing.position.y = 5.65;
      housing.renderOrder = 16;
      grp.add(housing);
      this.ghostPreviewGroup.add(grp);
    } else if (comp.type === 'pir') {
      const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
      const pOut = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.out });
      const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
      const axis = pGnd.clone().sub(pVcc);
      axis.y = 0;
      if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
      axis.normalize();
      const rotY = Math.atan2(axis.x, axis.z);
      const baseY = pOut.y;
      ghostCenter.set(pOut.x, baseY + 6.8, pOut.z);
      labelY = baseY + 13.5;

      for (const pt of [pVcc, pOut, pGnd]) {
        addGhostTube([pt, pt.clone().add(new THREE.Vector3(0, 3.4, 0))], 0.3);
      }
      const grp = new THREE.Group();
      grp.position.set(pOut.x, baseY + 3.4, pOut.z);
      grp.rotation.y = rotY;
      const pcb = new THREE.Mesh(trackGhost(new THREE.BoxGeometry(12.2, 1.35, 12.2)), ghostBodyMat);
      const dome = new THREE.Mesh(trackGhost(new THREE.IcosahedronGeometry(4.7, 1)), ghostLeadMat);
      dome.scale.set(1, 0.78, 1);
      dome.position.set(0.3, 2.0, 0);
      pcb.renderOrder = 16;
      dome.renderOrder = 16;
      grp.add(pcb, dome);
      this.ghostPreviewGroup.add(grp);
    } else if (comp.type === 'buzzer') {
      const pPos = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.pos });
      const pNeg = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.neg });
      const mid = pPos.clone().add(pNeg).multiplyScalar(0.5);
      const baseY = mid.y;
      ghostCenter.set(mid.x, baseY + 4.4, mid.z);
      labelY = baseY + 12.0;

      for (const pt of [pPos, pNeg]) {
        addGhostTube([pt, pt.clone().add(new THREE.Vector3(0, 2.2, 0))], 0.3);
      }
      const cyl = new THREE.Mesh(
        trackGhost(new THREE.CylinderGeometry(5.5, 5.5, 7.4, 24)),
        ghostBodyMat,
      );
      cyl.position.set(mid.x, baseY + 4.5, mid.z);
      cyl.renderOrder = 16;
      this.ghostPreviewGroup.add(cyl);
    } else if (comp.type === 'oled') {
      const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
      const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
      const pScl = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.scl });
      const pSda = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.sda });
      const mid = pGnd.clone().add(pVcc).add(pScl).add(pSda).multiplyScalar(0.25);
      const axis = pSda.clone().sub(pGnd);
      axis.y = 0;
      const span = Math.max(7.62, axis.length());
      if (axis.lengthSq() < 0.01) axis.set(1, 0, 0);
      axis.normalize();
      const orientDeg = comp.orientation ?? 0;
      const baseY = mid.y;
      ghostCenter.set(mid.x, baseY + 6.4, mid.z);
      labelY = baseY + 13.5;

      for (const pt of [pGnd, pVcc, pScl, pSda]) {
        addGhostTube([pt, pt.clone().add(new THREE.Vector3(0, 4.8, 0))], 0.3);
      }
      const grp = new THREE.Group();
      grp.position.set(mid.x, baseY + 5.6, mid.z);
      grp.rotation.order = 'YXZ';
      grp.rotation.y = -(orientDeg * Math.PI) / 180;
      grp.rotation.x = 0.24;
      const pcbW = 20.4;
      const pcbD = Math.max(15.6, span + 4.4);
      const pcb = new THREE.Mesh(trackGhost(new THREE.BoxGeometry(pcbW, 1.4, pcbD)), ghostBodyMat);
      const scr = new THREE.Mesh(
        trackGhost(new THREE.BoxGeometry(pcbW - 2.2, 0.85, 10.6)),
        ghostLeadMat,
      );
      scr.position.set(0, 1.15, 0.45);
      pcb.renderOrder = 16;
      scr.renderOrder = 16;
      grp.add(pcb, scr);
      this.ghostPreviewGroup.add(grp);
    } else if (comp.type === 'obstacle') {
      const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
      const pOut = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.out });
      const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
      const axis = pGnd.clone().sub(pVcc);
      axis.y = 0;
      const span = Math.max(5.08, axis.length());
      if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
      axis.normalize();
      const rotY = Math.atan2(axis.x, axis.z);
      const baseY = pOut.y;
      ghostCenter.set(pOut.x, baseY + 5.0, pOut.z);
      labelY = baseY + 11.4;

      for (const pt of [pVcc, pOut, pGnd]) {
        addGhostTube([pt, pt.clone().add(new THREE.Vector3(0, 3.4, 0))], 0.3);
      }
      const grp = new THREE.Group();
      grp.position.set(pOut.x, baseY + 3.4, pOut.z);
      grp.rotation.y = rotY;
      const pcb = new THREE.Mesh(
        trackGhost(new THREE.BoxGeometry(13.2, 1.35, Math.max(9.6, span + 3.0))),
        ghostBodyMat,
      );
      pcb.position.set(2.4, 0, 0);
      pcb.renderOrder = 16;
      grp.add(pcb);
      const diodeGeo = trackGhost(new THREE.CylinderGeometry(1.45, 1.45, 3.8, 12));
      for (const dz of [-2.0, 2.0]) {
        const d = new THREE.Mesh(diodeGeo, ghostLeadMat);
        d.rotation.z = -Math.PI / 2;
        d.position.set(10.2, 1.4, dz);
        d.renderOrder = 16;
        grp.add(d);
      }
      this.ghostPreviewGroup.add(grp);
    } else if (comp.type === 'rgb_led') {
      const pR = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.r });
      const pCommon = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.common });
      const pG = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.g });
      const pB = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.b });
      const mid = pR.clone().add(pCommon).add(pG).add(pB).multiplyScalar(0.25);
      const bodyBaseY = mid.y + 7.4;
      ghostCenter.set(mid.x, bodyBaseY + 2.8, mid.z);
      labelY = bodyBaseY + 8.6;

      for (const pt of [pR, pCommon, pG, pB]) {
        addGhostTube([pt, new THREE.Vector3(mid.x, bodyBaseY + 0.5, mid.z)], 0.25);
      }
      const barrel = new THREE.Mesh(
        trackGhost(new THREE.CylinderGeometry(2.55, 2.58, 3.7, 20)),
        ghostBodyMat,
      );
      barrel.position.set(mid.x, bodyBaseY + 2.65, mid.z);
      barrel.renderOrder = 16;
      const dome = new THREE.Mesh(
        trackGhost(new THREE.SphereGeometry(2.55, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
        ghostLeadMat,
      );
      dome.position.set(mid.x, bodyBaseY + 4.5, mid.z);
      dome.renderOrder = 16;
      this.ghostPreviewGroup.add(barrel, dome);
    } else if (comp.type === 'relay') {
      const pVcc = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.vcc });
      const pIn1 = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.in1 });
      const pIn2 = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.in2 });
      const pGnd = this.resolver.resolveEndpoint({ kind: 'breadboard', hole: comp.gnd });
      const mid = pVcc.clone().add(pIn1).add(pIn2).add(pGnd).multiplyScalar(0.25);
      const axis = pGnd.clone().sub(pVcc);
      axis.y = 0;
      const span = Math.max(7.62, axis.length());
      if (axis.lengthSq() < 0.01) axis.set(0, 0, 1);
      axis.normalize();
      const rotY = Math.atan2(axis.x, axis.z);
      const baseY = mid.y;
      ghostCenter.set(mid.x, baseY + 7.2, mid.z);
      labelY = baseY + 14.8;

      for (const pt of [pVcc, pIn1, pIn2, pGnd]) {
        addGhostTube([pt, pt.clone().add(new THREE.Vector3(0, 3.4, 0))], 0.3);
      }
      const grp = new THREE.Group();
      grp.position.set(mid.x, baseY + 3.4, mid.z);
      grp.rotation.y = rotY;
      const pcb = new THREE.Mesh(
        trackGhost(new THREE.BoxGeometry(16.8, 1.45, Math.max(17.4, span + 6.4))),
        ghostBodyMat,
      );
      pcb.position.set(-4.6, 0, 0);
      pcb.renderOrder = 16;
      grp.add(pcb);
      const cubeGeo = trackGhost(new THREE.BoxGeometry(7.8, 7.6, 6.4));
      for (const dz of [-3.7, 3.7]) {
        const c = new THREE.Mesh(cubeGeo, ghostLeadMat);
        c.position.set(-4.6, 4.5, dz);
        c.renderOrder = 16;
        grp.add(c);
      }
      this.ghostPreviewGroup.add(grp);
    }

    // 3. Pulsing ghost footprint ring
    const ringGeo = trackGhost(new THREE.TorusGeometry(4.8, 0.28, 10, 36));
    const ringMat = trackGhost(
      new THREE.MeshBasicMaterial({
        color: preview.valid ? accentHex : 0xef4444,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    const haloRing = new THREE.Mesh(ringGeo, ringMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.set(ghostCenter.x, 9.32, ghostCenter.z);
    haloRing.renderOrder = 15;
    this.ghostPreviewGroup.add(haloRing);
    this.ghostPulseObjects.push(haloRing);

    // 4. Dashed movement guide arc from original component to new preview position
    if (preview.sourceComponentId) {
      const originCenter = this.componentCenters.get(preview.sourceComponentId);
      if (originCenter && originCenter.distanceTo(ghostCenter) > 0.6) {
        const midPt = originCenter.clone().add(ghostCenter).multiplyScalar(0.5);
        midPt.y = Math.max(originCenter.y, ghostCenter.y) + Math.min(14, 4 + originCenter.distanceTo(ghostCenter) * 0.25);
        const guideCurve = new THREE.CatmullRomCurve3([originCenter.clone(), midPt, ghostCenter.clone()]);
        const guideGeo = trackGhost(new THREE.BufferGeometry().setFromPoints(guideCurve.getPoints(28)));
        const guideMat = trackGhost(
          new THREE.LineDashedMaterial({
            color: preview.valid ? accentHex : 0xef4444,
            dashSize: 1.6,
            gapSize: 1.0,
            transparent: true,
            opacity: 0.92,
            depthTest: false,
          }),
        );
        const guideLine = new THREE.Line(guideGeo, guideMat);
        guideLine.computeLineDistances();
        guideLine.renderOrder = 17;
        this.ghostPreviewGroup.add(guideLine);
      }
    }

    // 5. Optional crisp floating coordinate badge above the ghost
    if (preview.label) {
      const badge = makePreviewLabelSprite(preview.label, preview.valid, this.theme === 'dark');
      badge.position.set(ghostCenter.x, labelY, ghostCenter.z);
      this.ghostPreviewGroup.add(badge);
      trackGhost(badge.material.map!);
      trackGhost(badge.material);
    }
  }

  public setHoveredTarget(target: InspectTarget | null): void {
    this.hoveredTarget = target;
    this.refreshHighlights();
  }

  public setSelectedTarget(target: InspectTarget | null): void {
    this.selectedTarget = target;
    this.refreshHighlights();
    this.rebuildSelectionFx();
  }

  public setActiveWireEnd(active: { wireId: string; end: 'from' | 'to' } | null): void {
    this.activeWireEnd = active;
    this.rebuildSelectionFx();
    if (this.activeWirePreviewState) {
      this.setWirePreview(this.activeWirePreviewState);
    }
  }

  public getComponentFocusBounds(
    componentId: string,
  ): { center: THREE.Vector3; radius: number } | null {
    const meshes = this.componentMeshes.get(componentId);
    if (!meshes || meshes.length === 0) {
      const fallback = this.componentCenters.get(componentId);
      return fallback ? { center: fallback.clone(), radius: 6.5 } : null;
    }

    this.componentsGroup.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const m of meshes) {
      if (!m.visible) continue;
      box.expandByObject(m);
    }
    if (box.isEmpty()) {
      const fallback = this.componentCenters.get(componentId);
      return fallback ? { center: fallback.clone(), radius: 6.5 } : null;
    }
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const radius = Math.max(4.5, size.length() * 0.5);
    return { center, radius };
  }

  public getWireFocusBounds(
    wireId: string,
  ): { center: THREE.Vector3; radius: number; start: THREE.Vector3; end: THREE.Vector3 } | null {
    const wv = this.wires.get(wireId);
    if (!wv) return null;

    const box = new THREE.Box3();
    box.expandByPoint(wv.startWorld);
    box.expandByPoint(wv.endWorld);
    for (const pt of wv.curve.getPoints(20)) {
      box.expandByPoint(pt);
    }
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const radius = Math.max(8, size.length() * 0.5);
    return {
      center,
      radius,
      start: wv.startWorld.clone(),
      end: wv.endWorld.clone(),
    };
  }

  private rebuildSelectionFx(): void {
    this.clearSelectionFx();
    const sel = this.selectedTarget;
    if (!sel && !this.activeWireEnd) return;

    const glowHex = this.theme === 'dark' ? 0xf5c84c : 0xd98a00;
    const brightHex = this.theme === 'dark' ? 0xffe48a : 0xffb72b;

    if (sel?.kind === 'component') {
      const meshes = this.componentMeshes.get(sel.componentId);
      if (!meshes || meshes.length === 0) return;

      this.componentsGroup.updateMatrixWorld(true);
      const box = new THREE.Box3();
      for (const m of meshes) {
        if (!m.visible) continue;
        box.expandByObject(m);
      }
      if (box.isEmpty()) return;

      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);

      // 1. Crisp glowing base halo ring around component footprint on breadboard surface
      const footprintR = Math.max(3.6, Math.hypot(size.x, size.z) * 0.55 + 1.4);
      const ringGeo = new THREE.TorusGeometry(footprintR, 0.34, 12, 40);
      const ringMat = new THREE.MeshBasicMaterial({
        color: glowHex,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      this.selectionFxDisposables.push(ringGeo, ringMat);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(center.x, Math.max(9.28, box.min.y + 0.35), center.z);
      ring.renderOrder = 14;
      this.selectionFxGroup.add(ring);
      this.selectionPulseObjects.push(ring);

      // 2. Subtle luminous wireframe bounding box framing the selected component
      const pad = 1.6;
      const boxGeo = new THREE.BoxGeometry(size.x + pad, size.y + pad, size.z + pad);
      const edgesGeo = new THREE.EdgesGeometry(boxGeo);
      boxGeo.dispose();
      const edgesMat = new THREE.LineBasicMaterial({
        color: brightHex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });
      this.selectionFxDisposables.push(edgesGeo, edgesMat);
      const frame = new THREE.LineSegments(edgesGeo, edgesMat);
      frame.position.copy(center);
      frame.renderOrder = 14;
      this.selectionFxGroup.add(frame);
      return;
    }

    const wireIdToHighlight =
      sel?.kind === 'wire'
        ? sel.wireId
        : this.activeWireEnd
          ? this.activeWireEnd.wireId
          : null;

    if (wireIdToHighlight) {
      const wv = this.wires.get(wireIdToHighlight);
      if (!wv) return;

      // 1. Luminous translucent outer glow sheath wrapping the entire wire arch
      const sheathGeo = new THREE.TubeGeometry(wv.tubeCurve, 36, 1.18, 12, false);
      const sheathMat = new THREE.MeshBasicMaterial({
        color: glowHex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      });
      this.selectionFxDisposables.push(sheathGeo, sheathMat);
      const sheath = new THREE.Mesh(sheathGeo, sheathMat);
      sheath.renderOrder = 13;
      this.selectionFxGroup.add(sheath);

      // 2. Highlighted DuPont connector sleeves + grabbable 3D handle caps & endpoint rings at BOTH ends
      const boxGeo = new THREE.BoxGeometry(2.95, wv.dupontHeight + 0.6, 2.95);
      const edgesGeo = new THREE.EdgesGeometry(boxGeo);
      const sleeveHaloMat = new THREE.MeshBasicMaterial({
        color: brightHex,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      });
      const edgesMat = new THREE.LineBasicMaterial({
        color: brightHex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      });
      const endRingGeo = new THREE.TorusGeometry(2.05, 0.3, 10, 32);
      const endRingMat = new THREE.MeshBasicMaterial({
        color: glowHex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      });
      const capGeo = new THREE.SphereGeometry(1.08, 14, 12);
      const capMat = new THREE.MeshBasicMaterial({
        color: brightHex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      });

      const activeColorHex = this.theme === 'dark' ? 0x3dbe7e : 0x1f8a57;
      const activeOuterRingGeo = new THREE.TorusGeometry(2.75, 0.36, 12, 36);
      const activeMat = new THREE.MeshBasicMaterial({
        color: activeColorHex,
        transparent: true,
        opacity: 0.98,
        depthWrite: false,
      });
      const activeCapGeo = new THREE.SphereGeometry(1.36, 16, 12);

      this.selectionFxDisposables.push(
        boxGeo,
        edgesGeo,
        sleeveHaloMat,
        edgesMat,
        endRingGeo,
        endRingMat,
        capGeo,
        capMat,
        activeOuterRingGeo,
        activeMat,
        activeCapGeo,
      );

      const ends: Array<['from' | 'to', THREE.Vector3]> = [
        ['from', wv.startWorld],
        ['to', wv.endWorld],
      ];
      for (const [endKind, pt] of ends) {
        const isActive =
          this.activeWireEnd?.wireId === wireIdToHighlight &&
          this.activeWireEnd?.end === endKind;

        const halo = new THREE.Mesh(boxGeo, sleeveHaloMat);
        halo.position.set(pt.x, pt.y + wv.dupontHeight / 2, pt.z);
        halo.renderOrder = 13;
        this.selectionFxGroup.add(halo);

        const outline = new THREE.LineSegments(edgesGeo, edgesMat);
        outline.position.set(pt.x, pt.y + wv.dupontHeight / 2, pt.z);
        outline.renderOrder = 14;
        this.selectionFxGroup.add(outline);

        const endRing = new THREE.Mesh(endRingGeo, isActive ? activeMat : endRingMat);
        endRing.rotation.x = Math.PI / 2;
        endRing.position.set(pt.x, pt.y + 0.25, pt.z);
        endRing.renderOrder = 14;
        this.selectionFxGroup.add(endRing);
        this.selectionPulseObjects.push(endRing);

        // Grabbable glowing top handle cap above each DuPont connector
        const handleCap = new THREE.Mesh(
          isActive ? activeCapGeo : capGeo,
          isActive ? activeMat : capMat,
        );
        handleCap.position.set(pt.x, pt.y + wv.dupontHeight + 0.95, pt.z);
        handleCap.renderOrder = 15;
        this.selectionFxGroup.add(handleCap);
        if (isActive) {
          this.selectionPulseObjects.push(handleCap);
          const outerPulse = new THREE.Mesh(activeOuterRingGeo, activeMat);
          outerPulse.rotation.x = Math.PI / 2;
          outerPulse.position.set(pt.x, pt.y + 0.34, pt.z);
          outerPulse.renderOrder = 15;
          this.selectionFxGroup.add(outerPulse);
          this.selectionPulseObjects.push(outerPulse);
        }
      }
    }
  }

  public setStepHighlights(componentIds: string[] = [], wireIds: string[] = []): void {
    this.highlightedComponentIds = new Set(componentIds);
    this.highlightedWireIds = new Set(wireIds);
    this.refreshHighlights();
  }

  public setPreviewWire(from: Endpoint | null, to: Endpoint | null): void {
    if (this.previewWireMesh) {
      this.previewGroup.remove(this.previewWireMesh);
      this.previewWireGeo?.dispose();
      this.previewWireMesh = null;
      this.previewWireGeo = null;
    }
    if (!from || !to || endpointKey(from) === endpointKey(to)) return;

    const p0 = this.resolver.resolveEndpoint(from).add(new THREE.Vector3(0, 2, 0));
    const p1 = this.resolver.resolveEndpoint(to).add(new THREE.Vector3(0, 2, 0));
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    mid.y = Math.max(p0.y, p1.y) + Math.min(24, Math.max(8, p0.distanceTo(p1) * 0.3));

    const curve = new THREE.CatmullRomCurve3([p0, mid, p1]);
    this.previewWireGeo = new THREE.TubeGeometry(curve, 24, 0.5, 8, false);
    this.previewWireMesh = new THREE.Mesh(this.previewWireGeo, this.previewWireMat);
    this.previewGroup.add(this.previewWireMesh);
  }

  private refreshHighlights(): void {
    const accentHex = this.theme === 'dark' ? 0x5c4610 : 0x624508;
    const hoverHex = this.theme === 'dark' ? 0x3b2d0c : 0x3f2d07;

    // Wires
    for (const [wireId, wv] of this.wires.entries()) {
      const isSelected = this.selectedTarget?.kind === 'wire' && this.selectedTarget.wireId === wireId;
      const isHovered = this.hoveredTarget?.kind === 'wire' && this.hoveredTarget.wireId === wireId;
      const isStep = this.highlightedWireIds.has(wireId);

      if (isSelected || isStep) {
        wv.mat.emissive.setHex(accentHex);
        wv.mat.emissiveIntensity = 1.4;
      } else if (isHovered) {
        wv.mat.emissive.setHex(hoverHex);
        wv.mat.emissiveIntensity = 1.0;
      } else {
        wv.mat.emissive.setHex(0x000000);
        wv.mat.emissiveIntensity = 0;
      }
    }

    // Resistors / Buttons / Pots subtle emissive highlight
    const applyCompMat = (compId: string, mat: THREE.MeshStandardMaterial) => {
      const isSelected =
        this.selectedTarget?.kind === 'component' && this.selectedTarget.componentId === compId;
      const isHovered =
        this.hoveredTarget?.kind === 'component' && this.hoveredTarget.componentId === compId;
      const isStep = this.highlightedComponentIds.has(compId);

      if (isSelected || isStep) {
        mat.emissive.setHex(accentHex);
        mat.emissiveIntensity = 1.1;
      } else if (isHovered) {
        mat.emissive.setHex(hoverHex);
        mat.emissiveIntensity = 0.85;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0;
      }
    };

    for (const [id, r] of this.resistors.entries()) applyCompMat(id, r.bodyMat);
    for (const [id, b] of this.buttons.entries()) applyCompMat(id, b.bodyMat);
    for (const [id, p] of this.pots.entries()) applyCompMat(id, p.bodyMat);
    for (const [id, l] of this.ldrs.entries()) applyCompMat(id, l.bodyMat);
    for (const [id, d] of this.dht11s.entries()) applyCompMat(id, d.bodyMat);
    for (const [id, p] of this.pirs.entries()) applyCompMat(id, p.bodyMat);
    for (const [id, b] of this.buzzers.entries()) applyCompMat(id, b.bodyMat);
    for (const [id, o] of this.oleds.entries()) applyCompMat(id, o.bodyMat);
    for (const [id, ob] of this.obstacles.entries()) applyCompMat(id, ob.bodyMat);
    for (const [id, rel] of this.relays.entries()) applyCompMat(id, rel.bodyMat);
  }

  public update(dt: number, elapsedSec: number, reduceMotion: boolean): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));

    // 1. LEDs (glow + overcurrent spark & rising smoke)
    for (const led of this.leds.values()) {
      const isStep = this.highlightedComponentIds.has(led.id);
      const b = led.brightness;

      if (led.overcurrent && b > 0.05) {
        const flicker = reduceMotion ? 1.0 : 0.78 + Math.sin(elapsedSec * 36) * 0.22;
        led.coreMat.emissive.setHex(0xff5220);
        led.coreMat.emissiveIntensity = 4.2 * flicker;
        led.domeMat.emissive.setHex(0xff3018);
        led.domeMat.emissiveIntensity = 2.0 * flicker;
        led.glowSprite.material.opacity = 0.82 * flicker;
        led.sparkSprite.material.opacity = 0.9 * flicker;
        led.sparkSprite.scale.setScalar(18 + (reduceMotion ? 0 : Math.sin(elapsedSec * 28) * 3.5));
        led.light.intensity = 22 * flicker;

        for (const puff of led.smokePuffs) {
          const cycle = (puff.phase + elapsedSec * (reduceMotion ? 0.12 : 0.45)) % 1;
          puff.sprite.position.set(
            led.centerWorld.x + puff.driftX * cycle * 4.5,
            led.centerWorld.y + 3.8 + cycle * 15.0,
            led.centerWorld.z + puff.driftZ * cycle * 4.5,
          );
          const sc = 3.2 + cycle * 7.5;
          puff.sprite.scale.set(sc, sc, 1);
          puff.sprite.material.opacity = Math.sin(cycle * Math.PI) * 0.65;
        }
      } else {
        led.coreMat.emissive.setHex(led.palette.emissive);
        led.domeMat.emissive.setHex(led.palette.emissive);
        const isSel =
          this.selectedTarget?.kind === 'component' && this.selectedTarget.componentId === led.id;
        const stepBoost = (isStep || isSel) && b < 0.2 ? (isSel ? 0.42 : 0.22) : 0;
        led.coreMat.emissiveIntensity = 0.08 + b * 3.0 + stepBoost;
        led.domeMat.emissiveIntensity = 0.05 + b * 1.35 + stepBoost;
        led.glowSprite.material.opacity = b * 0.72;
        led.sparkSprite.material.opacity = 0;
        led.light.intensity = b * 18;
        for (const puff of led.smokePuffs) {
          puff.sprite.material.opacity = 0;
        }
      }
    }

    // 2. Tactile button smooth mechanical travel
    for (const btn of this.buttons.values()) {
      const targetOffset = btn.pressed ? -1.05 : 0;
      const lerpSpeed = reduceMotion ? 1 : Math.min(1, safeDt * 22);
      btn.currentOffset = THREE.MathUtils.lerp(btn.currentOffset, targetOffset, lerpSpeed);
      btn.capGroup.position.y = btn.capRestY + btn.currentOffset;
    }

    // 3. Potentiometer smooth rotary sweep (-135° to +135° relative to component orientation)
    for (const pot of this.pots.values()) {
      const lerpSpeed = reduceMotion ? 1 : Math.min(1, safeDt * 14);
      pot.currentAngle01 = THREE.MathUtils.lerp(pot.currentAngle01, pot.targetAngle01, lerpSpeed);
      pot.knobGroup.rotation.y = pot.baseRotationY + (0.5 - pot.currentAngle01) * (Math.PI * 1.5);
    }

    // 3b. PIR motion status LED & gentle Fresnel dome glow
    for (const pir of this.pirs.values()) {
      if (pir.motionActive) {
        const pulse = reduceMotion ? 1.0 : 0.8 + Math.sin(elapsedSec * 7.5) * 0.2;
        pir.statusLedMat.emissiveIntensity = 3.0 * pulse;
        pir.statusGlow.material.opacity = 0.78 * pulse;
        pir.domeMat.emissiveIntensity = 0.26 * pulse;
      } else {
        pir.statusLedMat.emissiveIntensity = 0;
        pir.statusGlow.material.opacity = 0;
        pir.domeMat.emissiveIntensity = 0;
      }
    }

    // 3c. Piezo Buzzer expanding brass soundwave rings when active
    for (const buz of this.buzzers.values()) {
      for (const ring of buz.waveRings) {
        if (!buz.active) {
          ring.mesh.visible = false;
          continue;
        }
        ring.mesh.visible = true;
        const cycle = reduceMotion
          ? ring.phase * 0.85 + 0.1
          : (ring.phase + elapsedSec * 1.15) % 1;
        const sc = 0.45 + cycle * 1.85;
        ring.mesh.scale.setScalar(sc);
        ring.mesh.position.set(
          buz.soundOrigin.x,
          buz.soundOrigin.y + cycle * 11.5,
          buz.soundOrigin.z,
        );
        ring.mat.opacity = Math.sin(cycle * Math.PI) * 0.88;
      }
    }

    // 3d. IR Obstacle Sensor red detection LED & front reflection rings
    for (const obs of this.obstacles.values()) {
      if (obs.active) {
        const pulse = reduceMotion ? 1.0 : 0.82 + Math.sin(elapsedSec * 9.0) * 0.18;
        obs.detectLedMat.emissiveIntensity = 3.0 * pulse;
        obs.detectGlow.material.opacity = 0.78 * pulse;
        for (const ring of obs.irRings) {
          ring.mesh.visible = true;
          const cycle = reduceMotion
            ? ring.phase * 0.8 + 0.15
            : (ring.phase + elapsedSec * 1.4) % 1;
          ring.mesh.position.x = 12.2 + cycle * 4.8;
          ring.mesh.scale.setScalar(0.55 + cycle * 0.95);
          ring.mat.opacity = Math.sin(cycle * Math.PI) * 0.85;
        }
      } else {
        obs.detectLedMat.emissiveIntensity = 0;
        obs.detectGlow.material.opacity = 0;
        for (const ring of obs.irRings) {
          ring.mesh.visible = false;
        }
      }
    }

    // 3e. 4-Pin RGB LED smooth live color mixing (dome, core, glow sprite, point light)
    for (const rgb of this.rgbLeds.values()) {
      const lerpSpeed = reduceMotion ? 1 : Math.min(1, safeDt * 12);
      rgb.currentColor.r = THREE.MathUtils.lerp(rgb.currentColor.r, rgb.targetColor.r, lerpSpeed);
      rgb.currentColor.g = THREE.MathUtils.lerp(rgb.currentColor.g, rgb.targetColor.g, lerpSpeed);
      rgb.currentColor.b = THREE.MathUtils.lerp(rgb.currentColor.b, rgb.targetColor.b, lerpSpeed);

      const { r, g, b } = rgb.currentColor;
      const peak = Math.max(r, g, b);
      const isSel =
        this.selectedTarget?.kind === 'component' && this.selectedTarget.componentId === rgb.id;

      if (peak > 0.02) {
        const normR = r / peak;
        const normG = g / peak;
        const normB = b / peak;
        rgb.coreMat.color.setRGB(normR, normG, normB);
        rgb.coreMat.emissive.setRGB(normR, normG, normB);
        rgb.coreMat.emissiveIntensity = 0.25 + peak * 3.2;

        rgb.domeMat.color.setRGB(
          THREE.MathUtils.lerp(0.95, normR, 0.72),
          THREE.MathUtils.lerp(0.97, normG, 0.72),
          THREE.MathUtils.lerp(0.98, normB, 0.72),
        );
        rgb.domeMat.emissive.setRGB(normR, normG, normB);
        rgb.domeMat.emissiveIntensity = 0.12 + peak * 1.45;

        rgb.glowSprite.material.color.setRGB(normR, normG, normB);
        rgb.glowSprite.material.opacity = peak * 0.78;
        rgb.light.color.setRGB(normR, normG, normB);
        rgb.light.intensity = peak * 20;
      } else {
        rgb.coreMat.color.setHex(0xffffff);
        rgb.coreMat.emissive.setHex(0x000000);
        rgb.coreMat.emissiveIntensity = isSel ? 0.35 : 0.04;
        rgb.domeMat.color.setHex(0xf4f7f8);
        rgb.domeMat.emissive.setHex(isSel ? 0xe3b547 : 0x000000);
        rgb.domeMat.emissiveIntensity = isSel ? 0.32 : 0.02;
        rgb.glowSprite.material.opacity = 0;
        rgb.light.intensity = 0;
      }
    }

    // 3f. 2-Channel Relay CH1 / CH2 active status LEDs & blue cube highlight
    for (const rel of this.relays.values()) {
      rel.ch1LedMat.emissiveIntensity = rel.state.ch1 ? 3.0 : 0;
      rel.ch1Glow.material.opacity = rel.state.ch1 ? 0.75 : 0;
      rel.ch1CubeMat.emissiveIntensity = rel.state.ch1 ? 0.32 : 0;

      rel.ch2LedMat.emissiveIntensity = rel.state.ch2 ? 3.0 : 0;
      rel.ch2Glow.material.opacity = rel.state.ch2 ? 0.75 : 0;
      rel.ch2CubeMat.emissiveIntensity = rel.state.ch2 ? 0.32 : 0;
    }

    // 4. Current flow animated particles (+ -> -)
    if (this.showCurrentFlow && this.flowParticles.length > 0) {
      const motionScale = reduceMotion ? 0.18 : 1.0;
      for (const p of this.flowParticles) {
        p.t = (p.t + safeDt * p.speed * motionScale) % 1;
        p.curve.getPointAt(p.t, p.mesh.position);
        if (p.isOvercurrent && !reduceMotion) {
          const pulse = 1.15 + Math.sin(elapsedSec * 20 + p.t * 10) * 0.25;
          p.mesh.scale.setScalar(pulse);
        }
      }
    }

    // 5. Gentle breathing pulse on selected component/wire rings & preview rings
    if (
      this.selectionPulseObjects.length > 0 ||
      this.ghostPulseObjects.length > 0 ||
      this.wireGhostPulseObjects.length > 0
    ) {
      const sc = reduceMotion ? 1.05 : 1.04 + Math.sin(elapsedSec * 4.5) * 0.08;
      for (const obj of this.selectionPulseObjects) {
        obj.scale.setScalar(sc);
      }
      for (const obj of this.ghostPulseObjects) {
        obj.scale.setScalar(sc);
      }
      for (const obj of this.wireGhostPulseObjects) {
        obj.scale.setScalar(sc);
      }
    }
  }

  public dispose(): void {
    this.clearCircuit();
    if (this.previewWireGeo) this.previewWireGeo.dispose();
    this.previewWireMat.dispose();
    this.sharedLeadMat.dispose();
    this.sharedDupontMat.dispose();
    this.sharedParticleGeo.dispose();
  }
}
