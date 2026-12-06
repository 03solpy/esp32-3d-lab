import './styles/main.css';

import { COMPONENT_GUIDES } from './data/componentGuide';
import { ESP32_PARTS, ESP32_PINS } from './data/esp32Guide';
import { GLOSSARY_ENTRIES } from './data/glossary';
import { GLOSSARY_VISUALS } from './data/glossaryVisuals';
import {
  CIRCUIT_PRESETS,
  exportCircuitJson,
  getPresetById,
  importCircuitJson,
} from './data/presets';
import { CircuitSimulationSession } from './engine/circuitSimulator';
import { gradeCircuitChallenge } from './engine/challengeGrader';
import {
  SceneManager,
  type ComponentPreviewState,
  type WirePreviewState,
} from './scene/sceneManager';
import type { CircuitChallenge, CircuitGradeResult } from './types/challenge';
import type {
  AppMode,
  BreadboardCol,
  BreadboardHole,
  BreadboardMainCol,
  CircuitComponent,
  CircuitPreset,
  ComponentGuideEntry,
  ComponentGuideId,
  ComponentOrientation,
  ComponentType,
  Endpoint,
  Esp32PartId,
  Esp32PartInfo,
  Esp32PinId,
  Esp32PinInfo,
  FloatingProbeMode,
  InspectTarget,
  SerializedCircuit,
  VisionScenario,
  WireColor,
  WireDef,
} from './types/circuit';
import {
  BREADBOARD_ROWS,
  holeKey,
  sameEndpoint,
} from './types/circuit';
import { consumeReloadPreserveState, switchLang, t } from './i18n/lang';
import { ChallengePanel } from './ui/challengePanel';
import { ControlsPanel, type DockTrayState, type VizFlags } from './ui/controlsPanel';
import { InspectorPanel } from './ui/inspectorPanel';
import { TooltipManager, type Hover3DInfo } from './ui/tooltipManager';

function formatHoleLabelLoc(hole: BreadboardHole): string {
  if (hole.col === 'L+') return t(`왼쪽 (+) 빨간 레일 ${hole.row}번`, `Left (+) Red Rail #${hole.row}`);
  if (hole.col === 'L-') return t(`왼쪽 (-) 파란 레일 ${hole.row}번`, `Left (-) Blue Rail #${hole.row}`);
  if (hole.col === 'R+') return t(`오른쪽 (+) 빨간 레일 ${hole.row}번`, `Right (+) Red Rail #${hole.row}`);
  if (hole.col === 'R-') return t(`오른쪽 (-) 파란 레일 ${hole.row}번`, `Right (-) Blue Rail #${hole.row}`);
  return t(`브레드보드 ${hole.col}${hole.row}`, `Breadboard ${hole.col}${hole.row}`);
}

function formatEndpointLabelLoc(ep: Endpoint): string {
  if (ep.kind === 'esp32') {
    if (ep.pin === 'GND1') return t('ESP32 GND (왼쪽)', 'ESP32 GND (Left)');
    if (ep.pin === 'GND2') return t('ESP32 GND (오른쪽)', 'ESP32 GND (Right)');
    return `ESP32 ${ep.pin}`;
  }
  return formatHoleLabelLoc(ep.hole);
}

const MAIN_COLS: readonly BreadboardMainCol[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
];

const ALL_BB_COLS: readonly BreadboardCol[] = [
  'L+', 'L-', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'R+', 'R-',
];

const ESP32_LEFT_PINS: readonly Esp32PinId[] = [
  'EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND1', 'VIN',
];

const ESP32_RIGHT_PINS: readonly Esp32PinId[] = [
  'D23', 'D22', 'TX0', 'RX0', 'D21', 'D19', 'D18', 'D5', 'TX2', 'RX2', 'D4', 'D2', 'D15', 'GND2', '3V3',
];

/**
 * Moves a wire endpoint 1 step on the physical board grid, seamlessly bridging
 * between the ESP32 right pin column and breadboard left rail (L+).
 */
function nudgeEndpoint(ep: Endpoint, dRow: number, dCol: number): Endpoint {
  if (ep.kind === 'breadboard') {
    if (dRow !== 0) {
      const nextRow = Math.min(BREADBOARD_ROWS, Math.max(1, ep.hole.row + dRow));
      return { kind: 'breadboard', hole: { col: ep.hole.col, row: nextRow } };
    }
    if (dCol !== 0) {
      const ci = ALL_BB_COLS.indexOf(ep.hole.col);
      if (ci === 0 && dCol < 0) {
        // Cross from breadboard L+ left onto ESP32 right column at matching vertical height
        const pinIdx = Math.min(
          14,
          Math.max(0, Math.round(((ep.hole.row - 1) / (BREADBOARD_ROWS - 1)) * 14))
        );
        return { kind: 'esp32', pin: ESP32_RIGHT_PINS[pinIdx] };
      }
      const nextCi = Math.min(ALL_BB_COLS.length - 1, Math.max(0, ci + dCol));
      return { kind: 'breadboard', hole: { col: ALL_BB_COLS[nextCi], row: ep.hole.row } };
    }
    return ep;
  }

  // ESP32 pin navigation
  const leftIdx = ESP32_LEFT_PINS.indexOf(ep.pin);
  const rightIdx = ESP32_RIGHT_PINS.indexOf(ep.pin);
  const isLeft = leftIdx >= 0;
  const idx = isLeft ? leftIdx : Math.max(0, rightIdx);

  if (dRow !== 0) {
    const nextIdx = Math.min(14, Math.max(0, idx + dRow));
    return {
      kind: 'esp32',
      pin: isLeft ? ESP32_LEFT_PINS[nextIdx] : ESP32_RIGHT_PINS[nextIdx],
    };
  }
  if (dCol !== 0) {
    if (isLeft && dCol > 0) {
      return { kind: 'esp32', pin: ESP32_RIGHT_PINS[idx] };
    }
    if (!isLeft && dCol < 0) {
      return { kind: 'esp32', pin: ESP32_LEFT_PINS[idx] };
    }
    if (!isLeft && dCol > 0) {
      // Cross from ESP32 right column onto breadboard L+ at matching vertical height
      const bbRow = Math.min(BREADBOARD_ROWS, Math.max(1, Math.round((idx / 14) * (BREADBOARD_ROWS - 1)) + 1));
      return { kind: 'breadboard', hole: { col: 'L+', row: bbRow } };
    }
  }
  return ep;
}

function colIndex(col: string): number {
  return MAIN_COLS.indexOf(col as BreadboardMainCol);
}

function isMainCol(col: string): col is BreadboardMainCol {
  return colIndex(col) >= 0;
}

