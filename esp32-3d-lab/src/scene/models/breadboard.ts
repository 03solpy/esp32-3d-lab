import * as THREE from 'three';
import {
  BREADBOARD_LEFT_COLS,
  BREADBOARD_RAIL_COLS,
  BREADBOARD_RIGHT_COLS,
  BREADBOARD_ROWS,
  getBreadboardStripId,
  getConnectedStripHoles,
  holeKey,
  isRailCol,
  type BreadboardCol,
  type BreadboardHole,
  type InspectTarget,
  type ThemeMode,
} from '../../types/circuit';
import { t } from '../../i18n/lang';

// Standard half-size 30-row breadboard dimensions (mm)
export const BB_W = 55.0;
export const BB_L = 84.0;
export const BB_H = 9.0;
export const BB_PITCH = 2.54;

const COL_X: Record<BreadboardCol, number> = {
  'L+': -21.59,
  'L-': -19.05,
  A: -13.97,
  B: -11.43,
  C: -8.89,
  D: -6.35,
  E: -3.81,
  F: 3.81,
  G: 6.35,
  H: 8.89,
  I: 11.43,
  J: 13.97,
  'R-': 19.05,
  'R+': 21.59,
};

const ALL_COLS: readonly BreadboardCol[] = [
  'L+',
  'L-',
  ...BREADBOARD_LEFT_COLS,
  ...BREADBOARD_RIGHT_COLS,
  'R-',
  'R+',
];

const PX = 24; // Canvas pixels per mm
const MONO_FONT = '"JetBrains Mono", "Cascadia Mono", Consolas, monospace';

function rowLocalZ(row: number): number {
  return (row - (BREADBOARD_ROWS + 1) / 2) * BB_PITCH;
}

interface StripVisual {
  stripId: string;
  metalMesh: THREE.Mesh;
  metalMat: THREE.MeshStandardMaterial;
  topHighlightMesh: THREE.Mesh;
  topHighlightMat: THREE.MeshBasicMaterial;
  baseColorHex: number;
}

function makeRailLabelSprite(text: string, colorHex: string, dark: boolean): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 56;
  const ctx = c.getContext('2d')!;
  ctx.font = '700 22px "IBM Plex Sans KR", "JetBrains Mono", sans-serif';
  const w = Math.min(184, Math.max(76, ctx.measureText(text).width + 24));
  const h = 38;
  const x = (c.width - w) / 2;
  const y = (c.height - h) / 2;
  ctx.fillStyle = dark ? 'rgba(20, 28, 25, 0.9)' : 'rgba(246, 248, 247, 0.92)';
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = colorHex;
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
  s.scale.set(9.4, 2.75, 1);
  s.renderOrder = 20;
  return s;
}

export class BreadboardModel {
  public readonly group = new THREE.Group();
  public readonly hitTargets: THREE.Object3D[] = [];

  private readonly holeLocalMap = new Map<string, THREE.Vector3>();
  private readonly stripVisuals = new Map<string, StripVisual>();
  private readonly holeHighlightRings = new Map<string, THREE.Mesh>();
  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly labelGroup = new THREE.Group();
  private readonly previewRingsGroup = new THREE.Group();
  private previewRingDisposables: Array<{ dispose: () => void }> = [];

  private bodyMaterials: THREE.MeshStandardMaterial[] = [];
  private ravineMat!: THREE.MeshStandardMaterial;
  private socketRecessMat!: THREE.MeshStandardMaterial;
  private internalClipsGroup = new THREE.Group();

  private xrayMode = false;
  private theme: ThemeMode = 'light';
  private hoveredStripId: string | null = null;
  private selectedStripId: string | null = null;
  private activeStripIds = new Set<string>();
  private highlightedHoles = new Set<string>();
  private wiringHighlightHoleKey: string | null = null;

  constructor(maxAnisotropy = 8) {
    this.group.name = 'BREADBOARD_400';
    this.buildBody(maxAnisotropy);
    this.buildSocketsAndHitTargets();
    this.buildInternalMetalStrips();
    this.buildRegionHitTargets();
    this.buildLabels();
    this.labelGroup.visible = false;
    this.group.add(this.labelGroup);
    this.group.add(this.previewRingsGroup);
  }

