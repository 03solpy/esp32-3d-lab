import * as THREE from 'three';
import type {
  Esp32PartId,
  Esp32PinId,
  Esp32PinSide,
  InspectTarget,
  PinSafetyTier,
  ThemeMode,
} from '../../types/circuit';
import { t } from '../../i18n/lang';

export interface Esp32PinSpec {
  id: Esp32PinId;
  label: string;
  gpio: number | null;
  side: Esp32PinSide;
  row: number; // 0..14 top (antenna) -> bottom (USB)
  tier: PinSafetyTier;
}

/** Exact DOIT ESP32 DEVKIT V1 (30-pin) layout matching site/esp32-pinmap.html */
export const ESP32_PIN_SPECS: readonly Esp32PinSpec[] = [
  // Left column (top -> bottom)
  { id: 'EN', label: 'EN', gpio: null, side: 'L', row: 0, tier: 'ctrl' },
  { id: 'VP', label: 'VP', gpio: 36, side: 'L', row: 1, tier: 'input_only' },
  { id: 'VN', label: 'VN', gpio: 39, side: 'L', row: 2, tier: 'input_only' },
  { id: 'D34', label: 'D34', gpio: 34, side: 'L', row: 3, tier: 'input_only' },
  { id: 'D35', label: 'D35', gpio: 35, side: 'L', row: 4, tier: 'input_only' },
  { id: 'D32', label: 'D32', gpio: 32, side: 'L', row: 5, tier: 'safe' },
  { id: 'D33', label: 'D33', gpio: 33, side: 'L', row: 6, tier: 'safe' },
  { id: 'D25', label: 'D25', gpio: 25, side: 'L', row: 7, tier: 'safe' },
  { id: 'D26', label: 'D26', gpio: 26, side: 'L', row: 8, tier: 'safe' },
  { id: 'D27', label: 'D27', gpio: 27, side: 'L', row: 9, tier: 'safe' },
  { id: 'D14', label: 'D14', gpio: 14, side: 'L', row: 10, tier: 'caution' },
  { id: 'D12', label: 'D12', gpio: 12, side: 'L', row: 11, tier: 'caution' },
  { id: 'D13', label: 'D13', gpio: 13, side: 'L', row: 12, tier: 'safe' },
  { id: 'GND1', label: 'GND', gpio: null, side: 'L', row: 13, tier: 'gnd' },
  { id: 'VIN', label: 'VIN', gpio: null, side: 'L', row: 14, tier: 'power' },
  // Right column (top -> bottom)
  { id: 'D23', label: 'D23', gpio: 23, side: 'R', row: 0, tier: 'safe' },
  { id: 'D22', label: 'D22', gpio: 22, side: 'R', row: 1, tier: 'safe' },
  { id: 'TX0', label: 'TX0', gpio: 1, side: 'R', row: 2, tier: 'avoid' },
  { id: 'RX0', label: 'RX0', gpio: 3, side: 'R', row: 3, tier: 'avoid' },
  { id: 'D21', label: 'D21', gpio: 21, side: 'R', row: 4, tier: 'safe' },
  { id: 'D19', label: 'D19', gpio: 19, side: 'R', row: 5, tier: 'safe' },
  { id: 'D18', label: 'D18', gpio: 18, side: 'R', row: 6, tier: 'safe' },
  { id: 'D5', label: 'D5', gpio: 5, side: 'R', row: 7, tier: 'caution' },
  { id: 'TX2', label: 'TX2', gpio: 17, side: 'R', row: 8, tier: 'safe' },
  { id: 'RX2', label: 'RX2', gpio: 16, side: 'R', row: 9, tier: 'safe' },
  { id: 'D4', label: 'D4', gpio: 4, side: 'R', row: 10, tier: 'safe' },
  { id: 'D2', label: 'D2', gpio: 2, side: 'R', row: 11, tier: 'caution' },
  { id: 'D15', label: 'D15', gpio: 15, side: 'R', row: 12, tier: 'caution' },
  { id: 'GND2', label: 'GND', gpio: null, side: 'R', row: 13, tier: 'gnd' },
  { id: '3V3', label: '3V3', gpio: null, side: 'R', row: 14, tier: 'power' },
];

const TIER_COLORS: Record<ThemeMode, Record<PinSafetyTier, number>> = {
  light: {
    safe: 0x1f8a57,
    input_only: 0x2b73c2,
    caution: 0xb87708,
    avoid: 0xc8402f,
    power: 0x7c4ddb,
    gnd: 0x59636b,
    ctrl: 0x0e8c80,
  },
  dark: {
    safe: 0x3dbe7e,
    input_only: 0x5aa2ee,
    caution: 0xe9a93a,
    avoid: 0xf06b58,
    power: 0xa884f5,
    gnd: 0x8a949b,
    ctrl: 0x2cc4b4,
  },
};