function getComponentHoles(comp: CircuitComponent): BreadboardHole[] {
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

function getComponentAnchor(comp: CircuitComponent): { row: number; col: BreadboardMainCol } {
  const hole =
    comp.type === 'led'
      ? comp.anode
      : comp.type === 'resistor'
        ? comp.pinA
        : comp.type === 'button'
          ? comp.topLeft
          : comp.type === 'potentiometer'
            ? comp.leftPin
            : comp.type === 'ldr' ||
                comp.type === 'dht11' ||
                comp.type === 'pir' ||
                comp.type === 'obstacle' ||
                comp.type === 'relay'
              ? comp.vcc
              : comp.type === 'buzzer'
                ? comp.pos
                : comp.type === 'rgb_led'
                  ? comp.r
                  : comp.gnd;
  return {
    row: hole.row,
    col: isMainCol(hole.col) ? hole.col : 'E',
  };
}

function deriveOrientationFromVector(first: BreadboardHole, last: BreadboardHole): ComponentOrientation {
  const dr = last.row - first.row;
  const dc = colIndex(last.col) - colIndex(first.col);
  if (Math.abs(dr) >= Math.abs(dc)) {
    return dr >= 0 ? 0 : 180;
  }
  return dc < 0 ? 90 : 270;
}

function getComponentOrientation(comp: CircuitComponent): ComponentOrientation {
  if (comp.type === 'led') {
    return deriveOrientationFromVector(comp.anode, comp.cathode);
  }
  if (comp.type === 'resistor') {
    return deriveOrientationFromVector(comp.pinA, comp.pinB);
  }
  if (comp.type === 'button') {
    if (comp.orientation !== undefined) return comp.orientation;
    return comp.internalPairAxis === 'vertical' ? 90 : 0;
  }
  if (comp.orientation !== undefined) return comp.orientation;
  const holes = getComponentHoles(comp);
  return deriveOrientationFromVector(holes[0], holes[holes.length - 1]);
}

function formatOrientationLabel(comp: CircuitComponent): string {
  const deg = getComponentOrientation(comp);
  if (comp.type === 'button') {
    if (deg === 0) return t('0° 좌우연결', '0° H-Pair');
    if (deg === 90) return t('90° 상하연결', '90° V-Pair');
    if (deg === 180) return t('180° 좌우연결', '180° H-Pair');
    return t('270° 상하연결', '270° V-Pair');
  }
  if (deg === 0) return t('0° 세로', '0° Vert');
  if (deg === 90) return t('90° 가로', '90° Horiz');
  if (deg === 180) return t('180° 세로 반전', '180° Vert Flip');
  return t('270° 가로 반전', '270° Horiz Flip');
}

function formatComponentCoords(comp: CircuitComponent): string {
  switch (comp.type) {
    case 'led':
      return `+(${holeKey(comp.anode)}) · -(${holeKey(comp.cathode)})`;
    case 'resistor':
      return `${holeKey(comp.pinA)} ↔ ${holeKey(comp.pinB)}`;
    case 'button':
      return `${holeKey(comp.topLeft)}~${holeKey(comp.bottomRight)}`;
    case 'potentiometer':
      return `${holeKey(comp.leftPin)} · ${holeKey(comp.wiperPin)} · ${holeKey(comp.rightPin)}`;
    case 'ldr':
      return `VCC(${holeKey(comp.vcc)}) · SIG(${holeKey(comp.sig)}) · GND(${holeKey(comp.gnd)})`;
    case 'dht11':
      return `VCC(${holeKey(comp.vcc)}) · DATA(${holeKey(comp.data)}) · GND(${holeKey(comp.gnd)})`;
    case 'pir':
      return `5V(${holeKey(comp.vcc)}) · OUT(${holeKey(comp.out)}) · GND(${holeKey(comp.gnd)})`;
    case 'buzzer':
      return `+(${holeKey(comp.pos)}) · -(${holeKey(comp.neg)})`;
    case 'oled':
      return `GND(${holeKey(comp.gnd)})~SDA(${holeKey(comp.sda)})`;
    case 'obstacle':
      return `VCC(${holeKey(comp.vcc)}) · OUT(${holeKey(comp.out)}) · GND(${holeKey(comp.gnd)})`;
    case 'rgb_led':
      return `R(${holeKey(comp.r)}) · -(${holeKey(comp.common)}) · G(${holeKey(comp.g)}) · B(${holeKey(comp.b)})`;
    case 'relay':
      return `5V(${holeKey(comp.vcc)}) · IN1(${holeKey(comp.in1)}) · IN2(${holeKey(comp.in2)}) · GND(${holeKey(comp.gnd)})`;
  }
}

function sameComponentGeometry(a: CircuitComponent, b: CircuitComponent): boolean {
  if (a.type !== b.type) return false;
  const ha = getComponentHoles(a);
  const hb = getComponentHoles(b);
  if (ha.length !== hb.length) return false;
  for (let i = 0; i < ha.length; i++) {
    if (ha[i].row !== hb[i].row || ha[i].col !== hb[i].col) return false;
  }
  if (a.type === 'button' && b.type === 'button') {
    return a.orientation === b.orientation && a.internalPairAxis === b.internalPairAxis;
  }
  if ('orientation' in a && 'orientation' in b) {
    return a.orientation === b.orientation;
  }
  return true;
}

function sameWireDef(a: WireDef, b: WireDef): boolean {
  return sameEndpoint(a.from, b.from) && sameEndpoint(a.to, b.to) && a.color === b.color;
}

interface TranslatedResult {
  component: CircuitComponent;
  outOfBounds: boolean;
}

function shiftHole(
  base: BreadboardHole,
  dRow: number,
  dCol: number
): { hole: BreadboardHole; oob: boolean } {
  const nextRow = base.row + dRow;
  const baseCi = colIndex(base.col);
  const nextCi = baseCi + dCol;
  const oob =
    nextRow < 1 ||
    nextRow > BREADBOARD_ROWS ||
    baseCi < 0 ||
    nextCi < 0 ||
    nextCi >= MAIN_COLS.length;
  return {
    hole: {
      row: Math.min(BREADBOARD_ROWS, Math.max(1, nextRow)),
      col: MAIN_COLS[Math.min(MAIN_COLS.length - 1, Math.max(0, nextCi < 0 ? 0 : nextCi))],
    },
    oob,
  };
}

function clampAnchorForComponent(
  template: CircuitComponent,
  row: number,
  col: BreadboardMainCol
): { row: number; col: BreadboardMainCol } {
  const holes = getComponentHoles(template);
  const anchor = getComponentAnchor(template);
  const anchorCi = colIndex(anchor.col);

  let minDr = 0;
  let maxDr = 0;
  let minDc = 0;
  let maxDc = 0;
  for (const h of holes) {
    const dr = h.row - anchor.row;
    const dc = colIndex(h.col) - anchorCi;
    if (dr < minDr) minDr = dr;
    if (dr > maxDr) maxDr = dr;
    if (dc < minDc) minDc = dc;
    if (dc > maxDc) maxDc = dc;
  }

  const clampedRow = Math.min(BREADBOARD_ROWS - maxDr, Math.max(1 - minDr, Math.round(row)));
  if (template.type === 'button') {
    return { row: Math.min(BREADBOARD_ROWS - 2, Math.max(1, Math.round(row))), col: 'E' };
  }
  const targetCi = colIndex(col);
  const clampedCi = Math.min(MAIN_COLS.length - 1 - maxDc, Math.max(0 - minDc, targetCi));
  return { row: clampedRow, col: MAIN_COLS[clampedCi] };
}

function translateComponentToAnchor(
  template: CircuitComponent,
  targetRow: number,
  targetCol: BreadboardMainCol
): TranslatedResult {
  const cur = getComponentAnchor(template);
  const dRow = targetRow - cur.row;
  const dCol = template.type === 'button' ? 0 : colIndex(targetCol) - colIndex(cur.col);

  if (template.type === 'led') {
    const a = shiftHole(template.anode, dRow, dCol);
    const c = shiftHole(template.cathode, dRow, dCol);
    return {
      component: { ...template, anode: a.hole, cathode: c.hole },
      outOfBounds: a.oob || c.oob,
    };
  }
  if (template.type === 'resistor') {
    const pA = shiftHole(template.pinA, dRow, dCol);
    const pB = shiftHole(template.pinB, dRow, dCol);
    return {
      component: { ...template, pinA: pA.hole, pinB: pB.hole },
      outOfBounds: pA.oob || pB.oob,
    };
  }
  if (template.type === 'button') {
    const r = Math.round(targetRow);
    const oob = r < 1 || r + 2 > BREADBOARD_ROWS;
    const clampedR = Math.min(BREADBOARD_ROWS - 2, Math.max(1, r));
    return {
      component: {
        ...template,
        topLeft: { col: 'E', row: clampedR },
        topRight: { col: 'F', row: clampedR },
        bottomLeft: { col: 'E', row: clampedR + 2 },
        bottomRight: { col: 'F', row: clampedR + 2 },
      },
      outOfBounds: oob,
    };
  }
  if (template.type === 'potentiometer') {
    const l = shiftHole(template.leftPin, dRow, dCol);
    const w = shiftHole(template.wiperPin, dRow, dCol);
    const r = shiftHole(template.rightPin, dRow, dCol);
    return {
      component: { ...template, leftPin: l.hole, wiperPin: w.hole, rightPin: r.hole },
      outOfBounds: l.oob || w.oob || r.oob,
    };
  }
  if (template.type === 'ldr') {
    const v = shiftHole(template.vcc, dRow, dCol);
    const s = shiftHole(template.sig, dRow, dCol);
    const g = shiftHole(template.gnd, dRow, dCol);
    return {
      component: { ...template, vcc: v.hole, sig: s.hole, gnd: g.hole },
      outOfBounds: v.oob || s.oob || g.oob,
    };
  }
  if (template.type === 'dht11') {
    const v = shiftHole(template.vcc, dRow, dCol);
    const d = shiftHole(template.data, dRow, dCol);
    const g = shiftHole(template.gnd, dRow, dCol);
    return {
      component: { ...template, vcc: v.hole, data: d.hole, gnd: g.hole },
      outOfBounds: v.oob || d.oob || g.oob,
    };
  }
  if (template.type === 'pir') {
    const v = shiftHole(template.vcc, dRow, dCol);
    const o = shiftHole(template.out, dRow, dCol);
    const g = shiftHole(template.gnd, dRow, dCol);
    return {
      component: { ...template, vcc: v.hole, out: o.hole, gnd: g.hole },
      outOfBounds: v.oob || o.oob || g.oob,
    };
  }
  if (template.type === 'buzzer') {
    const p = shiftHole(template.pos, dRow, dCol);
    const n = shiftHole(template.neg, dRow, dCol);
    return {
      component: { ...template, pos: p.hole, neg: n.hole },
      outOfBounds: p.oob || n.oob,
    };
  }
  if (template.type === 'obstacle') {
    const v = shiftHole(template.vcc, dRow, dCol);
    const o = shiftHole(template.out, dRow, dCol);
    const g = shiftHole(template.gnd, dRow, dCol);
    return {
      component: { ...template, vcc: v.hole, out: o.hole, gnd: g.hole },
      outOfBounds: v.oob || o.oob || g.oob,
    };
  }
  if (template.type === 'rgb_led') {
    const r = shiftHole(template.r, dRow, dCol);
    const cm = shiftHole(template.common, dRow, dCol);
    const g = shiftHole(template.g, dRow, dCol);
    const b = shiftHole(template.b, dRow, dCol);
    return {
      component: { ...template, r: r.hole, common: cm.hole, g: g.hole, b: b.hole },
      outOfBounds: r.oob || cm.oob || g.oob || b.oob,
    };
  }
  if (template.type === 'relay') {
    const v = shiftHole(template.vcc, dRow, dCol);
    const i1 = shiftHole(template.in1, dRow, dCol);
    const i2 = shiftHole(template.in2, dRow, dCol);
    const g = shiftHole(template.gnd, dRow, dCol);
    return {
      component: { ...template, vcc: v.hole, in1: i1.hole, in2: i2.hole, gnd: g.hole },
      outOfBounds: v.oob || i1.oob || i2.oob || g.oob,
    };
  }
  const g = shiftHole(template.gnd, dRow, dCol);
  const v = shiftHole(template.vcc, dRow, dCol);
  const c = shiftHole(template.scl, dRow, dCol);
  const s = shiftHole(template.sda, dRow, dCol);
  return {
    component: { ...template, gnd: g.hole, vcc: v.hole, scl: c.hole, sda: s.hole },
    outOfBounds: g.oob || v.oob || c.oob || s.oob,
  };
}

/**
 * Rotates any component by +90° clockwise across all 4 orientations (0° → 90° → 180° → 270°)
 * in place around its top-left bounding base so repeated R presses never drift across the board.
 */
function rotateComponent90(comp: CircuitComponent): TranslatedResult {
  const curDeg = getComponentOrientation(comp);
  const nextDeg = (((curDeg + 90) % 360) as ComponentOrientation);

  if (comp.type === 'led') {
    const span = Math.max(
      1,
      Math.min(
        2,
        Math.max(
          Math.abs(comp.anode.row - comp.cathode.row),
          Math.abs(colIndex(comp.anode.col) - colIndex(comp.cathode.col))
        ) || 2
      )
    );
    const baseRow = Math.min(comp.anode.row, comp.cathode.row);
    const baseCi = Math.min(colIndex(comp.anode.col), colIndex(comp.cathode.col));
    const safeRow = Math.min(BREADBOARD_ROWS - span, Math.max(1, baseRow));
    const safeCi = Math.min(MAIN_COLS.length - 1 - span, Math.max(0, baseCi));

    if (nextDeg === 0) {
      return {
        component: {
          ...comp,
          anode: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow },
          cathode: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow + span },
        },
        outOfBounds: false,
      };
    }
    if (nextDeg === 90) {
      return {
        component: {
          ...comp,
          anode: { col: MAIN_COLS[safeCi + span], row: baseRow },
          cathode: { col: MAIN_COLS[safeCi], row: baseRow },
        },
        outOfBounds: false,
      };
    }
    if (nextDeg === 180) {
      return {
        component: {
          ...comp,
          anode: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow + span },
          cathode: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow },
        },
        outOfBounds: false,
      };
    }
    // 270°
    return {
      component: {
        ...comp,
        anode: { col: MAIN_COLS[safeCi], row: baseRow },
        cathode: { col: MAIN_COLS[safeCi + span], row: baseRow },
      },
      outOfBounds: false,
    };
  }

  if (comp.type === 'resistor') {
    const span = Math.max(
      2,
      Math.min(
        4,
        Math.max(
          Math.abs(comp.pinA.row - comp.pinB.row),
          Math.abs(colIndex(comp.pinA.col) - colIndex(comp.pinB.col))
        ) || 4
      )
    );
    const baseRow = Math.min(comp.pinA.row, comp.pinB.row);
    const baseCi = Math.min(colIndex(comp.pinA.col), colIndex(comp.pinB.col));
    const safeRow = Math.min(BREADBOARD_ROWS - span, Math.max(1, baseRow));
    const safeCi = Math.min(MAIN_COLS.length - 1 - span, Math.max(0, baseCi));

    if (nextDeg === 0) {
      return {
        component: {
          ...comp,
          pinA: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow },
          pinB: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow + span },
        },
        outOfBounds: false,
      };
    }
    if (nextDeg === 90) {
      return {
        component: {
          ...comp,
          pinA: { col: MAIN_COLS[safeCi + span], row: baseRow },
          pinB: { col: MAIN_COLS[safeCi], row: baseRow },
        },
        outOfBounds: false,
      };
    }
    if (nextDeg === 180) {
      return {
        component: {
          ...comp,
          pinA: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow + span },
          pinB: { col: MAIN_COLS[baseCi >= 0 ? baseCi : 3], row: safeRow },
        },
        outOfBounds: false,
      };
    }
    return {
      component: {
        ...comp,
        pinA: { col: MAIN_COLS[safeCi], row: baseRow },
        pinB: { col: MAIN_COLS[safeCi + span], row: baseRow },
      },
      outOfBounds: false,
    };
  }

  if (comp.type === 'button') {
    return {
      component: {
        ...comp,
        orientation: nextDeg,
        internalPairAxis: nextDeg === 90 || nextDeg === 270 ? 'vertical' : 'horizontal',
      },
      outOfBounds: false,
    };
  }

  if (comp.type === 'potentiometer') {
    // Potentiometer: 3 pins with step 2 (total span 4)
    const baseRow = Math.min(comp.leftPin.row, comp.wiperPin.row, comp.rightPin.row);
    const baseCi = Math.min(
      colIndex(comp.leftPin.col),
      colIndex(comp.wiperPin.col),
      colIndex(comp.rightPin.col)
    );
    const safeRow = Math.min(BREADBOARD_ROWS - 4, Math.max(1, baseRow));
    const safeCi = Math.min(MAIN_COLS.length - 5, Math.max(0, baseCi));
    const colFixed = MAIN_COLS[baseCi >= 0 ? baseCi : 3];

    if (nextDeg === 0) {
      return {
        component: {
          ...comp,
          orientation: 0,
          leftPin: { col: colFixed, row: safeRow },
          wiperPin: { col: colFixed, row: safeRow + 2 },
          rightPin: { col: colFixed, row: safeRow + 4 },
        },
        outOfBounds: false,
      };
    }
    if (nextDeg === 90) {
      return {
        component: {
          ...comp,
          orientation: 90,
          leftPin: { col: MAIN_COLS[safeCi + 4], row: baseRow },
          wiperPin: { col: MAIN_COLS[safeCi + 2], row: baseRow },
          rightPin: { col: MAIN_COLS[safeCi], row: baseRow },
        },
        outOfBounds: false,
      };
    }
    if (nextDeg === 180) {
      return {
        component: {
          ...comp,
          orientation: 180,
          leftPin: { col: colFixed, row: safeRow + 4 },
          wiperPin: { col: colFixed, row: safeRow + 2 },
          rightPin: { col: colFixed, row: safeRow },
        },
        outOfBounds: false,
      };
    }
    return {
      component: {
        ...comp,
        orientation: 270,
        leftPin: { col: MAIN_COLS[safeCi], row: baseRow },
        wiperPin: { col: MAIN_COLS[safeCi + 2], row: baseRow },
        rightPin: { col: MAIN_COLS[safeCi + 4], row: baseRow },
      },
      outOfBounds: false,
    };
  }

  // Linear header modules: buzzer (2 pins, span 2), ldr/dht11/pir (3 pins, span 2), oled (4 pins, span 3)
  const holes = getComponentHoles(comp);
  const count = holes.length;
  const step = comp.type === 'buzzer' ? 2 : 1;
  const span = (count - 1) * step;
  const baseRow = Math.min(...holes.map((h) => h.row));
  const baseCi = Math.min(...holes.map((h) => colIndex(h.col)));
  const safeRow = Math.min(BREADBOARD_ROWS - span, Math.max(1, baseRow));
  const safeCi = Math.min(MAIN_COLS.length - 1 - span, Math.max(0, baseCi));
  const colFixed = MAIN_COLS[baseCi >= 0 ? baseCi : 3];

  const rotated: BreadboardHole[] = [];
  for (let i = 0; i < count; i++) {
    const off = i * step;
    if (nextDeg === 0) rotated.push({ col: colFixed, row: safeRow + off });
    else if (nextDeg === 90) rotated.push({ col: MAIN_COLS[safeCi + span - off], row: baseRow });
    else if (nextDeg === 180) rotated.push({ col: colFixed, row: safeRow + span - off });
    else rotated.push({ col: MAIN_COLS[safeCi + off], row: baseRow });
  }

  if (comp.type === 'ldr') {
    return {
      component: { ...comp, orientation: nextDeg, vcc: rotated[0], sig: rotated[1], gnd: rotated[2] },
      outOfBounds: false,
    };
  }
  if (comp.type === 'dht11') {
    return {
      component: { ...comp, orientation: nextDeg, vcc: rotated[0], data: rotated[1], gnd: rotated[2] },
      outOfBounds: false,
    };
  }
  if (comp.type === 'pir') {
    return {
      component: { ...comp, orientation: nextDeg, vcc: rotated[0], out: rotated[1], gnd: rotated[2] },
      outOfBounds: false,
    };
  }
  if (comp.type === 'buzzer') {
    return {
      component: { ...comp, orientation: nextDeg, pos: rotated[0], neg: rotated[1] },
      outOfBounds: false,
    };
  }
  if (comp.type === 'obstacle') {
    return {
      component: { ...comp, orientation: nextDeg, vcc: rotated[0], out: rotated[1], gnd: rotated[2] },
      outOfBounds: false,
    };
  }
  if (comp.type === 'rgb_led') {
    return {
      component: {
        ...comp,
        orientation: nextDeg,
        r: rotated[0],
        common: rotated[1],
        g: rotated[2],
        b: rotated[3],
      },
      outOfBounds: false,
    };
  }
  if (comp.type === 'relay') {
    return {
      component: {
        ...comp,
        orientation: nextDeg,
        vcc: rotated[0],
        in1: rotated[1],
        in2: rotated[2],
        gnd: rotated[3],
      },
      outOfBounds: false,
    };
  }
  return {
    component: {
      ...comp,
      orientation: nextDeg,
      gnd: rotated[0],
      vcc: rotated[1],
      scl: rotated[2],
      sda: rotated[3],
    },
    outOfBounds: false,
  };
}

