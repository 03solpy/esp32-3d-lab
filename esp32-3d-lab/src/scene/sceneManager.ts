import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  endpointKey,
  type AppMode,
  type BreadboardHole,
  type CameraPresetId,
  type CircuitComponent,
  type CircuitStep,
  type Endpoint,
  type Esp32PinId,
  type InspectTarget,
  type SimulationState,
  type ThemeMode,
  type WireDef,
} from '../types/circuit';
import { BreadboardModel } from './models/breadboard';
import {
  CircuitComponentsLayer,
  getComponentHoles,
  type ComponentPreviewState,
  type WirePreviewState,
} from './models/components';
import { Esp32BoardModel } from './models/esp32Board';

export type { ComponentPreviewState, WirePreviewState };

export interface SceneCallbacks {
  onHover?: (target: InspectTarget | null, screenPos: { x: number; y: number }) => void;
  onSelect?: (target: InspectTarget | null) => void;
  onContextInspect?: (target: InspectTarget, screenPos: { x: number; y: number }) => void;
  onButtonPressChange?: (componentId: string, pressed: boolean) => void;
  onPotAngleChange?: (componentId: string, angle01: number) => void;
  onEndpointPick?: (endpoint: Endpoint) => void;
  onEndpointHover?: (endpoint: Endpoint | null) => void;
  onComponentDragPreview?: (componentId: string, anchorHole: BreadboardHole) => void;
  onComponentDragCommit?: (componentId: string, anchorHole: BreadboardHole) => void;
  onComponentDragCancel?: () => void;
  onBreadboardHoverForPlacement?: (hole: BreadboardHole | null) => void;
  onWireEndSelect?: (wireId: string, end: 'from' | 'to') => void;
  onWireEndDragPreview?: (wireId: string, end: 'from' | 'to', endpoint: Endpoint) => void;
  onWireEndDragCommit?: (wireId: string, end: 'from' | 'to', endpoint: Endpoint) => void;
  onWireEndDragCancel?: () => void;
}