// Physical board dimensions (mm)
const BW = 28.3;
const BL = 51.5;
const BT = 1.6;
const TOP = BT / 2;
const PITCH = 2.54;
const ROWX = 12.7;
const PX = 36; // Canvas texture pixels per mm
const MONO_FONT = '"JetBrains Mono", "Cascadia Mono", Consolas, monospace';

const pinLocalZ = (row: number) => -15.5 + row * PITCH;
const pinLocalX = (side: Esp32PinSide) => (side === 'L' ? -ROWX : ROWX);

interface PinVisual {
  spec: Esp32PinSpec;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  hit: THREE.Mesh;
  wireAnchorLocal: THREE.Vector3;
}

function makeCanvas(wmm: number, hmm: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(64, Math.round(wmm * PX));
  c.height = Math.max(64, Math.round(hmm * PX));
  const ctx = c.getContext('2d')!;
  return { c, ctx };
}

function makeGlowSprite(color: number, size: number): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.65, 'rgba(255,255,255,0.12)');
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
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

function makeTextLabelSprite(text: string, dark: boolean): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.font = '700 24px "IBM Plex Sans KR", "JetBrains Mono", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 18;
  const w = Math.min(248, Math.max(80, metrics.width + padX * 2));
  const h = 44;
  const x = (c.width - w) / 2;
  const y = (c.height - h) / 2;

  ctx.fillStyle = dark ? 'rgba(20, 28, 25, 0.9)' : 'rgba(246, 248, 247, 0.92)';
  ctx.strokeStyle = dark ? 'rgba(227, 181, 71, 0.7)' : 'rgba(148, 101, 0, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = dark ? '#E4ECE8' : '#121B18';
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
  s.scale.set(10.4, 2.6, 1);
  s.renderOrder = 20;
  return s;
}

export class Esp32BoardModel {
  public readonly group = new THREE.Group();
  public readonly hitTargets: THREE.Object3D[] = [];

  private readonly pinVisuals = new Map<Esp32PinId, PinVisual>();
  private readonly partMeshes = new Map<Esp32PartId, THREE.Mesh[]>();
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly labelGroup = new THREE.Group();

  private builtinLedMat!: THREE.MeshStandardMaterial;
  private builtinLedGlow!: THREE.Sprite;
  private builtinLedLight!: THREE.PointLight;
  private powerLedMat!: THREE.MeshStandardMaterial;
  private powerLedGlow!: THREE.Sprite;

  private theme: ThemeMode = 'light';
  private pinSafetyMode = false;
  private hoveredPin: Esp32PinId | null = null;
  private selectedPin: Esp32PinId | null = null;
  private hoveredPart: Esp32PartId | null = null;
  private selectedPart: Esp32PartId | null = null;
  private highlightedPins = new Set<Esp32PinId>();
  private activeCircuitPins = new Set<Esp32PinId>();