function validatePlacement(
  candidate: CircuitComponent,
  allComponents: readonly CircuitComponent[],
  ignoreId?: string,
  alreadyOutOfBounds = false
): { valid: boolean; reason?: string } {
  if (alreadyOutOfBounds) {
    return { valid: false, reason: t('브레드보드 범위(1~30행, A~J열)를 벗어났어요', 'Out of breadboard bounds (rows 1–30, cols A–J)') };
  }

  const holes = getComponentHoles(candidate);
  const selfSeen = new Set<string>();
  for (const h of holes) {
    if (h.row < 1 || h.row > BREADBOARD_ROWS || !isMainCol(h.col)) {
      return { valid: false, reason: t('브레드보드 범위(1~30행, A~J열)를 벗어났어요', 'Out of breadboard bounds (rows 1–30, cols A–J)') };
    }
    const k = holeKey(h);
    if (selfSeen.has(k)) {
      return { valid: false, reason: t('부품의 두 다리가 같은 구멍에 겹쳤어요', 'Two pins of this component overlap the same hole') };
    }
    selfSeen.add(k);
  }

  const occupied = new Map<string, string>();
  for (const other of allComponents) {
    if (other.id === ignoreId) continue;
    for (const h of getComponentHoles(other)) {
      occupied.set(holeKey(h), other.label);
    }
  }

  for (const h of holes) {
    const k = holeKey(h);
    const conflict = occupied.get(k);
    if (conflict) {
      return { valid: false, reason: t(`${conflict}와 ${k} 구멍이 겹쳐요`, `Overlaps with ${conflict} at ${k}`) };
    }
  }

  return { valid: true };
}