  private track<T extends { dispose: () => void }>(item: T): T {
    this.disposables.push(item);
    return item;
  }

  private buildBody(maxAnisotropy: number): void {
    const topTex = this.createTopTexture(maxAnisotropy);

    const sideMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xf0ece3,
        roughness: 0.45,
        metalness: 0.02,
      }),
    );
    const topMat = this.track(
      new THREE.MeshStandardMaterial({
        map: topTex,
        roughness: 0.42,
        metalness: 0.02,
      }),
    );
    const bottomMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xe2ddd2,
        roughness: 0.65,
      }),
    );

    this.bodyMaterials = [sideMat, topMat, bottomMat];

    // Main ABS plastic body (rests at y = 0, top at y = BB_H)
    const bodyGeo = this.track(new THREE.BoxGeometry(BB_W, BB_H, BB_L));
    const body = new THREE.Mesh(bodyGeo, [
      sideMat,
      sideMat,
      topMat,
      bottomMat,
      sideMat,
      sideMat,
    ]);
    body.position.set(0, BB_H / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    body.renderOrder = 2;
    this.group.add(body);

    // Recessed center ravine channel between E and F
    this.ravineMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0xd9d3c6,
        roughness: 0.55,
      }),
    );
    const ravine = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(3.4, 0.7, BB_L - 4.0)),
      this.ravineMat,
    );
    ravine.position.set(0, BB_H - 0.12, 0);
    ravine.receiveShadow = true;
    this.group.add(ravine);

    // Subtle mounting notches along left/right edges like a real half-size breadboard
    const notchGeo = this.track(new THREE.BoxGeometry(1.1, BB_H * 0.78, 3.2));
    for (const nz of [-22, 22]) {
      const notchL = new THREE.Mesh(notchGeo, sideMat);
      notchL.position.set(-BB_W / 2 - 0.35, BB_H * 0.39, nz);
      notchL.castShadow = true;
      this.group.add(notchL);
    }
  }

  private createTopTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const c = document.createElement('canvas');
    c.width = Math.round(BB_W * PX);
    c.height = Math.round(BB_L * PX);
    const ctx = c.getContext('2d')!;

    const X = (x: number) => (x + BB_W / 2) * PX;
    const Z = (z: number) => (z + BB_L / 2) * PX;
    const S = (mm: number) => mm * PX;

    // Warm off-white ABS breadboard plastic
    ctx.fillStyle = '#F3EFE6';
    ctx.fillRect(0, 0, c.width, c.height);

    // Subtle outer border bevel line
    ctx.strokeStyle = 'rgba(130, 124, 112, 0.25)';
    ctx.lineWidth = S(0.3);
    ctx.strokeRect(S(0.6), S(0.6), S(BB_W - 1.2), S(BB_L - 1.2));

    // Rail divider grooves
    ctx.strokeStyle = 'rgba(130, 124, 112, 0.28)';
    ctx.lineWidth = S(0.24);
    for (const gx of [-16.5, 16.5]) {
      ctx.beginPath();
      ctx.moveTo(X(gx), S(2.0));
      ctx.lineTo(X(gx), S(BB_L - 2.0));
      ctx.stroke();
    }

    // Center ravine visual shade
    ctx.fillStyle = '#E1DCD0';
    ctx.fillRect(X(-1.85), S(2.0), S(3.7), S(BB_L - 4.0));

    // Red (+) and Blue (-) power rail lines
    const railTopZ = rowLocalZ(1) - 1.4;
    const railBotZ = rowLocalZ(BREADBOARD_ROWS) + 1.4;

    const drawRailStripe = (xMm: number, color: string, sign: '+' | '-') => {
      ctx.strokeStyle = color;
      ctx.lineWidth = S(0.55);
      ctx.beginPath();
      ctx.moveTo(X(xMm), Z(railTopZ));
      ctx.lineTo(X(xMm), Z(railBotZ));
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = `700 ${S(1.7)}px ${MONO_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sign, X(xMm), Z(railTopZ - 1.9));
      ctx.fillText(sign, X(xMm), Z(railBotZ + 1.9));
    };

    drawRailStripe(-23.5, '#D33B30', '+');
    drawRailStripe(-17.3, '#2E6FC7', '-');
    drawRailStripe(17.3, '#2E6FC7', '-');
    drawRailStripe(23.5, '#D33B30', '+');

    // Column letters A..E and F..J at top and bottom
    ctx.fillStyle = '#5F5A4F';
    ctx.font = `700 ${S(1.35)}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const mainCols: BreadboardCol[] = [...BREADBOARD_LEFT_COLS, ...BREADBOARD_RIGHT_COLS];
    for (const col of mainCols) {
      ctx.fillText(col, X(COL_X[col]), Z(railTopZ - 1.6));
      ctx.fillText(col, X(COL_X[col]), Z(railBotZ + 1.6));
    }

    // Row numbers 1, 5, 10, 15, 20, 25, 30 along outer edges of main area
    ctx.fillStyle = '#736D60';
    ctx.font = `700 ${S(1.05)}px ${MONO_FONT}`;
    for (let r = 1; r <= BREADBOARD_ROWS; r++) {
      if (r === 1 || r % 5 === 0) {
        const rz = Z(rowLocalZ(r));
        ctx.textAlign = 'right';
        ctx.fillText(String(r), X(-15.15), rz);
        ctx.textAlign = 'left';
        ctx.fillText(String(r), X(15.15), rz);
      }
    }

    // Subtle hole socket chamfer shadows
    for (let r = 1; r <= BREADBOARD_ROWS; r++) {
      const rz = Z(rowLocalZ(r));
      for (const col of ALL_COLS) {
        const cx = X(COL_X[col]);
        ctx.fillStyle = '#CFC9BC';
        ctx.fillRect(cx - S(0.72), rz - S(0.72), S(1.44), S(1.44));
        ctx.fillStyle = '#252320';
        ctx.fillRect(cx - S(0.46), rz - S(0.46), S(0.92), S(0.92));
      }
    }

    const tex = this.track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, maxAnisotropy);
    return tex;
  }

  private buildSocketsAndHitTargets(): void {
    const totalHoles = BREADBOARD_ROWS * ALL_COLS.length;

    // Instanced recessed dark socket cubes for crisp 3D depth on every hole
    const socketGeo = this.track(new THREE.BoxGeometry(0.96, 0.35, 0.96));
    this.socketRecessMat = this.track(
      new THREE.MeshStandardMaterial({
        color: 0x1a1816,
        roughness: 0.9,
        metalness: 0.1,
      }),
    );
    const socketInst = new THREE.InstancedMesh(socketGeo, this.socketRecessMat, totalHoles);
    socketInst.receiveShadow = true;

    const hitGeo = this.track(new THREE.BoxGeometry(2.2, 1.4, 2.2));
    const hitMat = this.track(new THREE.MeshBasicMaterial({ visible: false }));
    const ringGeo = this.track(new THREE.RingGeometry(0.68, 1.05, 20));
    const ringMatBase = this.track(
      new THREE.MeshBasicMaterial({
        color: 0xe3b547,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      }),
    );

    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let row = 1; row <= BREADBOARD_ROWS; row++) {
      const z = rowLocalZ(row);
      for (const col of ALL_COLS) {
        const x = COL_X[col];
        const hole: BreadboardHole = { row, col };
        const key = holeKey(hole);

        // Local anchor point at top of socket where pins/wires insert
        this.holeLocalMap.set(key, new THREE.Vector3(x, BB_H + 0.05, z));

        dummy.position.set(x, BB_H - 0.12, z);
        dummy.updateMatrix();
        socketInst.setMatrixAt(idx++, dummy.matrix);

        // Raycastable invisible hit target for each hole
        const hit = new THREE.Mesh(hitGeo, hitMat);
        hit.position.set(x, BB_H + 0.2, z);
        const stripId = getBreadboardStripId(hole);
        const target: InspectTarget = {
          kind: 'breadboard-hole',
          hole,
          stripId,
          connectedHoles: getConnectedStripHoles(hole),
        };
        hit.userData.inspectTarget = target;
        this.hitTargets.push(hit);
        this.group.add(hit);

        // Individual hole highlight ring (for step highlights & wiring picker)
        const ring = new THREE.Mesh(ringGeo, ringMatBase);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(x, BB_H + 0.18, z);
        ring.visible = false;
        ring.renderOrder = 6;
        this.group.add(ring);
        this.holeHighlightRings.set(key, ring);
      }
    }

    socketInst.instanceMatrix.needsUpdate = true;
    this.group.add(socketInst);
  }

  private buildInternalMetalStrips(): void {
    this.internalClipsGroup.name = 'BREADBOARD_INTERNAL_STRIPS';
    this.group.add(this.internalClipsGroup);

    const rowStripWidth = 4 * BB_PITCH + 1.5; // spans 5 holes cleanly
    const rowStripGeo = this.track(new THREE.BoxGeometry(rowStripWidth, 2.2, 1.18));
    const topRowOverlayGeo = this.track(new THREE.PlaneGeometry(rowStripWidth + 0.6, 1.9));

    const railLen = (BREADBOARD_ROWS - 1) * BB_PITCH + 1.6;
    const railStripGeo = this.track(new THREE.BoxGeometry(1.18, 2.2, railLen));
    const topRailOverlayGeo = this.track(new THREE.PlaneGeometry(1.9, railLen + 0.6));

    const clipY = 4.6;

    // 60 horizontal 5-hole terminal strips (L: A-E, R: F-J)
    for (let row = 1; row <= BREADBOARD_ROWS; row++) {
      const z = rowLocalZ(row);
      for (const side of ['L', 'R'] as const) {
        const stripId = `strip:${side}:${row}`;
        const centerX = side === 'L' ? (COL_X.A + COL_X.E) / 2 : (COL_X.F + COL_X.J) / 2;
        const baseColorHex = 0xc9a86a; // phosphor-bronze / brass spring clip

        const metalMat = this.track(
          new THREE.MeshStandardMaterial({
            color: baseColorHex,
            metalness: 0.85,
            roughness: 0.28,
            emissive: 0x000000,
            emissiveIntensity: 0,
          }),
        );
        const metalMesh = new THREE.Mesh(rowStripGeo, metalMat);
        metalMesh.position.set(centerX, clipY, z);
        metalMesh.renderOrder = 1;
        this.internalClipsGroup.add(metalMesh);

        const topHighlightMat = this.track(
          new THREE.MeshBasicMaterial({
            color: 0xe3b547,
            transparent: true,
            opacity: 0,
            depthWrite: false,
          }),
        );
        const topHighlightMesh = new THREE.Mesh(topRowOverlayGeo, topHighlightMat);
        topHighlightMesh.rotation.x = -Math.PI / 2;
        topHighlightMesh.position.set(centerX, BB_H + 0.08, z);
        topHighlightMesh.visible = false;
        topHighlightMesh.renderOrder = 4;
        this.group.add(topHighlightMesh);

        this.stripVisuals.set(stripId, {
          stripId,
          metalMesh,
          metalMat,
          topHighlightMesh,
          topHighlightMat,
          baseColorHex,
        });
      }
    }

    // 4 continuous vertical power rail strips (L+, L-, R+, R-)
    for (const col of BREADBOARD_RAIL_COLS) {
      const stripId = `rail:${col}`;
      const x = COL_X[col];
      const isPlus = col.endsWith('+');
      const baseColorHex = isPlus ? 0xd07c64 : 0x6f96c8;

      const metalMat = this.track(
        new THREE.MeshStandardMaterial({
          color: baseColorHex,
          metalness: 0.82,
          roughness: 0.3,
          emissive: 0x000000,
          emissiveIntensity: 0,
        }),
      );
      const metalMesh = new THREE.Mesh(railStripGeo, metalMat);
      metalMesh.position.set(x, clipY, 0);
      metalMesh.renderOrder = 1;
      this.internalClipsGroup.add(metalMesh);

      const topHighlightMat = this.track(
        new THREE.MeshBasicMaterial({
          color: isPlus ? 0xd7382b : 0x2f6fd6,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      const topHighlightMesh = new THREE.Mesh(topRailOverlayGeo, topHighlightMat);
      topHighlightMesh.rotation.x = -Math.PI / 2;
      topHighlightMesh.position.set(x, BB_H + 0.08, 0);
      topHighlightMesh.visible = false;
      topHighlightMesh.renderOrder = 4;
      this.group.add(topHighlightMesh);

      this.stripVisuals.set(stripId, {
        stripId,
        metalMesh,
        metalMat,
        topHighlightMesh,
        topHighlightMat,
        baseColorHex,
      });
    }

    // Internal clips are hidden when solid plastic is opaque to avoid any z-fighting or unnecessary draw
    this.internalClipsGroup.visible = false;
  }

  private buildRegionHitTargets(): void {
    const invisibleMat = this.track(new THREE.MeshBasicMaterial({ visible: false }));

    // Center ravine hit target so beginners clicking the center groove learn what it isolates
    const ravineHit = new THREE.Mesh(
      this.track(new THREE.BoxGeometry(3.8, 1.2, BB_L - 4)),
      invisibleMat,
    );
    ravineHit.position.set(0, BB_H + 0.1, 0);
    ravineHit.userData.inspectTarget = {
      kind: 'breadboard-region',
      guideId: 'breadboard_ravine',
    } satisfies InspectTarget;
    this.hitTargets.push(ravineHit);
    this.group.add(ravineHit);
  }

  private buildLabels(): void {
    const dark = this.theme === 'dark';
    const items: Array<{ text: string; color: string; pos: [number, number, number] }> = [
      { text: t('− GND 레일', '− GND Rail'), color: '#3B82F6', pos: [18.5, BB_H + 3.6, -40.5] },
      { text: t('+ 전원 레일', '+ Power Rail'), color: '#E0483B', pos: [24.0, BB_H + 3.6, 40.5] },
      { text: t('가운데 홈 (절연)', 'Center Ravine (Split)'), color: dark ? '#E3B547' : '#946500', pos: [0, BB_H + 3.4, -41.5] },
    ];
    for (const item of items) {
      const s = makeRailLabelSprite(item.text, item.color, dark);
      s.position.set(item.pos[0], item.pos[1], item.pos[2]);
      s.userData.labelInfo = { text: item.text, color: item.color };
      this.labelGroup.add(s);
    }
  }

  public getHoleWorldPosition(hole: BreadboardHole): THREE.Vector3 {
    const local = this.holeLocalMap.get(holeKey(hole));
    this.group.updateMatrixWorld(true);
    if (!local) {
      return new THREE.Vector3(0, BB_H, 0).applyMatrix4(this.group.matrixWorld);
    }
    return local.clone().applyMatrix4(this.group.matrixWorld);
  }

  /** Fast batch world positions of all 420 holes (main A..J + L+/L-/R-/R+ rails) for screen-space wire snapping */
  public getAllHoleWorldPositions(): Array<{ hole: BreadboardHole; worldPos: THREE.Vector3 }> {
    this.group.updateMatrixWorld(true);
    const out: Array<{ hole: BreadboardHole; worldPos: THREE.Vector3 }> = [];
    for (let row = 1; row <= BREADBOARD_ROWS; row++) {
      for (const col of ALL_COLS) {
        const hole: BreadboardHole = { row, col };
        const local = this.holeLocalMap.get(holeKey(hole));
        if (!local) continue;
        out.push({
          hole,
          worldPos: local.clone().applyMatrix4(this.group.matrixWorld),
        });
      }
    }
    return out;
  }

  /** Returns a point inside the breadboard metal clip plane (y = 4.6) for X-ray current strips */
  public getHoleStripWorldPosition(hole: BreadboardHole): THREE.Vector3 {
    const local = this.holeLocalMap.get(holeKey(hole));
    this.group.updateMatrixWorld(true);
    const y = this.xrayMode ? 5.2 : BB_H + 0.35;
    if (!local) {
      return new THREE.Vector3(0, y, 0).applyMatrix4(this.group.matrixWorld);
    }
    return new THREE.Vector3(local.x, y, local.z).applyMatrix4(this.group.matrixWorld);
  }

  public setXrayMode(enabled: boolean): void {
    this.xrayMode = enabled;
    this.internalClipsGroup.visible = enabled;

    for (const mat of this.bodyMaterials) {
      mat.transparent = enabled;
      mat.opacity = enabled ? 0.24 : 1.0;
      mat.depthWrite = !enabled;
      mat.needsUpdate = true;
    }
    this.ravineMat.transparent = enabled;
    this.ravineMat.opacity = enabled ? 0.16 : 1.0;
    this.ravineMat.depthWrite = !enabled;
    this.ravineMat.needsUpdate = true;

    this.socketRecessMat.transparent = enabled;
    this.socketRecessMat.opacity = enabled ? 0.35 : 1.0;
    this.socketRecessMat.needsUpdate = true;

    this.refreshStripHighlights();
  }

  public isXrayMode(): boolean {
    return this.xrayMode;
  }

  public setTheme(theme: ThemeMode): void {
    this.theme = theme;
    this.refreshStripHighlights();
    const dark = theme === 'dark';
    for (const child of this.labelGroup.children) {
      if (child instanceof THREE.Sprite && child.userData.labelInfo) {
        const info = child.userData.labelInfo as { text: string; color: string };
        const fresh = makeRailLabelSprite(info.text, info.color, dark);
        child.material.map?.dispose();
        child.material.dispose();
        child.material = fresh.material;
      }
    }
  }

  public setLabelsVisible(visible: boolean): void {
    this.labelGroup.visible = visible;
  }

  public setHoveredStrip(stripId: string | null): void {
    if (this.hoveredStripId === stripId) return;
    this.hoveredStripId = stripId;
    this.refreshStripHighlights();
  }

  public setSelectedStrip(stripId: string | null): void {
    if (this.selectedStripId === stripId) return;
    this.selectedStripId = stripId;
    this.refreshStripHighlights();
  }

  public setActiveStrips(stripIds: Iterable<string>): void {
    this.activeStripIds = new Set(stripIds);
    this.refreshStripHighlights();
  }

  public setHighlightedHoles(holes: BreadboardHole[]): void {
    this.highlightedHoles = new Set(holes.map((h) => holeKey(h)));
    this.refreshHoleRings();
  }

  public setWiringOriginHole(hole: BreadboardHole | null): void {
    this.wiringHighlightHoleKey = hole ? holeKey(hole) : null;
    this.refreshHoleRings();
  }

  private refreshHoleRings(): void {
    for (const [key, ring] of this.holeHighlightRings.entries()) {
      ring.visible = this.highlightedHoles.has(key) || this.wiringHighlightHoleKey === key;
    }
  }

  private refreshStripHighlights(): void {
    const hoverColor = this.theme === 'dark' ? 0xf3c653 : 0xd99400;
    const activeColor = this.theme === 'dark' ? 0x3dbe7e : 0x1f8a57;

    for (const [stripId, sv] of this.stripVisuals.entries()) {
      const isHovered = this.hoveredStripId === stripId;
      const isSelected = this.selectedStripId === stripId;
      const isActive = this.activeStripIds.has(stripId);

      // Internal metal clip emissive (visible in X-ray mode)
      if (isHovered || isSelected) {
        sv.metalMat.color.setHex(0xffe08a);
        sv.metalMat.emissive.setHex(hoverColor);
        sv.metalMat.emissiveIntensity = 0.85;
      } else if (isActive) {
        sv.metalMat.color.setHex(0x88f0ba);
        sv.metalMat.emissive.setHex(activeColor);
        sv.metalMat.emissiveIntensity = 0.65;
      } else {
        sv.metalMat.color.setHex(sv.baseColorHex);
        sv.metalMat.emissive.setHex(0x000000);
        sv.metalMat.emissiveIntensity = 0;
      }

      // Top-surface translucent strip guide (always helpful when hovering a hole or in normal mode)
      if (isHovered || isSelected) {
        sv.topHighlightMesh.visible = true;
        sv.topHighlightMat.color.setHex(hoverColor);
        sv.topHighlightMat.opacity = this.xrayMode ? 0.22 : 0.42;
      } else if (isActive && !this.xrayMode) {
        sv.topHighlightMesh.visible = true;
        sv.topHighlightMat.color.setHex(activeColor);
        sv.topHighlightMat.opacity = 0.2;
      } else {
        sv.topHighlightMesh.visible = false;
      }
    }
  }

  public getTopPlaneWorldY(): number {
    this.group.updateMatrixWorld(true);
    return new THREE.Vector3(0, BB_H, 0).applyMatrix4(this.group.matrixWorld).y;
  }

  /**
   * Projects a 3D world point onto the breadboard top surface and snaps to the nearest
   * valid breadboard hole (row 1..30, col A..J by default). Returns null if outside bounds.
   */
  public getNearestMainHoleFromWorld(
    worldPoint: THREE.Vector3,
    includeRails = false,
  ): BreadboardHole | null {
    this.group.updateMatrixWorld(true);
    const inv = this.group.matrixWorld.clone().invert();
    const local = worldPoint.clone().applyMatrix4(inv);

    if (Math.abs(local.x) > BB_W / 2 + 6 || Math.abs(local.z) > BB_L / 2 + 6) {
      return null;
    }

    const rawRow = Math.round(local.z / BB_PITCH + (BREADBOARD_ROWS + 1) / 2);
    const row = Math.max(1, Math.min(BREADBOARD_ROWS, rawRow));

    const candidateCols: readonly BreadboardCol[] = includeRails
      ? ALL_COLS
      : [...BREADBOARD_LEFT_COLS, ...BREADBOARD_RIGHT_COLS];

    let bestCol: BreadboardCol = 'E';
    let bestDx = Infinity;
    for (const col of candidateCols) {
      const dx = Math.abs(local.x - COL_X[col]);
      if (dx < bestDx) {
        bestDx = dx;
        bestCol = col;
      }
    }

    return { row, col: bestCol };
  }

  /** Renders crisp valid (green/brass) or invalid (red) target ring markers over previewed pin holes */
  public setPreviewTargetHoles(holes: BreadboardHole[], valid: boolean): void {
    this.previewRingsGroup.clear();
    for (const d of this.previewRingDisposables) {
      d.dispose();
    }
    this.previewRingDisposables = [];

    if (holes.length === 0) return;

    const ringColor = valid
      ? this.theme === 'dark'
        ? 0x3dbe7e
        : 0x1f8a57
      : 0xef4444;
    const fillColor = valid ? 0x3dbe7e : 0xef4444;

    const ringGeo = new THREE.RingGeometry(0.72, 1.32, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    });
    const dotGeo = new THREE.CircleGeometry(0.58, 16);
    const dotMat = new THREE.MeshBasicMaterial({
      color: fillColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.previewRingDisposables.push(ringGeo, ringMat, dotGeo, dotMat);

    for (const hole of holes) {
      if (hole.row < 1 || hole.row > BREADBOARD_ROWS) continue;
      const local = this.holeLocalMap.get(holeKey(hole));
      if (!local) continue;

      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(local.x, BB_H + 0.24, local.z);
      ring.renderOrder = 15;
      this.previewRingsGroup.add(ring);

      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.rotation.x = -Math.PI / 2;
      dot.position.set(local.x, BB_H + 0.22, local.z);
      dot.renderOrder = 14;
      this.previewRingsGroup.add(dot);
    }
  }

  public isRailHole(hole: BreadboardHole): boolean {
    return isRailCol(hole.col);
  }

  public dispose(): void {
    for (const d of this.previewRingDisposables) {
      d.dispose();
    }
    this.previewRingDisposables = [];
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