  constructor(maxAnisotropy = 8) {
    this.group.name = 'ESP32_DEVKIT_V1';
    this.buildBoard(maxAnisotropy);
    this.buildFloatingLabels();
    this.labelGroup.visible = false;
    this.group.add(this.labelGroup);
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private texFrom(c: HTMLCanvasElement, maxAnisotropy: number): THREE.CanvasTexture {
    const t = this.track(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, maxAnisotropy);
    return t;
  }

  private registerPart(mesh: THREE.Mesh, partId: Esp32PartId): THREE.Mesh {
    const target: InspectTarget = { kind: 'esp32-part', partId };
    mesh.userData.inspectTarget = target;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const list = this.partMeshes.get(partId) ?? [];
    list.push(mesh);
    this.partMeshes.set(partId, list);
    this.hitTargets.push(mesh);
    this.group.add(mesh);
    return mesh;
  }

  private buildBoard(maxAnisotropy: number): void {
    const pcbSideMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x1a2127, roughness: 0.68, metalness: 0.08 }),
    );
    const metalMat = () =>
      this.track(
        new THREE.MeshStandardMaterial({ color: 0xc9cfd4, metalness: 0.88, roughness: 0.3 }),
      );
    const darkIcMat = () =>
      this.track(
        new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.52, metalness: 0.1 }),
      );
    const solderMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0xd9dde0, metalness: 0.92, roughness: 0.24 }),
    );
    const goldPinMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: 0.92, roughness: 0.26 }),
    );
    const plasticMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x151719, roughness: 0.62, metalness: 0.05 }),
    );

    // 1. Main PCB
    const topTex = this.createPcbTopTexture(maxAnisotropy);
    const botTex = this.createPcbBottomTexture(maxAnisotropy);
    const pcbTopMat = this.track(
      new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.6, metalness: 0.06 }),
    );
    const pcbBotMat = this.track(
      new THREE.MeshStandardMaterial({ map: botTex, roughness: 0.7, metalness: 0.05 }),
    );
    const pcbGeo = this.track(new THREE.BoxGeometry(BW, BT, BL));
    const pcb = new THREE.Mesh(pcbGeo, [
      pcbSideMat,
      pcbSideMat,
      pcbTopMat,
      pcbBotMat,
      pcbSideMat,
      pcbSideMat,
    ]);
    this.registerPart(pcb, 'pcb_board');

    // 2. ESP-WROOM-32 module substrate + PCB Wi-Fi/BT meander antenna at top
    const modTopTex = this.createModuleTopTexture(maxAnisotropy);
    const modSideMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x1e2731, roughness: 0.58, metalness: 0.1 }),
    );
    const modTopMat = this.track(
      new THREE.MeshStandardMaterial({ map: modTopTex, roughness: 0.48, metalness: 0.15 }),
    );
    const modPcb = new THREE.Mesh(this.track(new THREE.BoxGeometry(18, 0.85, 25.5)), [
      modSideMat,
      modSideMat,
      modTopMat,
      modSideMat,
      modSideMat,
      modSideMat,
    ]);
    modPcb.position.set(0, TOP + 0.425, -13.0);
    this.registerPart(modPcb, 'wifi_antenna');

    // Dedicated raised invisible hit zone over the antenna top edge so hovering the antenna is easy
    const antHit = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(18.2, 2.2, 7.6)),
      this.track(new THREE.MeshBasicMaterial({ visible: false })),
    );
    antHit.position.set(0, TOP + 1.1, -22.2);
    antHit.userData.inspectTarget = { kind: 'esp32-part', partId: 'wifi_antenna' } satisfies InspectTarget;
    this.hitTargets.push(antHit);
    this.group.add(antHit);

    // 3. Brushed metallic ESP-WROOM-32 RF shield
    const shieldTopTex = this.createShieldTopTexture(maxAnisotropy);
    const shieldSideMat = metalMat();
    const shieldTopMat = this.track(
      new THREE.MeshStandardMaterial({ map: shieldTopTex, metalness: 0.78, roughness: 0.34 }),
    );
    const shield = new THREE.Mesh(this.track(new THREE.BoxGeometry(16.4, 2.35, 17.4)), [
      shieldSideMat,
      shieldSideMat,
      shieldTopMat,
      shieldSideMat,
      shieldSideMat,
      shieldSideMat,
    ]);
    shield.position.set(0, TOP + 0.85 + 1.175, -9.55);
    this.registerPart(shield, 'mcu_shield');

    // 4. CP2102 USB-UART Bridge IC
    const cpTex = this.createChipTexture(
      5,
      5,
      '#171a1d',
      [
        { text: 'SILABS', size: 0.72, y: 1.55 },
        { text: 'CP2102', size: 0.96, y: 2.75 },
        { text: 'UART', size: 0.65, y: 3.9 },
      ],
      maxAnisotropy,
    );
    const cpSide = darkIcMat();
    const cpTop = this.track(new THREE.MeshStandardMaterial({ map: cpTex, roughness: 0.48 }));
    const cp = new THREE.Mesh(this.track(new THREE.BoxGeometry(5.0, 0.95, 5.0)), [
      cpSide,
      cpSide,
      cpTop,
      cpSide,
      cpSide,
      cpSide,
    ]);
    cp.position.set(3.2, TOP + 0.475, 9.5);
    this.registerPart(cp, 'uart_chip');

    // 5. AMS1117 3.3V Voltage Regulator (SOT-223)
    const amsTex = this.createChipTexture(
      6.5,
      3.5,
      '#171a1d',
      [
        { text: 'AMS1117', size: 0.95, y: 1.35 },
        { text: '3.3V', size: 0.92, y: 2.5 },
      ],
      maxAnisotropy,
    );
    const amsSide = darkIcMat();
    const amsTop = this.track(new THREE.MeshStandardMaterial({ map: amsTex, roughness: 0.48 }));
    const ams = new THREE.Mesh(this.track(new THREE.BoxGeometry(6.5, 1.55, 3.5)), [
      amsSide,
      amsSide,
      amsTop,
      amsSide,
      amsSide,
      amsSide,
    ]);
    ams.position.set(-6.0, TOP + 0.85, 8.2);
    this.registerPart(ams, 'voltage_regulator');

    const regTabMat = metalMat();
    const tab = new THREE.Mesh(this.track(new THREE.BoxGeometry(3.2, 0.28, 2.0)), regTabMat);
    tab.position.set(-6.0, TOP + 0.14, 5.6);
    this.registerPart(tab, 'voltage_regulator');
    for (const dx of [-2.25, 0, 2.25]) {
      const leg = new THREE.Mesh(this.track(new THREE.BoxGeometry(0.7, 0.28, 1.4)), regTabMat);
      leg.position.set(-6.0 + dx, TOP + 0.14, 10.45);
      this.registerPart(leg, 'voltage_regulator');
    }

    // 6. Micro-USB Connector at bottom (+Z)
    const usbShellMat = metalMat();
    const usb = new THREE.Mesh(this.track(new THREE.BoxGeometry(7.6, 2.65, 5.6)), usbShellMat);
    usb.position.set(0, TOP + 1.325, 23.6);
    this.registerPart(usb, 'usb_port');

    const usbOpening = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(6.0, 1.35, 0.5)),
      this.track(new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.9 })),
    );
    usbOpening.position.set(0, TOP + 1.325, 26.25);
    this.registerPart(usbOpening, 'usb_port');

    // 7. EN (Reset) & BOOT tactile micro-buttons
    const btnConfigs: Array<[number, Esp32PartId]> = [
      [-8.2, 'btn_en'],
      [8.2, 'btn_boot'],
    ];
    for (const [bx, partId] of btnConfigs) {
      const base = new THREE.Mesh(this.track(new THREE.BoxGeometry(3.4, 1.0, 5.2)), metalMat());
      base.position.set(bx, TOP + 0.5, 22.3);
      this.registerPart(base, partId);

      const cap = new THREE.Mesh(this.track(new THREE.BoxGeometry(1.75, 0.95, 2.9)), darkIcMat());
      cap.position.set(bx, TOP + 1.45, 22.3);
      this.registerPart(cap, partId);
    }

    // 8. Onboard Power Red LED & Programmable Blue LED (GPIO 2)
    this.powerLedMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xff4236,
        emissive: 0xff2a1a,
        emissiveIntensity: 1.5,
        roughness: 0.28,
      }),
    );
    const pwrLed = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.7, 0.6, 0.95)),
      this.powerLedMat,
    );
    pwrLed.position.set(-3.6, TOP + 0.3, 17.6);
    this.registerPart(pwrLed, 'led_power');
    this.powerLedGlow = makeGlowSprite(0xff4c3b, 6.0);
    this.powerLedGlow.position.set(-3.6, TOP + 0.85, 17.6);
    this.powerLedGlow.material.opacity = 0.48;
    this.group.add(this.powerLedGlow);

    this.builtinLedMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xa2ccff,
        emissive: 0x2f7dff,
        emissiveIntensity: 0.0,
        roughness: 0.25,
      }),
    );
    const blueLed = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(1.7, 0.6, 0.95)),
      this.builtinLedMat,
    );
    blueLed.position.set(3.6, TOP + 0.3, 17.6);
    this.registerPart(blueLed, 'led_builtin');

    this.builtinLedGlow = makeGlowSprite(0x4c96ff, 8.5);
    this.builtinLedGlow.position.set(3.6, TOP + 0.9, 17.6);
    this.group.add(this.builtinLedGlow);

    this.builtinLedLight = new THREE.PointLight(0x3a8bff, 0, 18, 2);
    this.builtinLedLight.position.set(3.6, TOP + 2.4, 17.6);
    this.group.add(this.builtinLedLight);

    // 9. Decorative SMD resistors & ceramic capacitors for realism
    const smdCoords: Array<[number, number, number]> = [
      [-1.6, 12.6, 0],
      [-0.1, 12.6, 1],
      [1.3, 15.1, 0],
      [-6.3, 13.5, 1],
      [-8.0, 13.5, 0],
      [7.1, 13.3, 1],
      [6.9, 6.0, 0],
      [-1.8, 5.0, 1],
      [-0.3, 4.4, 0],
      [-1.2, 16.0, 1],
      [6.1, 16.0, 0],
      [-6.0, 16.2, 1],
    ];
    const smdResMat = this.track(new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.5 }));
    const smdCapMat = this.track(new THREE.MeshStandardMaterial({ color: 0xb08a5a, roughness: 0.55 }));
    const smdEndMat = solderMat;
    const smdBodyGeo = this.track(new THREE.BoxGeometry(1.0, 0.45, 0.55));
    const smdEndGeo = this.track(new THREE.BoxGeometry(0.18, 0.46, 0.56));
    for (const [sx, sz, isCap] of smdCoords) {
      const b = new THREE.Mesh(smdBodyGeo, isCap ? smdCapMat : smdResMat);
      b.position.set(sx, TOP + 0.225, sz);
      b.castShadow = true;
      this.group.add(b);
      for (const dx of [-0.55, 0.55]) {
        const e = new THREE.Mesh(smdEndGeo, smdEndMat);
        e.position.set(sx + dx, TOP + 0.225, sz);
        this.group.add(e);
      }
    }

    // 10. Dual 15-pin Header Plastics + 30 Metallic Pins + Safety Rings + Hitboxes
    const housingGeo = this.track(new THREE.BoxGeometry(2.54, 2.5, 38.1));
    for (const side of ['L', 'R'] as const) {
      const housing = new THREE.Mesh(housingGeo, plasticMat);
      housing.position.set(pinLocalX(side), -TOP - 1.25, (pinLocalZ(0) + pinLocalZ(14)) / 2);
      housing.castShadow = true;
      housing.receiveShadow = true;
      this.group.add(housing);
    }

    // ESD foam pad / riser base under the header pins so the board sits firmly on the desk at y=0
    // (When board group is placed at y = 9.4, pin tips reach y = 0.4 inside a subtle dark ESD stand)
    const standGeo = this.track(new THREE.BoxGeometry(30.2, 2.2, 42.0));
    const standMat = this.track(
      new THREE.MeshStandardMaterial({ color: 0x1c2125, roughness: 0.9, metalness: 0.02 }),
    );
    const stand = new THREE.Mesh(standGeo, standMat);
    stand.position.set(0, -8.3, 2.3);
    stand.receiveShadow = true;
    stand.castShadow = true;
    this.group.add(stand);

    const pinGeo = this.track(new THREE.BoxGeometry(0.64, 11.4, 0.64));
    const domeGeo = this.track(
      new THREE.SphereGeometry(0.92, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    );
    const ringGeo = this.track(new THREE.TorusGeometry(1.38, 0.22, 10, 32));
    const hitGeo = this.track(new THREE.BoxGeometry(2.45, 5.6, 2.45));
    const hitInvisibleMat = this.track(new THREE.MeshBasicMaterial({ visible: false }));

    for (const spec of ESP32_PIN_SPECS) {
      const px = pinLocalX(spec.side);
      const pz = pinLocalZ(spec.row);

      // Pin extends below PCB (-8.6) AND slightly above PCB (+2.8) so DuPont sleeves grip visibly
      const pin = new THREE.Mesh(pinGeo, goldPinMat);
      pin.position.set(px, -2.9, pz);
      pin.castShadow = true;
      this.group.add(pin);

      const dome = new THREE.Mesh(domeGeo, solderMat);
      dome.scale.y = 0.52;
      dome.position.set(px, TOP, pz);
      this.group.add(dome);

      const ringMat = this.track(
        new THREE.MeshBasicMaterial({
          color: TIER_COLORS.light[spec.tier],
          transparent: true,
          opacity: 0.92,
          depthWrite: false,
        }),
      );
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(px, TOP + 0.35, pz);
      ring.renderOrder = 3;
      ring.visible = false;
      this.group.add(ring);

      const hit = new THREE.Mesh(hitGeo, hitInvisibleMat);
      hit.position.set(px, TOP + 1.2, pz);
      hit.userData.inspectTarget = { kind: 'esp32-pin', pinId: spec.id } satisfies InspectTarget;
      this.hitTargets.push(hit);
      this.group.add(hit);

      this.pinVisuals.set(spec.id, {
        spec,
        ring,
        ringMat,
        hit,
        wireAnchorLocal: new THREE.Vector3(px, TOP + 2.6, pz),
      });
    }
  }

  private buildFloatingLabels(): void {
    const entries: Array<{ text: string; pos: [number, number, number] }> = [
      { text: 'ESP-WROOM-32', pos: [0, TOP + 5.6, -9.8] },
      { text: t('Wi-Fi 안테나', 'Wi-Fi Antenna'), pos: [0, TOP + 4.2, -25.8] },
      { text: 'Micro-USB', pos: [0, TOP + 4.4, 27.6] },
      { text: t('EN (리셋)', 'EN (Reset)'), pos: [-14.2, TOP + 3.8, 22.6] },
      { text: 'BOOT', pos: [14.2, TOP + 3.8, 22.6] },
      { text: 'GPIO 2 LED', pos: [7.6, TOP + 3.4, 16.0] },
    ];
    for (const item of entries) {
      const sprite = makeTextLabelSprite(item.text, this.theme === 'dark');
      sprite.position.set(item.pos[0], item.pos[1], item.pos[2]);
      sprite.userData.labelText = item.text;
      this.labelGroup.add(sprite);
    }
  }

  private refreshLabelTextures(): void {
    const dark = this.theme === 'dark';
    for (const child of this.labelGroup.children) {
      if (child instanceof THREE.Sprite && typeof child.userData.labelText === 'string') {
        const fresh = makeTextLabelSprite(child.userData.labelText, dark);
        const oldMat = child.material;
        if (oldMat.map) oldMat.map.dispose();
        oldMat.dispose();
        child.material = fresh.material;
      }
    }
  }

  private createPcbTopTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const { c, ctx } = makeCanvas(BW, BL);
    const X = (x: number) => (x + BW / 2) * PX;
    const Z = (z: number) => (z + BL / 2) * PX;
    const S = (mm: number) => mm * PX;

    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, '#182026');
    g.addColorStop(1, '#10161b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle PCB copper routing traces
    ctx.strokeStyle = 'rgba(130, 165, 175, 0.11)';
    ctx.lineWidth = S(0.28);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let row = 0; row < 15; row++) {
      for (const side of ['L', 'R'] as const) {
        const x0 = pinLocalX(side);
        const z0 = pinLocalZ(row);
        const dir = side === 'L' ? 1 : -1;
        if (z0 < -1) continue;
        ctx.beginPath();
        ctx.moveTo(X(x0), Z(z0));
        ctx.lineTo(X(x0 + dir * 2.2), Z(z0));
        ctx.lineTo(X(x0 + dir * (3.2 + (row % 3) * 0.55)), Z(z0 - 1.0));
        ctx.lineTo(
          X(x0 + dir * (3.2 + (row % 3) * 0.55)),
          Z(Math.max(-0.8, z0 - 5.5 - row * 0.35)),
        );
        ctx.stroke();
      }
    }

    // Module silkscreen outline
    ctx.strokeStyle = 'rgba(235, 240, 242, 0.82)';
    ctx.lineWidth = S(0.18);
    ctx.strokeRect(X(-9.3), Z(-25.5), S(18.6), S(25.5));

    // Bottom corner mounting holes
    for (const [hx, hz] of [
      [-12.1, 23.4],
      [12.1, 23.4],
    ]) {
      ctx.fillStyle = '#cda64e';
      ctx.beginPath();
      ctx.arc(X(hx), Z(hz), S(1.55), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#070a0d';
      ctx.beginPath();
      ctx.arc(X(hx), Z(hz), S(1.0), 0, Math.PI * 2);
      ctx.fill();
    }

    // Pin pads + crisp silkscreen labels
    ctx.textBaseline = 'middle';
    for (const p of ESP32_PIN_SPECS) {
      const px = pinLocalX(p.side);
      const pz = pinLocalZ(p.row);
      ctx.fillStyle = '#d4ad55';
      if (p.row === 0) {
        ctx.fillRect(X(px) - S(0.9), Z(pz) - S(0.9), S(1.8), S(1.8));
      } else {
        ctx.beginPath();
        ctx.arc(X(px), Z(pz), S(0.92), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#05080a';
      ctx.beginPath();
      ctx.arc(X(px), Z(pz), S(0.42), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f0f3f4';
      ctx.font = `700 ${S(1.16)}px ${MONO_FONT}`;
      ctx.textAlign = p.side === 'L' ? 'left' : 'right';
      ctx.fillText(p.label, X(px + (p.side === 'L' ? 1.45 : -1.45)), Z(pz) + S(0.05));
    }

    // Silkscreen board text
    ctx.fillStyle = '#eef2f3';
    ctx.textAlign = 'center';
    ctx.font = `700 ${S(1.22)}px ${MONO_FONT}`;
    ctx.fillText('ESP32 DEVKIT V1', X(0), Z(1.9));
    ctx.font = `600 ${S(0.98)}px ${MONO_FONT}`;
    ctx.fillText('EN', X(-8.2), Z(18.8));
    ctx.fillText('BOOT', X(8.2), Z(18.8));
    ctx.font = `600 ${S(0.75)}px ${MONO_FONT}`;
    ctx.fillText('PWR', X(-3.6), Z(16.3));
    ctx.fillText('D2', X(3.6), Z(16.3));

    // IC outlines
    ctx.strokeStyle = 'rgba(235, 240, 242, 0.55)';
    ctx.lineWidth = S(0.14);
    ctx.strokeRect(X(0.3), Z(6.6), S(5.8), S(5.8));
    ctx.strokeRect(X(-9.7), Z(3.3), S(7.4), S(8.4));

    return this.texFrom(c, maxAnisotropy);
  }

  private createPcbBottomTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const { c, ctx } = makeCanvas(BW, BL);
    const X = (x: number) => (x + BW / 2) * PX;
    const Z = (z: number) => (BL / 2 - z) * PX;
    const S = (mm: number) => mm * PX;
    ctx.fillStyle = '#12181d';
    ctx.fillRect(0, 0, c.width, c.height);
    for (const p of ESP32_PIN_SPECS) {
      const px = pinLocalX(p.side);
      const pz = pinLocalZ(p.row);
      ctx.fillStyle = '#d4ad55';
      ctx.beginPath();
      ctx.arc(X(px), Z(pz), S(0.92), 0, Math.PI * 2);
      ctx.fill();
    }
    return this.texFrom(c, maxAnisotropy);
  }

  private createModuleTopTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const W = 18;
    const H = 25.5;
    const { c, ctx } = makeCanvas(W, H);
    const X = (x: number) => (x + W / 2) * PX;
    const Z = (z: number) => z * PX;
    const S = (mm: number) => mm * PX;

    ctx.fillStyle = '#1f2933';
    ctx.fillRect(0, 0, c.width, c.height);

    // Golden PCB meander antenna trace at top
    ctx.strokeStyle = '#dbb65a';
    ctx.lineWidth = S(0.52);
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    let ax = -7.2;
    ctx.moveTo(X(ax), Z(5.6));
    ctx.lineTo(X(ax), Z(1.0));
    for (let i = 0; i < 6; i++) {
      ax += 1.2;
      ctx.lineTo(X(ax), Z(1.0));
      ctx.lineTo(X(ax), Z(4.4));
      ax += 1.2;
      ctx.lineTo(X(ax), Z(4.4));
      ctx.lineTo(X(ax), Z(1.0));
    }
    ctx.stroke();
    ctx.fillStyle = '#dbb65a';
    ctx.fillRect(X(-7.9), Z(5.2), S(1.6), S(1.0));

    // Side castellation pads
    ctx.fillStyle = '#caa44a';
    for (let i = 0; i < 14; i++) {
      const zz = 7.6 + i * 1.27;
      ctx.fillRect(X(-9), Z(zz), S(0.7), S(0.55));
      ctx.fillRect(X(9) - S(0.7), Z(zz), S(0.7), S(0.55));
    }
    for (let i = 0; i < 10; i++) {
      ctx.fillRect(X(-5.7 + i * 1.27), Z(H) - S(0.7), S(0.55), S(0.7));
    }

    return this.texFrom(c, maxAnisotropy);
  }

  private createShieldTopTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const W = 16.4;
    const H = 17.4;
    const { c, ctx } = makeCanvas(W, H);
    const S = (mm: number) => mm * PX;

    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, '#dde1e5');
    g.addColorStop(0.5, '#c5cbd0');
    g.addColorStop(1, '#d3d7db');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle brushed metal hairline lines
    ctx.globalAlpha = 0.07;
    ctx.strokeStyle = '#000';
    for (let y = 0; y < c.height; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y + ((y * 7) % 5) * 0.2);
      ctx.lineTo(c.width, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Laser-engraved Espressif style markings
    ctx.fillStyle = '#485057';
    ctx.strokeStyle = '#485057';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.beginPath();
    ctx.arc(S(W / 2), S(4.2), S(1.85), 0, Math.PI * 2);
    ctx.lineWidth = S(0.32);
    ctx.stroke();
    ctx.font = `700 ${S(1.15)}px ${MONO_FONT}`;
    ctx.fillText('Wi-Fi', S(W / 2), S(4.25));

    ctx.font = `700 ${S(1.48)}px ${MONO_FONT}`;
    ctx.fillText('ESP-WROOM-32', S(W / 2), S(8.6));

    ctx.font = `600 ${S(0.92)}px ${MONO_FONT}`;
    ctx.fillText('ESP32-D0WD · 2.4GHz', S(W / 2), S(10.8));
    ctx.fillText('Wi-Fi + Bluetooth', S(W / 2), S(12.4));

    return this.texFrom(c, maxAnisotropy);
  }

  private createChipTexture(
    wmm: number,
    hmm: number,
    bg: string,
    lines: Array<{ text: string; size: number; y: number }>,
    maxAnisotropy: number,
  ): THREE.CanvasTexture {
    const { c, ctx } = makeCanvas(wmm, hmm);
    const S = (mm: number) => mm * PX;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#a4aeb5';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const ln of lines) {
      ctx.font = `600 ${S(ln.size)}px ${MONO_FONT}`;
      ctx.fillText(ln.text, c.width / 2, S(ln.y));
    }
    return this.texFrom(c, maxAnisotropy);
  }

  public getPinWorldPosition(pinId: Esp32PinId): THREE.Vector3 {
    const pv = this.pinVisuals.get(pinId);
    if (!pv) {
      return this.group.getWorldPosition(new THREE.Vector3());
    }
    this.group.updateMatrixWorld(true);
    return pv.wireAnchorLocal.clone().applyMatrix4(this.group.matrixWorld);
  }

  public getAllPinWorldPositions(): Array<{ pinId: Esp32PinId; worldPos: THREE.Vector3 }> {
    this.group.updateMatrixWorld(true);
    const out: Array<{ pinId: Esp32PinId; worldPos: THREE.Vector3 }> = [];
    for (const [pinId, pv] of this.pinVisuals.entries()) {
      out.push({
        pinId,
        worldPos: pv.wireAnchorLocal.clone().applyMatrix4(this.group.matrixWorld),
      });
    }
    return out;
  }

  public setBuiltinLed(brightness: number): void {
    const b = Math.max(0, Math.min(1, brightness));
    this.builtinLedMat.emissiveIntensity = b * 2.8;
    this.builtinLedGlow.material.opacity = b * 0.78;
    this.builtinLedLight.intensity = b * 14;
  }

  public setPowerLed(on: boolean): void {
    this.powerLedMat.emissiveIntensity = on ? 1.5 : 0.0;
    this.powerLedGlow.material.opacity = on ? 0.45 : 0.0;
  }

  public setPinSafetyMode(enabled: boolean): void {
    this.pinSafetyMode = enabled;
    this.refreshPinRings(0);
  }

  public setTheme(theme: ThemeMode): void {
    this.theme = theme;
    this.refreshPinRings(0);
    this.refreshLabelTextures();
  }

  public setLabelsVisible(visible: boolean): void {
    this.labelGroup.visible = visible;
  }

  public setActiveCircuitPins(pins: Iterable<Esp32PinId>): void {
    this.activeCircuitPins = new Set(pins);
    this.refreshPinRings(0);
  }

  public setHighlightedPins(pins: Iterable<Esp32PinId>): void {
    this.highlightedPins = new Set(pins);
    this.refreshPinRings(0);
  }

  public setHoveredTarget(target: InspectTarget | null): void {
    this.hoveredPin = target?.kind === 'esp32-pin' ? target.pinId : null;
    this.hoveredPart = target?.kind === 'esp32-part' ? target.partId : null;
    this.refreshPartEmissives();
  }

  public setSelectedTarget(target: InspectTarget | null): void {
    this.selectedPin = target?.kind === 'esp32-pin' ? target.pinId : null;
    this.selectedPart = target?.kind === 'esp32-part' ? target.partId : null;
    this.refreshPartEmissives();
  }

  private refreshPartEmissives(): void {
    const highlightHex = this.theme === 'dark' ? 0x3f3210 : 0x453206;
    const hoverHex = this.theme === 'dark' ? 0x2a220c : 0x2b2007;

    for (const [partId, meshes] of this.partMeshes.entries()) {
      if (partId === 'led_builtin' || partId === 'led_power') continue;
      const isSelected = this.selectedPart === partId;
      const isHovered = this.hoveredPart === partId;
      for (const mesh of meshes) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (!(m instanceof THREE.MeshStandardMaterial)) continue;
          if (isSelected) {
            m.emissive.setHex(highlightHex);
            m.emissiveIntensity = 1.0;
          } else if (isHovered) {
            m.emissive.setHex(hoverHex);
            m.emissiveIntensity = 0.85;
          } else {
            m.emissive.setHex(0x000000);
            m.emissiveIntensity = 0;
          }
        }
      }
    }
  }

  public refreshPinRings(elapsedSec: number, reduceMotion = false): void {
    const palette = TIER_COLORS[this.theme];
    const accentHex = this.theme === 'dark' ? 0xe3b547 : 0x946500;

    for (const [pinId, pv] of this.pinVisuals.entries()) {
      const isSel = this.selectedPin === pinId;
      const isHover = this.hoveredPin === pinId;
      const isStep = this.highlightedPins.has(pinId);
      const isUsed = this.activeCircuitPins.has(pinId);

      const visible = this.pinSafetyMode || isSel || isHover || isStep || isUsed;
      pv.ring.visible = visible;
      if (!visible) continue;

      if (isSel || isStep) {
        pv.ringMat.color.setHex(accentHex);
        pv.ringMat.opacity = 1.0;
        const pulse = reduceMotion ? 1.28 : 1.22 + Math.sin(elapsedSec * 4.5) * 0.14;
        pv.ring.scale.setScalar(pulse);
      } else if (isHover) {
        pv.ringMat.color.setHex(this.pinSafetyMode ? palette[pv.spec.tier] : accentHex);
        pv.ringMat.opacity = 1.0;
        pv.ring.scale.setScalar(1.22);
      } else if (this.pinSafetyMode) {
        pv.ringMat.color.setHex(palette[pv.spec.tier]);
        pv.ringMat.opacity = 0.92;
        pv.ring.scale.setScalar(1.0);
      } else {
        // Used in current circuit
        pv.ringMat.color.setHex(palette[pv.spec.tier]);
        pv.ringMat.opacity = 0.65;
        pv.ring.scale.setScalar(0.95);
      }
    }
  }

  public dispose(): void {
    for (const d of this.disposables) {
      d.dispose();
    }
    this.disposables.length = 0;
    for (const child of this.labelGroup.children) {
      if (child instanceof THREE.Sprite) {
        child.material.map?.dispose();
        child.material.dispose();
      }
    }
  }
}