function bootstrap(): void {
  document.title = t('ESP32 3D 회로 실험실', 'ESP32 3D Circuit Lab');
  const appRoot = document.getElementById('app');
  if (!appRoot) return;

  const pinMap = new Map<Esp32PinId, Esp32PinInfo>(ESP32_PINS.map((p) => [p.id, p]));
  const partMap = new Map<Esp32PartId, Esp32PartInfo>(ESP32_PARTS.map((p) => [p.id, p]));
  const compGuideMap = new Map<ComponentGuideId, ComponentGuideEntry>(
    COMPONENT_GUIDES.map((g) => [g.id, g])
  );

  let currentMode: AppMode = 'learn';
  let currentPreset: CircuitPreset =
    getPresetById('01_led_always_on') ?? CIRCUIT_PRESETS[0];
  let components: CircuitComponent[] = structuredClone(currentPreset.components);
  let wires: WireDef[] = structuredClone(currentPreset.wires);
  let currentStepIndex = 0;
  let autoPlayTimer: number | null = null;
  let simStartTime = performance.now();

  const buttonPressed: Record<string, boolean> = {};
  const potAngle: Record<string, number> = { default: 0.5 };
  let floatingProbe: FloatingProbeMode = 'floating';
  let ambientLight = 30;
  let temperatureC = 24;
  let humidityPct = 50;
  let motionDetected = true;
  let obstacleDetected = false;
  let buttonLongPress = false;
  let visionScenario: VisionScenario = 'focus';
  let wirePickActive = false;
  let wirePickOrigin: Endpoint | null = null;
  let selectedComponentId: string | null = null;
  let selectedWireId: string | null = null;
  let editorCounter = 1;
  let justPlacedTarget: InspectTarget | null = null;

  // Active 3D circuit challenge state (for clean restore on exit)
  let activeCircuitChallenge: CircuitChallenge | null = null;
  let preChallengeSnapshot: {
    components: CircuitComponent[];
    wires: WireDef[];
    mode: AppMode;
  } | null = null;

  type ActiveSession =
    | {
        kind: 'place';
        componentType: ComponentType;
        draft: CircuitComponent;
        outOfBounds: boolean;
        /** Locked true once user uses keyboard arrows, numeric inputs, or rotate so moving mouse to ✓ never hijacks coordinates */
        manualAim: boolean;
      }
    | {
        kind: 'move';
        sourceId: string;
        original: CircuitComponent;
        draft: CircuitComponent;
        outOfBounds: boolean;
      }
    | {
        kind: 'wire';
      }
    | {
        kind: 'edit-wire';
        sourceId: string;
        original: WireDef;
        draft: WireDef;
        activeEnd: 'from' | 'to';
        pickingEnd: 'from' | 'to' | null;
      }
    | null;

  let activeSession: ActiveSession = null;

  // Undo / Redo History Stack (up to 50 steps)
  interface CircuitSnapshot {
    components: CircuitComponent[];
    wires: WireDef[];
  }
  const MAX_HISTORY = 50;
  let undoStack: CircuitSnapshot[] = [];
  let redoStack: CircuitSnapshot[] = [];

  const vizFlags: VizFlags = {
    xray: false,
    currentFlow: true,
    pinGrades: false,
    labels: true,
  };

  const simSession = new CircuitSimulationSession();

  appRoot.replaceChildren();
  const shell = document.createElement('div');
  shell.className = 'lab-shell';

  const mainGrid = document.createElement('main');
  mainGrid.className = 'lab-main';

  const inspectorHost = document.createElement('aside');
  inspectorHost.setAttribute('aria-label', t('회로 해설 및 시리얼 모니터', 'Circuit inspector & Serial Monitor'));

  let sceneManager: SceneManager | null = null;
  let controls: ControlsPanel;
  let challengePanel: ChallengePanel;

  // 1. Tooltip Manager (with visual glossary thumbnails)
  const tooltip = new TooltipManager(GLOSSARY_ENTRIES, {
    visuals: GLOSSARY_VISUALS,
    onOpenGlossaryTerm: (termId) => {
      controls.openGlossary(termId);
    },
  });

  // 2. Inspector Panel
  const inspector = new InspectorPanel(
    inspectorHost,
    tooltip,
    {
      esp32Pins: pinMap,
      esp32Parts: partMap,
      componentGuides: compGuideMap,
    },
    {
      onSelectStep: (idx) => {
        stopAutoPlay();
        applyStep(idx);
      },
      onClearSelection: () => {
        clearSession();
        selectedComponentId = null;
        selectedWireId = null;
        sceneManager?.setSelectedTarget(null);
        controls.setSelectedTarget(null);
        inspector.setSelectedTarget(null);
      },
      onClearSerialLogs: () => {
        simSession.reset(currentPreset.programMode);
        runSimulationStep();
      },
    }
  );

  // 3. Controls Panel
  controls = new ControlsPanel(
    mainGrid,
    {
      presets: CIRCUIT_PRESETS,
      glossary: GLOSSARY_ENTRIES,
      glossaryVisuals: GLOSSARY_VISUALS,
      esp32Pins: ESP32_PINS,
      esp32Parts: ESP32_PARTS,
      initialViz: vizFlags,
    },
    {
      onModeChange: (mode) => {
        clearSession();
        currentMode = mode;
        sceneManager?.setAppMode(mode);
        syncDragMoveEnabled();

        if (mode === 'anatomy') {
          vizFlags.pinGrades = true;
          controls.setVizFlag('pinGrades', true);
          sceneManager?.setPinSafetyMode(true);
          controls.setActiveCamera('esp32');
          sceneManager?.setCameraPreset('esp32');
        } else if (mode === 'learn') {
          controls.setActiveCamera('overview');
          sceneManager?.setCameraPreset('overview');
        }
      },
      onThemeChange: (resolvedTheme) => {
        sceneManager?.setTheme(resolvedTheme);
      },
      onPresetSelect: (presetId) => {
        const preset = getPresetById(presetId);
        if (preset) {
          loadPreset(preset);
        }
      },
      onCameraPreset: (cam) => {
        sceneManager?.setCameraPreset(cam);
      },
      onVizToggle: (key, value) => {
        vizFlags[key] = value;
        if (key === 'xray') {
          sceneManager?.setXrayMode(value);
        } else if (key === 'currentFlow') {
          sceneManager?.setCurrentFlowVisible(value);
        } else if (key === 'pinGrades') {
          sceneManager?.setPinSafetyMode(value);
        } else if (key === 'labels') {
          sceneManager?.setLabelsVisible(value);
        }
      },
      onHealthClick: () => {
        clearSession();
        selectedComponentId = null;
        selectedWireId = null;
        sceneManager?.setSelectedTarget(null);
        controls.setSelectedTarget(null);
        inspector.focusDiagnostics();
      },
      onButtonPressChange: (pressed) => {
        setAllButtonsPressed(pressed);
      },
      onPotAngleChange: (angle) => {
        setAllPotsAngle(angle);
      },
      onFloatingProbeChange: (probe) => {
        floatingProbe = probe;
        controls.setFloatingProbeUI(probe);
        if (currentPreset.programMode === '03_input_floating' && !activeCircuitChallenge) {
          const probeWire =
            wires.find((w) => w.id === 'w_d27_probe') ??
            wires.find(
              (w) =>
                (w.from.kind === 'esp32' && w.from.pin === 'D27') ||
                (w.to.kind === 'esp32' && w.to.pin === 'D27')
            );
          if (probeWire) {
            const nextEnd: Endpoint =
              probe === '3v3'
                ? { kind: 'esp32', pin: '3V3' }
                : probe === 'gnd'
                  ? { kind: 'esp32', pin: 'GND1' }
                  : { kind: 'breadboard', hole: { row: 16, col: 'D' } };
            const isFromD27 = probeWire.from.kind === 'esp32' && probeWire.from.pin === 'D27';
            if (isFromD27) {
              probeWire.to = nextEnd;
            } else {
              probeWire.from = nextEnd;
            }
            probeWire.label =
              probe === '3v3'
                ? t('D27 → 3V3 (3.3V 대기)', 'D27 → 3V3 (Touch 3.3V)')
                : probe === 'gnd'
                  ? t('D27 → GND (0V 대기)', 'D27 → GND (Touch 0V)')
                  : t('D27 탐침 점퍼선 (반대쪽 빈 구멍)', 'D27 Probe Wire (Floating End)');
            syncCircuitAfterEdit();
            return;
          }
        }
        runSimulationStep();
      },
      onAmbientLightChange: (light) => {
        ambientLight = light;
        runSimulationStep();
      },
      onTemperatureChange: (tempC) => {
        temperatureC = tempC;
        humidityPct = Math.round(Math.min(85, Math.max(25, 50 + (24 - tempC) * 1.5)));
        runSimulationStep();
      },
      onMotionDetectedChange: (detected) => {
        motionDetected = detected;
        runSimulationStep();
      },
      onObstacleDetectedChange: (detected) => {
        obstacleDetected = detected;
        runSimulationStep();
      },
      onButtonLongPressChange: (longPress) => {
        buttonLongPress = longPress;
        runSimulationStep();
      },
      onVisionScenarioChange: (scenario) => {
        visionScenario = scenario;
        runSimulationStep();
      },
      onStepChange: (deltaOrIndex, absolute) => {
        stopAutoPlay();
        const total = currentPreset.steps.length;
        if (total === 0) return;
        const nextIdx = absolute
          ? deltaOrIndex
          : (currentStepIndex + deltaOrIndex + total) % total;
        applyStep(nextIdx);
      },
      onStepAutoPlayToggle: () => {
        if (autoPlayTimer !== null) {
          stopAutoPlay();
        } else {
          startAutoPlay();
        }
      },
      onAnatomySelectPart: (partId) => {
        clearSession();
        const target: InspectTarget = { kind: 'esp32-part', partId };
        sceneManager?.setSelectedTarget(target);
        sceneManager?.focusTarget(target);
        controls.setSelectedTarget(target);
        controls.setActiveCamera('esp32');
        inspector.openFloatingExplain(target);
      },
      onAnatomySelectPin: (pinId) => {
        clearSession();
        const target: InspectTarget = { kind: 'esp32-pin', pinId };
        sceneManager?.setSelectedTarget(target);
        sceneManager?.setHighlightPins([pinId]);
        sceneManager?.focusTarget(target);
        controls.setSelectedTarget(target);
        controls.setActiveCamera('esp32');
        inspector.openFloatingExplain(target);
      },

      // Floating Dock Placement, Move & Wire Edit callbacks
      onStartPlaceComponent: (type) => {
        if (activeSession?.kind === 'place' && activeSession.componentType === type) {
          clearSession();
          return;
        }
        startPlaceSession(type);
      },
      onStartMoveSelected: () => {
        if (!selectedComponentId) return;
        if (activeSession?.kind === 'move' && activeSession.sourceId === selectedComponentId) {
          clearSession();
          return;
        }
        const comp = components.find((c) => c.id === selectedComponentId);
        if (comp) {
          startMoveSession(comp);
        }
      },
      onStartEditSelectedWire: () => {
        if (!selectedWireId) return;
        if (activeSession?.kind === 'edit-wire' && activeSession.sourceId === selectedWireId) {
          clearSession();
          return;
        }
        const wire = wires.find((w) => w.id === selectedWireId);
        if (wire) {
          startEditWireSession(wire);
        }
      },
      onStartWireTray: () => {
        if (activeSession?.kind === 'wire') {
          clearSession();
          return;
        }
        clearSession();
        activeSession = { kind: 'wire' };
        controls.setDockTray({ kind: 'wire' });
        syncDragMoveEnabled();
      },
      onPreviewSetCoords: (row, col) => {
        if (!activeSession || (activeSession.kind !== 'place' && activeSession.kind !== 'move')) {
          return;
        }
        if (activeSession.kind === 'place') activeSession.manualAim = true;
        const res = translateComponentToAnchor(activeSession.draft, row, col);
        activeSession.draft = res.component;
        activeSession.outOfBounds = res.outOfBounds;
        syncSessionToSceneAndDock();
      },
      onPreviewNudge: (dRow, dCol) => {
        if (!activeSession || (activeSession.kind !== 'place' && activeSession.kind !== 'move')) {
          return;
        }
        if (activeSession.kind === 'place') activeSession.manualAim = true;
        const anchor = getComponentAnchor(activeSession.draft);
        const nextRow = anchor.row + dRow;
        const nextCi = colIndex(anchor.col) + dCol;
        const clampedCol = MAIN_COLS[Math.min(MAIN_COLS.length - 1, Math.max(0, nextCi))];
        const res = translateComponentToAnchor(activeSession.draft, nextRow, clampedCol);
        activeSession.draft = res.component;
        activeSession.outOfBounds =
          res.outOfBounds ||
          nextRow < 1 ||
          nextRow > BREADBOARD_ROWS ||
          (activeSession.draft.type !== 'button' &&
            (nextCi < 0 || nextCi >= MAIN_COLS.length));
        syncSessionToSceneAndDock();
      },
      onPreviewFlipRotate: () => {
        if (!activeSession || (activeSession.kind !== 'place' && activeSession.kind !== 'move')) {
          return;
        }
        if (activeSession.kind === 'place') activeSession.manualAim = true;
        const res = rotateComponent90(activeSession.draft);
        activeSession.draft = res.component;
        activeSession.outOfBounds = res.outOfBounds;
        syncSessionToSceneAndDock();
      },
      onPreviewCommit: () => {
        commitActiveSession();
      },
      onPreviewCancel: () => {
        clearSession();
      },

      // Existing Wire Edit callbacks
      onWireEditChange: (patch) => {
        if (activeSession?.kind !== 'edit-wire') return;
        if (patch.from) activeSession.draft.from = patch.from;
        if (patch.to) activeSession.draft.to = patch.to;
        if (patch.color) activeSession.draft.color = patch.color;
        syncWireEditToSceneAndDock();
      },
      onWireEditSetActiveEnd: (end) => {
        if (activeSession?.kind !== 'edit-wire') return;
        activeSession.activeEnd = end;
        syncWireEditToSceneAndDock();
      },
      onWireEditNudgeActiveEnd: (dRow, dCol) => {
        if (activeSession?.kind !== 'edit-wire') return;
        const end = activeSession.activeEnd;
        const cur = end === 'from' ? activeSession.draft.from : activeSession.draft.to;
        const next = nudgeEndpoint(cur, dRow, dCol);
        if (end === 'from') activeSession.draft.from = next;
        else activeSession.draft.to = next;
        syncWireEditToSceneAndDock();
      },
      onWireEditSwap: () => {
        if (activeSession?.kind !== 'edit-wire') return;
        const tmp = activeSession.draft.from;
        activeSession.draft.from = activeSession.draft.to;
        activeSession.draft.to = tmp;
        syncWireEditToSceneAndDock();
      },
      onWireEditTogglePickEnd: (end) => {
        if (activeSession?.kind !== 'edit-wire') return;
        const nextEnd = activeSession.pickingEnd === end ? null : end;
        activeSession.pickingEnd = nextEnd;
        activeSession.activeEnd = end;
        sceneManager?.setWirePickActive(nextEnd !== null);
        controls.setWirePickState(
          nextEnd !== null,
          null,
          nextEnd === 'from' ? t('시작점 핀/구멍 클릭', 'Click start pin/hole') : t('도착점 핀/구멍 클릭', 'Click end pin/hole')
        );
        syncWireEditToSceneAndDock();
      },
      onWireEditCommit: () => {
        commitWireEditSession();
      },

      onEditorRemoveComponent: (componentId) => {
        if (!components.some((c) => c.id === componentId)) return;
        pushHistoryBeforeChange();
        clearSession();
        components = components.filter((c) => c.id !== componentId);
        if (selectedComponentId === componentId) selectedComponentId = null;
        sceneManager?.setSelectedTarget(null);
        controls.setSelectedTarget(null);
        inspector.setSelectedTarget(null);
        syncCircuitAfterEdit();
      },
      onEditorSelectComponent: (comp) => {
        selectedComponentId = comp.id;
        selectedWireId = null;
        const target: InspectTarget = {
          kind: 'component',
          componentId: comp.id,
          componentType: comp.type,
        };
        sceneManager?.setSelectedTarget(target);
        sceneManager?.focusTarget(target);
        controls.setSelectedTarget(target);
        inspector.setSelectedTarget(target);
        startMoveSession(comp);
      },
      onEditorToggleWirePick: (active) => {
        if (!active && activeSession?.kind === 'edit-wire') {
          activeSession.pickingEnd = null;
          sceneManager?.setWirePickActive(false);
          controls.setWirePickState(false);
          syncWireEditToSceneAndDock();
          return;
        }
        wirePickActive = active;
        wirePickOrigin = null;
        sceneManager?.setWirePickActive(active);
        sceneManager?.setWiringOrigin(null);
        controls.setWirePickState(active, null);
      },
      onEditorAddWire: (from, to, color) => {
        addEditorWire(from, to, color);
      },
      onEditorRemoveWire: (wireId) => {
        if (!wires.some((w) => w.id === wireId)) return;
        pushHistoryBeforeChange();
        clearSession();
        wires = wires.filter((w) => w.id !== wireId);
        if (selectedWireId === wireId) selectedWireId = null;
        sceneManager?.setSelectedTarget(null);
        controls.setSelectedTarget(null);
        inspector.setSelectedTarget(null);
        syncCircuitAfterEdit();
      },
      onEditorSelectWire: (wire) => {
        selectedComponentId = null;
        selectedWireId = wire.id;
        const target: InspectTarget = {
          kind: 'wire',
          wireId: wire.id,
        };
        sceneManager?.setSelectedTarget(target);
        sceneManager?.focusTarget(target);
        controls.setSelectedTarget(target);
        inspector.setSelectedTarget(target);
        startEditWireSession(wire);
      },
      onEditorReset: () => {
        const baseComponents = activeCircuitChallenge
          ? activeCircuitChallenge.starterComponents
          : currentPreset.components;
        const baseWires = activeCircuitChallenge
          ? activeCircuitChallenge.starterWires
          : currentPreset.wires;
        const defaultCompJson = JSON.stringify(baseComponents);
        const defaultWireJson = JSON.stringify(baseWires);
        if (
          JSON.stringify(components) !== defaultCompJson ||
          JSON.stringify(wires) !== defaultWireJson
        ) {
          pushHistoryBeforeChange();
        }
        clearSession();
        selectedComponentId = null;
        selectedWireId = null;
        components = structuredClone(baseComponents);
        wires = structuredClone(baseWires);
        ensureControlStateMaps();
        sceneManager?.setSelectedTarget(null);
        controls.setSelectedTarget(null);
        inspector.setSelectedTarget(null);
        syncCircuitAfterEdit();
      },
      onUndo: () => {
        performUndo();
      },
      onRedo: () => {
        performRedo();
      },
      onExportJson: () => {
        const serialized: SerializedCircuit = {
          version: 1,
          title: currentPreset.title,
          subtitle: currentPreset.subtitle,
          programMode: currentPreset.programMode,
          code: currentPreset.code,
          components: structuredClone(components),
          wires: structuredClone(wires),
          notes: [...currentPreset.notes],
        };
        return exportCircuitJson(serialized);
      },
      onImportJson: (raw) => {
        const res = importCircuitJson(raw);
        if (!res.ok) return { ok: false, error: res.error };
        const imported = res.circuit;
        pushHistoryBeforeChange();
        clearSession();
        selectedComponentId = null;
        selectedWireId = null;
        currentPreset = {
          id: `imported_${Date.now()}`,
          title: imported.title,
          subtitle: imported.subtitle ?? t('JSON으로 불러온 회로', 'Imported JSON Circuit'),
          category: 'custom',
          programMode: imported.programMode,
          summary: t(
            'JSON 파일에서 불러온 사용자 회로예요. 3D 화면에서 부품을 클릭하거나 자유 배선 편집기에서 수정할 수 있어요.',
            'Custom circuit loaded from JSON. Click parts in the 3D view or switch to Edit mode to modify.'
          ),
          code: imported.code || currentPreset.code,
          codeFilename: `${imported.programMode}.ino`,
          components: structuredClone(imported.components),
          wires: structuredClone(imported.wires),
          steps: [],
          notes: imported.notes ?? [],
          hasButton: imported.components.some((c) => c.type === 'button'),
          hasPotentiometer: imported.components.some((c) => c.type === 'potentiometer'),
        };
        components = structuredClone(imported.components);
        wires = structuredClone(imported.wires);
        ensureControlStateMaps();
        simSession.reset(currentPreset.programMode);
        sceneManager?.setSelectedTarget(null);
        controls.setSelectedTarget(null);
        inspector.setSelectedTarget(null);
        syncCircuitAfterEdit();
        return { ok: true };
      },
      onChallengeBarGrade: () => {
        if (!activeCircuitChallenge) return;
        const res = runCircuitChallengeGrading(activeCircuitChallenge);
        challengePanel.recordCircuitGradeResult(activeCircuitChallenge, res);
      },
      onChallengeBarHint: () => {
        if (!activeCircuitChallenge) return;
        inspector.setActiveTab('challenge');
        challengePanel.revealNextHintForActiveCircuit();
      },
      onChallengeBarSolution: () => {
        if (!activeCircuitChallenge) return;
        applyCircuitChallengeSolution(activeCircuitChallenge);
      },
      onChallengeBarExit: () => {
        exitCircuitChallenge();
      },
      onSwitchLang: (next) => {
        switchLang(next, {
          presetId: currentPreset.id,
          mode: currentMode,
          tab: inspector.getActiveTab(),
        });
      },
    }
  );

  // 3B. Challenge & Metacognition Panel (Inspector Tab 4 + Dashboard Modal)
  challengePanel = new ChallengePanel(inspector.challengeInner, tooltip, CIRCUIT_PRESETS, {
    onStartCircuitChallenge: (challenge) => {
      startCircuitChallenge(challenge);
    },
    onGradeActiveCircuitChallenge: (challenge) => {
      return runCircuitChallengeGrading(challenge);
    },
    onApplySolutionCircuit: (challenge) => {
      applyCircuitChallengeSolution(challenge);
    },
    onExitCircuitChallenge: () => {
      exitCircuitChallenge();
    },
    onOpenGlossaryTerm: (termId) => {
      controls.openGlossary(termId);
    },
    onJumpToPresetChallenges: (presetId) => {
      const targetPreset = getPresetById(presetId);
      if (targetPreset) {
        loadPreset(targetPreset);
        inspector.setActiveTab('challenge');
      }
    },
    onGoToNextPreset: (presetId) => {
      const targetPreset = getPresetById(presetId);
      if (targetPreset) {
        loadPreset(targetPreset);
        inspector.setActiveTab('guide');
      }
    },
    onProgressChanged: (done, total, perPreset) => {
      inspector.setChallengeBadge(done, total);
      controls.setProgressSummary(perPreset);
    },
  });

  const leftResizer = document.createElement('div');
  leftResizer.className = 'panel-resizer';
  leftResizer.dataset.side = 'left';
  leftResizer.setAttribute('role', 'separator');
  leftResizer.setAttribute('aria-orientation', 'vertical');
  leftResizer.setAttribute('aria-label', t('좌측 패널 너비 조절 (더블클릭 시 기본값)', 'Resize left panel (double-click to reset)'));
  leftResizer.tabIndex = 0;
  leftResizer.title = t('드래그해서 좌측 패널 너비 조절 (더블클릭: 초기화)', 'Drag to resize left panel (double-click to reset)');

  const rightResizer = document.createElement('div');
  rightResizer.className = 'panel-resizer';
  rightResizer.dataset.side = 'right';
  rightResizer.setAttribute('role', 'separator');
  rightResizer.setAttribute('aria-orientation', 'vertical');
  rightResizer.setAttribute('aria-label', t('우측 패널 너비 조절 (더블클릭 시 기본값)', 'Resize right panel (double-click to reset)'));
  rightResizer.tabIndex = 0;
  rightResizer.title = t('드래그해서 우측 패널 너비 조절 (더블클릭: 초기화)', 'Drag to resize right panel (double-click to reset)');

  const DEFAULT_SIDEBAR_W = 272;
  const DEFAULT_INSPECTOR_W = 376;
  const MIN_SIDEBAR_W = 180;
  const MAX_SIDEBAR_W = 540;
  const MIN_INSPECTOR_W = 280;
  const MAX_INSPECTOR_W = 920;
  const MIN_STAGE_W = 260;

  let sidebarWidth = DEFAULT_SIDEBAR_W;
  let inspectorWidth = DEFAULT_INSPECTOR_W;
  try {
    const savedL = Number(localStorage.getItem('esp32-3d-lab:sidebar-w'));
    const savedR = Number(localStorage.getItem('esp32-3d-lab:inspector-w'));
    if (Number.isFinite(savedL) && savedL >= MIN_SIDEBAR_W && savedL <= MAX_SIDEBAR_W) {
      sidebarWidth = savedL;
    }
    if (Number.isFinite(savedR) && savedR >= MIN_INSPECTOR_W && savedR <= MAX_INSPECTOR_W) {
      inspectorWidth = savedR;
    }
  } catch {
    // ignore storage access issues
  }

  let resizeRaf: number | null = null;
  const scheduleSceneResize = (): void => {
    if (resizeRaf !== null) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = null;
      sceneManager?.resize();
    });
  };

  const applyPanelWidths = (persist = false): void => {
    const totalW = mainGrid.clientWidth || window.innerWidth;
    const isCollapsed = mainGrid.classList.contains('sidebar-collapsed');
    const effLeft = isCollapsed ? 0 : sidebarWidth;
    const maxL = Math.max(MIN_SIDEBAR_W, Math.min(MAX_SIDEBAR_W, totalW - inspectorWidth - MIN_STAGE_W));
    const maxR = Math.max(MIN_INSPECTOR_W, Math.min(MAX_INSPECTOR_W, totalW - effLeft - MIN_STAGE_W));

    sidebarWidth = Math.round(Math.min(maxL, Math.max(MIN_SIDEBAR_W, sidebarWidth)));
    inspectorWidth = Math.round(Math.min(maxR, Math.max(MIN_INSPECTOR_W, inspectorWidth)));

    mainGrid.style.setProperty('--sidebar-w', `${sidebarWidth}px`);
    mainGrid.style.setProperty('--inspector-w', `${inspectorWidth}px`);
    leftResizer.setAttribute('aria-valuenow', String(sidebarWidth));
    rightResizer.setAttribute('aria-valuenow', String(inspectorWidth));

    if (persist) {
      try {
        localStorage.setItem('esp32-3d-lab:sidebar-w', String(sidebarWidth));
        localStorage.setItem('esp32-3d-lab:inspector-w', String(inspectorWidth));
      } catch {
        // ignore storage errors
      }
    }
    scheduleSceneResize();
  };

  const bindResizer = (handle: HTMLDivElement, side: 'left' | 'right'): void => {
    let dragging = false;
    let startX = 0;
    let startWidth = 0;

    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      startX = e.clientX;
      startWidth = side === 'left' ? sidebarWidth : inspectorWidth;
      handle.classList.add('is-dragging');
      mainGrid.classList.add('is-resizing');
      document.body.classList.add('is-col-resizing');
      handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (side === 'left') {
        sidebarWidth = startWidth + dx;
      } else {
        inspectorWidth = startWidth - dx;
      }
      applyPanelWidths(false);
    });

    const endDrag = (e: PointerEvent): void => {
      if (!dragging) return;
      dragging = false;
      handle.classList.remove('is-dragging');
      mainGrid.classList.remove('is-resizing');
      document.body.classList.remove('is-col-resizing');
      if (handle.hasPointerCapture(e.pointerId)) {
        handle.releasePointerCapture(e.pointerId);
      }
      applyPanelWidths(true);
    };

    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);

    handle.addEventListener('dblclick', () => {
      if (side === 'left') sidebarWidth = DEFAULT_SIDEBAR_W;
      else inspectorWidth = DEFAULT_INSPECTOR_W;
      applyPanelWidths(true);
    });

    handle.addEventListener('keydown', (e) => {
      const step = e.shiftKey ? 48 : 20;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (side === 'left') sidebarWidth -= step;
        else inspectorWidth += step;
        applyPanelWidths(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (side === 'left') sidebarWidth += step;
        else inspectorWidth -= step;
        applyPanelWidths(true);
      }
    });
  };

  bindResizer(leftResizer, 'left');
  bindResizer(rightResizer, 'right');
  window.addEventListener('resize', () => applyPanelWidths(false));

  mainGrid.append(controls.sidebarEl, leftResizer, controls.stageEl, rightResizer, inspectorHost);
  shell.append(controls.headerEl, mainGrid);
  appRoot.appendChild(shell);
  applyPanelWidths(false);

  tooltip.attachStage(controls.stageEl);

  // Pin / Breadboard-hole Click Quick-Action Floating Menu
  const pinQuickMenu = document.createElement('div');
  pinQuickMenu.className = 'pin-quick-menu';
  pinQuickMenu.hidden = true;
  pinQuickMenu.setAttribute('role', 'dialog');
  pinQuickMenu.setAttribute('aria-label', t('핀/구멍 빠른 추가 메뉴', 'Pin / hole quick-add menu'));
  controls.stageEl.appendChild(pinQuickMenu);

  const QUICK_WIRE_COLORS: ReadonlyArray<{ id: WireColor; hex: string; label: string }> = [
    { id: 'red', hex: '#D93829', label: t('빨강', 'Red') },
    { id: 'black', hex: '#2B3033', label: t('검정', 'Black') },
    { id: 'yellow', hex: '#E3B525', label: t('노랑', 'Yellow') },
    { id: 'green', hex: '#229954', label: t('초록', 'Green') },
    { id: 'blue', hex: '#2874A6', label: t('파랑', 'Blue') },
    { id: 'orange', hex: '#E67E22', label: t('주황', 'Orange') },
    { id: 'purple', hex: '#8E44AD', label: t('보라', 'Purple') },
    { id: 'white', hex: '#ECEFF1', label: t('흰색', 'White') },
  ];

  const QUICK_TIER_LABELS: Record<Esp32PinInfo['tier'], string> = {
    safe: t('안전 추천', 'Safe'),
    input_only: t('입력 전용', 'Input Only'),
    caution: t('주의', 'Caution'),
    avoid: t('사용 비권장', 'Avoid'),
    power: t('전원', 'Power'),
    gnd: t('접지', 'GND'),
    ctrl: t('보드 제어', 'Control'),
  };

  const closePinQuickMenu = (): void => {
    if (!pinQuickMenu.hidden && !activeSession) {
      sceneManager?.setComponentPreview(null);
    }
    pinQuickMenu.hidden = true;
    pinQuickMenu.replaceChildren();
  };

  const startWireFromEndpoint = (origin: Endpoint): void => {
    closePinQuickMenu();
    clearSession();
    if (currentMode !== 'editor') {
      currentMode = 'editor';
      controls.setMode('editor');
      sceneManager?.setAppMode('editor');
    }
    wirePickActive = true;
    wirePickOrigin = origin;
    activeSession = { kind: 'wire' };
    sceneManager?.setWirePickActive(true);
    sceneManager?.setWiringOrigin(origin);
    controls.setWirePickState(true, origin);
    controls.setDockTray({ kind: 'wire' });
    syncDragMoveEnabled();
  };

  const formatQuickShortEndpoint = (ep: Endpoint): string => {
    if (ep.kind === 'esp32') {
      if (ep.pin === 'GND1') return 'GND(L)';
      if (ep.pin === 'GND2') return 'GND(R)';
      return ep.pin;
    }
    return holeKey(ep.hole);
  };

  const openPinQuickMenu = (endpoint: Endpoint): void => {
    if (!sceneManager) return;
    pinQuickMenu.replaceChildren();

    const head = document.createElement('div');
    head.className = 'pin-quick-head';

    const headInfo = document.createElement('div');
    headInfo.className = 'pin-quick-head-info';

    const headRow = document.createElement('div');
    headRow.className = 'pin-quick-head-row';
    const badge = document.createElement('span');
    badge.className = 'pin-quick-badge';

    const sub = document.createElement('span');
    sub.className = 'pin-quick-sub';

    if (endpoint.kind === 'esp32') {
      const pinInfo = pinMap.get(endpoint.pin);
      badge.textContent = pinInfo ? pinInfo.label : endpoint.pin;
      headRow.appendChild(badge);
      if (pinInfo) {
        const tierChip = document.createElement('span');
        tierChip.className = 'tier-pill';
        tierChip.dataset.tier = pinInfo.tier;
        tierChip.textContent = QUICK_TIER_LABELS[pinInfo.tier];
        headRow.appendChild(tierChip);
        sub.textContent = pinInfo.shortMemo;
      }
    } else {
      const h = endpoint.hole;
      if (isMainCol(h.col)) {
        const sideRange = ['A', 'B', 'C', 'D', 'E'].includes(h.col) ? 'A~E' : 'F~J';
        badge.textContent = holeKey(h);
        headRow.appendChild(badge);
        sub.textContent = t(`${sideRange} ${h.row}번 줄 5칸 연결`, `Row ${h.row} (${sideRange.replace('~', '–')}) 5-hole strip`);
      } else {
        const railName =
          h.col === 'L+'
            ? t('왼쪽 (+) 레일', 'Left (+) Rail')
            : h.col === 'L-'
              ? t('왼쪽 (-) 레일', 'Left (-) Rail')
              : h.col === 'R+'
                ? t('오른쪽 (+) 레일', 'Right (+) Rail')
                : t('오른쪽 (-) 레일', 'Right (-) Rail');
        badge.textContent = railName;
        headRow.appendChild(badge);
        sub.textContent = t('세로 전체 연결', 'Full vertical strip');
      }
    }

    headInfo.append(headRow);
    if (sub.textContent) headInfo.appendChild(sub);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'pin-quick-close';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', t('닫기', 'Close'));
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closePinQuickMenu();
    });
    head.append(headInfo, closeBtn);
    pinQuickMenu.appendChild(head);

    // Primary action: start jumper wire 3D pick mode from this pin/hole
    const wireBtn = document.createElement('button');
    wireBtn.type = 'button';
    wireBtn.className = 'pin-quick-primary';
    wireBtn.innerHTML = `<span>╱ ${t('여기서 점퍼선 연결', 'Connect wire from here')}</span><span>${t('3D 찍기 →', '3D Pick →')}</span>`;
    wireBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startWireFromEndpoint(endpoint);
    });
    pinQuickMenu.appendChild(wireBtn);

    // Inline 8-color jumper wire palette right under the wire button
    const colorBar = document.createElement('div');
    colorBar.className = 'pin-quick-colors';
    const colorLbl = document.createElement('span');
    colorLbl.className = 'pin-quick-colors-label';
    colorLbl.textContent = t('선 색', 'Color');
    const colorDots = document.createElement('div');
    colorDots.className = 'pin-quick-color-dots';
    colorDots.setAttribute('role', 'group');
    colorDots.setAttribute('aria-label', t('점퍼선 색상 선택', 'Select wire color'));
    const currentColor = controls.getSelectedWireColor();
    const dotBtns: HTMLButtonElement[] = [];
    for (const c of QUICK_WIRE_COLORS) {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'wire-swatch-btn';
      sw.style.background = c.hex;
      sw.title = c.label;
      sw.setAttribute('aria-label', t(`점퍼선 ${c.label}`, `${c.label} wire`));
      sw.setAttribute('aria-pressed', currentColor === c.id ? 'true' : 'false');
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        controls.setSelectedWireColor(c.id);
        for (const db of dotBtns) {
          db.setAttribute('aria-pressed', db === sw ? 'true' : 'false');
        }
      });
      dotBtns.push(sw);
      colorDots.appendChild(sw);
    }
    colorBar.append(colorLbl, colorDots);
    pinQuickMenu.appendChild(colorBar);

    // If breadboard main hole, allow quick component placement with upfront validation + hover 3D ghost
    if (endpoint.kind === 'breadboard' && isMainCol(endpoint.hole.col)) {
      const targetHole = endpoint.hole;
      const secLabel = document.createElement('div');
      secLabel.className = 'pin-quick-section-label';
      secLabel.textContent = t('이 구멍에 부품 꽂기 (3D 배치)', 'Place part at this hole (3D)');
      pinQuickMenu.appendChild(secLabel);

      const evaluateCandidateAtHole = (type: ComponentType) => {
        const base = createDraftComponent(type);
        if (type === 'button' && targetHole.col !== 'E' && targetHole.col !== 'F') {
          return {
            candidate: base,
            valid: false,
            reason: t('버튼은 가운데 홈(E·F)에만 꽂을 수 있어요', 'Buttons must straddle the center ravine (E·F)'),
          };
        }
        const clamped = clampAnchorForComponent(base, targetHole.row, targetHole.col as BreadboardMainCol);
        const res = translateComponentToAnchor(base, clamped.row, clamped.col);
        const check = validatePlacement(res.component, components, undefined, res.outOfBounds);
        return {
          candidate: res.component,
          valid: check.valid,
          reason: check.reason,
        };
      };

      const makePartBtn = (item: { type: ComponentType; label: string }) => {
        const evalRes = evaluateCandidateAtHole(item.type);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = evalRes.valid ? 'pin-quick-btn' : 'pin-quick-btn is-blocked';
        b.textContent = item.label;
        if (!evalRes.valid) {
          b.disabled = true;
          b.title = evalRes.reason ?? t('이 위치에 배치할 수 없어요', 'Cannot place at this hole');
        } else {
          b.title = t(`${holeKey(targetHole)}에 ${item.label} 배치`, `Place ${item.label} at ${holeKey(targetHole)}`);
          b.addEventListener('pointerenter', () => {
            if (!activeSession) {
              sceneManager?.setComponentPreview({
                component: evalRes.candidate,
                valid: true,
                label: `${formatComponentCoords(evalRes.candidate)}`,
              });
            }
          });
          b.addEventListener('pointerleave', () => {
            if (!activeSession) {
              sceneManager?.setComponentPreview(null);
            }
          });
          b.addEventListener('click', (e) => {
            e.stopPropagation();
            closePinQuickMenu();
            startPlaceSession(item.type, targetHole);
          });
        }
        return b;
      };

      const coreGrid = document.createElement('div');
      coreGrid.className = 'pin-quick-grid';
      const coreParts: Array<{ type: ComponentType; label: string }> = [
        { type: 'led', label: '💡 LED' },
        { type: 'resistor', label: t('〰 220Ω 저항', '〰 220Ω Resistor') },
        { type: 'button', label: t('🔘 푸시 버튼', '🔘 Push Button') },
        { type: 'potentiometer', label: t('🎛 가변저항', '🎛 Potentiometer') },
      ];
      for (const item of coreParts) {
        coreGrid.appendChild(makePartBtn(item));
      }
      pinQuickMenu.appendChild(coreGrid);

      const moreToggle = document.createElement('button');
      moreToggle.type = 'button';
      moreToggle.className = 'pin-quick-more-toggle';
      moreToggle.textContent = t('센서 · 모듈 더 보기 ▾', 'More Sensors & Modules ▾');

      const moreGrid = document.createElement('div');
      moreGrid.className = 'pin-quick-grid pin-quick-more';
      moreGrid.hidden = true;
      const extraParts: Array<{ type: ComponentType; label: string }> = [
        { type: 'ldr', label: t('☀ 광센서', '☀ LDR Sensor') },
        { type: 'dht11', label: '🌡 DHT11' },
        { type: 'pir', label: t('👁 PIR 모션', '👁 PIR Motion') },
        { type: 'obstacle', label: t('📡 장애물', '📡 IR Obstacle') },
        { type: 'buzzer', label: t('🔊 버저', '🔊 Buzzer') },
        { type: 'oled', label: '📺 OLED' },
        { type: 'rgb_led', label: '🌈 RGB LED' },
        { type: 'relay', label: t('⚡ 릴레이', '⚡ Relay') },
      ];
      for (const item of extraParts) {
        moreGrid.appendChild(makePartBtn(item));
      }
      moreToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = moreGrid.hidden;
        moreGrid.hidden = !open;
        moreToggle.textContent = open
          ? t('센서 · 모듈 접기 ▴', 'Hide Sensors & Modules ▴')
          : t('센서 · 모듈 더 보기 ▾', 'More Sensors & Modules ▾');
      });
      pinQuickMenu.append(moreToggle, moreGrid);
    }

    pinQuickMenu.hidden = false;
    const screen = sceneManager.projectEndpointToScreen(endpoint);
    const stageW = controls.stageEl.clientWidth || 800;
    const stageH = controls.stageEl.clientHeight || 600;
    const menuW = pinQuickMenu.offsetWidth || 260;
    const menuH = pinQuickMenu.offsetHeight || 250;
    const rawX = screen ? screen.x + 14 : stageW / 2 - menuW / 2;
    const rawY = screen ? screen.y - 24 : stageH / 2 - menuH / 2;
    const clampedX = Math.max(12, Math.min(stageW - menuW - 12, rawX));
    const clampedY = Math.max(54, Math.min(stageH - menuH - 70, rawY));
    pinQuickMenu.style.left = `${Math.round(clampedX)}px`;
    pinQuickMenu.style.top = `${Math.round(clampedY)}px`;
  };

  // Close quick menu when clicking outside or pressing Escape
  document.addEventListener('pointerdown', (e) => {
    if (pinQuickMenu.hidden) return;
    if (e.target instanceof Node && pinQuickMenu.contains(e.target)) return;
    closePinQuickMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !pinQuickMenu.hidden) {
      closePinQuickMenu();
    }
  });

  // 4. Initialize Three.js SceneManager
  sceneManager = new SceneManager(controls.canvasHostEl, {
    onHover: (target, screenPos) => {
      if (!target) {
        tooltip.show3DHover(null);
        return;
      }
      const info = resolve3DHoverInfo(target);
      tooltip.show3DHover(info, screenPos);
    },
    onContextInspect: (target, screenPos) => {
      closePinQuickMenu();
      tooltip.show3DHover(null);
      inspector.openFloatingExplain(target, screenPos);
    },
    onSelect: (target) => {
      if (!target) return;
      if (justPlacedTarget) {
        const keep = justPlacedTarget;
        justPlacedTarget = null;
        sceneManager?.setSelectedTarget(keep);
        return;
      }
      if (target.kind === 'component') {
        selectedComponentId = target.componentId;
        selectedWireId = null;
        controls.setSelectedTarget(target);
        inspector.setSelectedTarget(target);
        if (currentMode === 'editor') {
          const comp = components.find((c) => c.id === target.componentId);
          if (comp) startMoveSession(comp);
        }
        return;
      }
      if (target.kind === 'wire') {
        selectedComponentId = null;
        selectedWireId = target.wireId;
        controls.setSelectedTarget(target);
        inspector.setSelectedTarget(target);
        if (currentMode === 'editor') {
          const wire = wires.find((w) => w.id === target.wireId);
          if (wire) startEditWireSession(wire);
        }
        return;
      }
      if (
        activeSession?.kind === 'place' &&
        (target.kind === 'breadboard-hole' || target.kind === 'breadboard-region')
      ) {
        // Clicking anywhere on the 3D breadboard while placing immediately places the component if valid
        if (target.kind === 'breadboard-hole' && isMainCol(target.hole.col)) {
          const clamped = clampAnchorForComponent(
            activeSession.draft,
            target.hole.row,
            target.hole.col
          );
          const res = translateComponentToAnchor(activeSession.draft, clamped.row, clamped.col);
          activeSession.draft = res.component;
          activeSession.outOfBounds = res.outOfBounds;
        }
        const check = validatePlacement(
          activeSession.draft,
          components,
          undefined,
          activeSession.outOfBounds
        );
        if (check.valid) {
          commitActiveSession();
        } else {
          syncSessionToSceneAndDock();
        }
        return;
      }
      selectedComponentId = null;
      selectedWireId = null;
      controls.setSelectedTarget(target);
      inspector.setSelectedTarget(target);

      // In editor mode (when idle), clicking any ESP32 pin or breadboard hole opens the quick-action menu
      if (currentMode === 'editor' && !activeSession && !wirePickActive) {
        if (target.kind === 'esp32-pin') {
          openPinQuickMenu({ kind: 'esp32', pin: target.pinId });
        } else if (target.kind === 'breadboard-hole') {
          openPinQuickMenu({ kind: 'breadboard', hole: target.hole });
        } else {
          closePinQuickMenu();
        }
      } else {
        closePinQuickMenu();
      }
    },
    onButtonPressChange: (componentId, pressed) => {
      buttonPressed[componentId] = pressed;
      buttonPressed.default = pressed;
      controls.setButtonPressedUI(pressed);
      runSimulationStep();
    },
    onPotAngleChange: (componentId, angle01) => {
      potAngle[componentId] = angle01;
      potAngle.default = angle01;
      controls.setPotAngleUI(angle01);
      runSimulationStep();
    },
    onEndpointHover: (endpoint) => {
      // Live 3D ghost wire preview during new-wire 3D pick mode
      if (wirePickActive && wirePickOrigin) {
        if (!endpoint) {
          sceneManager?.setWirePreview(null);
          return;
        }
        const tempWire: WireDef = {
          id: '__preview_new_wire__',
          from: wirePickOrigin,
          to: endpoint,
          color: controls.getSelectedWireColor(),
          label: `${formatEndpointLabelLoc(wirePickOrigin)} → ${formatEndpointLabelLoc(endpoint)}`,
        };
        const valid = !sameEndpoint(tempWire.from, tempWire.to);
        sceneManager?.setWirePreview({
          wire: tempWire,
          valid,
          label: valid
            ? `${formatEndpointLabelLoc(tempWire.from)} → ${formatEndpointLabelLoc(tempWire.to)}`
            : t('시작점과 도착점이 같아요', 'Start and end points are identical'),
        });
        return;
      }

      if (activeSession?.kind !== 'edit-wire' || !activeSession.pickingEnd) return;
      if (!endpoint) {
        // Restore preview back to current draft
        syncWireEditToSceneAndDock();
        return;
      }
      const tempWire: WireDef = {
        ...activeSession.draft,
        from: activeSession.pickingEnd === 'from' ? endpoint : activeSession.draft.from,
        to: activeSession.pickingEnd === 'to' ? endpoint : activeSession.draft.to,
      };
      const valid = !sameEndpoint(tempWire.from, tempWire.to);
      sceneManager?.setWirePreview({
        wire: tempWire,
        valid,
        sourceWireId: activeSession.sourceId,
        label: valid
          ? `${formatEndpointLabelLoc(tempWire.from)} → ${formatEndpointLabelLoc(tempWire.to)}`
          : t('시작점과 도착점이 같아요', 'Start and end points are identical'),
      });
    },
    onEndpointPick: (endpoint) => {
      // 1. Existing wire endpoint picking
      if (activeSession?.kind === 'edit-wire' && activeSession.pickingEnd) {
        if (activeSession.pickingEnd === 'from') {
          activeSession.draft.from = endpoint;
        } else {
          activeSession.draft.to = endpoint;
        }
        activeSession.pickingEnd = null;
        sceneManager?.setWirePickActive(false);
        controls.setWirePickState(false);
        syncWireEditToSceneAndDock();
        return;
      }

      // 2. Clicking a breadboard hole during new-component placement snaps & places immediately if valid
      if (
        activeSession?.kind === 'place' &&
        endpoint.kind === 'breadboard' &&
        isMainCol(endpoint.hole.col)
      ) {
        const clamped = clampAnchorForComponent(
          activeSession.draft,
          endpoint.hole.row,
          endpoint.hole.col
        );
        const res = translateComponentToAnchor(activeSession.draft, clamped.row, clamped.col);
        activeSession.draft = res.component;
        activeSession.outOfBounds = res.outOfBounds;
        const check = validatePlacement(
          activeSession.draft,
          components,
          undefined,
          activeSession.outOfBounds
        );
        if (check.valid) {
          commitActiveSession();
          if (selectedComponentId) {
            const placed = components.find((c) => c.id === selectedComponentId);
            if (placed) {
              justPlacedTarget = {
                kind: 'component',
                componentId: placed.id,
                componentType: placed.type,
              };
            }
          }
        } else {
          syncSessionToSceneAndDock();
        }
        return;
      }

      // 3. New wire 2-click creation mode
      if (currentMode !== 'editor' || !wirePickActive) return;
      if (!wirePickOrigin) {
        wirePickOrigin = endpoint;
        sceneManager?.setWiringOrigin(endpoint);
        controls.setWirePickState(true, endpoint);
      } else {
        const originEp = wirePickOrigin;
        if (!sameEndpoint(originEp, endpoint)) {
          addEditorWire(originEp, endpoint, controls.getSelectedWireColor());
          controls.showActionToast(
            t(
              `${formatQuickShortEndpoint(originEp)} ↔ ${formatQuickShortEndpoint(endpoint)} 연결됨`,
              `Connected ${formatQuickShortEndpoint(originEp)} ↔ ${formatQuickShortEndpoint(endpoint)}`
            )
          );
        }
        wirePickOrigin = null;
        wirePickActive = false;
        sceneManager?.setWirePreview(null);
        sceneManager?.setWiringOrigin(null);
        sceneManager?.setWirePickActive(false);
        controls.setWirePickState(false, null);
        if (activeSession?.kind === 'wire') {
          activeSession = null;
          controls.setDockTray(null);
        }
        syncDragMoveEnabled();
      }
    },
    onBreadboardHoverForPlacement: (hole) => {
      if (activeSession?.kind !== 'place' || activeSession.manualAim || !hole || !isMainCol(hole.col)) {
        return;
      }
      const clamped = clampAnchorForComponent(activeSession.draft, hole.row, hole.col);
      const res = translateComponentToAnchor(activeSession.draft, clamped.row, clamped.col);
      activeSession.draft = res.component;
      activeSession.outOfBounds = res.outOfBounds;
      syncSessionToSceneAndDock();
    },
    onComponentDragPreview: (componentId, anchorHole) => {
      if (!isMainCol(anchorHole.col)) return;
      const comp = components.find((c) => c.id === componentId);
      if (!comp) return;
      if (activeSession?.kind !== 'move' || activeSession.sourceId !== componentId) {
        clearSession();
        activeSession = {
          kind: 'move',
          sourceId: comp.id,
          original: structuredClone(comp),
          draft: structuredClone(comp),
          outOfBounds: false,
        };
        selectedComponentId = comp.id;
        selectedWireId = null;
        controls.setSelectedTarget({
          kind: 'component',
          componentId: comp.id,
          componentType: comp.type,
        });
      }
      const res = translateComponentToAnchor(activeSession.draft, anchorHole.row, anchorHole.col);
      activeSession.draft = res.component;
      activeSession.outOfBounds = res.outOfBounds;
      syncSessionToSceneAndDock();
    },
    onComponentDragCommit: (componentId, anchorHole) => {
      if (!isMainCol(anchorHole.col)) return;
      if (activeSession?.kind !== 'move' || activeSession.sourceId !== componentId) return;
      const res = translateComponentToAnchor(activeSession.draft, anchorHole.row, anchorHole.col);
      activeSession.draft = res.component;
      activeSession.outOfBounds = res.outOfBounds;
      const check = validatePlacement(
        activeSession.draft,
        components,
        activeSession.sourceId,
        activeSession.outOfBounds
      );
      if (check.valid && !sameComponentGeometry(activeSession.original, activeSession.draft)) {
        commitActiveSession();
      } else {
        syncSessionToSceneAndDock();
      }
    },
    onComponentDragCancel: () => {
      clearSession();
    },
    onWireEndSelect: (wireId, end) => {
      const wire = wires.find((w) => w.id === wireId);
      if (!wire) return;
      selectedComponentId = null;
      selectedWireId = wireId;
      const target: InspectTarget = { kind: 'wire', wireId };
      sceneManager?.setSelectedTarget(target);
      controls.setSelectedTarget(target);
      inspector.setSelectedTarget(target);
      startEditWireSession(wire, end);
    },
    onWireEndDragPreview: (wireId, end, endpoint) => {
      const wire = wires.find((w) => w.id === wireId);
      if (!wire) return;
      if (activeSession?.kind !== 'edit-wire' || activeSession.sourceId !== wireId) {
        clearSession();
        activeSession = {
          kind: 'edit-wire',
          sourceId: wire.id,
          original: structuredClone(wire),
          draft: structuredClone(wire),
          activeEnd: end,
          pickingEnd: null,
        };
        selectedComponentId = null;
        selectedWireId = wire.id;
        controls.setSelectedTarget({ kind: 'wire', wireId: wire.id });
      }
      activeSession.activeEnd = end;
      if (end === 'from') activeSession.draft.from = endpoint;
      else activeSession.draft.to = endpoint;
      syncWireEditToSceneAndDock();
    },
    onWireEndDragCommit: (wireId, end, endpoint) => {
      if (activeSession?.kind !== 'edit-wire' || activeSession.sourceId !== wireId) return;
      activeSession.activeEnd = end;
      if (end === 'from') activeSession.draft.from = endpoint;
      else activeSession.draft.to = endpoint;
      const valid = !sameEndpoint(activeSession.draft.from, activeSession.draft.to);
      const changed = !sameWireDef(activeSession.original, activeSession.draft);
      if (valid && changed) {
        commitWireEditSession();
      } else {
        syncWireEditToSceneAndDock();
      }
    },
    onWireEndDragCancel: () => {
      clearSession();
    },
  });

  sceneManager.setTheme(controls.getResolvedTheme());
  sceneManager.setXrayMode(vizFlags.xray);
  sceneManager.setCurrentFlowVisible(vizFlags.currentFlow);
  sceneManager.setPinSafetyMode(vizFlags.pinGrades);
  sceneManager.setLabelsVisible(vizFlags.labels);

  // ==========================================================================
  // Undo / Redo History Stack Helpers
  // ==========================================================================

  function syncUndoRedoUI(): void {
    controls.setUndoRedoState(undoStack.length > 0, redoStack.length > 0);
  }

  function pushHistoryBeforeChange(): void {
    undoStack.push({
      components: structuredClone(components),
      wires: structuredClone(wires),
    });
    if (undoStack.length > MAX_HISTORY) {
      undoStack.shift();
    }
    redoStack = [];
    syncUndoRedoUI();
  }

  function ensureControlStateMaps(): void {
    for (const c of components) {
      if (c.type === 'button' && !(c.id in buttonPressed)) buttonPressed[c.id] = false;
      if (c.type === 'potentiometer' && !(c.id in potAngle)) potAngle[c.id] = potAngle.default ?? 0.5;
    }
  }

  function applyHistorySnapshot(snap: CircuitSnapshot): void {
    clearSession();
    components = structuredClone(snap.components);
    wires = structuredClone(snap.wires);
    ensureControlStateMaps();

    if (selectedComponentId && !components.some((c) => c.id === selectedComponentId)) {
      selectedComponentId = null;
    }
    if (selectedWireId && !wires.some((w) => w.id === selectedWireId)) {
      selectedWireId = null;
    }

    let restoredTarget: InspectTarget | null = null;
    if (selectedComponentId) {
      const comp = components.find((c) => c.id === selectedComponentId);
      if (comp) {
        restoredTarget = { kind: 'component', componentId: comp.id, componentType: comp.type };
      }
    } else if (selectedWireId) {
      restoredTarget = { kind: 'wire', wireId: selectedWireId };
    }

    syncCircuitAfterEdit();
    sceneManager?.setSelectedTarget(restoredTarget);
    controls.setSelectedTarget(restoredTarget);
    inspector.setSelectedTarget(restoredTarget);
    syncUndoRedoUI();
  }

  function performUndo(): void {
    if (undoStack.length === 0) return;
    const prev = undoStack.pop()!;
    redoStack.push({
      components: structuredClone(components),
      wires: structuredClone(wires),
    });
    applyHistorySnapshot(prev);
  }

  function performRedo(): void {
    if (redoStack.length === 0) return;
    const next = redoStack.pop()!;
    undoStack.push({
      components: structuredClone(components),
      wires: structuredClone(wires),
    });
    applyHistorySnapshot(next);
  }

  // ==========================================================================
  // Placement, Move & Wire-Edit Session Helpers
  // ==========================================================================

  function syncDragMoveEnabled(): void {
    const enabled =
      currentMode === 'editor' ||
      activeSession?.kind === 'move' ||
      activeSession?.kind === 'place' ||
      activeSession?.kind === 'edit-wire';
    sceneManager?.setDragMoveEnabled(enabled);
  }

  function clearSession(): void {
    activeSession = null;
    wirePickActive = false;
    wirePickOrigin = null;
    sceneManager?.setWirePickActive(false);
    sceneManager?.setWiringOrigin(null);
    sceneManager?.setComponentPreview(null);
    sceneManager?.setWirePreview(null);
    sceneManager?.setActiveWireEnd(null);
    controls.setWirePickState(false);
    controls.setDockTray(null);
    syncDragMoveEnabled();
  }

  /**
   * 2D free-spot finder: searches across both breadboard halves & rows to guarantee
   * every newly clicked [LED] / [저항] / [버튼] / [가변] opens immediately on an empty valid spot.
   */
  function createDraftComponent(type: ComponentType): CircuitComponent {
    const id = `${type}_u${editorCounter}`;
    const makeAt = (row: number, col: BreadboardMainCol): CircuitComponent => {
      if (type === 'led') {
        return {
          id,
          type: 'led',
          label: t(`추가 LED (${editorCounter})`, `LED (${editorCounter})`),
          color: 'green',
          anode: { col, row },
          cathode: { col, row: row + 2 },
        };
      }
      if (type === 'resistor') {
        return {
          id,
          type: 'resistor',
          label: t(`220Ω 저항 (${editorCounter})`, `220Ω Resistor (${editorCounter})`),
          ohms: 220,
          pinA: { col, row },
          pinB: { col, row: row + 4 },
        };
      }
      if (type === 'button') {
        return {
          id,
          type: 'button',
          label: t(`추가 버튼 (${editorCounter})`, `Push Button (${editorCounter})`),
          topLeft: { col: 'E', row },
          topRight: { col: 'F', row },
          bottomLeft: { col: 'E', row: row + 2 },
          bottomRight: { col: 'F', row: row + 2 },
          internalPairAxis: 'horizontal',
          orientation: 0,
        };
      }
      if (type === 'potentiometer') {
        return {
          id,
          type: 'potentiometer',
          label: t(`10kΩ 가변저항 (${editorCounter})`, `10kΩ Potentiometer (${editorCounter})`),
          maxOhms: 10000,
          leftPin: { col, row },
          wiperPin: { col, row: row + 2 },
          rightPin: { col, row: row + 4 },
          orientation: 0,
        };
      }
      if (type === 'ldr') {
        return {
          id,
          type: 'ldr',
          label: t(`조도센서 LDR (${editorCounter})`, `LDR Light Sensor (${editorCounter})`),
          vcc: { col, row },
          sig: { col, row: row + 1 },
          gnd: { col, row: row + 2 },
          orientation: 0,
        };
      }
      if (type === 'dht11') {
        return {
          id,
          type: 'dht11',
          label: t(`DHT11 온습도 (${editorCounter})`, `DHT11 Sensor (${editorCounter})`),
          vcc: { col, row },
          data: { col, row: row + 1 },
          gnd: { col, row: row + 2 },
          orientation: 0,
        };
      }
      if (type === 'pir') {
        return {
          id,
          type: 'pir',
          label: t(`PIR 인체감지 (${editorCounter})`, `PIR Motion Sensor (${editorCounter})`),
          vcc: { col, row },
          out: { col, row: row + 1 },
          gnd: { col, row: row + 2 },
          orientation: 0,
        };
      }
      if (type === 'buzzer') {
        return {
          id,
          type: 'buzzer',
          label: t(`피에조 부저 (${editorCounter})`, `Piezo Buzzer (${editorCounter})`),
          pos: { col, row },
          neg: { col, row: row + 2 },
          orientation: 0,
        };
      }
      if (type === 'obstacle') {
        return {
          id,
          type: 'obstacle',
          label: t(`장애물 감지 센서 (${editorCounter})`, `IR Obstacle Sensor (${editorCounter})`),
          vcc: { col, row },
          out: { col, row: row + 1 },
          gnd: { col, row: row + 2 },
          orientation: 0,
        };
      }
      if (type === 'rgb_led') {
        return {
          id,
          type: 'rgb_led',
          label: `RGB LED (${editorCounter})`,
          r: { col, row },
          common: { col, row: row + 1 },
          g: { col, row: row + 2 },
          b: { col, row: row + 3 },
          orientation: 0,
        };
      }
      if (type === 'relay') {
        return {
          id,
          type: 'relay',
          label: t(`5V 2채널 릴레이 (${editorCounter})`, `5V 2-Ch Relay (${editorCounter})`),
          vcc: { col, row },
          in1: { col, row: row + 1 },
          in2: { col, row: row + 2 },
          gnd: { col, row: row + 3 },
          orientation: 0,
        };
      }
      return {
        id,
        type: 'oled',
        label: `0.96" OLED (${editorCounter})`,
        gnd: { col, row },
        vcc: { col, row: row + 1 },
        scl: { col, row: row + 2 },
        sda: { col, row: row + 3 },
        orientation: 0,
      };
    };

    const candidateCols: readonly BreadboardMainCol[] =
      type === 'button'
        ? ['E']
        : type === 'led'
          ? ['G', 'D', 'H', 'C', 'E', 'F', 'B', 'I', 'A', 'J']
          : ['G', 'C', 'H', 'D', 'B', 'I', 'E', 'F', 'A', 'J'];
    const maxRow =
      type === 'resistor' || type === 'potentiometer'
        ? BREADBOARD_ROWS - 4
        : type === 'oled' || type === 'rgb_led' || type === 'relay'
          ? BREADBOARD_ROWS - 3
          : BREADBOARD_ROWS - 2;

    // Prefer clean open rows in the middle/lower-middle first, then full scan
    const rowOrder: number[] = [];
    for (let r = 4; r <= maxRow; r += 2) rowOrder.push(r);
    for (let r = 1; r <= maxRow; r++) {
      if (!rowOrder.includes(r)) rowOrder.push(r);
    }

    for (const col of candidateCols) {
      for (const r of rowOrder) {
        const candidate = makeAt(r, col);
        if (validatePlacement(candidate, components).valid) {
          return candidate;
        }
      }
    }
    return makeAt(3, candidateCols[0]);
  }

  function startPlaceSession(type: ComponentType, initialHole?: BreadboardHole): void {
    closePinQuickMenu();
    clearSession();
    if (currentMode !== 'editor') {
      currentMode = 'editor';
      controls.setMode('editor');
      sceneManager?.setAppMode('editor');
    }
    let draft = createDraftComponent(type);
    let outOfBounds = false;
    if (initialHole && isMainCol(initialHole.col)) {
      const clamped = clampAnchorForComponent(draft, initialHole.row, initialHole.col);
      const res = translateComponentToAnchor(draft, clamped.row, clamped.col);
      draft = res.component;
      outOfBounds = res.outOfBounds;
    }
    activeSession = {
      kind: 'place',
      componentType: type,
      draft,
      outOfBounds,
      manualAim: Boolean(initialHole),
    };
    syncSessionToSceneAndDock();
    syncDragMoveEnabled();
  }

  function startMoveSession(comp: CircuitComponent): void {
    clearSession();
    activeSession = {
      kind: 'move',
      sourceId: comp.id,
      original: structuredClone(comp),
      draft: structuredClone(comp),
      outOfBounds: false,
    };
    syncSessionToSceneAndDock();
    syncDragMoveEnabled();
  }

  function startEditWireSession(wire: WireDef, activeEnd: 'from' | 'to' = 'to'): void {
    clearSession();
    activeSession = {
      kind: 'edit-wire',
      sourceId: wire.id,
      original: structuredClone(wire),
      draft: structuredClone(wire),
      activeEnd,
      pickingEnd: null,
    };
    syncWireEditToSceneAndDock();
    syncDragMoveEnabled();
  }

  function syncSessionToSceneAndDock(): void {
    if (!activeSession || (activeSession.kind !== 'place' && activeSession.kind !== 'move')) {
      return;
    }

    const ignoreId = activeSession.kind === 'move' ? activeSession.sourceId : undefined;
    const check = validatePlacement(
      activeSession.draft,
      components,
      ignoreId,
      activeSession.outOfBounds
    );
    const anchor = getComponentAnchor(activeSession.draft);
    const summary = formatComponentCoords(activeSession.draft);
    const angleLabel = formatOrientationLabel(activeSession.draft);

    const preview: ComponentPreviewState = {
      component: activeSession.draft,
      valid: check.valid,
      sourceComponentId: ignoreId,
      label: `${summary} · ${angleLabel}`,
    };
    sceneManager?.setComponentPreview(preview);

    const dockState: DockTrayState =
      activeSession.kind === 'place'
        ? {
            kind: 'place',
            componentType: activeSession.componentType,
            preview: activeSession.draft,
            anchorRow: anchor.row,
            anchorCol: anchor.col,
            angleLabel,
            valid: check.valid,
            reason: check.reason,
            summary,
          }
        : {
            kind: 'move',
            sourceId: activeSession.sourceId,
            preview: activeSession.draft,
            anchorRow: anchor.row,
            anchorCol: anchor.col,
            angleLabel,
            valid: check.valid,
            changed: !sameComponentGeometry(activeSession.original, activeSession.draft),
            reason: check.reason,
            summary,
          };
    controls.setDockTray(dockState);
  }

  function syncWireEditToSceneAndDock(): void {
    if (activeSession?.kind !== 'edit-wire') return;
    const valid = !sameEndpoint(activeSession.draft.from, activeSession.draft.to);
    const changed = !sameWireDef(activeSession.original, activeSession.draft);

    const wirePreview: WirePreviewState = {
      wire: activeSession.draft,
      valid,
      sourceWireId: activeSession.sourceId,
      label: valid
        ? `${formatEndpointLabelLoc(activeSession.draft.from)} → ${formatEndpointLabelLoc(activeSession.draft.to)}`
        : t('시작점과 도착점이 같아요', 'Start and end points are identical'),
    };
    sceneManager?.setWirePreview(wirePreview);
    sceneManager?.setActiveWireEnd({
      wireId: activeSession.sourceId,
      end: activeSession.activeEnd,
    });

    controls.setDockTray({
      kind: 'edit-wire',
      sourceId: activeSession.sourceId,
      draft: structuredClone(activeSession.draft),
      valid,
      changed,
      reason: valid ? undefined : t('시작점과 도착점을 서로 다른 지점으로 골라 주세요', 'Choose different start and end points'),
      activeEnd: activeSession.activeEnd,
      pickingEnd: activeSession.pickingEnd,
    });
  }

  function commitActiveSession(): void {
    if (!activeSession || (activeSession.kind !== 'place' && activeSession.kind !== 'move')) {
      return;
    }
    const ignoreId = activeSession.kind === 'move' ? activeSession.sourceId : undefined;
    const check = validatePlacement(
      activeSession.draft,
      components,
      ignoreId,
      activeSession.outOfBounds
    );
    if (!check.valid) return;

    if (activeSession.kind === 'move' && sameComponentGeometry(activeSession.original, activeSession.draft)) {
      clearSession();
      return;
    }

    pushHistoryBeforeChange();
    const committed = structuredClone(activeSession.draft);

    const wasPlace = activeSession.kind === 'place';
    if (wasPlace) {
      editorCounter++;
      components.push(committed);
      if (committed.type === 'button') buttonPressed[committed.id] = false;
      if (committed.type === 'potentiometer') potAngle[committed.id] = 0.5;
    } else {
      components = components.map((c) => (c.id === committed.id ? committed : c));
    }

    const target: InspectTarget = {
      kind: 'component',
      componentId: committed.id,
      componentType: committed.type,
    };
    selectedComponentId = committed.id;
    selectedWireId = null;
    clearSession();

    syncCircuitAfterEdit();
    sceneManager?.setSelectedTarget(target);
    controls.setSelectedTarget(target);
    inspector.setSelectedTarget(target);
    if (wasPlace) {
      controls.showActionToast(t(`${committed.label} 배치됨`, `Placed ${committed.label}`));
    }
  }

  function commitWireEditSession(): void {
    if (activeSession?.kind !== 'edit-wire') return;
    if (sameEndpoint(activeSession.draft.from, activeSession.draft.to)) return;
    if (sameWireDef(activeSession.original, activeSession.draft)) {
      clearSession();
      return;
    }

    pushHistoryBeforeChange();
    const committed = structuredClone(activeSession.draft);
    if (committed.id.startsWith('wire_u')) {
      committed.label = `${formatEndpointLabelLoc(committed.from)} ↔ ${formatEndpointLabelLoc(committed.to)}`;
    }
    wires = wires.map((w) => (w.id === committed.id ? committed : w));

    const target: InspectTarget = { kind: 'wire', wireId: committed.id };
    selectedComponentId = null;
    selectedWireId = committed.id;
    clearSession();

    syncCircuitAfterEdit();
    sceneManager?.setSelectedTarget(target);
    controls.setSelectedTarget(target);
    inspector.setSelectedTarget(target);
  }

  // ==========================================================================
  // Helper Functions
  // ==========================================================================

  function resolve3DHoverInfo(target: InspectTarget): Hover3DInfo | null {
    const isPickingEndpoint =
      wirePickActive || (activeSession?.kind === 'edit-wire' && activeSession.pickingEnd !== null);

    if (target.kind === 'esp32-pin') {
      const info = pinMap.get(target.pinId);
      if (!info) return null;
      return {
        title: info.gpio !== null ? `${info.label} (GPIO ${info.gpio})` : info.label,
        memo: info.shortMemo,
        cta: isPickingEndpoint
          ? t('클릭해서 이 핀으로 점퍼선 연결', 'Click to connect wire to this pin')
          : currentMode === 'editor' && !activeSession
            ? t('클릭: 꽂기·선 연결 · 우클릭: 기능 해설', 'Click: wire · Right-click: inspector')
            : t('우클릭해서 핀 기능 해설 보기', 'Right-click to inspect pin'),
      };
    }

    if (target.kind === 'esp32-part') {
      const info = partMap.get(target.partId);
      if (!info) return null;
      return {
        title: info.name,
        memo: info.shortTip,
        cta: t('우클릭해서 보드 부품 해설 보기', 'Right-click to inspect board part'),
      };
    }

    if (target.kind === 'breadboard-hole') {
      const conn = target.connectedHoles;
      const memo =
        conn.length > 8
          ? t(
              `${target.hole.col} 세로 레일 1~30번 구멍 전체가 속에서 한 줄로 연결되어 있어요.`,
              `All 30 holes in the ${target.hole.col} vertical rail are linked internally.`
            )
          : t(
              `${conn.map((h) => holeKey(h)).join('·')} 구멍 5개가 속에서 쇠로 연결되어 있어요.`,
              `These 5 holes (${conn.map((h) => holeKey(h)).join('·')}) share one internal metal clip.`
            );
      return {
        title: formatHoleLabelLoc(target.hole),
        memo,
        cta:
          activeSession?.kind === 'place'
            ? t('클릭해서 이 위치에 미리보기 맞추기', 'Click to place component here')
            : isPickingEndpoint
              ? t('클릭해서 이 구멍으로 점퍼선 연결', 'Click to connect wire to this hole')
              : currentMode === 'editor' && !activeSession
                ? t('클릭: 꽂기·선 연결 · 우클릭: 원리 해설', 'Click: place/wire · Right-click: inspect')
                : t('우클릭해서 브레드보드 원리 보기', 'Right-click to inspect breadboard'),
      };
    }

    if (target.kind === 'breadboard-region') {
      const guide = compGuideMap.get(target.guideId);
      if (!guide) return null;
      return {
        title: guide.name,
        memo: guide.shortTip,
      };
    }

    if (target.kind === 'component') {
      const comp = components.find((c) => c.id === target.componentId);
      let guideId: ComponentGuideId = target.componentType;
      if (target.componentType === 'led' && target.subPart === 'anode') guideId = 'led_anode';
      if (target.componentType === 'led' && target.subPart === 'cathode') guideId = 'led_cathode';
      const guide = compGuideMap.get(guideId);

      let cta =
        currentMode === 'editor'
          ? t('클릭: 위치·회전 편집 · 우클릭: 기능 해설', 'Click: move/rotate · Right-click: inspect')
          : t('우클릭해서 부품 기능 해설 보기', 'Right-click to inspect part');
      if (currentMode !== 'editor' && activeSession?.kind !== 'move') {
        if (target.componentType === 'button') cta = t('꾹 눌러서 작동 · 우클릭: 기능 해설', 'Hold to press · Right-click: inspect');
        else if (target.componentType === 'potentiometer' && target.subPart === 'knob') {
          cta = t('드래그해서 돌리기 · 우클릭: 기능 해설', 'Drag to turn · Right-click: inspect');
        }
      }

      return {
        title: comp ? comp.label : guide?.name ?? target.componentType,
        memo: guide?.shortTip ?? '',
        cta,
      };
    }

    if (target.kind === 'wire') {
      const wire = wires.find((w) => w.id === target.wireId);
      return {
        title: wire ? wire.label : t('점퍼선', 'Jumper Wire'),
        memo: wire
          ? `${formatEndpointLabelLoc(wire.from)} → ${formatEndpointLabelLoc(wire.to)}`
          : t('전기 신호를 이어 주는 점퍼선이에요.', 'Jumper wire carrying electrical signals.'),
        cta:
          currentMode === 'editor'
            ? t('클릭: 연결·색상 편집 · 우클릭: 기능 해설', 'Click: edit wire · Right-click: inspect')
            : t('우클릭해서 점퍼선 해설 보기', 'Right-click to inspect wire'),
      };
    }

    return null;
  }

  function startCircuitChallenge(challenge: CircuitChallenge): void {
    stopAutoPlay();
    clearSession();
    if (!preChallengeSnapshot) {
      preChallengeSnapshot = {
        components: structuredClone(components),
        wires: structuredClone(wires),
        mode: currentMode,
      };
    }
    activeCircuitChallenge = challenge;
    undoStack = [];
    redoStack = [];
    syncUndoRedoUI();

    components = structuredClone(challenge.starterComponents);
    wires = structuredClone(challenge.starterWires);
    ensureControlStateMaps();
    selectedComponentId = null;
    selectedWireId = null;

    currentMode = 'editor';
    controls.setMode('editor');
    sceneManager?.setAppMode('editor');
    syncDragMoveEnabled();

    inspector.setChallengeActive(true);
    inspector.setActiveTab('challenge');
    challengePanel.setActiveCircuitChallenge(challenge.id);
    controls.setActiveChallengeBar({
      title: challenge.title,
      tag: challenge.tag,
    });

    sceneManager?.setSelectedTarget(null);
    controls.setSelectedTarget(null);
    controls.setActiveCamera('overview');
    sceneManager?.setCameraPreset('overview');
    syncCircuitAfterEdit();
  }

  function runCircuitChallengeGrading(challenge: CircuitChallenge): CircuitGradeResult {
    const result = gradeCircuitChallenge(challenge, components, wires);
    controls.setActiveChallengeBar({
      title: challenge.title,
      tag: challenge.tag,
      passed: result.passed,
      statusText: result.passed ? t('✓ 통과!', '✓ Passed!') : t('다시 확인', 'Try Again'),
    });
    return result;
  }

  function applyCircuitChallengeSolution(challenge: CircuitChallenge): void {
    pushHistoryBeforeChange();
    clearSession();
    selectedComponentId = null;
    selectedWireId = null;
    components = structuredClone(challenge.solutionComponents);
    wires = structuredClone(challenge.solutionWires);
    ensureControlStateMaps();
    sceneManager?.setSelectedTarget(null);
    controls.setSelectedTarget(null);
    syncCircuitAfterEdit();
    const res = runCircuitChallengeGrading(challenge);
    challengePanel.recordCircuitGradeResult(challenge, res);
  }

  function exitCircuitChallenge(): void {
    if (!activeCircuitChallenge) return;
    clearSession();
    const restore = preChallengeSnapshot;
    activeCircuitChallenge = null;
    preChallengeSnapshot = null;

    undoStack = [];
    redoStack = [];
    syncUndoRedoUI();

    components = structuredClone(restore ? restore.components : currentPreset.components);
    wires = structuredClone(restore ? restore.wires : currentPreset.wires);
    ensureControlStateMaps();
    selectedComponentId = null;
    selectedWireId = null;

    const nextMode = restore ? restore.mode : 'learn';
    currentMode = nextMode;
    controls.setMode(nextMode);
    sceneManager?.setAppMode(nextMode);
    syncDragMoveEnabled();

    inspector.setChallengeActive(false);
    challengePanel.setActiveCircuitChallenge(null);
    controls.setActiveChallengeBar(null);
    sceneManager?.setSelectedTarget(null);
    controls.setSelectedTarget(null);
    syncCircuitAfterEdit();
  }

  function loadPreset(preset: CircuitPreset): void {
    stopAutoPlay();
    clearSession();
    activeCircuitChallenge = null;
    preChallengeSnapshot = null;
    inspector.setChallengeActive(false);
    controls.setActiveChallengeBar(null);
    undoStack = [];
    redoStack = [];
    syncUndoRedoUI();
    selectedComponentId = null;
    selectedWireId = null;
    currentPreset = preset;
    components = structuredClone(preset.components);
    wires = structuredClone(preset.wires);
    currentStepIndex = 0;
    simStartTime = performance.now();

    for (const k of Object.keys(buttonPressed)) delete buttonPressed[k];
    for (const k of Object.keys(potAngle)) delete potAngle[k];
    potAngle.default = 0.5;
    floatingProbe = 'floating';
    ambientLight = 30;
    temperatureC = 24;
    humidityPct = 50;
    motionDetected = true;
    obstacleDetected = false;
    buttonLongPress = false;
    visionScenario = 'focus';
    controls.setFloatingProbeUI('floating');
    controls.setAmbientLightUI(ambientLight);
    controls.setTemperatureUI(temperatureC);
    controls.setMotionDetectedUI(motionDetected);
    controls.setObstacleDetectedUI(obstacleDetected);
    controls.setButtonLongPressUI(buttonLongPress);
    controls.setVisionScenarioUI(visionScenario);
    for (const c of components) {
      if (c.type === 'button') buttonPressed[c.id] = false;
      if (c.type === 'potentiometer') potAngle[c.id] = 0.5;
    }

    simSession.reset(preset.programMode);
    const defaultLabels =
      preset.id === '00_blink' ||
      preset.id === '01_led_always_on' ||
      preset.id === '02_led_output_blink';
    vizFlags.labels = defaultLabels;
    controls.setVizFlag('labels', defaultLabels);
    sceneManager?.setLabelsVisible(defaultLabels);

    sceneManager?.setSelectedTarget(null);
    controls.setSelectedTarget(null);
    sceneManager?.setCircuit(components, wires);

    inspector.closeFloatingExplain();
    inspector.setSelectedTarget(null);
    inspector.setCircuitContext(preset, components, wires, 0);
    challengePanel.setPreset(preset.id);
    controls.setCircuitState(preset, components, wires, 0);
    controls.setPotAngleUI(0.5);
    controls.updateStepDisplay(0, false);

    if (preset.steps.length > 0) {
      sceneManager?.setStepHighlight(preset.steps[0]);
      if (preset.steps[0].cameraPreset) {
        controls.setActiveCamera(preset.steps[0].cameraPreset);
      }
    } else {
      sceneManager?.setStepHighlight(null);
    }

    runSimulationStep();
  }

  function applyStep(idx: number): void {
    const total = currentPreset.steps.length;
    if (total === 0) return;
    currentStepIndex = Math.min(Math.max(0, idx), total - 1);
    const step = currentPreset.steps[currentStepIndex];

    clearSession();
    selectedComponentId = null;
    selectedWireId = null;
    sceneManager?.setSelectedTarget(null);
    controls.setSelectedTarget(null);
    inspector.setSelectedTarget(null);
    inspector.setStepIndex(currentStepIndex);
    controls.updateStepDisplay(currentStepIndex, autoPlayTimer !== null);
    sceneManager?.setStepHighlight(step);
    if (step.cameraPreset) {
      controls.setActiveCamera(step.cameraPreset);
    }
  }

  function startAutoPlay(): void {
    const total = currentPreset.steps.length;
    if (total <= 1) return;
    stopAutoPlay();
    autoPlayTimer = window.setInterval(() => {
      const next = (currentStepIndex + 1) % total;
      applyStep(next);
    }, 4500);
    controls.updateStepDisplay(currentStepIndex, true);
  }

  function stopAutoPlay(): void {
    if (autoPlayTimer !== null) {
      window.clearInterval(autoPlayTimer);
      autoPlayTimer = null;
      controls.updateStepDisplay(currentStepIndex, false);
    }
  }

  function setAllButtonsPressed(pressed: boolean): void {
    buttonPressed.default = pressed;
    for (const c of components) {
      if (c.type === 'button') {
        buttonPressed[c.id] = pressed;
      }
    }
    controls.setButtonPressedUI(pressed);
    runSimulationStep();
  }

  function setAllPotsAngle(angle: number): void {
    const clamped = Math.min(1, Math.max(0, angle));
    potAngle.default = clamped;
    for (const c of components) {
      if (c.type === 'potentiometer') {
        potAngle[c.id] = clamped;
      }
    }
    controls.setPotAngleUI(clamped);
    runSimulationStep();
  }

  function addEditorWire(from: Endpoint, to: Endpoint, color: WireColor): void {
    if (sameEndpoint(from, to)) return;
    pushHistoryBeforeChange();
    const id = `wire_u${editorCounter++}`;
    wires.push({
      id,
      from,
      to,
      color,
      label: `${formatEndpointLabelLoc(from)} ↔ ${formatEndpointLabelLoc(to)}`,
      description: t('자유 배선 편집기에서 직접 연결한 점퍼선이에요.', 'Jumper wire added in the Freeform Editor.'),
    });
    syncCircuitAfterEdit();
  }

  function syncCircuitAfterEdit(): void {
    sceneManager?.setCircuit(components, wires);
    sceneManager?.setStepHighlight(null);
    inspector.setCircuitContext(currentPreset, components, wires, currentStepIndex);
    controls.setCircuitState(currentPreset, components, wires, currentStepIndex);
    runSimulationStep();
  }

  function runSimulationStep(): void {
    const elapsedMs = performance.now() - simStartTime;
    const simState = simSession.step(components, wires, {
      buttonPressed,
      potAngle,
      elapsedMs,
      programMode: currentPreset.programMode,
      powerOn: true,
      floatingProbe,
      ambientLight,
      temperatureC,
      humidityPct,
      motionDetected,
      obstacleDetected,
      buttonLongPress,
      visionScenario,
    });
    sceneManager?.updateSimulation(simState, buttonPressed, potAngle);
    controls.updateSimulation(simState);
    inspector.updateSimulation(simState);
  }

  const preserved = consumeReloadPreserveState();
  if (preserved?.presetId) {
    const restoredPreset = getPresetById(preserved.presetId);
    if (restoredPreset) {
      currentPreset = restoredPreset;
    }
  }

  loadPreset(currentPreset);

  if (preserved?.mode === 'anatomy' || preserved?.mode === 'editor' || preserved?.mode === 'learn') {
    currentMode = preserved.mode;
    controls.setMode(currentMode);
    sceneManager.setAppMode(currentMode);
    syncDragMoveEnabled();
    if (currentMode === 'anatomy') {
      vizFlags.pinGrades = true;
      controls.setVizFlag('pinGrades', true);
      sceneManager.setPinSafetyMode(true);
      controls.setActiveCamera('esp32');
      sceneManager.setCameraPreset('esp32');
    }
  }
  if (
    preserved?.tab === 'guide' ||
    preserved?.tab === 'code' ||
    preserved?.tab === 'serial' ||
    preserved?.tab === 'challenge'
  ) {
    inspector.setActiveTab(preserved.tab);
  }

  window.setInterval(() => {
    runSimulationStep();
  }, 33);
}

bootstrap();