interface CameraPresetSpec {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetSpec> = {
  overview: {
    pos: new THREE.Vector3(-3, 120, 128),
    target: new THREE.Vector3(-3, 4, 2),
  },
  esp32: {
    pos: new THREE.Vector3(-36, 56, 54),
    target: new THREE.Vector3(-36, 10, 4),
  },
  breadboard: {
    pos: new THREE.Vector3(18, 66, 68),
    target: new THREE.Vector3(18, 8, 2),
  },
  top: {
    pos: new THREE.Vector3(-3, 178, 0.1),
    target: new THREE.Vector3(-3, 4, 2),
  },
  xray: {
    pos: new THREE.Vector3(14, 48, 58),
    target: new THREE.Vector3(16, 5, 4),
  },
};

const THEME_PALETTE: Record<
  ThemeMode,
  {
    stageBg: number;
    matBg: string;
    gridMinor: string;
    gridMajor: string;
    matBorder: string;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    keyIntensity: number;
    rimColor: number;
    rimIntensity: number;
    shadowOpacity: number;
  }
> = {
  light: {
    stageBg: 0xd6deda,
    matBg: '#CFD8D4',
    gridMinor: 'rgba(85, 98, 93, 0.10)',
    gridMajor: 'rgba(85, 98, 93, 0.22)',
    matBorder: 'rgba(85, 98, 93, 0.28)',
    hemiSky: 0xffffff,
    hemiGround: 0x62736d,
    hemiIntensity: 0.78,
    keyIntensity: 2.15,
    rimColor: 0xd8e8ff,
    rimIntensity: 0.72,
    shadowOpacity: 0.18,
  },
  dark: {
    stageBg: 0x0f1714,
    matBg: '#131D19',
    gridMinor: 'rgba(147, 161, 155, 0.08)',
    gridMajor: 'rgba(147, 161, 155, 0.17)',
    matBorder: 'rgba(227, 181, 71, 0.22)',
    hemiSky: 0xdce8e4,
    hemiGround: 0x16221e,
    hemiIntensity: 0.62,
    keyIntensity: 2.25,
    rimColor: 0x9ec5ff,
    rimIntensity: 0.85,
    shadowOpacity: 0.34,
  },
};

function createWorkbenchMatTexture(theme: ThemeMode): THREE.CanvasTexture {
  const pal = THEME_PALETTE[theme];
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = pal.matBg;
  ctx.fillRect(0, 0, size, size);

  // Subtle cutting-mat style 5mm minor / 10mm major grid (mat covers 220mm x 220mm)
  const cells = 44; // 5mm per cell
  const step = size / cells;

  ctx.lineWidth = 1;
  ctx.strokeStyle = pal.gridMinor;
  ctx.beginPath();
  for (let i = 1; i < cells; i++) {
    if (i % 2 === 0) continue;
    const p = Math.round(i * step) + 0.5;
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
  }
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = pal.gridMajor;
  ctx.beginPath();
  for (let i = 2; i < cells; i += 2) {
    const p = Math.round(i * step) + 0.5;
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
  }
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.strokeStyle = pal.matBorder;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function getTargetPriority(target: InspectTarget): number {
  switch (target.kind) {
    case 'component':
      return target.subPart === 'cap' || target.subPart === 'knob' ? 0 : 1;
    case 'wire':
      return 2;
    case 'esp32-pin':
      return 3;
    case 'esp32-part':
      return target.partId === 'pcb_board' ? 6 : 4;
    case 'breadboard-hole':
      return 5;
    case 'breadboard-region':
      return 7;
  }
}

function sameInspectTarget(a: InspectTarget | null, b: InspectTarget | null): boolean {
  if (a === b) return true;
  if (!a || !b || a.kind !== b.kind) return false;
  switch (a.kind) {
    case 'esp32-part':
      return b.kind === 'esp32-part' && a.partId === b.partId;
    case 'esp32-pin':
      return b.kind === 'esp32-pin' && a.pinId === b.pinId;
    case 'breadboard-hole':
      return (
        b.kind === 'breadboard-hole' &&
        a.hole.row === b.hole.row &&
        a.hole.col === b.hole.col
      );
    case 'breadboard-region':
      return b.kind === 'breadboard-region' && a.guideId === b.guideId;
    case 'component':
      return (
        b.kind === 'component' &&
        a.componentId === b.componentId &&
        a.subPart === b.subPart
      );
    case 'wire':
      return b.kind === 'wire' && a.wireId === b.wireId;
  }
}

export class SceneManager {
  private readonly container: HTMLElement;
  private readonly callbacks: SceneCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly pmrem: THREE.PMREMGenerator;
  private readonly envRenderTarget: THREE.WebGLRenderTarget;

  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly workbenchMatMesh: THREE.Mesh;
  private readonly workbenchMatMaterial: THREE.MeshStandardMaterial;
  private readonly shadowCatcherMaterial: THREE.ShadowMaterial;

  private readonly esp32: Esp32BoardModel;
  private readonly breadboard: BreadboardModel;
  private readonly componentsLayer: CircuitComponentsLayer;

  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly clock = new THREE.Clock();
  private readonly resizeObserver: ResizeObserver;
  private readonly reducedMotionQuery: MediaQueryList;

  private theme: ThemeMode = 'light';
  private appMode: AppMode = 'learn';
  private dragMoveEnabled = false;
  private wirePickActive = false;
  private hasComponentPreview = false;
  private activeCameraPreset: CameraPresetId = 'overview';
  private hoveredTarget: InspectTarget | null = null;
  private selectedTarget: InspectTarget | null = null;
  private wiringOrigin: Endpoint | null = null;
  private lastSim: SimulationState | null = null;
  private currentPotAngles: Record<string, number> = {};
  private lastPlacementHoverHole: BreadboardHole | null = null;
  private lastHoveredEndpointKey: string | null = null;

  private camAnim: {
    fromPos: THREE.Vector3;
    toPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
    startTime: number;
    durationMs: number;
  } | null = null;

  // Pointer interaction state
  private pointerDownPos: { x: number; y: number } | null = null;
  private rightPointerDownPos: { x: number; y: number } | null = null;
  private active3DButtonId: string | null = null;
  private activePotDrag: {
    componentId: string;
    startX: number;
    startAngle: number;
    moved: boolean;
  } | null = null;
  private activeComponentDrag: {
    componentId: string;
    target: InspectTarget;
    startX: number;
    startY: number;
    dragging: boolean;
    lastHole: BreadboardHole | null;
  } | null = null;
  private activeWireEndDrag: {
    wireId: string;
    end: 'from' | 'to';
    startX: number;
    startY: number;
    dragging: boolean;
    lastEndpoint: Endpoint | null;
    lastEndpointKey: string | null;
  } | null = null;

  private rafId = 0;
  private disposed = false;

  constructor(container: HTMLElement, callbacks: SceneCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    // 1. Renderer setup (crisp DPR capped at 2, ACES Filmic tone mapping, soft shadows)
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // 2. Scene & Studio PMREM Environment
    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRenderTarget = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRenderTarget.texture;

    // 3. Camera & OrbitControls
    const initW = Math.max(1, container.clientWidth);
    const initH = Math.max(1, container.clientHeight);
    this.camera = new THREE.PerspectiveCamera(32, initW / initH, 0.5, 1200);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 28;
    this.controls.maxDistance = 340;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.enablePan = true;
    this.controls.addEventListener('start', () => {
      // User grabbed orbit controls: immediately yield camera animation
      this.camAnim = null;
    });

    // 4. Studio Lighting
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x62736d, 0.78);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
    this.keyLight.position.set(-48, 115, 62);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.left = -85;
    this.keyLight.shadow.camera.right = 85;
    this.keyLight.shadow.camera.top = 85;
    this.keyLight.shadow.camera.bottom = -85;
    this.keyLight.shadow.camera.near = 15;
    this.keyLight.shadow.camera.far = 320;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.radius = 3.5;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xd8e8ff, 0.72);
    this.rimLight.position.set(68, 42, -72);
    this.scene.add(this.rimLight);

    // 5. Workbench Mat + Soft Shadow Catcher
    const matTex = createWorkbenchMatTexture('light');
    this.workbenchMatMaterial = new THREE.MeshStandardMaterial({
      map: matTex,
      roughness: 0.92,
      metalness: 0.02,
    });
    this.workbenchMatMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 220),
      this.workbenchMatMaterial,
    );
    this.workbenchMatMesh.rotation.x = -Math.PI / 2;
    this.workbenchMatMesh.position.set(-4, -0.08, 2);
    this.workbenchMatMesh.receiveShadow = true;
    this.scene.add(this.workbenchMatMesh);

    this.shadowCatcherMaterial = new THREE.ShadowMaterial({ opacity: 0.18 });
    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(500, 500),
      this.shadowCatcherMaterial,
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = -0.04;
    shadowCatcher.receiveShadow = true;
    this.scene.add(shadowCatcher);

    // 6. Hardware Models: ESP32 on Left (-36, 9.4, 4), Half-size Breadboard on Right (+18, 0, 0)
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.esp32 = new Esp32BoardModel(maxAniso);
    this.esp32.group.position.set(-36, 9.4, 4);
    this.scene.add(this.esp32.group);

    this.breadboard = new BreadboardModel(maxAniso);
    this.breadboard.group.position.set(18, 0, 0);
    this.scene.add(this.breadboard.group);

    this.componentsLayer = new CircuitComponentsLayer({
      resolveEndpoint: (ep) => this.resolveEndpointWorld(ep),
      resolveStripPoint: (hole) => this.breadboard.getHoleStripWorldPosition(hole),
    });
    this.scene.add(this.componentsLayer.group);

    // 7. Apply Initial Theme, Clean Default Labels (OFF), Size & Framing
    this.setTheme('light');
    this.setLabelsVisible(false);
    this.resize();
    this.setCameraPreset('overview', true);

    // 8. Bind Events & ResizeObserver
    this.bindPointerEvents();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);

    // 9. Start Render Loop
    this.clock.start();
    this.rafId = requestAnimationFrame(this.animate);
  }

  private resolveEndpointWorld(ep: Endpoint): THREE.Vector3 {
    if (ep.kind === 'esp32') {
      return this.esp32.getPinWorldPosition(ep.pin);
    }
    return this.breadboard.getHoleWorldPosition(ep.hole);
  }

  // ---------------------------------------------------------------------------
  // Pointer Picking & Direct 3D Hardware Interactions
  // ---------------------------------------------------------------------------
  private bindPointerEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerleave', this.handlePointerLeave);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('pointerup', this.handleWindowPointerUp);
    window.addEventListener('pointercancel', this.handleWindowPointerUp);
    window.addEventListener('keydown', this.handleWindowKeyDown);
  }

  private unbindPointerEvents(): void {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('contextmenu', this.handleContextMenu);
    window.removeEventListener('pointerup', this.handleWindowPointerUp);
    window.removeEventListener('pointercancel', this.handleWindowPointerUp);
    window.removeEventListener('keydown', this.handleWindowKeyDown);
  }

  private raycastBreadboardHole(e: PointerEvent): BreadboardHole | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.ndc.set((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);

    const planeY = this.breadboard.getTopPlaneWorldY();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY);
    const hitPoint = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(plane, hitPoint)) {
      return null;
    }
    return this.breadboard.getNearestMainHoleFromWorld(hitPoint, false);
  }

  private findNearestEndpointInScreenSpace(clientX: number, clientY: number): Endpoint | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;

    let bestEndpoint: Endpoint | null = null;
    let bestDistSq = 72 * 72; // 72px snap radius for smooth pin <-> hole transitions
    const tmp = new THREE.Vector3();

    const consider = (ep: Endpoint, worldPos: THREE.Vector3) => {
      tmp.copy(worldPos).project(this.camera);
      if (tmp.z > 1 || tmp.z < -1) return;
      const sx = (tmp.x * 0.5 + 0.5) * rect.width;
      const sy = (-tmp.y * 0.5 + 0.5) * rect.height;
      const dx = sx - localX;
      const dy = sy - localY;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestEndpoint = ep;
      }
    };

    for (const entry of this.esp32.getAllPinWorldPositions()) {
      consider({ kind: 'esp32', pin: entry.pinId }, entry.worldPos);
    }
    for (const entry of this.breadboard.getAllHoleWorldPositions()) {
      consider({ kind: 'breadboard', hole: entry.hole }, entry.worldPos);
    }

    return bestEndpoint;
  }

  private handleWindowKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && this.activeWireEndDrag) {
      this.activeWireEndDrag = null;
      this.pointerDownPos = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onWireEndDragCancel?.();
      return;
    }
    if (e.key === 'Escape' && this.activeComponentDrag) {
      this.activeComponentDrag = null;
      this.pointerDownPos = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onComponentDragCancel?.();
    }
  };

  private pickTarget(e: PointerEvent): {
    target: InspectTarget | null;
    wireEndHit: { wireId: string; end: 'from' | 'to' } | null;
    x: number;
    y: number;
  } {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (rect.width <= 0 || rect.height <= 0) {
      return { target: null, wireEndHit: null, x, y };
    }
    this.ndc.set((x / rect.width) * 2 - 1, -(y / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);

    const allTargets: THREE.Object3D[] = [
      ...this.componentsLayer.hitTargets,
      ...this.esp32.hitTargets,
      ...this.breadboard.hitTargets,
    ];
    const hits = this.raycaster.intersectObjects(allTargets, false);
    if (hits.length === 0) return { target: null, wireEndHit: null, x, y };

    // Sort nearby hits using distance + semantic priority (pins/components/wire-ends over PCB/breadboard)
    let bestTarget: InspectTarget | null = null;
    let bestWireEnd: { wireId: string; end: 'from' | 'to' } | null = null;
    let bestScore = Infinity;
    const minDist = hits[0].distance;
    const allowWireEndBoost = !this.wirePickActive && (this.appMode === 'editor' || this.dragMoveEnabled);

    for (const h of hits) {
      const t = h.object.userData.inspectTarget as InspectTarget | undefined;
      if (!t) continue;
      if (h.distance > minDist + 14) break;
      const wEnd = h.object.userData.wireEnd as 'from' | 'to' | undefined;
      const wId = h.object.userData.wireId as string | undefined;
      const isWireEndHit = Boolean(wEnd && wId);
      const priority = isWireEndHit && allowWireEndBoost ? -0.5 : getTargetPriority(t);
      const score = priority * 3.5 + (h.distance - minDist);
      if (score < bestScore) {
        bestScore = score;
        bestTarget = t;
        bestWireEnd = isWireEndHit && wEnd && wId ? { wireId: wId, end: wEnd } : null;
      }
    }

    return { target: bestTarget, wireEndHit: bestWireEnd, x, y };
  }

  private targetToEndpoint(target: InspectTarget | null): Endpoint | null {
    if (!target) return null;
    if (target.kind === 'esp32-pin') return { kind: 'esp32', pin: target.pinId };
    if (target.kind === 'breadboard-hole') return { kind: 'breadboard', hole: target.hole };
    return null;
  }

  private handlePointerMove = (e: PointerEvent): void => {
    // 0. Active 3D Jumper Wire End Drag Move (snaps cleanly across all 30 ESP32 pins & 420 breadboard holes!)
    if (this.activeWireEndDrag) {
      const drag = this.activeWireEndDrag;
      const distPx = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (!drag.dragging && distPx >= 5) {
        drag.dragging = true;
        this.renderer.domElement.style.cursor = 'grabbing';
      }
      if (drag.dragging) {
        const ep = this.findNearestEndpointInScreenSpace(e.clientX, e.clientY);
        if (ep) {
          const epKey = endpointKey(ep);
          if (epKey !== drag.lastEndpointKey) {
            drag.lastEndpoint = ep;
            drag.lastEndpointKey = epKey;
            this.callbacks.onWireEndDragPreview?.(drag.wireId, drag.end, ep);
          }
        }
      }
      return;
    }

    // 1. Active 3D Component Drag Move (editor mode or explicit dragMoveEnabled)
    if (this.activeComponentDrag) {
      const drag = this.activeComponentDrag;
      const distPx = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (!drag.dragging && distPx >= 5) {
        drag.dragging = true;
        this.renderer.domElement.style.cursor = 'grabbing';
      }
      if (drag.dragging) {
        const hole = this.raycastBreadboardHole(e);
        if (
          hole &&
          (!drag.lastHole ||
            drag.lastHole.row !== hole.row ||
            drag.lastHole.col !== hole.col)
        ) {
          drag.lastHole = hole;
          this.callbacks.onComponentDragPreview?.(drag.componentId, hole);
        }
      }
      return;
    }

    // 2. Active 3D Potentiometer knob drag
    if (this.activePotDrag) {
      const dx = e.clientX - this.activePotDrag.startX;
      if (Math.abs(dx) > 3) this.activePotDrag.moved = true;
      const nextAngle = Math.max(0, Math.min(1, this.activePotDrag.startAngle + dx / 130));
      this.currentPotAngles[this.activePotDrag.componentId] = nextAngle;
      this.componentsLayer.setPotAngle(this.activePotDrag.componentId, nextAngle);
      this.callbacks.onPotAngleChange?.(this.activePotDrag.componentId, nextAngle);
      return;
    }

    // 3. Skip hover raycast while orbiting
    if (e.buttons !== 0) return;

    // 4. Optional breadboard hover snapping for new-component placement preview
    if (this.callbacks.onBreadboardHoverForPlacement) {
      const snapped = this.raycastBreadboardHole(e);
      const prev = this.lastPlacementHoverHole;
      const changedHole =
        (snapped === null) !== (prev === null) ||
        (snapped !== null &&
          prev !== null &&
          (snapped.row !== prev.row || snapped.col !== prev.col));
      if (changedHole) {
        this.lastPlacementHoverHole = snapped;
        this.callbacks.onBreadboardHoverForPlacement(snapped);
      }
    }

    const { target, wireEndHit, x, y } = this.pickTarget(e);
    const changed = !sameInspectTarget(this.hoveredTarget, target);
    this.hoveredTarget = target;

    if (changed) {
      this.esp32.setHoveredTarget(target);
      this.componentsLayer.setHoveredTarget(target);
      this.breadboard.setHoveredStrip(
        target?.kind === 'breadboard-hole' ? target.stripId : null,
      );

      // Update live rubber-band wire preview when in editor mode with an origin picked
      if (this.appMode === 'editor' && this.wiringOrigin) {
        const hoverEp = this.targetToEndpoint(target);
        this.componentsLayer.setPreviewWire(this.wiringOrigin, hoverEp);
      } else {
        this.componentsLayer.setPreviewWire(null, null);
      }

      // Emit endpoint hover changes for wire picking / relocating previews
      if (this.callbacks.onEndpointHover) {
        const hoverEp = this.wirePickActive || this.appMode === 'editor' ? this.targetToEndpoint(target) : null;
        const nextKey = hoverEp ? endpointKey(hoverEp) : null;
        if (nextKey !== this.lastHoveredEndpointKey) {
          this.lastHoveredEndpointKey = nextKey;
          this.callbacks.onEndpointHover(hoverEp);
        }
      }
    }

    // Always keep cursor crisp (including entering/leaving a DuPont wire end handle on the same wire!)
    const canDrag = !this.wirePickActive && (this.dragMoveEnabled || this.appMode === 'editor');
    if (this.wirePickActive && this.targetToEndpoint(target)) {
      this.renderer.domElement.style.cursor = 'crosshair';
    } else if (canDrag && wireEndHit) {
      this.renderer.domElement.style.cursor = 'grab';
    } else if (target?.kind === 'component' && canDrag) {
      this.renderer.domElement.style.cursor = 'move';
    } else if (
      target?.kind === 'component' &&
      target.componentType === 'potentiometer' &&
      target.subPart === 'knob'
    ) {
      this.renderer.domElement.style.cursor = 'ew-resize';
    } else if (target) {
      this.renderer.domElement.style.cursor = 'pointer';
    } else {
      this.renderer.domElement.style.cursor = this.wirePickActive ? 'crosshair' : 'grab';
    }

    this.callbacks.onHover?.(target, { x, y });
  };

  private handlePointerLeave = (): void => {
    if (this.lastPlacementHoverHole !== null) {
      this.lastPlacementHoverHole = null;
      this.callbacks.onBreadboardHoverForPlacement?.(null);
    }
    if (this.lastHoveredEndpointKey !== null) {
      this.lastHoveredEndpointKey = null;
      this.callbacks.onEndpointHover?.(null);
    }
    if (this.hoveredTarget) {
      this.hoveredTarget = null;
      this.esp32.setHoveredTarget(null);
      this.componentsLayer.setHoveredTarget(null);
      this.breadboard.setHoveredStrip(null);
      this.componentsLayer.setPreviewWire(null, null);
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHover?.(null, { x: 0, y: 0 });
    }
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (e.button === 2) {
      this.rightPointerDownPos = { x: e.clientX, y: e.clientY };
      return;
    }
    if (e.button !== 0) return;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };

    // While picking a wire endpoint in 3D, do not hijack clicks for component drags or button presses
    if (this.wirePickActive) return;

    const { target, wireEndHit } = this.pickTarget(e);
    if (!target) return;

    const canDrag = this.dragMoveEnabled || this.appMode === 'editor';

    // 0. Jumper Wire DuPont End Grab & Drag (highest priority in Editor or DragMove mode!)
    if (canDrag && wireEndHit) {
      this.activeWireEndDrag = {
        wireId: wireEndHit.wireId,
        end: wireEndHit.end,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false,
        lastEndpoint: null,
        lastEndpointKey: null,
      };
      this.controls.enabled = false;
      return;
    }

    // 1. Component Drag Move takes priority in Editor mode or when dragMoveEnabled is true
    if (canDrag && target.kind === 'component') {
      // Allow dragging any component in editor mode, or the selected/any component when dragMoveEnabled is active
      this.activeComponentDrag = {
        componentId: target.componentId,
        target,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false,
        lastHole: null,
      };
      this.controls.enabled = false;
      return;
    }

    // 2. Direct 3D Tactile Button Press (in Learn/Simulation mode)
    if (target.kind === 'component' && target.componentType === 'button') {
      this.active3DButtonId = target.componentId;
      this.controls.enabled = false;
      this.componentsLayer.setButtonPressed(target.componentId, true);
      this.callbacks.onButtonPressChange?.(target.componentId, true);
      return;
    }

    // 3. Direct 3D Potentiometer Knob Drag (in Learn/Simulation mode)
    if (
      target.kind === 'component' &&
      target.componentType === 'potentiometer' &&
      target.subPart === 'knob'
    ) {
      const startAngle =
        this.currentPotAngles[target.componentId] ??
        this.currentPotAngles.default ??
        0.5;
      this.activePotDrag = {
        componentId: target.componentId,
        startX: e.clientX,
        startAngle,
        moved: false,
      };
      this.controls.enabled = false;
      this.renderer.domElement.style.cursor = 'grabbing';
    }
  };

  private handleContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
    const down = this.rightPointerDownPos;
    this.rightPointerDownPos = null;
    // Ignore right-drag (used by OrbitControls camera pan)
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) {
      return;
    }
    const { target } = this.pickTarget(e as unknown as PointerEvent);
    if (!target) return;
    this.setSelectedTarget(target);
    this.callbacks.onContextInspect?.(target, { x: e.clientX, y: e.clientY });
  };

  private handleWindowPointerUp = (e: PointerEvent): void => {
    // -1. Finish or cancel 3D Jumper Wire End Drag Move / Short Click
    if (this.activeWireEndDrag) {
      const drag = this.activeWireEndDrag;
      this.activeWireEndDrag = null;
      this.pointerDownPos = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';

      if (drag.dragging) {
        if (drag.lastEndpoint) {
          this.callbacks.onWireEndDragCommit?.(drag.wireId, drag.end, drag.lastEndpoint);
        } else {
          this.callbacks.onWireEndDragCancel?.();
        }
      } else {
        // Short click (< 5px) on a DuPont end: select that wire & mark that exact end active!
        const wireTarget: InspectTarget = { kind: 'wire', wireId: drag.wireId };
        this.setSelectedTarget(wireTarget);
        this.setActiveWireEnd({ wireId: drag.wireId, end: drag.end });
        if (this.callbacks.onWireEndSelect) {
          this.callbacks.onWireEndSelect(drag.wireId, drag.end);
        } else {
          this.callbacks.onSelect?.(wireTarget);
        }
      }
      return;
    }

    // 0. Finish or cancel 3D Component Drag Move
    if (this.activeComponentDrag) {
      const drag = this.activeComponentDrag;
      this.activeComponentDrag = null;
      this.pointerDownPos = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';

      if (drag.dragging) {
        if (drag.lastHole) {
          this.callbacks.onComponentDragCommit?.(drag.componentId, drag.lastHole);
        } else {
          this.callbacks.onComponentDragCancel?.();
        }
      } else {
        // Short click (< 5px): select component cleanly
        this.setSelectedTarget(drag.target);
        this.callbacks.onSelect?.(drag.target);
      }
      return;
    }
    // 1. Release 3D Tactile Button
    if (this.active3DButtonId) {
      const btnId = this.active3DButtonId;
      this.active3DButtonId = null;
      this.controls.enabled = true;
      this.componentsLayer.setButtonPressed(btnId, false);
      this.callbacks.onButtonPressChange?.(btnId, false);

      // Also select button in inspector if it was a clean click
      if (this.pointerDownPos) {
        const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
        if (moved <= 6) {
          const t: InspectTarget = {
            kind: 'component',
            componentId: btnId,
            componentType: 'button',
            subPart: 'cap',
          };
          this.setSelectedTarget(t);
          this.callbacks.onSelect?.(t);
        }
      }
      this.pointerDownPos = null;
      return;
    }

    // 2. Release 3D Potentiometer Knob Drag
    if (this.activePotDrag) {
      const drag = this.activePotDrag;
      this.activePotDrag = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';
      if (!drag.moved) {
        const t: InspectTarget = {
          kind: 'component',
          componentId: drag.componentId,
          componentType: 'potentiometer',
          subPart: 'knob',
        };
        this.setSelectedTarget(t);
        this.callbacks.onSelect?.(t);
      }
      this.pointerDownPos = null;
      return;
    }

    // 3. Standard click to inspect or pick wire endpoint
    if (!this.pointerDownPos) return;
    const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    this.pointerDownPos = null;
    if (moved > 6) return;

    // Only react to clicks inside our canvas
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      return;
    }

    const { target } = this.pickTarget(e);
    if (!target) return;

    if (this.wirePickActive) {
      const ep = this.targetToEndpoint(target);
      if (ep) {
        this.callbacks.onEndpointPick?.(ep);
        return;
      }
    }

    if (this.appMode === 'editor' || this.dragMoveEnabled) {
      const ep = this.targetToEndpoint(target);
      if (ep) {
        this.callbacks.onEndpointPick?.(ep);
      }
    }

    this.setSelectedTarget(target);
    this.callbacks.onSelect?.(target);
  };

  // ---------------------------------------------------------------------------
  // Public API (consumed by src/main.ts)
  // ---------------------------------------------------------------------------
  public setCircuit(components: CircuitComponent[], wires: WireDef[]): void {
    this.componentsLayer.setCircuit(components, wires);

    // Highlight active ESP32 pins used by current circuit wires
    const usedPins = new Set<Esp32PinId>();
    for (const w of wires) {
      if (w.from.kind === 'esp32') usedPins.add(w.from.pin);
      if (w.to.kind === 'esp32') usedPins.add(w.to.pin);
    }
    this.esp32.setActiveCircuitPins(usedPins);
  }

  public updateSimulation(
    sim: SimulationState,
    buttonPressed?: Record<string, boolean>,
    potAngle?: Record<string, number>,
  ): void {
    this.lastSim = sim;
    if (potAngle) {
      this.currentPotAngles = { ...potAngle };
    }
    this.esp32.setBuiltinLed(sim.builtinLedBrightness);
    this.esp32.setPowerLed(sim.powerLedOn);
    this.breadboard.setActiveStrips(sim.activeStripIds);
    this.componentsLayer.applySimulation(sim, buttonPressed, potAngle);
  }

  private animateCameraTo(
    toPos: THREE.Vector3,
    toTarget: THREE.Vector3,
    instant = false,
    durationMs = 620,
  ): void {
    if (instant || this.reducedMotionQuery.matches) {
      this.camAnim = null;
      this.camera.position.copy(toPos);
      this.controls.target.copy(toTarget);
      this.controls.update();
      return;
    }

    this.camAnim = {
      fromPos: this.camera.position.clone(),
      toPos: toPos.clone(),
      fromTarget: this.controls.target.clone(),
      toTarget: toTarget.clone(),
      startTime: performance.now(),
      durationMs,
    };
  }

  private computeFramingDistance(radius: number, minDist: number, maxDist: number): number {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = Math.max(0.55, w / h);
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);
    const minHalfFov = Math.min(vFovRad / 2, hFovRad / 2);
    const rawDist = (radius * 2.35) / Math.max(0.1, Math.tan(minHalfFov));
    return Math.max(minDist, Math.min(maxDist, rawDist));
  }

  public setCameraPreset(preset: CameraPresetId, instant = false): void {
    const spec = CAMERA_PRESETS[preset];
    if (!spec) return;
    this.activeCameraPreset = preset;

    // Adjust zoom distance gracefully on narrow/square viewports so both boards stay fully inside margins
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    const aspect = w / h;
    const refAspect = preset === 'overview' || preset === 'top' ? 1.38 : 1.05;
    const scale = aspect < refAspect ? refAspect / Math.max(0.55, aspect) : 1.0;

    const toPos = spec.target
      .clone()
      .add(spec.pos.clone().sub(spec.target).multiplyScalar(scale));
    const toTarget = spec.target.clone();

    this.animateCameraTo(toPos, toTarget, instant, 620);
  }

  public focusComponent(componentId: string, instant = false): void {
    const bounds = this.componentsLayer.getComponentFocusBounds(componentId);
    if (!bounds) return;

    const dist = this.computeFramingDistance(bounds.radius, 42, 115);
    const offsetDir = new THREE.Vector3(-0.24, 0.72, 0.65).normalize();
    const toPos = bounds.center.clone().addScaledVector(offsetDir, dist);
    this.animateCameraTo(toPos, bounds.center, instant, 560);
  }

  public focusWire(wireId: string, instant = false): void {
    const bounds = this.componentsLayer.getWireFocusBounds(wireId);
    if (!bounds) return;

    const dist = this.computeFramingDistance(bounds.radius, 52, 185);
    const chordXZ = new THREE.Vector3(
      bounds.end.x - bounds.start.x,
      0,
      bounds.end.z - bounds.start.z,
    );
    const viewXZ = new THREE.Vector3(0, 0, 1);
    if (chordXZ.lengthSq() > 0.25) {
      chordXZ.normalize();
      const perp = new THREE.Vector3(-chordXZ.z, 0, chordXZ.x);
      if (perp.z < 0) perp.negate();
      viewXZ.copy(perp).multiplyScalar(0.55).add(new THREE.Vector3(0, 0, 0.45)).normalize();
    }
    const offsetDir = new THREE.Vector3(viewXZ.x * 0.62, 0.78, viewXZ.z * 0.62).normalize();
    const toPos = bounds.center.clone().addScaledVector(offsetDir, dist);
    this.animateCameraTo(toPos, bounds.center, instant, 580);
  }

  public focusTarget(target: InspectTarget, instant = false): void {
    switch (target.kind) {
      case 'component':
        this.focusComponent(target.componentId, instant);
        return;
      case 'wire':
        this.focusWire(target.wireId, instant);
        return;
      case 'esp32-pin': {
        const pinPos = this.esp32.getPinWorldPosition(target.pinId);
        const offsetDir = new THREE.Vector3(-0.18, 0.74, 0.65).normalize();
        this.animateCameraTo(pinPos.clone().addScaledVector(offsetDir, 46), pinPos, instant, 540);
        return;
      }
      case 'esp32-part':
        this.setCameraPreset('esp32', instant);
        return;
      case 'breadboard-hole': {
        const holePos = this.breadboard.getHoleWorldPosition(target.hole);
        const offsetDir = new THREE.Vector3(-0.16, 0.74, 0.65).normalize();
        this.animateCameraTo(holePos.clone().addScaledVector(offsetDir, 46), holePos, instant, 540);
        return;
      }
      case 'breadboard-region':
        this.setCameraPreset('breadboard', instant);
        return;
    }
  }

  public getCameraPreset(): CameraPresetId {
    return this.activeCameraPreset;
  }

  public setXrayMode(enabled: boolean): void {
    this.breadboard.setXrayMode(enabled);
    this.componentsLayer.invalidateCurrentFlowCurves();
    if (this.lastSim) {
      this.componentsLayer.applySimulation(this.lastSim);
    }
  }

  public setCurrentFlowVisible(enabled: boolean): void {
    this.componentsLayer.setCurrentFlowVisible(enabled);
    if (enabled && this.lastSim) {
      this.componentsLayer.applySimulation(this.lastSim);
    }
  }

  public setPinSafetyMode(enabled: boolean): void {
    this.esp32.setPinSafetyMode(enabled);
  }

  public setLabelsVisible(visible: boolean): void {
    this.esp32.setLabelsVisible(visible);
    this.breadboard.setLabelsVisible(visible);
    this.componentsLayer.setLabelsVisible(visible);
  }

  public setTheme(theme: ThemeMode): void {
    this.theme = theme;
    const pal = THEME_PALETTE[theme];

    this.scene.background = new THREE.Color(pal.stageBg);
    this.hemiLight.color.setHex(pal.hemiSky);
    this.hemiLight.groundColor.setHex(pal.hemiGround);
    this.hemiLight.intensity = pal.hemiIntensity;
    this.keyLight.intensity = pal.keyIntensity;
    this.rimLight.color.setHex(pal.rimColor);
    this.rimLight.intensity = pal.rimIntensity;
    this.shadowCatcherMaterial.opacity = pal.shadowOpacity;

    const oldMap = this.workbenchMatMaterial.map;
    this.workbenchMatMaterial.map = createWorkbenchMatTexture(theme);
    this.workbenchMatMaterial.needsUpdate = true;
    oldMap?.dispose();

    this.esp32.setTheme(theme);
    this.breadboard.setTheme(theme);
    this.componentsLayer.setTheme(theme);
  }

  public setAppMode(mode: AppMode): void {
    this.appMode = mode;
    if (mode !== 'editor') {
      this.setWiringOrigin(null);
    }
  }

  public setDragMoveEnabled(enabled: boolean): void {
    this.dragMoveEnabled = enabled;
    if (!enabled && this.activeComponentDrag) {
      this.activeComponentDrag = null;
      this.controls.enabled = true;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onComponentDragCancel?.();
    }
  }

  public setComponentPreview(preview: ComponentPreviewState | null): void {
    this.hasComponentPreview = preview !== null;
    this.componentsLayer.setComponentPreview(preview);
    if (!preview) {
      this.breadboard.setPreviewTargetHoles([], true);
      return;
    }
    const holes = getComponentHoles(preview.component);
    this.breadboard.setPreviewTargetHoles(holes, preview.valid);
  }

  public setWirePickActive(enabled: boolean): void {
    this.wirePickActive = enabled;
    if (!enabled) {
      if (this.lastHoveredEndpointKey !== null) {
        this.lastHoveredEndpointKey = null;
        this.callbacks.onEndpointHover?.(null);
      }
      this.renderer.domElement.style.cursor = 'grab';
    } else {
      this.renderer.domElement.style.cursor = 'crosshair';
    }
  }

  public setWirePreview(preview: WirePreviewState | null): void {
    this.componentsLayer.setWirePreview(preview);
    if (this.hasComponentPreview) return;
    if (!preview) {
      this.breadboard.setPreviewTargetHoles([], true);
      return;
    }
    const bbHoles: BreadboardHole[] = [];
    if (preview.wire.from.kind === 'breadboard') bbHoles.push(preview.wire.from.hole);
    if (preview.wire.to.kind === 'breadboard') bbHoles.push(preview.wire.to.hole);
    this.breadboard.setPreviewTargetHoles(bbHoles, preview.valid);
  }

  public setActiveWireEnd(active: { wireId: string; end: 'from' | 'to' } | null): void {
    this.componentsLayer.setActiveWireEnd(active);
  }

  public setWiringOrigin(endpoint: Endpoint | null): void {
    this.wiringOrigin = endpoint;
    this.breadboard.setWiringOriginHole(
      endpoint?.kind === 'breadboard' ? endpoint.hole : null,
    );
    if (!endpoint) {
      this.componentsLayer.setPreviewWire(null, null);
    }
  }

  public setSelectedTarget(target: InspectTarget | null): void {
    this.selectedTarget = target;
    this.esp32.setSelectedTarget(target);
    this.componentsLayer.setSelectedTarget(target);
    this.breadboard.setSelectedStrip(
      target?.kind === 'breadboard-hole' ? target.stripId : null,
    );
  }

  public setStepHighlight(step: CircuitStep | null): void {
    if (!step) {
      this.esp32.setHighlightedPins([]);
      this.breadboard.setHighlightedHoles([]);
      this.componentsLayer.setStepHighlights([], []);
      return;
    }
    this.esp32.setHighlightedPins(step.highlightPins ?? []);
    this.breadboard.setHighlightedHoles(step.highlightHoles ?? []);
    this.componentsLayer.setStepHighlights(
      step.highlightComponents ?? [],
      step.highlightWires ?? [],
    );
    if (step.cameraPreset) {
      this.setCameraPreset(step.cameraPreset);
    }
  }

  public setHighlightPins(pins: Esp32PinId[]): void {
    this.esp32.setHighlightedPins(pins);
  }

  public getPinWorldPosition(pinId: Esp32PinId): THREE.Vector3 {
    return this.esp32.getPinWorldPosition(pinId);
  }

  public getHoleWorldPosition(hole: BreadboardHole): THREE.Vector3 {
    return this.breadboard.getHoleWorldPosition(hole);
  }

  public projectEndpointToScreen(ep: Endpoint): { x: number; y: number; visible: boolean } {
    const world = this.resolveEndpointWorld(ep);
    const projected = world.project(this.camera);
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    return {
      x: (projected.x * 0.5 + 0.5) * w,
      y: (-projected.y * 0.5 + 0.5) * h,
      visible: projected.z <= 1,
    };
  }

  public resize(): void {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // ---------------------------------------------------------------------------
  // Main Render Loop
  // ---------------------------------------------------------------------------
  private animate = (now: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const dt = this.clock.getDelta();
    const elapsed = this.clock.elapsedTime;
    const reduceMotion = this.reducedMotionQuery.matches;

    if (this.camAnim) {
      const k = Math.min(1, (now - this.camAnim.startTime) / this.camAnim.durationMs);
      const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      this.camera.position.lerpVectors(this.camAnim.fromPos, this.camAnim.toPos, ease);
      this.controls.target.lerpVectors(this.camAnim.fromTarget, this.camAnim.toTarget, ease);
      if (k >= 1) this.camAnim = null;
    }

    this.controls.update();
    this.esp32.refreshPinRings(elapsed, reduceMotion);
    this.componentsLayer.update(dt, elapsed, reduceMotion);
    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.unbindPointerEvents();
    this.controls.dispose();

    this.esp32.dispose();
    this.breadboard.dispose();
    this.componentsLayer.dispose();

    this.workbenchMatMesh.geometry.dispose();
    this.workbenchMatMaterial.map?.dispose();
    this.workbenchMatMaterial.dispose();
    this.shadowCatcherMaterial.dispose();

    this.envRenderTarget.dispose();
    this.pmrem.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
