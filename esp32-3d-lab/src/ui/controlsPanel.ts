import type {
  AppMode,
  BreadboardCol,
  BreadboardMainCol,
  CameraPresetId,
  CircuitComponent,
  CircuitPreset,
  ComponentType,
  Endpoint,
  Esp32PartId,
  Esp32PartInfo,
  Esp32PinId,
  Esp32PinInfo,
  FloatingProbeMode,
  GlossaryCategory,
  GlossaryEntry,
  InspectTarget,
  PinSafetyTier,
  PresetCategory,
  SimulationState,
  ThemeMode,
  VisionScenario,
  WireColor,
  WireDef,
} from '../types/circuit';
import type { PresetProgressStats } from '../types/challenge';
import { holeKey } from '../types/circuit';
import { getLang, t, type Lang } from '../i18n/lang';
import { type GlossaryVisualAsset } from './tooltipManager';

function formatEndpointLabelLoc(ep: Endpoint): string {
  if (ep.kind === 'esp32') {
    if (ep.pin === 'GND1') return t('ESP32 GND (왼쪽)', 'ESP32 GND (Left)');
    if (ep.pin === 'GND2') return t('ESP32 GND (오른쪽)', 'ESP32 GND (Right)');
    return `ESP32 ${ep.pin}`;
  }
  const h = ep.hole;
  if (h.col === 'L+') return t(`왼쪽 (+) 빨간 레일 ${h.row}번`, `Left (+) Red Rail #${h.row}`);
  if (h.col === 'L-') return t(`왼쪽 (-) 파란 레일 ${h.row}번`, `Left (-) Blue Rail #${h.row}`);
  if (h.col === 'R+') return t(`오른쪽 (+) 빨간 레일 ${h.row}번`, `Right (+) Red Rail #${h.row}`);
  if (h.col === 'R-') return t(`오른쪽 (-) 파란 레일 ${h.row}번`, `Right (-) Blue Rail #${h.row}`);
  return t(`브레드보드 ${h.col}${h.row}`, `Breadboard ${h.col}${h.row}`);
}

export interface VizFlags {
  xray: boolean;
  currentFlow: boolean;
  pinGrades: boolean;
  labels: boolean;
}

export type DockTrayState =
  | {
      kind: 'place';
      componentType: ComponentType;
      preview: CircuitComponent;
      anchorRow: number;
      anchorCol: BreadboardMainCol;
      angleLabel: string;
      valid: boolean;
      reason?: string;
      summary: string;
    }
  | {
      kind: 'move';
      sourceId: string;
      preview: CircuitComponent;
      anchorRow: number;
      anchorCol: BreadboardMainCol;
      angleLabel: string;
      valid: boolean;
      changed: boolean;
      reason?: string;
      summary: string;
    }
  | {
      kind: 'wire';
    }
  | {
      kind: 'edit-wire';
      sourceId: string;
      draft: WireDef;
      valid: boolean;
      changed: boolean;
      reason?: string;
      activeEnd: 'from' | 'to';
      pickingEnd: 'from' | 'to' | null;
    }
  | null;

export interface ControlsCallbacks {
  onModeChange: (mode: AppMode) => void;
  onThemeChange: (resolvedTheme: ThemeMode) => void;
  onPresetSelect: (presetId: string) => void;
  onCameraPreset: (preset: CameraPresetId) => void;
  onVizToggle: (key: keyof VizFlags, value: boolean) => void;
  onHealthClick: () => void;
  onButtonPressChange: (pressed: boolean) => void;
  onPotAngleChange: (angle: number) => void;
  onFloatingProbeChange: (probe: FloatingProbeMode) => void;
  onAmbientLightChange: (light: number) => void;
  onTemperatureChange: (tempC: number) => void;
  onMotionDetectedChange: (detected: boolean) => void;
  onObstacleDetectedChange: (detected: boolean) => void;
  onButtonLongPressChange: (longPress: boolean) => void;
  onVisionScenarioChange: (scenario: VisionScenario) => void;
  onStepChange: (deltaOrIndex: number, absolute?: boolean) => void;
  onStepAutoPlayToggle: () => void;
  onAnatomySelectPart: (partId: Esp32PartId) => void;
  onAnatomySelectPin: (pinId: Esp32PinId) => void;

  // Floating Dock Component/Wire callbacks
  onStartPlaceComponent: (type: ComponentType) => void;
  onStartMoveSelected: () => void;
  onStartEditSelectedWire: () => void;
  onStartWireTray: () => void;
  onPreviewSetCoords: (row: number, col: BreadboardMainCol) => void;
  onPreviewNudge: (dRow: number, dCol: number) => void;
  onPreviewFlipRotate: () => void;
  onPreviewCommit: () => void;
  onPreviewCancel: () => void;

  // Existing wire edit tray callbacks (including active end + arrow nudge + Tab switch)
  onWireEditChange: (patch: { from?: Endpoint; to?: Endpoint; color?: WireColor }) => void;
  onWireEditSetActiveEnd: (end: 'from' | 'to') => void;
  onWireEditNudgeActiveEnd: (dRow: number, dCol: number) => void;
  onWireEditSwap: () => void;
  onWireEditTogglePickEnd: (end: 'from' | 'to') => void;
  onWireEditCommit: () => void;

  onEditorRemoveComponent: (componentId: string) => void;
  onEditorSelectComponent: (component: CircuitComponent) => void;
  onEditorToggleWirePick: (active: boolean) => void;
  onEditorAddWire: (from: Endpoint, to: Endpoint, color: WireColor) => void;
  onEditorRemoveWire: (wireId: string) => void;
  onEditorSelectWire: (wire: WireDef) => void;
  onEditorReset: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onExportJson: () => string;
  onImportJson: (raw: string) => { ok: boolean; error?: string };
  onChallengeBarGrade: () => void;
  onChallengeBarHint: () => void;
  onChallengeBarSolution: () => void;
  onChallengeBarExit: () => void;
  onSwitchLang: (next: Lang) => void;
}

// ============================================================================
// Crisp Linear SVG Icon Set (16px, stroke="currentColor", stroke-width="1.8")
// ============================================================================

const ICONS = {
  menu: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/></svg>',
  play: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.2 12.8 8l-8.3 4.8V3.2Z"/></svg>',
  cpu: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="4.5" width="7" height="7" rx="1"/><path d="M6.5 2v2.5M9.5 2v2.5M6.5 11.5V14M9.5 11.5V14M2 6.5h2.5M2 9.5h2.5M11.5 6.5H14M11.5 9.5H14"/></svg>',
  wrench: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.4 3.2a3.3 3.3 0 0 0-3.9 4.2l-3.6 3.6a1.2 1.2 0 1 0 1.7 1.7l3.6-3.6a3.3 3.3 0 0 0 4.2-3.9l-1.9 1.9-1.9-1.9 1.8-2Z"/></svg>',
  book: '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.5h4a2 2 0 0 1 2 2v8a1.5 1.5 0 0 0-1.5-1.5H2.5v-8.5Z"/><path d="M13.5 3.5h-4a2 2 0 0 0-2 2v8A1.5 1.5 0 0 1 9 12h4.5v-8.5Z"/></svg>',
  share: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M12.5 9.5v3a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3"/></svg>',
  moon: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M13.5 9.8A5.7 5.7 0 0 1 6.2 2.5a5.8 5.8 0 1 0 7.3 7.3Z"/></svg>',
  sun: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"/></svg>',
  eye: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 8s2.3-4 6.2-4 6.2 4 6.2 4-2.3 4-6.2 4-6.2-4-6.2-4Z"/><circle cx="8" cy="8" r="1.7"/></svg>',
  zap: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 1.8 3.5 8.8h4.2L7 14.2l5.5-7H8.3L9 1.8Z"/></svg>',
  palette: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><circle cx="6" cy="6.2" r=".8" fill="currentColor"/><circle cx="10" cy="6.2" r=".8" fill="currentColor"/><circle cx="5.8" cy="9.8" r=".8" fill="currentColor"/><circle cx="10" cy="9.8" r=".8" fill="currentColor"/></svg>',
  tag: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 8.2V3.5a1 1 0 0 1 1-1h4.7l5.3 5.3a1 1 0 0 1 0 1.4l-4.3 4.3a1 1 0 0 1-1.4 0L2.5 8.2Z"/><circle cx="5.7" cy="5.7" r=".8" fill="currentColor"/></svg>',
  led: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10V6.5a3 3 0 0 1 6 0V10H5Z"/><path d="M4 10h8M6.5 10v3.8M9.5 10v2.6"/></svg>',
  resistor: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 8h2l1-2.5 2 5 2-5 2 5 1-2.5h3"/></svg>',
  button: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="2"/><circle cx="8" cy="8" r="2.4"/></svg>',
  pot: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.2"/><path d="M8 8 11 5"/></svg>',
  ldr: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="3.4"/><path d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.7 3.7l1 1M11.3 11.3l1 1M12.3 3.7l-1 1M4.7 11.3l-1 1"/></svg>',
  dht11: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.2v7.2a2.4 2.4 0 1 0 2 0V2.2a1 1 0 0 0-2 0Z"/><path d="M12.5 5h1.5M12.5 8h1.5"/></svg>',
  pir: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="9.2" r="3.2"/><path d="M3.2 7.5a5.5 5.5 0 0 1 9.6 0M5.2 5.4a3.8 3.8 0 0 1 5.6 0"/></svg>',
  buzzer: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5h2.5L9 3.5v9l-3.5-3H3v-3Z"/><path d="M11.5 5.8a3.2 3.2 0 0 1 0 4.4M13.2 4a5.5 5.5 0 0 1 0 8"/></svg>',
  oled: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3.2" width="12" height="8.6" rx="1.6"/><path d="M5 7h6M5 9.2h3.5M6 13.5h4"/></svg>',
  obstacle: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="4.5" cy="5.5" r="2"/><circle cx="4.5" cy="10.5" r="2"/><path d="M8 6.5 11.5 8 8 9.5M13 3.5v9"/></svg>',
  rgb_led: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 9.8V6.2a3.5 3.5 0 0 1 7 0v3.6h-7Z"/><path d="M3.5 9.8h9M5 9.8v3.2M7 9.8v4M9 9.8v3.2M11 9.8v3.2"/></svg>',
  relay: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="5.2" height="10" rx="1"/><rect x="8.8" y="3" width="5.2" height="10" rx="1"/><path d="M4.6 6.2v3.6M11.4 6.2v3.6"/></svg>',
  camera: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 5.5A1.5 1.5 0 0 1 3.7 4h1.6l1-1.5h3.4l1 1.5h1.6a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H3.7a1.5 1.5 0 0 1-1.5-1.5v-6Z"/><circle cx="8" cy="8.5" r="2.2"/></svg>',
  wire: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="3" cy="12" r="1.5"/><circle cx="13" cy="4" r="1.5"/><path d="M4 11C5 5.5 11 10.5 12 5"/></svg>',
  rotate: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 8a5 5 0 1 1-1.5-3.6L13 6"/><path d="M13 2.8V6H9.8"/></svg>',
  check: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.2 3.3 3.3L13 4.8"/></svg>',
  close: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.2a1 1 0 0 0 1 .8h3.8a1 1 0 0 0 1-.8l.6-8.2"/></svg>',
  pin: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="2.2"/><path d="M8 2v2.2M8 11.8V14M2 8h2.2M11.8 8H14"/></svg>',
  swap: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.5h10l-2.5-2.5M13 10.5H3l2.5 2.5"/></svg>',
  reset: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.6L3 6"/><path d="M3 2.8V6h3.2"/></svg>',
  undo: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5H10a3.5 3.5 0 1 1 0 7H7.5"/><path d="M6.8 4 4.2 6.5 6.8 9"/></svg>',
  redo: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 6.5H6a3.5 3.5 0 1 0 0 7h2.5"/><path d="M9.2 4l2.6 2.5L9.2 9"/></svg>',
  move: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v12M2 8h12M6 4l2-2 2 2M6 12l2 2 2-2M4 6 2 8l2 2M12 6l2 2-2 2"/></svg>',
  lock: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7"/></svg>',
  ok: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.2 3.3 3.3L13 4.8"/></svg>',
  warn: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.4 14 13H2L8 2.4Z"/><path d="M8 6.5v3M8 11.4h.01"/></svg>',
  err: '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4"/></svg>',
} as const;

const WIRE_COLORS: ReadonlyArray<{ id: WireColor; hex: string; label: string }> = [
  { id: 'red', hex: '#D93829', label: t('빨강', 'Red') },
  { id: 'black', hex: '#2B3033', label: t('검정', 'Black') },
  { id: 'yellow', hex: '#E3B525', label: t('노랑', 'Yellow') },
  { id: 'green', hex: '#229954', label: t('초록', 'Green') },
  { id: 'blue', hex: '#2874A6', label: t('파랑', 'Blue') },
  { id: 'orange', hex: '#E67E22', label: t('주황', 'Orange') },
  { id: 'purple', hex: '#8E44AD', label: t('보라', 'Purple') },
  { id: 'white', hex: '#ECEFF1', label: t('흰색', 'White') },
];

const TIER_META: ReadonlyArray<{ id: PinSafetyTier; label: string; colorVar: string }> = [
  { id: 'safe', label: t('안전', 'Safe'), colorVar: 'var(--g-safe)' },
  { id: 'input_only', label: t('입력', 'Input'), colorVar: 'var(--g-input)' },
  { id: 'caution', label: t('주의', 'Caution'), colorVar: 'var(--g-caution)' },
  { id: 'power', label: t('전원', 'Power'), colorVar: 'var(--g-power)' },
  { id: 'gnd', label: 'GND', colorVar: 'var(--g-gnd)' },
  { id: 'ctrl', label: t('제어', 'Ctrl'), colorVar: 'var(--g-ctrl)' },
  { id: 'avoid', label: t('비권장', 'Avoid'), colorVar: 'var(--g-avoid)' },
];

const GLOSSARY_SECTIONS: ReadonlyArray<{
  id: GlossaryCategory;
  label: string;
  colorVar: string;
}> = [
  { id: 'power', label: t('전원·전기', 'Power & Electricity'), colorVar: 'var(--g-power)' },
  { id: 'pin', label: t('ESP32 핀', 'ESP32 Pins'), colorVar: 'var(--g-safe)' },
  { id: 'component', label: t('부품', 'Components'), colorVar: 'var(--g-caution)' },
  { id: 'breadboard', label: t('브레드보드', 'Breadboard'), colorVar: 'var(--g-ctrl)' },
  { id: 'code', label: t('아두이노 코드', 'Arduino Code'), colorVar: 'var(--g-input)' },
  { id: 'concept', label: t('기초 개념', 'Core Concepts'), colorVar: 'var(--accent)' },
];

const MAIN_COL_OPTIONS: readonly BreadboardMainCol[] = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J',
];

const ESP32_PIN_OPTIONS: readonly Esp32PinId[] = [
  '3V3', 'VIN', 'GND1', 'GND2', 'EN',
  'D2', 'D4', 'D5', 'D12', 'D13', 'D14', 'D15',
  'D18', 'D19', 'D21', 'D22', 'D23', 'D25', 'D26', 'D27',
  'D32', 'D33', 'D34', 'D35', 'VP', 'VN', 'TX0', 'RX0', 'TX2', 'RX2',
];

const COMP_TYPE_NAMES: Record<ComponentType, string> = {
  led: 'LED',
  resistor: t('저항', 'Resistor'),
  button: t('버튼', 'Button'),
  potentiometer: t('가변저항', 'Potentiometer'),
  ldr: t('조도센서', 'LDR Sensor'),
  dht11: 'DHT11',
  pir: t('PIR센서', 'PIR Sensor'),
  buzzer: t('부저', 'Buzzer'),
  oled: 'OLED',
  obstacle: t('장애물센서', 'Obstacle'),
  rgb_led: 'RGB LED',
  relay: t('2채널 릴레이', '2-Ch Relay'),
};

const COMP_TYPE_ICONS: Record<ComponentType, string> = {
  led: ICONS.led,
  resistor: ICONS.resistor,
  button: ICONS.button,
  potentiometer: ICONS.pot,
  ldr: ICONS.ldr,
  dht11: ICONS.dht11,
  pir: ICONS.pir,
  buzzer: ICONS.buzzer,
  oled: ICONS.oled,
  obstacle: ICONS.obstacle,
  rgb_led: ICONS.rgb_led,
  relay: ICONS.relay,
};

const THEME_STORAGE_KEY = 'color-scheme';

let supportsDisplayTransitionCache: boolean | undefined;
function canTransitionDisplay(): boolean {
  if (supportsDisplayTransitionCache !== undefined) return supportsDisplayTransitionCache;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransitionCache = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransitionCache;
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay());
}

function enhanceModalDialog(dialog: HTMLDialogElement): { closeAnimated: () => void } {
  const closeAnimated = async () => {
    if (!dialog.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((r) => window.setTimeout(r, 400)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  };

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (ev: PointerEvent): boolean => {
      const r = dialog.getBoundingClientRect();
      return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (ev) => {
      pressedOutside = isOutside(ev);
    });
    dialog.addEventListener('pointerup', (ev) => {
      if (pressedOutside && isOutside(ev)) {
        closeAnimated();
      }
      pressedOutside = false;
    });
  }

  dialog.addEventListener('cancel', (ev) => {
    if (!supportsTopLayerExit()) {
      ev.preventDefault();
      closeAnimated();
    }
  });

  dialog.addEventListener('close', () => {
    dialog.removeAttribute('data-closing');
    dialog.returnValue = '';
  });

  return { closeAnimated };
}

function serializeEndpointValue(ep: Endpoint): string {
  if (ep.kind === 'esp32') return `esp32:${ep.pin}`;
  return `bb:${ep.hole.col}:${ep.hole.row}`;
}

function formatShortEndpoint(ep: Endpoint): string {
  if (ep.kind === 'esp32') {
    if (ep.pin === 'GND1') return 'GND(L)';
    if (ep.pin === 'GND2') return 'GND(R)';
    return ep.pin;
  }
  return holeKey(ep.hole);
}

function formatShortHealthBadge(sim: SimulationState): string {
  if (sim.health === 'ok') {
    return t('정상', 'OK');
  }
  const first = sim.diagnostics.find((d) => d.severity === sim.health);
  const id = first?.id ?? '';
  if (id.includes('short')) return t('합선 위험', 'Short Circuit');
  if (id.includes('overcurrent') || id.includes('no_resistor')) return t('과전류 주의', 'Overcurrent');
  if (id.includes('pir') && id.includes('5v')) return t('PIR VIN(5V) 필요', 'PIR Needs VIN (5V)');
  if (id.includes('relay') && id.includes('5v')) return t('릴레이 VIN(5V) 필요', 'Relay Needs VIN (5V)');
  if (id.includes('oled')) return t('OLED 배선 확인', 'Check OLED Wiring');
  if (id.includes('floating')) return t('플로팅 흔들림', 'Floating Pin');
  if (id.includes('pulldown')) return t('3V3 연결 필요', 'Needs 3V3');
  if (id.includes('same_strip')) return t('같은 가로줄', 'Same Row Strip');
  if (id.includes('reversed')) return t('LED 역방향', 'LED Reversed');
  if (id.includes('gnd')) return t('GND 누락', 'Missing GND');
  if (id.includes('button')) return t('버튼 배선 확인', 'Check Button');
  return sim.health === 'error' ? t('위험', 'Error') : t('확인 필요', 'Warning');
}

function stripGlossaryMarkup(s: string): string {
  return s
    .replace(/\[\[([a-z0-9_]+)\|([^\]]+)\]\]/gi, '$2')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1');
}

function mountVisualContent(container: HTMLElement, visual: GlossaryVisualAsset): void {
  container.replaceChildren();
  if (visual.kind === 'image' && visual.src) {
    const img = document.createElement('img');
    img.src = visual.src;
    img.alt = visual.alt;
    img.decoding = 'async';
    container.appendChild(img);
  } else if (visual.kind === 'svg' && visual.svg) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(visual.svg, 'image/svg+xml');
    const svgEl = doc.documentElement;
    if (svgEl && svgEl.tagName.toLowerCase() === 'svg') {
      const imported = document.importNode(svgEl, true);
      imported.setAttribute('role', 'img');
      imported.setAttribute('aria-label', visual.alt);
      container.appendChild(imported);
    }
  }
}

export class ControlsPanel {
  private readonly callbacks: ControlsCallbacks;
  private readonly presets: readonly CircuitPreset[];
  private readonly orderedGlossary: readonly GlossaryEntry[];
  private readonly glossaryVisuals: Record<string, GlossaryVisualAsset>;
  private readonly esp32Pins: readonly Esp32PinInfo[];
  private readonly esp32Parts: readonly Esp32PartInfo[];

  // DOM slots
  public readonly headerEl: HTMLElement;
  public readonly sidebarEl: HTMLElement;
  public readonly stageEl: HTMLElement;
  public readonly canvasHostEl: HTMLDivElement;

  private readonly sidebarScrollEl: HTMLDivElement;
  private readonly modeButtons = new Map<AppMode, HTMLButtonElement>();
  private readonly cameraButtons = new Map<CameraPresetId, HTMLButtonElement>();
  private readonly vizButtons = new Map<keyof VizFlags, HTMLButtonElement>();
  private readonly healthBannerEl: HTMLButtonElement;
  private readonly healthIconEl: HTMLSpanElement;
  private readonly healthTextEl: HTMLSpanElement;
  private readonly wirePickBannerEl: HTMLDivElement;
  private readonly wirePickTextEl: HTMLSpanElement;

  // Active 3D Challenge Action Bar over Stage
  private readonly challengeStageBarEl: HTMLDivElement;
  private readonly challengeStageTagEl: HTMLSpanElement;
  private readonly challengeStageTitleEl: HTMLSpanElement;
  private readonly challengeStageStatusEl: HTMLSpanElement;

  // Central Bottom Floating Dock
  private readonly dockWrapEl: HTMLDivElement;
  private readonly dockTrayEl: HTMLDivElement;
  private readonly dockSensorPaletteEl: HTMLDivElement;
  private readonly dockBarEl: HTMLDivElement;
  private dockTrayState: DockTrayState = null;
  private sensorPaletteOpen = false;

  // 3-Second Action Toast over 3D Stage
  private readonly toastEl: HTMLDivElement;
  private readonly toastTextEl: HTMLSpanElement;
  private readonly toastUndoBtn: HTMLButtonElement;
  private toastTimer: number | null = null;

  // Sidebar Course Map state (collapsible sections & per-preset challenge progress)
  private readonly collapsedSections = new Set<PresetCategory>(['sensor', 'ai', 'mistake']);
  private presetProgress: Record<string, PresetProgressStats> = {};

  // Interactive control bar refs inside Floating Dock
  private pressBtnEl: HTMLButtonElement | null = null;
  private latchBtnEl: HTMLButtonElement | null = null;
  private potSliderEl: HTMLInputElement | null = null;
  private potReadoutEl: HTMLSpanElement | null = null;
  private stepCountEl: HTMLSpanElement | null = null;
  private stepAutoBtnEl: HTMLButtonElement | null = null;
  private undoBtnEl: HTMLButtonElement | null = null;
  private redoBtnEl: HTMLButtonElement | null = null;
  private probeButtons = new Map<FloatingProbeMode, HTMLButtonElement>();
  private probeReadoutEl: HTMLSpanElement | null = null;
  private floatingProbe: FloatingProbeMode = 'floating';
  private canUndo = false;
  private canRedo = false;

  // DeskMind AI environment / vision dock controls
  private aiLightSliderEl: HTMLInputElement | null = null;
  private aiLightValEl: HTMLSpanElement | null = null;
  private aiTempSliderEl: HTMLInputElement | null = null;
  private aiTempValEl: HTMLSpanElement | null = null;
  private aiPirBtnEl: HTMLButtonElement | null = null;
  private aiObstacleBtnEl: HTMLButtonElement | null = null;
  private aiLongPressBtnEl: HTMLButtonElement | null = null;
  private aiVisionSelectEl: HTMLSelectElement | null = null;
  private ambientLight = 30;
  private temperatureC = 24;
  private motionDetected = true;
  private obstacleDetected = false;
  private buttonLongPress = false;
  private visionScenario: VisionScenario = 'focus';

  // In-place component tray DOM refs so typing row/col never loses focus
  private trayRowInputEl: HTMLInputElement | null = null;
  private trayColSelectEl: HTMLSelectElement | null = null;
  private trayValidityEl: HTMLSpanElement | null = null;
  private trayAngleEl: HTMLSpanElement | null = null;
  private trayCommitBtnEl: HTMLButtonElement | null = null;
  private renderedTrayKindKey = '';

  // Booklet Glossary Modal & Lightbox Dialog
  private readonly glossaryDialog: HTMLDialogElement;
  private readonly glossarySearchInput: HTMLInputElement;
  private readonly bookBookmarksEl: HTMLDivElement;
  private readonly bookSpreadStageEl: HTMLDivElement;
  private readonly bookPrevBtn: HTMLButtonElement;
  private readonly bookNextBtn: HTMLButtonElement;
  private readonly bookPageCounterEl: HTMLSpanElement;
  private glossaryFiltered: GlossaryEntry[] = [];
  private bookPageIndex = 0;
  private glossaryHighlightedId: string | null = null;
  private pinnedBookmarkSection: GlossaryCategory | null = null;

  private readonly lightboxDialog: HTMLDialogElement;
  private readonly lightboxTitleEl: HTMLHeadingElement;
  private readonly lightboxStageEl: HTMLDivElement;
  private readonly lightboxCaptionEl: HTMLParagraphElement;
  private readonly lightboxAnalogyEl: HTMLParagraphElement;

  // JSON Dialog
  private readonly jsonDialog: HTMLDialogElement;
  private readonly jsonTextarea: HTMLTextAreaElement;
  private readonly jsonFeedbackEl: HTMLParagraphElement;

  // UI state
  private currentMode: AppMode = 'learn';
  private activePresetId = '';
  private currentPreset: CircuitPreset | null = null;
  private currentComponents: CircuitComponent[] = [];
  private currentWires: WireDef[] = [];
  private currentStepIndex = 0;
  private isAutoPlaying = false;
  private buttonLatched = false;
  private potAngle = 0.5;
  private activeTierFilter: PinSafetyTier | 'all' = 'all';
  private selectedWireColor: WireColor = 'yellow';
  private wirePickActive = false;
  private sidebarCollapsed = false;
  private selectedEntityKey: string | null = null;
  private selectedComponentId: string | null = null;
  private selectedWireId: string | null = null;

  private readonly darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  constructor(
    mainGridEl: HTMLElement,
    options: {
      presets: readonly CircuitPreset[];
      glossary: readonly GlossaryEntry[];
      glossaryVisuals?: Record<string, GlossaryVisualAsset>;
      esp32Pins: readonly Esp32PinInfo[];
      esp32Parts: readonly Esp32PartInfo[];
      initialViz: VizFlags;
    },
    callbacks: ControlsCallbacks
  ) {
    this.presets = options.presets;
    const catRank = new Map<GlossaryCategory, number>(
      GLOSSARY_SECTIONS.map((s, idx) => [s.id, idx])
    );
    this.orderedGlossary = [...options.glossary].sort(
      (a, b) => (catRank.get(a.category) ?? 99) - (catRank.get(b.category) ?? 99)
    );
    this.glossaryFiltered = [...this.orderedGlossary];
    this.glossaryVisuals = options.glossaryVisuals ?? {};
    this.esp32Pins = options.esp32Pins;
    this.esp32Parts = options.esp32Parts;
    this.callbacks = callbacks;

    // 1. Header
    this.headerEl = this.buildHeader(mainGridEl);

    // 2. Left Sidebar
    this.sidebarEl = document.createElement('aside');
    this.sidebarEl.className = 'lab-sidebar';
    this.sidebarEl.setAttribute('aria-label', t('회로 목록', 'Circuit list'));
    this.sidebarScrollEl = document.createElement('div');
    this.sidebarScrollEl.className = 'sidebar-scroll scroll-pane';
    this.sidebarEl.append(this.sidebarScrollEl);

    // 3. Center 3D Stage & Single-Row Top HUD
    this.stageEl = document.createElement('section');
    this.stageEl.className = 'lab-stage';
    this.stageEl.setAttribute('aria-label', t('3D ESP32 회로 작업대', '3D ESP32 circuit workbench'));

    this.canvasHostEl = document.createElement('div');
    this.canvasHostEl.className = 'stage-canvas-host';
    this.stageEl.appendChild(this.canvasHostEl);

    const hudTop = document.createElement('div');
    hudTop.className = 'hud-top';

    const hudTopLeft = document.createElement('div');
    hudTopLeft.className = 'hud-top-left';

    // Compact Camera Presets
    const camSeg = document.createElement('div');
    camSeg.className = 'seg hud-surface';
    camSeg.setAttribute('role', 'group');
    camSeg.setAttribute('aria-label', t('카메라 시점', 'Camera views'));
    const camDefs: Array<{ id: CameraPresetId; label: string }> = [
      { id: 'overview', label: t('전체', 'All') },
      { id: 'esp32', label: 'ESP32' },
      { id: 'breadboard', label: t('보드', 'Board') },
      { id: 'top', label: t('평면', 'Top') },
    ];
    for (const cam of camDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';
      btn.textContent = cam.label;
      btn.setAttribute('aria-pressed', cam.id === 'overview' ? 'true' : 'false');
      btn.addEventListener('click', () => {
        this.setActiveCamera(cam.id);
        this.callbacks.onCameraPreset(cam.id);
      });
      camSeg.appendChild(btn);
      this.cameraButtons.set(cam.id, btn);
    }

    // 4 Crisp Icon Toggles right next to Camera Presets (single row!)
    const vizGroup = document.createElement('div');
    vizGroup.className = 'viz-icon-group';
    vizGroup.setAttribute('role', 'group');
    vizGroup.setAttribute('aria-label', t('3D 시각화 옵션', '3D visualization options'));
    const vizDefs: Array<{ key: keyof VizFlags; icon: string; label: string; tip: string }> = [
      { key: 'xray', icon: ICONS.eye, label: 'X-ray', tip: t('브레드보드 내부 금속판 투시', 'X-ray view of internal breadboard strips') },
      { key: 'currentFlow', icon: ICONS.zap, label: t('전류', 'Flow'), tip: t('전류 흐름 입자 애니메이션', 'Animate electrical current flow') },
      { key: 'pinGrades', icon: ICONS.palette, label: t('핀색', 'Pins'), tip: t('ESP32 핀 안전등급 색상 표시', 'Show ESP32 pin safety colors') },
      { key: 'labels', icon: ICONS.tag, label: t('라벨', 'Labels'), tip: t('3D 부품·핀 이름표 표시', 'Show 3D part & pin labels') },
    ];
    for (const v of vizDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'viz-icon-btn';
      btn.title = v.tip;
      btn.setAttribute('aria-label', v.tip);
      const pressed = options.initialViz[v.key];
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      btn.innerHTML = `${v.icon}<span>${v.label}</span>`;
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', next ? 'true' : 'false');
        this.callbacks.onVizToggle(v.key, next);
      });
      vizGroup.appendChild(btn);
      this.vizButtons.set(v.key, btn);
    }

    hudTopLeft.append(camSeg, vizGroup);

    // Compact Health Status Pill (top-right, hover shows full summary, click opens diagnostics)
    this.healthBannerEl = document.createElement('button');
    this.healthBannerEl.type = 'button';
    this.healthBannerEl.className = 'health-banner';
    this.healthBannerEl.dataset.health = 'ok';
    this.healthBannerEl.title = t('클릭해 회로 안전 진단 보기', 'Click to view circuit safety diagnostics');
    this.healthIconEl = document.createElement('span');
    this.healthIconEl.innerHTML = ICONS.ok;
    this.healthTextEl = document.createElement('span');
    this.healthTextEl.className = 'health-text tabular';
    this.healthTextEl.textContent = t('정상', 'OK');
    this.healthBannerEl.append(this.healthIconEl, this.healthTextEl);
    this.healthBannerEl.addEventListener('click', () => this.callbacks.onHealthClick());

    hudTop.append(hudTopLeft, this.healthBannerEl);

    // Wire-picking banner (only shown during explicit 3D click pick)
    this.wirePickBannerEl = document.createElement('div');
    this.wirePickBannerEl.className = 'wire-pick-banner';
    this.wirePickBannerEl.hidden = true;
    this.wirePickTextEl = document.createElement('span');
    this.wirePickTextEl.textContent = t('핀 또는 구멍 클릭', 'Click a pin or hole');
    const cancelPickBtn = document.createElement('button');
    cancelPickBtn.type = 'button';
    cancelPickBtn.className = 'dock-icon-btn';
    cancelPickBtn.innerHTML = ICONS.close;
    cancelPickBtn.title = t('취소 (Esc)', 'Cancel (Esc)');
    cancelPickBtn.setAttribute('aria-label', t('3D 지점 선택 취소', 'Cancel 3D point picking'));
    cancelPickBtn.addEventListener('click', () => {
      this.setWirePickState(false);
      this.callbacks.onEditorToggleWirePick(false);
    });
    this.wirePickBannerEl.append(this.wirePickTextEl, cancelPickBtn);

    // Compact Active 3D Challenge Action Bar (shown only during 3D circuit-build / circuit-fix challenges)
    this.challengeStageBarEl = document.createElement('div');
    this.challengeStageBarEl.className = 'challenge-stage-bar';
    this.challengeStageBarEl.hidden = true;
    this.challengeStageBarEl.setAttribute('role', 'region');
    this.challengeStageBarEl.setAttribute('aria-label', t('진행 중인 3D 회로 과제', 'Active 3D circuit challenge'));

    this.challengeStageTagEl = document.createElement('span');
    this.challengeStageTagEl.className = 'challenge-stage-pill';
    this.challengeStageTagEl.textContent = t('과제 진행 중', 'Challenge Active');

    this.challengeStageTitleEl = document.createElement('span');
    this.challengeStageTitleEl.className = 'challenge-stage-title';

    this.challengeStageStatusEl = document.createElement('span');
    this.challengeStageStatusEl.className = 'challenge-stage-status';
    this.challengeStageStatusEl.hidden = true;

    const chGradeBtn = document.createElement('button');
    chGradeBtn.type = 'button';
    chGradeBtn.className = 'btn btn-primary btn-compact';
    chGradeBtn.textContent = t('자동 채점', 'Auto-Grade');
    chGradeBtn.addEventListener('click', () => this.callbacks.onChallengeBarGrade());

    const chHintBtn = document.createElement('button');
    chHintBtn.type = 'button';
    chHintBtn.className = 'btn btn-compact';
    chHintBtn.textContent = t('힌트', 'Hint');
    chHintBtn.addEventListener('click', () => this.callbacks.onChallengeBarHint());

    const chSolBtn = document.createElement('button');
    chSolBtn.type = 'button';
    chSolBtn.className = 'btn btn-compact';
    chSolBtn.textContent = t('모범 회로', 'Solution');
    chSolBtn.addEventListener('click', () => this.callbacks.onChallengeBarSolution());

    const chExitBtn = document.createElement('button');
    chExitBtn.type = 'button';
    chExitBtn.className = 'dock-icon-btn';
    chExitBtn.innerHTML = ICONS.close;
    chExitBtn.title = t('3D 과제 종료하고 원래 회로로 복귀', 'Exit 3D challenge and restore original circuit');
    chExitBtn.setAttribute('aria-label', t('3D 과제 종료', 'Exit 3D challenge'));
    chExitBtn.addEventListener('click', () => this.callbacks.onChallengeBarExit());

    this.challengeStageBarEl.append(
      this.challengeStageTagEl,
      this.challengeStageTitleEl,
      this.challengeStageStatusEl,
      chGradeBtn,
      chHintBtn,
      chSolBtn,
      chExitBtn
    );

    // Central Bottom Floating Dock
    this.dockWrapEl = document.createElement('div');
    this.dockWrapEl.className = 'floating-dock-wrap';

    this.dockTrayEl = document.createElement('div');
    this.dockTrayEl.className = 'dock-tray dock-tray-compact';
    this.dockTrayEl.hidden = true;

    this.dockSensorPaletteEl = document.createElement('div');
    this.dockSensorPaletteEl.className = 'dock-sensor-palette';
    this.dockSensorPaletteEl.hidden = true;
    this.dockSensorPaletteEl.setAttribute('role', 'toolbar');
    this.dockSensorPaletteEl.setAttribute('aria-label', t('센서 및 모듈 부품 팔레트', 'Sensors & modules palette'));
    const sensorAddDefs: Array<{ type: ComponentType; icon: string; label: string; tip: string }> = [
      { type: 'ldr', icon: ICONS.ldr, label: t('광센서', 'LDR'), tip: t('LDR 광센서 추가', 'Add LDR light sensor') },
      { type: 'dht11', icon: ICONS.dht11, label: 'DHT11', tip: t('DHT11 온습도 센서 추가', 'Add DHT11 temp/humidity sensor') },
      { type: 'pir', icon: ICONS.pir, label: 'PIR', tip: t('PIR 인체감지 센서 추가', 'Add PIR motion sensor') },
      { type: 'obstacle', icon: ICONS.obstacle, label: t('장애물', 'IR'), tip: t('적외선 장애물 센서 추가', 'Add IR obstacle sensor') },
      { type: 'buzzer', icon: ICONS.buzzer, label: t('버저', 'Buzzer'), tip: t('피에조 버저 추가', 'Add piezo buzzer') },
      { type: 'oled', icon: ICONS.oled, label: 'OLED', tip: t('0.96인치 I2C OLED 추가', 'Add 0.96" I2C OLED display') },
      { type: 'rgb_led', icon: ICONS.rgb_led, label: 'RGB', tip: t('4핀 RGB LED 추가', 'Add 4-pin RGB LED') },
      { type: 'relay', icon: ICONS.relay, label: t('릴레이', 'Relay'), tip: t('5V 2채널 릴레이 추가', 'Add 5V 2-channel relay') },
    ];
    for (const item of sensorAddDefs) {
      const sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'dock-action-btn';
      sb.dataset.dockAction = `place:${item.type}`;
      sb.title = item.tip;
      sb.innerHTML = `${item.icon}<span>${item.label}</span>`;
      sb.setAttribute('aria-pressed', 'false');
      sb.addEventListener('click', () => {
        this.sensorPaletteOpen = false;
        this.dockSensorPaletteEl.hidden = true;
        this.callbacks.onStartPlaceComponent(item.type);
      });
      this.dockSensorPaletteEl.appendChild(sb);
    }

    this.dockBarEl = document.createElement('div');
    this.dockBarEl.className = 'dock-bar';
    this.dockBarEl.setAttribute('role', 'toolbar');
    this.dockBarEl.setAttribute('aria-label', t('회로 제어 및 편집 도구', 'Circuit controls & editing tools'));

    this.dockWrapEl.append(this.dockTrayEl, this.dockSensorPaletteEl, this.dockBarEl);

    // 3-Second Action Toast with Undo
    this.toastEl = document.createElement('div');
    this.toastEl.className = 'stage-toast';
    this.toastEl.hidden = true;
    this.toastEl.setAttribute('role', 'status');
    this.toastEl.setAttribute('aria-live', 'polite');
    this.toastTextEl = document.createElement('span');
    this.toastUndoBtn = document.createElement('button');
    this.toastUndoBtn.type = 'button';
    this.toastUndoBtn.className = 'btn btn-compact';
    this.toastUndoBtn.textContent = t('실행 취소', 'Undo');
    this.toastUndoBtn.addEventListener('click', () => {
      this.hideActionToast();
      this.callbacks.onUndo();
    });
    this.toastEl.append(this.toastTextEl, this.toastUndoBtn);

    this.stageEl.append(hudTop, this.challengeStageBarEl, this.wirePickBannerEl, this.toastEl, this.dockWrapEl);

    // 4. Native Modal Dialogs (Booklet Glossary + Lightbox + JSON)
    const gMod = this.buildGlossaryBookletDialog();
    this.glossaryDialog = gMod.dialog;
    this.glossarySearchInput = gMod.searchInput;
    this.bookBookmarksEl = gMod.bookmarksEl;
    this.bookSpreadStageEl = gMod.spreadStageEl;
    this.bookPrevBtn = gMod.prevBtn;
    this.bookNextBtn = gMod.nextBtn;
    this.bookPageCounterEl = gMod.pageCounterEl;

    const lbMod = this.buildLightboxDialog();
    this.lightboxDialog = lbMod.dialog;
    this.lightboxTitleEl = lbMod.titleEl;
    this.lightboxStageEl = lbMod.stageEl;
    this.lightboxCaptionEl = lbMod.captionEl;
    this.lightboxAnalogyEl = lbMod.analogyEl;

    const jMod = this.buildJsonDialog();
    this.jsonDialog = jMod.dialog;
    this.jsonTextarea = jMod.textarea;
    this.jsonFeedbackEl = jMod.feedbackEl;

    document.body.append(this.glossaryDialog, this.lightboxDialog, this.jsonDialog);

    // 5. Theme & Keyboard Shortcuts
    this.initThemeSystem();
    this.bindGlobalKeyboardShortcuts();
  }

  private getPagesPerSpread(): number {
    return window.innerWidth <= 860 ? 1 : 2;
  }

  private bindGlobalKeyboardShortcuts(): void {
    document.addEventListener('keydown', (ev) => {
      // 1. Glossary booklet page turning
      if (this.glossaryDialog.open && !this.lightboxDialog.open) {
        const tag = (document.activeElement as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          if (ev.key === 'ArrowLeft') {
            ev.preventDefault();
            this.turnBookPage(-1);
            return;
          }
          if (ev.key === 'ArrowRight') {
            ev.preventDefault();
            this.turnBookPage(1);
            return;
          }
        }
        return;
      }

      if (this.lightboxDialog.open || this.jsonDialog.open || document.querySelector('dialog[open]')) return;

      const activeTag = (document.activeElement as HTMLElement | null)?.tagName;
      const isFormControl =
        activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT';

      // Global Undo / Redo shortcuts (Ctrl+Z / Cmd+Z, Ctrl+Y / Ctrl+Shift+Z / Cmd+Shift+Z)
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !isFormControl) {
        const keyLower = ev.key.toLowerCase();
        if (keyLower === 'z' && !ev.shiftKey) {
          ev.preventDefault();
          this.callbacks.onUndo();
          return;
        }
        if ((keyLower === 'y' && !ev.shiftKey) || (keyLower === 'z' && ev.shiftKey)) {
          ev.preventDefault();
          this.callbacks.onRedo();
          return;
        }
      }

      if (!this.dockTrayState) return;

      if (ev.key === 'Escape') {
        ev.preventDefault();
        this.callbacks.onPreviewCancel();
        return;
      }

      // 2. Existing wire editing: Tab switches active end, Arrow keys nudge active end, Enter commits
      if (this.dockTrayState.kind === 'edit-wire') {
        if (ev.key === 'Tab' && !isFormControl) {
          ev.preventDefault();
          const nextEnd = this.dockTrayState.activeEnd === 'from' ? 'to' : 'from';
          this.callbacks.onWireEditSetActiveEnd(nextEnd);
          return;
        }
        if (ev.key === 'Enter' && !isFormControl) {
          ev.preventDefault();
          if (this.dockTrayState.valid && this.dockTrayState.changed) {
            this.callbacks.onWireEditCommit();
          }
          return;
        }
        if (isFormControl) return;
        if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          this.callbacks.onWireEditNudgeActiveEnd(-1, 0);
        } else if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          this.callbacks.onWireEditNudgeActiveEnd(1, 0);
        } else if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          this.callbacks.onWireEditNudgeActiveEnd(0, -1);
        } else if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          this.callbacks.onWireEditNudgeActiveEnd(0, 1);
        }
        return;
      }

      if (this.dockTrayState.kind === 'wire') return;

      // 3. Component placement/move: Arrows nudge, R rotates 90°, Enter commits
      if (ev.key === 'Enter' && !isFormControl) {
        ev.preventDefault();
        if (this.dockTrayState.valid) {
          this.callbacks.onPreviewCommit();
        }
        return;
      }

      if (isFormControl) return;

      if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        this.callbacks.onPreviewNudge(-1, 0);
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        this.callbacks.onPreviewNudge(1, 0);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        this.callbacks.onPreviewNudge(0, -1);
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        this.callbacks.onPreviewNudge(0, 1);
      } else if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        this.callbacks.onPreviewFlipRotate();
      }
    });

    window.addEventListener('resize', () => {
      if (this.glossaryDialog.open) {
        this.renderBookSpread();
      }
    });
  }

  private buildHeader(mainGridEl: HTMLElement): HTMLElement {
    const header = document.createElement('header');
    header.className = 'lab-header';

    const left = document.createElement('div');
    left.className = 'header-left';

    const menuBtn = document.createElement('button');
    menuBtn.type = 'button';
    menuBtn.className = 'icon-btn';
    menuBtn.title = t('사이드바 접기/펼치기', 'Toggle sidebar');
    menuBtn.setAttribute('aria-label', t('사이드바 접기 또는 펼치기', 'Toggle sidebar'));
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.innerHTML = ICONS.menu;
    menuBtn.addEventListener('click', () => {
      this.sidebarCollapsed = !this.sidebarCollapsed;
      mainGridEl.classList.toggle('sidebar-collapsed', this.sidebarCollapsed);
      menuBtn.setAttribute('aria-expanded', this.sidebarCollapsed ? 'false' : 'true');
      window.dispatchEvent(new Event('resize'));
    });

    const brand = document.createElement('h1');
    brand.className = 'app-brand';
    const chip = document.createElement('span');
    chip.className = 'brand-chip';
    chip.textContent = 'ESP32';
    brand.append(chip, document.createTextNode(t('3D 회로 실험실', '3D Circuit Lab')));
    left.append(menuBtn, brand);

    const center = document.createElement('nav');
    center.className = 'header-center';
    center.setAttribute('aria-label', t('작업 모드', 'Workspace mode'));
    const modeSeg = document.createElement('div');
    modeSeg.className = 'seg';

    const modes: Array<{ id: AppMode; icon: string; label: string; tip: string }> = [
      { id: 'learn', icon: ICONS.play, label: t('실습', 'Learn'), tip: t('실습 & 시뮬레이션 모드', 'Lessons & Simulation Mode') },
      { id: 'anatomy', icon: ICONS.cpu, label: t('해부', 'Anatomy'), tip: t('ESP32 보드 해부 모드', 'ESP32 Board Anatomy Mode') },
      { id: 'editor', icon: ICONS.wrench, label: t('편집', 'Edit'), tip: t('자유 배선 편집기 모드', 'Freeform Circuit Editor Mode') },
    ];
    for (const m of modes) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';
      btn.title = m.tip;
      btn.innerHTML = `${m.icon}<span>${m.label}</span>`;
      btn.setAttribute('aria-pressed', m.id === this.currentMode ? 'true' : 'false');
      btn.addEventListener('click', () => {
        this.setMode(m.id);
        this.callbacks.onModeChange(m.id);
      });
      modeSeg.appendChild(btn);
      this.modeButtons.set(m.id, btn);
    }
    center.appendChild(modeSeg);

    const right = document.createElement('div');
    right.className = 'header-right';

    const glossBtn = document.createElement('button');
    glossBtn.type = 'button';
    glossBtn.className = 'hdr-btn';
    glossBtn.title = t('초심자 용어 사전 열기', 'Open Beginner Glossary');
    glossBtn.setAttribute('aria-label', t('초심자 용어 사전 열기', 'Open Beginner Glossary'));
    glossBtn.innerHTML = `${ICONS.book}<span>${t('사전', 'Glossary')}</span>`;
    glossBtn.addEventListener('click', () => this.openGlossary());

    const jsonBtn = document.createElement('button');
    jsonBtn.type = 'button';
    jsonBtn.className = 'hdr-btn';
    jsonBtn.title = t('회로 JSON 내보내기 / 불러오기', 'Export / Import Circuit JSON');
    jsonBtn.setAttribute('aria-label', t('회로 JSON 내보내기 또는 불러오기', 'Export or Import Circuit JSON'));
    jsonBtn.innerHTML = `${ICONS.share}<span>JSON</span>`;
    jsonBtn.addEventListener('click', () => this.openJsonDialog());

    const langSeg = document.createElement('div');
    langSeg.className = 'lang-seg';
    langSeg.setAttribute('role', 'group');
    langSeg.setAttribute('aria-label', t('언어 전환', 'Language switcher'));
    const curLang = getLang();
    for (const opt of [
      { id: 'ko' as Lang, label: 'KO', tip: '한국어로 전환' },
      { id: 'en' as Lang, label: 'EN', tip: 'Switch to English' },
    ]) {
      const lb = document.createElement('button');
      lb.type = 'button';
      lb.className = 'lang-seg-btn';
      lb.textContent = opt.label;
      lb.title = opt.tip;
      lb.setAttribute('aria-pressed', curLang === opt.id ? 'true' : 'false');
      lb.addEventListener('click', () => this.callbacks.onSwitchLang(opt.id));
      langSeg.appendChild(lb);
    }

    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'icon-btn theme-toggle';
    themeBtn.title = t('라이트 / 다크 테마 전환', 'Toggle Light / Dark Theme');
    themeBtn.setAttribute('aria-label', t('라이트 또는 다크 테마 전환', 'Toggle Light or Dark Theme'));
    themeBtn.innerHTML =
      `<span class="theme-opt-dark">${ICONS.moon}</span>` +
      `<span class="theme-opt-light">${ICONS.sun}</span>`;
    themeBtn.addEventListener('click', () => this.toggleTheme());

    right.append(glossBtn, jsonBtn, langSeg, themeBtn);
    header.append(left, center, right);
    return header;
  }

  // ==========================================================================
  // Theme Management
  // ==========================================================================

  private ensureColorSchemeMeta(): HTMLMetaElement {
    let meta = document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'color-scheme';
      meta.content = 'light dark';
      document.head.prepend(meta);
    }
    return meta;
  }

  private readStoredScheme(): ThemeMode | null {
    try {
      const v = window.localStorage.getItem(THEME_STORAGE_KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  }

  public getResolvedTheme(): ThemeMode {
    const stored = this.readStoredScheme();
    if (stored) return stored;
    return this.darkMediaQuery.matches ? 'dark' : 'light';
  }

  private applySchemeToDocument(stored: ThemeMode | null): void {
    const meta = this.ensureColorSchemeMeta();
    meta.content = stored ?? 'light dark';
    if (stored) {
      document.documentElement.dataset.theme = stored;
    } else {
      delete document.documentElement.dataset.theme;
    }
    this.callbacks.onThemeChange(this.getResolvedTheme());
  }

  private initThemeSystem(): void {
    this.applySchemeToDocument(this.readStoredScheme());

    this.darkMediaQuery.addEventListener('change', () => {
      if (!this.readStoredScheme()) {
        this.callbacks.onThemeChange(this.getResolvedTheme());
      }
    });

    window.addEventListener('storage', (ev) => {
      if (ev.key === THEME_STORAGE_KEY) {
        this.applySchemeToDocument(this.readStoredScheme());
      }
    });
  }

  private toggleTheme(): void {
    const currentlyRendered = this.getResolvedTheme();
    const target: ThemeMode = currentlyRendered === 'dark' ? 'light' : 'dark';
    const systemPref: ThemeMode = this.darkMediaQuery.matches ? 'dark' : 'light';

    let nextStored: ThemeMode | null = null;
    try {
      if (target !== systemPref) {
        window.localStorage.setItem(THEME_STORAGE_KEY, target);
        nextStored = target;
      } else {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
        nextStored = null;
      }
    } catch {
      nextStored = target;
    }
    this.applySchemeToDocument(nextStored);
  }

  // ==========================================================================
  // Public State Sync Methods
  // ==========================================================================

  public setMode(mode: AppMode): void {
    this.currentMode = mode;
    for (const [id, btn] of this.modeButtons.entries()) {
      btn.setAttribute('aria-pressed', id === mode ? 'true' : 'false');
    }
    if (mode !== 'editor' && this.wirePickActive) {
      this.setWirePickState(false);
    }
    this.renderSidebar();
    this.renderFloatingDockBar();
  }

  public setActiveCamera(preset: CameraPresetId): void {
    for (const [id, btn] of this.cameraButtons.entries()) {
      btn.setAttribute('aria-pressed', id === preset ? 'true' : 'false');
    }
  }

  public setVizFlag(key: keyof VizFlags, value: boolean): void {
    const btn = this.vizButtons.get(key);
    if (btn) btn.setAttribute('aria-pressed', value ? 'true' : 'false');
  }

  public setWirePickState(active: boolean, firstEndpoint?: Endpoint | null, customText?: string): void {
    this.wirePickActive = active;
    this.canvasHostEl.classList.toggle('picking-mode', active);
    this.wirePickBannerEl.hidden = !active;
    if (active) {
      if (customText) {
        this.wirePickTextEl.textContent = customText;
      } else {
        this.wirePickTextEl.textContent = firstEndpoint
          ? t(`${formatShortEndpoint(firstEndpoint)} → 도착점 클릭`, `${formatShortEndpoint(firstEndpoint)} → Click end point`)
          : t('시작점 클릭', 'Click start point');
      }
    }
    if (this.dockTrayState?.kind === 'wire') {
      this.renderedTrayKindKey = '';
      this.renderDockTray();
    }
  }

  public setSelectedTarget(target: InspectTarget | null): void {
    let nextKey: string | null = null;
    let nextCompId: string | null = null;
    let nextWireId: string | null = null;
    if (target?.kind === 'component') {
      nextKey = `comp:${target.componentId}`;
      nextCompId = target.componentId;
    } else if (target?.kind === 'wire') {
      nextKey = `wire:${target.wireId}`;
      nextWireId = target.wireId;
    }

    const selectionChanged =
      this.selectedComponentId !== nextCompId || this.selectedWireId !== nextWireId;
    this.selectedComponentId = nextCompId;
    this.selectedWireId = nextWireId;

    if (this.selectedEntityKey !== nextKey) {
      this.selectedEntityKey = nextKey;
      this.sidebarScrollEl
        .querySelectorAll<HTMLElement>('.entity-row[data-entity-key]')
        .forEach((row) => {
          const active = row.dataset.entityKey === nextKey;
          row.classList.toggle('is-selected', active);
          const selBtn = row.querySelector<HTMLButtonElement>('.entity-select-btn');
          if (selBtn) {
            if (active) selBtn.setAttribute('aria-current', 'true');
            else selBtn.removeAttribute('aria-current');
          }
        });
    }

    if (selectionChanged && this.currentMode === 'learn') {
      this.renderFloatingDockBar();
    }
  }

  public setDockTray(state: DockTrayState): void {
    this.dockTrayState = state;
    this.renderDockTray();
    this.syncDockBarActiveButtons();
  }

  public setUndoRedoState(canUndo: boolean, canRedo: boolean): void {
    const prevVisible = this.canUndo || this.canRedo;
    const nextVisible = canUndo || canRedo;
    this.canUndo = canUndo;
    this.canRedo = canRedo;

    if (this.currentMode === 'learn' && prevVisible !== nextVisible) {
      this.renderFloatingDockBar();
      return;
    }

    if (this.undoBtnEl) this.undoBtnEl.disabled = !canUndo;
    if (this.redoBtnEl) this.redoBtnEl.disabled = !canRedo;
  }

  public setCircuitState(
    preset: CircuitPreset,
    components: CircuitComponent[],
    wires: WireDef[],
    stepIndex: number
  ): void {
    this.activePresetId = preset.id;
    this.currentPreset = preset;
    this.currentComponents = components;
    this.currentWires = wires;
    this.currentStepIndex = stepIndex;
    this.buttonLatched = false;
    this.collapsedSections.delete(preset.category);

    this.renderSidebar();
    this.renderFloatingDockBar();
  }

  public setProgressSummary(perPreset: Record<string, PresetProgressStats>): void {
    this.presetProgress = perPreset;
    if (this.currentMode === 'learn') {
      this.renderSidebar();
    }
  }

  public showActionToast(message: string, withUndo = true): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.toastTextEl.textContent = message;
    this.toastUndoBtn.hidden = !withUndo;
    this.toastEl.hidden = false;
    this.toastTimer = window.setTimeout(() => {
      this.hideActionToast();
    }, 3000);
  }

  private hideActionToast(): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.toastEl.hidden = true;
  }

  public updateStepDisplay(stepIndex: number, isAutoPlaying: boolean): void {
    this.currentStepIndex = stepIndex;
    this.isAutoPlaying = isAutoPlaying;
    const total = this.currentPreset?.steps.length ?? 0;
    if (this.stepCountEl && total > 0) {
      this.stepCountEl.textContent = `${stepIndex + 1}/${total}`;
    }
    if (this.stepAutoBtnEl) {
      this.stepAutoBtnEl.title = isAutoPlaying ? t('자동 재생 정지', 'Pause auto-play') : t('단계 자동 재생', 'Auto-play steps');
      this.stepAutoBtnEl.textContent = isAutoPlaying ? t('⏸ 정지', '⏸ Pause') : t('▶ 자동', '▶ Auto');
      this.stepAutoBtnEl.setAttribute('aria-pressed', isAutoPlaying ? 'true' : 'false');
    }
  }

  public setPotAngleUI(angle: number): void {
    this.potAngle = Math.min(1, Math.max(0, angle));
    if (this.potSliderEl) {
      this.potSliderEl.value = String(Math.round(this.potAngle * 100));
    }
  }

  public setButtonPressedUI(pressed: boolean): void {
    if (this.pressBtnEl) {
      this.pressBtnEl.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    }
  }

  public setFloatingProbeUI(probe: FloatingProbeMode): void {
    this.floatingProbe = probe;
    for (const [id, btn] of this.probeButtons.entries()) {
      btn.setAttribute('aria-pressed', id === probe ? 'true' : 'false');
    }
  }

  public setAmbientLightUI(light: number): void {
    this.ambientLight = Math.round(Math.min(100, Math.max(0, light)));
    if (this.aiLightSliderEl) this.aiLightSliderEl.value = String(this.ambientLight);
    if (this.aiLightValEl) this.aiLightValEl.textContent = `${this.ambientLight}%`;
  }

  public setTemperatureUI(tempC: number): void {
    this.temperatureC = Math.round(Math.min(36, Math.max(18, tempC)));
    if (this.aiTempSliderEl) this.aiTempSliderEl.value = String(this.temperatureC);
    if (this.aiTempValEl) this.aiTempValEl.textContent = `${this.temperatureC}°C`;
  }

  public setMotionDetectedUI(detected: boolean): void {
    this.motionDetected = detected;
    if (this.aiPirBtnEl) {
      this.aiPirBtnEl.setAttribute('aria-pressed', detected ? 'true' : 'false');
    }
  }

  public setObstacleDetectedUI(detected: boolean): void {
    this.obstacleDetected = detected;
    if (this.aiObstacleBtnEl) {
      this.aiObstacleBtnEl.setAttribute('aria-pressed', detected ? 'true' : 'false');
    }
  }

  public setButtonLongPressUI(longPress: boolean): void {
    this.buttonLongPress = longPress;
    if (this.aiLongPressBtnEl) {
      this.aiLongPressBtnEl.setAttribute('aria-pressed', longPress ? 'true' : 'false');
    }
  }

  public setVisionScenarioUI(scenario: VisionScenario): void {
    this.visionScenario = scenario;
    if (this.aiVisionSelectEl) {
      this.aiVisionSelectEl.value = scenario;
    }
  }

  public setActiveChallengeBar(
    state: { title: string; tag: string; passed?: boolean; statusText?: string } | null
  ): void {
    if (!state) {
      this.challengeStageBarEl.hidden = true;
      this.challengeStageStatusEl.hidden = true;
      return;
    }
    this.challengeStageBarEl.hidden = false;
    this.challengeStageTagEl.textContent = t(`${state.tag} 과제`, `${state.tag === '복습' ? 'Review' : state.tag === '응용' ? 'Apply' : state.tag === '예측' ? 'Predict' : state.tag} Challenge`);
    this.challengeStageTitleEl.textContent = state.title;
    this.challengeStageTitleEl.title = state.title;
    if (state.statusText !== undefined && state.passed !== undefined) {
      this.challengeStageStatusEl.hidden = false;
      this.challengeStageStatusEl.dataset.passed = state.passed ? 'true' : 'false';
      this.challengeStageStatusEl.textContent = state.statusText;
    } else {
      this.challengeStageStatusEl.hidden = true;
    }
  }

  public updateSimulation(sim: SimulationState): void {
    const prevHealth = this.healthBannerEl.dataset.health;
    this.healthBannerEl.dataset.health = sim.health;
    this.healthBannerEl.title = t(`${sim.healthSummary} (클릭해 상세 진단 보기)`, `${sim.healthSummary} (Click for diagnostics)`);
    if (prevHealth !== sim.health) {
      this.healthIconEl.innerHTML =
        sim.health === 'ok' ? ICONS.ok : sim.health === 'warn' ? ICONS.warn : ICONS.err;
    }
    this.healthTextEl.textContent = formatShortHealthBadge(sim);

    if (this.potReadoutEl) {
      const adc = sim.adcValue !== null ? sim.adcValue : Math.round(this.potAngle * 4095);
      const volt = sim.adcMilliVolts !== null ? sim.adcMilliVolts / 1000 : this.potAngle * 3.3;
      this.potReadoutEl.textContent = `${adc} · ${volt.toFixed(2)}V`;
    }

    if (this.probeReadoutEl && sim.floatingReadLogic) {
      const next = sim.floatingReadLogic === 'HIGH' ? '1 (HIGH)' : '0 (LOW)';
      if (this.probeReadoutEl.textContent !== next) {
        this.probeReadoutEl.textContent = next;
      }
    }
  }

  public getSelectedWireColor(): WireColor {
    return this.selectedWireColor;
  }

  public setSelectedWireColor(color: WireColor): void {
    this.selectedWireColor = color;
    if (this.dockTrayState?.kind === 'wire') {
      this.renderedTrayKindKey = '';
      this.renderDockTray();
    }
  }

  // ==========================================================================
  // Minimalist Sidebar Rendering
  // ==========================================================================

  private renderSidebar(): void {
    this.sidebarScrollEl.replaceChildren();
    if (this.currentMode === 'learn') {
      this.renderLearnSidebar();
    } else if (this.currentMode === 'anatomy') {
      this.renderAnatomySidebar();
    } else {
      this.renderEditorSidebar();
    }
  }

  private renderLearnSidebar(): void {
    const lessons = this.presets.filter((p) => p.category === 'lesson');
    const sensorPresets = this.presets.filter((p) => p.category === 'sensor');
    const aiPresets = this.presets.filter((p) => p.category === 'ai');
    const mistakes = this.presets.filter((p) => p.category === 'mistake');

    // Top "다음 추천" mini card (first unfinished course preset across 기초 → 센서 → AI)
    const courseOrdered = [...lessons, ...sensorPresets, ...aiPresets];
    const nextRec = courseOrdered.find((p) => {
      const st = this.presetProgress[p.id];
      return !st || st.done < st.total;
    });
    if (nextRec) {
      const recStats = this.presetProgress[nextRec.id];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'sidebar-next-card';
      card.id = 'sidebar-next-rec';
      const topRow = document.createElement('div');
      topRow.className = 'sidebar-next-top';
      const tag = document.createElement('span');
      tag.textContent = t('다음 추천 →', 'Up Next →');
      const prog = document.createElement('span');
      prog.className = 'mono tabular';
      prog.textContent = recStats ? `${recStats.done}/${recStats.total}` : '0/3';
      topRow.append(tag, prog);

      const title = document.createElement('span');
      title.className = 'sidebar-next-title';
      title.textContent = nextRec.title;
      card.append(topRow, title);
      card.addEventListener('click', () => this.callbacks.onPresetSelect(nextRec.id));
      this.sidebarScrollEl.appendChild(card);
    }

    const appendProgressBadge = (btn: HTMLButtonElement, presetId: string) => {
      const st = this.presetProgress[presetId];
      if (!st || st.total <= 0) return;
      const badge = document.createElement('span');
      if (st.done >= st.total) {
        badge.className = 'preset-prog-badge is-done';
        badge.textContent = '✓';
        badge.title = t(`과제 ${st.done}/${st.total} 모두 완료`, `All ${st.done}/${st.total} quizzes completed`);
      } else if (st.done > 0) {
        badge.className = 'preset-prog-badge is-partial';
        badge.textContent = `${st.done}/${st.total}`;
        badge.title = t(`과제 ${st.done}/${st.total} 완료`, `${st.done}/${st.total} quizzes completed`);
      } else {
        badge.className = 'preset-prog-badge';
        badge.textContent = `0/${st.total}`;
        badge.title = t(`과제 0/${st.total}`, `0/${st.total} quizzes`);
      }
      btn.appendChild(badge);
    };

    const buildCollapsibleSection = (
      category: PresetCategory,
      heading: string,
      items: CircuitPreset[],
      renderItem: (p: CircuitPreset, idx: number) => HTMLButtonElement,
      prereqNote?: string
    ) => {
      if (items.length === 0) return;
      const sec = document.createElement('section');
      sec.className = 'sidebar-section';
      sec.dataset.sectionCategory = category;

      const isCollapsed = this.collapsedSections.has(category);

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'sidebar-section-toggle';
      toggleBtn.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true');

      const left = document.createElement('span');
      left.className = 'sidebar-section-toggle-left';
      const chev = document.createElement('span');
      chev.setAttribute('aria-hidden', 'true');
      chev.textContent = isCollapsed ? '▸' : '▾';
      const lbl = document.createElement('span');
      lbl.textContent = heading;
      left.append(chev, lbl);
      toggleBtn.appendChild(left);

      if (prereqNote) {
        const note = document.createElement('span');
        note.className = 'sidebar-section-prereq';
        note.textContent = prereqNote;
        toggleBtn.appendChild(note);
      }

      const list = document.createElement('div');
      list.className = 'preset-list';
      list.hidden = isCollapsed;

      items.forEach((p, idx) => {
        list.appendChild(renderItem(p, idx));
      });

      toggleBtn.addEventListener('click', () => {
        if (this.collapsedSections.has(category)) {
          this.collapsedSections.delete(category);
        } else {
          this.collapsedSections.add(category);
        }
        const nowCollapsed = this.collapsedSections.has(category);
        list.hidden = nowCollapsed;
        chev.textContent = nowCollapsed ? '▸' : '▾';
        toggleBtn.setAttribute('aria-expanded', nowCollapsed ? 'false' : 'true');
      });

      sec.append(toggleBtn, list);
      this.sidebarScrollEl.appendChild(sec);
    };

    buildCollapsibleSection('lesson', t('기초 00–08', 'Basics 00–08'), lessons, (p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.title = p.subtitle;
      if (p.id === this.activePresetId) btn.setAttribute('aria-current', 'true');

      const t = document.createElement('span');
      t.className = 'preset-title';
      const num = document.createElement('span');
      num.className = 'preset-num-badge';
      num.textContent = String(idx).padStart(2, '0');
      const cleanTitle = p.title.replace(/^\d+\.\s*/, '');
      t.append(num, document.createTextNode(cleanTitle));
      btn.append(t);
      appendProgressBadge(btn, p.id);
      btn.addEventListener('click', () => this.callbacks.onPresetSelect(p.id));
      return btn;
    });

    buildCollapsibleSection('sensor', t('센서 S1–S6', 'Sensors S1–S6'), sensorPresets, (p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.title = p.subtitle;
      if (p.id === this.activePresetId) btn.setAttribute('aria-current', 'true');

      const t = document.createElement('span');
      t.className = 'preset-title';
      const num = document.createElement('span');
      num.className = 'preset-num-badge is-sensor';
      const matchTag = p.title.match(/^(S\d+)\./i)?.[1] ?? p.id.match(/^(s\d+)/i)?.[1];
      num.textContent = matchTag ? matchTag.toUpperCase() : `S${idx + 1}`;
      const cleanTitle = p.title.replace(/^S\d+\.\s*/i, '');
      t.append(num, document.createTextNode(cleanTitle));
      btn.append(t);
      appendProgressBadge(btn, p.id);
      btn.addEventListener('click', () => this.callbacks.onPresetSelect(p.id));
      return btn;
    });

    buildCollapsibleSection(
      'ai',
      t('피지컬 AI 09–13', 'Physical AI 09–13'),
      aiPresets,
      (p, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-btn';
        btn.title = p.subtitle;
        if (p.id === this.activePresetId) btn.setAttribute('aria-current', 'true');

        const tEl = document.createElement('span');
        tEl.className = 'preset-title';
        const num = document.createElement('span');
        num.className = 'preset-num-badge is-ai';
        const matchNum = p.id.match(/^(\d+)/)?.[1] ?? p.title.match(/^(\d+)\./)?.[1];
        num.textContent = matchNum ? matchNum.padStart(2, '0') : String(lessons.length + idx).padStart(2, '0');
        const cleanTitle = p.title.replace(/^\d+\.\s*/, '');
        tEl.append(num, document.createTextNode(cleanTitle));
        btn.append(tEl);
        appendProgressBadge(btn, p.id);
        btn.addEventListener('click', () => this.callbacks.onPresetSelect(p.id));
        return btn;
      },
      t('선수: 기초·센서', 'Prereq: Basics & Sensors')
    );

    buildCollapsibleSection('mistake', t('실수 체험', 'Mistake Lab'), mistakes, (p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-btn';
      btn.title = p.subtitle;
      if (p.id === this.activePresetId) btn.setAttribute('aria-current', 'true');

      const tEl = document.createElement('span');
      tEl.className = 'preset-title';
      const dot = document.createElement('span');
      dot.className = p.id.includes('no_resistor') ? 'mistake-dot danger' : 'mistake-dot';
      dot.setAttribute('aria-hidden', 'true');
      const cleanTitle = p.title
        .replace(/^실수\s*체험\s*\d*\s*[:·]\s*/, '')
        .replace(/^Mistake\s*\d*\s*[:·]\s*/i, '');
      tEl.append(dot, document.createTextNode(cleanTitle));
      btn.append(tEl);
      btn.addEventListener('click', () => this.callbacks.onPresetSelect(p.id));
      return btn;
    });
  }

  private renderAnatomySidebar(): void {
    const partSec = document.createElement('section');
    partSec.className = 'sidebar-section';
    const pHead = document.createElement('h2');
    pHead.className = 'sidebar-heading';
    pHead.textContent = t('보드 부품', 'Board Parts');
    const pList = document.createElement('div');
    pList.className = 'anatomy-list';

    for (const part of this.esp32Parts) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'anatomy-item';
      const name = document.createElement('span');
      name.className = 'anatomy-item-name';
      name.textContent = part.name;
      btn.appendChild(name);
      btn.addEventListener('click', () => this.callbacks.onAnatomySelectPart(part.id));
      pList.appendChild(btn);
    }
    partSec.append(pHead, pList);
    this.sidebarScrollEl.appendChild(partSec);

    const pinSec = document.createElement('section');
    pinSec.className = 'sidebar-section';
    const pinHead = document.createElement('h2');
    pinHead.className = 'sidebar-heading';
    pinHead.textContent = t('30핀', '30 Pins');

    const filters = document.createElement('div');
    filters.className = 'tier-filters';

    const allChip = document.createElement('button');
    allChip.type = 'button';
    allChip.className = 'tier-chip';
    allChip.textContent = t('전체', 'All');
    allChip.setAttribute('aria-pressed', this.activeTierFilter === 'all' ? 'true' : 'false');
    allChip.addEventListener('click', () => {
      this.activeTierFilter = 'all';
      this.renderSidebar();
    });
    filters.appendChild(allChip);

    for (const t of TIER_META) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tier-chip';
      chip.setAttribute('aria-pressed', this.activeTierFilter === t.id ? 'true' : 'false');
      const sw = document.createElement('span');
      sw.className = 'tier-swatch';
      sw.style.background = t.colorVar;
      chip.append(sw, document.createTextNode(t.label));
      chip.addEventListener('click', () => {
        this.activeTierFilter = this.activeTierFilter === t.id ? 'all' : t.id;
        this.renderSidebar();
      });
      filters.appendChild(chip);
    }

    const pinList = document.createElement('div');
    pinList.className = 'anatomy-list';
    const filteredPins =
      this.activeTierFilter === 'all'
        ? this.esp32Pins
        : this.esp32Pins.filter((p) => p.tier === this.activeTierFilter);

    for (const pin of filteredPins) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'anatomy-item';

      const main = document.createElement('span');
      main.className = 'anatomy-item-main';
      const sw = document.createElement('span');
      sw.className = 'tier-swatch';
      sw.style.background =
        TIER_META.find((t) => t.id === pin.tier)?.colorVar ?? 'var(--muted)';
      const name = document.createElement('span');
      name.className = 'anatomy-item-name mono';
      name.textContent = pin.label;
      main.append(sw, name);

      const meta = document.createElement('span');
      meta.className = 'anatomy-item-meta';
      meta.textContent = pin.side === 'L' ? `L${pin.row + 1}` : `R${pin.row + 1}`;

      btn.append(main, meta);
      btn.addEventListener('click', () => this.callbacks.onAnatomySelectPin(pin.id));
      pinList.appendChild(btn);
    }

    pinSec.append(pinHead, filters, pinList);
    this.sidebarScrollEl.appendChild(pinSec);
  }

  private renderEditorSidebar(): void {
    // 1. Components List (sleek 1-line icon + name + short coords + trash icon)
    const compListSec = document.createElement('section');
    compListSec.className = 'sidebar-section';
    const compHead = document.createElement('h2');
    compHead.className = 'sidebar-heading';
    compHead.textContent = t(`부품 (${this.currentComponents.length})`, `Parts (${this.currentComponents.length})`);
    const compList = document.createElement('div');
    compList.className = 'entity-list';

    const formatCompCoord = (c: CircuitComponent): string => {
      if (c.type === 'led') return `${holeKey(c.anode)}·${holeKey(c.cathode)}`;
      if (c.type === 'resistor') return `${holeKey(c.pinA)}·${holeKey(c.pinB)}`;
      if (c.type === 'button') return `${holeKey(c.topLeft)}~${holeKey(c.bottomRight)}`;
      if (c.type === 'potentiometer') return `${holeKey(c.leftPin)}~${holeKey(c.rightPin)}`;
      if (c.type === 'ldr') return `${holeKey(c.vcc)}~${holeKey(c.gnd)}`;
      if (c.type === 'dht11') return `${holeKey(c.vcc)}~${holeKey(c.gnd)}`;
      if (c.type === 'pir') return `${holeKey(c.vcc)}~${holeKey(c.gnd)}`;
      if (c.type === 'buzzer') return `${holeKey(c.pos)}·${holeKey(c.neg)}`;
      if (c.type === 'obstacle') return `${holeKey(c.vcc)}~${holeKey(c.gnd)}`;
      if (c.type === 'rgb_led') return `${holeKey(c.r)}~${holeKey(c.b)}`;
      if (c.type === 'relay') return `${holeKey(c.vcc)}~${holeKey(c.gnd)}`;
      return `${holeKey(c.gnd)}~${holeKey(c.sda)}`;
    };

    for (const comp of this.currentComponents) {
      const entityKey = `comp:${comp.id}`;
      const isSelected = this.selectedEntityKey === entityKey;
      const row = document.createElement('div');
      row.className = isSelected ? 'entity-row is-selected' : 'entity-row';
      row.dataset.entityKey = entityKey;

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'entity-select-btn';
      if (isSelected) selectBtn.setAttribute('aria-current', 'true');
      selectBtn.title = `${comp.label} (${formatCompCoord(comp)})`;

      const iconBox = document.createElement('span');
      iconBox.className = 'entity-icon';
      iconBox.innerHTML = COMP_TYPE_ICONS[comp.type];

      const info = document.createElement('span');
      info.className = 'entity-row-info';
      const txt = document.createElement('span');
      txt.className = 'entity-row-text';
      txt.textContent = comp.label;
      const meta = document.createElement('span');
      meta.className = 'entity-row-meta';
      meta.textContent = formatCompCoord(comp);
      info.append(txt, meta);
      selectBtn.append(iconBox, info);
      selectBtn.addEventListener('click', () => {
        this.callbacks.onEditorSelectComponent(comp);
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'entity-del-icon';
      del.innerHTML = ICONS.trash;
      del.title = t(`${comp.label} 삭제`, `Delete ${comp.label}`);
      del.setAttribute('aria-label', t(`${comp.label} 삭제`, `Delete ${comp.label}`));
      del.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.callbacks.onEditorRemoveComponent(comp.id);
      });

      row.append(selectBtn, del);
      compList.appendChild(row);
    }
    compListSec.append(compHead, compList);
    this.sidebarScrollEl.appendChild(compListSec);

    // 2. Wires List (color dot + name + compact endpoint path + trash icon)
    const wireListSec = document.createElement('section');
    wireListSec.className = 'sidebar-section';
    const wHead = document.createElement('h2');
    wHead.className = 'sidebar-heading';
    wHead.textContent = t(`점퍼선 (${this.currentWires.length})`, `Wires (${this.currentWires.length})`);
    const wList = document.createElement('div');
    wList.className = 'entity-list';

    for (const w of this.currentWires) {
      const entityKey = `wire:${w.id}`;
      const isSelected = this.selectedEntityKey === entityKey;
      const row = document.createElement('div');
      row.className = isSelected ? 'entity-row is-selected' : 'entity-row';
      row.dataset.entityKey = entityKey;

      const selectBtn = document.createElement('button');
      selectBtn.type = 'button';
      selectBtn.className = 'entity-select-btn';
      if (isSelected) selectBtn.setAttribute('aria-current', 'true');
      const shortPath = `${formatShortEndpoint(w.from)} → ${formatShortEndpoint(w.to)}`;
      selectBtn.title = `${w.label} (${formatEndpointLabelLoc(w.from)} → ${formatEndpointLabelLoc(w.to)})`;

      const dot = document.createElement('span');
      dot.className = 'wire-dot';
      dot.style.background = WIRE_COLORS.find((c) => c.id === w.color)?.hex ?? '#888';

      const info = document.createElement('span');
      info.className = 'entity-row-info';
      const txt = document.createElement('span');
      txt.className = 'entity-row-text';
      txt.textContent = w.label;
      const meta = document.createElement('span');
      meta.className = 'entity-row-meta';
      meta.textContent = shortPath;
      info.append(txt, meta);
      selectBtn.append(dot, info);
      selectBtn.addEventListener('click', () => {
        this.callbacks.onEditorSelectWire(w);
      });

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'entity-del-icon';
      del.innerHTML = ICONS.trash;
      del.title = t(`${w.label} 삭제`, `Delete ${w.label}`);
      del.setAttribute('aria-label', t(`${w.label} 삭제`, `Delete ${w.label}`));
      del.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.callbacks.onEditorRemoveWire(w.id);
      });

      row.append(selectBtn, del);
      wList.appendChild(row);
    }
    wireListSec.append(wHead, wList);
    this.sidebarScrollEl.appendChild(wireListSec);

    // 3. Compact Reset Button
    const resetSec = document.createElement('section');
    resetSec.className = 'sidebar-section';
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-danger';
    resetBtn.innerHTML = `${ICONS.reset}<span>${t('초기화', 'Reset')}</span>`;
    resetBtn.title = t('현재 실습 기본 회로로 되돌리기', 'Reset to default lesson circuit');
    resetBtn.addEventListener('click', () => this.callbacks.onEditorReset());
    resetSec.appendChild(resetBtn);
    this.sidebarScrollEl.appendChild(resetSec);
  }

  // ==========================================================================
  // Minimalist Central Bottom Floating Dock Bar & Compact 1-Row Trays
  // ==========================================================================

  private appendUndoRedoButtons(): void {
    const div = document.createElement('span');
    div.className = 'dock-divider';
    div.setAttribute('aria-hidden', 'true');
    this.dockBarEl.appendChild(div);

    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'dock-action-btn';
    undoBtn.innerHTML = ICONS.undo;
    undoBtn.title = t('실행 취소 (Ctrl+Z)', 'Undo (Ctrl+Z)');
    undoBtn.setAttribute('aria-label', t('실행 취소', 'Undo'));
    undoBtn.disabled = !this.canUndo;
    undoBtn.addEventListener('click', () => this.callbacks.onUndo());

    const redoBtn = document.createElement('button');
    redoBtn.type = 'button';
    redoBtn.className = 'dock-action-btn';
    redoBtn.innerHTML = ICONS.redo;
    redoBtn.title = t('다시 실행 (Ctrl+Y)', 'Redo (Ctrl+Y)');
    redoBtn.setAttribute('aria-label', t('다시 실행', 'Redo'));
    redoBtn.disabled = !this.canRedo;
    redoBtn.addEventListener('click', () => this.callbacks.onRedo());

    this.undoBtnEl = undoBtn;
    this.redoBtnEl = redoBtn;
    this.dockBarEl.append(undoBtn, redoBtn);
  }

  private renderFloatingDockBar(): void {
    this.dockBarEl.replaceChildren();
    this.pressBtnEl = null;
    this.latchBtnEl = null;
    this.potSliderEl = null;
    this.potReadoutEl = null;
    this.stepCountEl = null;
    this.stepAutoBtnEl = null;
    this.undoBtnEl = null;
    this.redoBtnEl = null;
    this.probeButtons.clear();
    this.probeReadoutEl = null;
    this.aiLightSliderEl = null;
    this.aiLightValEl = null;
    this.aiTempSliderEl = null;
    this.aiTempValEl = null;
    this.aiPirBtnEl = null;
    this.aiObstacleBtnEl = null;
    this.aiLongPressBtnEl = null;
    this.aiVisionSelectEl = null;

    if (this.currentMode === 'anatomy') {
      this.dockBarEl.hidden = true;
      this.dockSensorPaletteEl.hidden = true;
      return;
    }

    if (this.currentMode === 'editor') {
      this.dockBarEl.hidden = false;
      this.dockSensorPaletteEl.hidden = !this.sensorPaletteOpen;
      const addDefs: Array<{ type: ComponentType; icon: string; label: string; tip: string }> = [
        { type: 'led', icon: ICONS.led, label: 'LED', tip: t('새 LED 추가', 'Add LED') },
        { type: 'resistor', icon: ICONS.resistor, label: t('저항', 'Resistor'), tip: t('새 220Ω 저항 추가', 'Add 220Ω resistor') },
        { type: 'button', icon: ICONS.button, label: t('버튼', 'Button'), tip: t('새 푸시 버튼 추가', 'Add push button') },
        { type: 'potentiometer', icon: ICONS.pot, label: t('가변', 'Pot'), tip: t('새 10kΩ 가변저항 추가', 'Add 10kΩ potentiometer') },
      ];
      for (const item of addDefs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dock-action-btn';
        btn.dataset.dockAction = `place:${item.type}`;
        btn.title = item.tip;
        btn.innerHTML = `${item.icon}<span>${item.label}</span>`;
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => {
          this.sensorPaletteOpen = false;
          this.dockSensorPaletteEl.hidden = true;
          this.callbacks.onStartPlaceComponent(item.type);
        });
        this.dockBarEl.appendChild(btn);
      }

      const moreSensorsBtn = document.createElement('button');
      moreSensorsBtn.type = 'button';
      moreSensorsBtn.className = 'dock-action-btn';
      moreSensorsBtn.id = 'btn-dock-more-sensors';
      moreSensorsBtn.title = t(
        '광센서·DHT11·PIR·장애물·버저·OLED·RGB·릴레이 8종 추가',
        'Add LDR, DHT11, PIR, IR, Buzzer, OLED, RGB LED, or Relay'
      );
      moreSensorsBtn.textContent = t('+ 센서', '+ Sensors');
      moreSensorsBtn.setAttribute('aria-expanded', this.sensorPaletteOpen ? 'true' : 'false');
      moreSensorsBtn.setAttribute('aria-pressed', this.sensorPaletteOpen ? 'true' : 'false');
      moreSensorsBtn.addEventListener('click', () => {
        this.sensorPaletteOpen = !this.sensorPaletteOpen;
        this.dockSensorPaletteEl.hidden = !this.sensorPaletteOpen;
        moreSensorsBtn.setAttribute('aria-expanded', this.sensorPaletteOpen ? 'true' : 'false');
        moreSensorsBtn.setAttribute('aria-pressed', this.sensorPaletteOpen ? 'true' : 'false');
      });
      this.dockBarEl.appendChild(moreSensorsBtn);

      const div = document.createElement('span');
      div.className = 'dock-divider';
      div.setAttribute('aria-hidden', 'true');
      this.dockBarEl.appendChild(div);

      const wireBtn = document.createElement('button');
      wireBtn.type = 'button';
      wireBtn.className = 'dock-action-btn';
      wireBtn.dataset.dockAction = 'wire';
      wireBtn.title = t('새 점퍼선 연결', 'Add jumper wire');
      wireBtn.innerHTML = `${ICONS.wire}<span>${t('전선', 'Wire')}</span>`;
      wireBtn.setAttribute('aria-pressed', 'false');
      wireBtn.addEventListener('click', () => {
        this.sensorPaletteOpen = false;
        this.dockSensorPaletteEl.hidden = true;
        this.callbacks.onStartWireTray();
      });
      this.dockBarEl.appendChild(wireBtn);

      this.appendUndoRedoButtons();
      this.syncDockBarActiveButtons();
      return;
    }

    this.sensorPaletteOpen = false;
    this.dockSensorPaletteEl.hidden = true;

    // Learn mode Floating Dock Bar (compact & intuitive)
    const preset = this.currentPreset;
    const aiCtrls = preset?.aiControls;
    const hasLongPress = Boolean(aiCtrls?.longPress);
    const hasButton =
      !hasLongPress &&
      (Boolean(preset?.hasButton) || this.currentComponents.some((c) => c.type === 'button'));
    const hasPot =
      Boolean(preset?.hasPotentiometer) ||
      this.currentComponents.some((c) => c.type === 'potentiometer');
    const hasFloatingProbe = Boolean(preset?.hasFloatingProbe);
    const stepTotal = preset?.steps.length ?? 0;

    if (hasFloatingProbe) {
      const probeSeg = document.createElement('div');
      probeSeg.className = 'seg';
      probeSeg.setAttribute('role', 'group');
      probeSeg.setAttribute('aria-label', t('점퍼선 반대쪽 접촉 위치', 'Jumper wire free end'));

      const probeDefs: Array<{ id: FloatingProbeMode; label: string; tip: string }> = [
        {
          id: 'floating',
          label: t('허공(플로팅)', 'Floating'),
          tip: t('어디에도 연결하지 않아 0/1이 흔들리는 플로팅 상태', 'Unconnected — reads random 0/1 noise'),
        },
        {
          id: '3v3',
          label: t('3.3V 대기', 'Touch 3.3V'),
          tip: t('점퍼선 끝을 3V3에 대어 안정적 1(HIGH) 확인', 'Touch 3V3 for stable 1 (HIGH)'),
        },
        {
          id: 'gnd',
          label: t('GND 대기', 'Touch GND'),
          tip: t('점퍼선 끝을 GND에 대어 안정적 0(LOW) 확인', 'Touch GND for stable 0 (LOW)'),
        },
      ];
      for (const p of probeDefs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'seg-btn';
        btn.textContent = p.label;
        btn.title = p.tip;
        btn.setAttribute('aria-pressed', this.floatingProbe === p.id ? 'true' : 'false');
        btn.addEventListener('click', () => {
          this.setFloatingProbeUI(p.id);
          this.callbacks.onFloatingProbeChange(p.id);
        });
        probeSeg.appendChild(btn);
        this.probeButtons.set(p.id, btn);
      }

      const readout = document.createElement('span');
      readout.className = 'pot-readout';
      readout.style.minWidth = '72px';
      readout.textContent = '0 (LOW)';
      this.probeReadoutEl = readout;

      this.dockBarEl.append(probeSeg, readout);
    }

    if (hasButton) {
      const pressBtn = document.createElement('button');
      pressBtn.type = 'button';
      pressBtn.className = 'press-btn';
      pressBtn.setAttribute('aria-pressed', 'false');
      pressBtn.title = t('누르고 있거나 3D 버튼을 직접 클릭하세요', 'Hold or click the 3D button directly');
      pressBtn.innerHTML = `${ICONS.button}<span>${t('버튼 누르기', 'Press Button')}</span>`;

      const setDown = () => {
        if (this.buttonLatched) return;
        pressBtn.setAttribute('aria-pressed', 'true');
        this.callbacks.onButtonPressChange(true);
      };
      const setUp = () => {
        if (this.buttonLatched) return;
        pressBtn.setAttribute('aria-pressed', 'false');
        this.callbacks.onButtonPressChange(false);
      };
      pressBtn.addEventListener('pointerdown', setDown);
      pressBtn.addEventListener('pointerup', setUp);
      pressBtn.addEventListener('pointerleave', setUp);
      pressBtn.addEventListener('pointercancel', setUp);
      pressBtn.addEventListener('keydown', (ev) => {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          setDown();
        }
      });
      pressBtn.addEventListener('keyup', (ev) => {
        if (ev.key === ' ' || ev.key === 'Enter') {
          ev.preventDefault();
          setUp();
        }
      });

      const latchBtn = document.createElement('button');
      latchBtn.type = 'button';
      latchBtn.className = 'dock-action-btn';
      latchBtn.setAttribute('aria-pressed', 'false');
      latchBtn.title = t('버튼 누른 상태 고정', 'Latch button pressed');
      latchBtn.setAttribute('aria-label', t('버튼 누른 상태 고정', 'Latch button pressed'));
      latchBtn.innerHTML = `${ICONS.lock}<span>${t('고정', 'Hold')}</span>`;
      latchBtn.addEventListener('click', () => {
        this.buttonLatched = !this.buttonLatched;
        latchBtn.setAttribute('aria-pressed', this.buttonLatched ? 'true' : 'false');
        pressBtn.setAttribute('aria-pressed', this.buttonLatched ? 'true' : 'false');
        this.callbacks.onButtonPressChange(this.buttonLatched);
      });

      this.pressBtnEl = pressBtn;
      this.latchBtnEl = latchBtn;
      this.dockBarEl.append(pressBtn, latchBtn);
    }

    if (hasPot) {
      const wrap = document.createElement('label');
      wrap.className = 'pot-control';
      const iconSpan = document.createElement('span');
      iconSpan.innerHTML = ICONS.pot;

      const slider = document.createElement('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.value = String(Math.round(this.potAngle * 100));
      slider.setAttribute('aria-label', t('가변저항 회전 각도', 'Potentiometer angle'));
      slider.addEventListener('input', () => {
        this.potAngle = Number(slider.value) / 100;
        this.callbacks.onPotAngleChange(this.potAngle);
      });

      const readout = document.createElement('span');
      readout.className = 'pot-readout';
      readout.textContent = '2048 · 1.65V';

      this.potSliderEl = slider;
      this.potReadoutEl = readout;
      wrap.append(iconSpan, slider, readout);
      this.dockBarEl.appendChild(wrap);
    }

    // DeskMind Physical AI environment & multimodal controls (presets 09..13)
    if (aiCtrls) {
      if (aiCtrls.light) {
        const grp = document.createElement('label');
        grp.className = 'ai-ctrl-group';
        grp.title = t('방 밝기(LDR 조도센서) 시뮬레이션 조절', 'Simulate room brightness (LDR sensor)');
        const ic = document.createElement('span');
        ic.innerHTML = ICONS.ldr;
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.value = String(this.ambientLight);
        slider.setAttribute('aria-label', t('주변 밝기 (0~100%)', 'Ambient light (0–100%)'));
        const val = document.createElement('span');
        val.className = 'ai-ctrl-val';
        val.textContent = `${this.ambientLight}%`;
        slider.addEventListener('input', () => {
          this.ambientLight = Number(slider.value);
          val.textContent = `${this.ambientLight}%`;
          this.callbacks.onAmbientLightChange(this.ambientLight);
        });
        this.aiLightSliderEl = slider;
        this.aiLightValEl = val;
        grp.append(ic, slider, val);
        this.dockBarEl.appendChild(grp);
      }

      if (aiCtrls.dht) {
        const grp = document.createElement('label');
        grp.className = 'ai-ctrl-group';
        grp.title = t('방 온도(DHT11 센서) 시뮬레이션 조절', 'Simulate room temperature (DHT11 sensor)');
        const ic = document.createElement('span');
        ic.innerHTML = ICONS.dht11;
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '18';
        slider.max = '36';
        slider.value = String(this.temperatureC);
        slider.setAttribute('aria-label', t('방 온도 (18~36°C)', 'Room temperature (18–36°C)'));
        const val = document.createElement('span');
        val.className = 'ai-ctrl-val';
        val.textContent = `${this.temperatureC}°C`;
        slider.addEventListener('input', () => {
          this.temperatureC = Number(slider.value);
          val.textContent = `${this.temperatureC}°C`;
          this.callbacks.onTemperatureChange(this.temperatureC);
        });
        this.aiTempSliderEl = slider;
        this.aiTempValEl = val;
        grp.append(ic, slider, val);
        this.dockBarEl.appendChild(grp);
      }

      if (aiCtrls.pir) {
        const pirBtn = document.createElement('button');
        pirBtn.type = 'button';
        pirBtn.className = 'dock-action-btn';
        pirBtn.setAttribute('aria-pressed', this.motionDetected ? 'true' : 'false');
        pirBtn.title = t('PIR 인체감지 센서 움직임 감지 전환', 'Toggle PIR motion detection');
        pirBtn.innerHTML = `${ICONS.pir}<span>${t('움직임', 'Motion')}</span>`;
        pirBtn.addEventListener('click', () => {
          this.motionDetected = !this.motionDetected;
          pirBtn.setAttribute('aria-pressed', this.motionDetected ? 'true' : 'false');
          this.callbacks.onMotionDetectedChange(this.motionDetected);
        });
        this.aiPirBtnEl = pirBtn;
        this.dockBarEl.appendChild(pirBtn);
      }

      if (aiCtrls.obstacle) {
        const obsBtn = document.createElement('button');
        obsBtn.type = 'button';
        obsBtn.className = 'dock-action-btn';
        obsBtn.setAttribute('aria-pressed', this.obstacleDetected ? 'true' : 'false');
        obsBtn.title = t('적외선 장애물 감지 센서 앞에 손/물체 가까이 대기 전환', 'Toggle IR obstacle detection');
        obsBtn.innerHTML = `${ICONS.obstacle}<span>${t('장애물 감지', 'Obstacle')}</span>`;
        obsBtn.addEventListener('click', () => {
          this.obstacleDetected = !this.obstacleDetected;
          obsBtn.setAttribute('aria-pressed', this.obstacleDetected ? 'true' : 'false');
          this.callbacks.onObstacleDetectedChange(this.obstacleDetected);
        });
        this.aiObstacleBtnEl = obsBtn;
        this.dockBarEl.appendChild(obsBtn);
      }

      if (aiCtrls.longPress) {
        const shortBtn = document.createElement('button');
        shortBtn.type = 'button';
        shortBtn.className = 'press-btn';
        shortBtn.setAttribute('aria-pressed', 'false');
        shortBtn.title = t('짧게 누르기 (Tev1/LFM3 요청)', 'Short press (Tev1/LFM3 request)');
        shortBtn.innerHTML = `${ICONS.button}<span>${t('짧게', 'Short')}</span>`;
        const shortDown = () => {
          if (this.buttonLongPress) {
            this.buttonLongPress = false;
            this.aiLongPressBtnEl?.setAttribute('aria-pressed', 'false');
            this.callbacks.onButtonLongPressChange(false);
          }
          shortBtn.setAttribute('aria-pressed', 'true');
          this.callbacks.onButtonPressChange(true);
        };
        const shortUp = () => {
          shortBtn.setAttribute('aria-pressed', 'false');
          this.callbacks.onButtonPressChange(false);
        };
        shortBtn.addEventListener('pointerdown', shortDown);
        shortBtn.addEventListener('pointerup', shortUp);
        shortBtn.addEventListener('pointerleave', shortUp);
        shortBtn.addEventListener('pointercancel', shortUp);
        shortBtn.addEventListener('keydown', (ev) => {
          if (ev.key === ' ' || ev.key === 'Enter') {
            ev.preventDefault();
            shortDown();
          }
        });
        shortBtn.addEventListener('keyup', (ev) => {
          if (ev.key === ' ' || ev.key === 'Enter') {
            ev.preventDefault();
            shortUp();
          }
        });
        this.pressBtnEl = shortBtn;

        const longBtn = document.createElement('button');
        longBtn.type = 'button';
        longBtn.className = 'dock-action-btn';
        longBtn.setAttribute('aria-pressed', this.buttonLongPress ? 'true' : 'false');
        longBtn.title = t('길게 눌러 Gemma 4 멀티모달 웹캠 분석 실행', 'Long press to run Gemma 4 multimodal vision');
        longBtn.innerHTML = `${ICONS.camera}<span>${t('길게(Gemma4)', 'Long (Gemma4)')}</span>`;
        longBtn.addEventListener('click', () => {
          this.buttonLongPress = !this.buttonLongPress;
          longBtn.setAttribute('aria-pressed', this.buttonLongPress ? 'true' : 'false');
          this.callbacks.onButtonLongPressChange(this.buttonLongPress);
        });
        this.aiLongPressBtnEl = longBtn;
        this.dockBarEl.append(shortBtn, longBtn);
      }

      if (aiCtrls.vision) {
        const sel = document.createElement('select');
        sel.className = 'ai-vision-select';
        sel.setAttribute('aria-label', t('웹캠 시나리오 선택', 'Webcam scenario'));
        sel.title = t('Gemma 4 웹캠 분석 시나리오', 'Gemma 4 webcam vision scenario');
        const scenarios: Array<{ id: VisionScenario; label: string }> = [
          { id: 'focus', label: t('웹캠: 집중 중', 'Cam: Focused') },
          { id: 'sleepy', label: t('웹캠: 졸고 있음', 'Cam: Sleepy') },
          { id: 'empty_cup', label: t('웹캠: 빈 컵', 'Cam: Empty Cup') },
          { id: 'dark_desk', label: t('웹캠: 어두운 방', 'Cam: Dark Desk') },
        ];
        for (const sc of scenarios) {
          const opt = document.createElement('option');
          opt.value = sc.id;
          opt.textContent = sc.label;
          sel.appendChild(opt);
        }
        sel.value = this.visionScenario;
        sel.addEventListener('change', () => {
          this.visionScenario = sel.value as VisionScenario;
          this.callbacks.onVisionScenarioChange(this.visionScenario);
        });
        this.aiVisionSelectEl = sel;
        this.dockBarEl.appendChild(sel);
      }
    }

    if (stepTotal > 0) {
      if (this.dockBarEl.childElementCount > 0) {
        const div = document.createElement('span');
        div.className = 'dock-divider';
        div.setAttribute('aria-hidden', 'true');
        this.dockBarEl.appendChild(div);
      }

      const stepper = document.createElement('div');
      stepper.className = 'stepper-controls';
      stepper.setAttribute('role', 'group');
      stepper.setAttribute('aria-label', t('단계 이동', 'Step navigation'));

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'dock-action-btn';
      prevBtn.textContent = '‹';
      prevBtn.title = t('이전 단계', 'Previous step');
      prevBtn.setAttribute('aria-label', t('이전 단계', 'Previous step'));
      prevBtn.addEventListener('click', () => this.callbacks.onStepChange(-1, false));

      const count = document.createElement('span');
      count.className = 'step-count';
      count.textContent = `${this.currentStepIndex + 1}/${stepTotal}`;
      this.stepCountEl = count;

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'dock-action-btn';
      nextBtn.textContent = '›';
      nextBtn.title = t('다음 단계', 'Next step');
      nextBtn.setAttribute('aria-label', t('다음 단계', 'Next step'));
      nextBtn.addEventListener('click', () => this.callbacks.onStepChange(1, false));

      const autoBtn = document.createElement('button');
      autoBtn.type = 'button';
      autoBtn.className = 'dock-action-btn';
      autoBtn.setAttribute('aria-pressed', this.isAutoPlaying ? 'true' : 'false');
      autoBtn.textContent = this.isAutoPlaying ? t('⏸ 정지', '⏸ Pause') : t('▶ 자동', '▶ Auto');
      autoBtn.title = this.isAutoPlaying ? t('자동 재생 정지', 'Pause auto-play') : t('단계 자동 재생', 'Auto-play steps');
      autoBtn.setAttribute('aria-label', t('단계 자동 재생', 'Auto-play steps'));
      autoBtn.addEventListener('click', () => this.callbacks.onStepAutoPlayToggle());
      this.stepAutoBtnEl = autoBtn;

      stepper.append(prevBtn, count, nextBtn, autoBtn);
      this.dockBarEl.appendChild(stepper);
    }

    if (this.canUndo || this.canRedo) {
      this.appendUndoRedoButtons();
    }

    this.dockBarEl.hidden = this.dockBarEl.childElementCount === 0;
    this.syncDockBarActiveButtons();
  }

  private syncDockBarActiveButtons(): void {
    const tray = this.dockTrayState;
    this.dockWrapEl.querySelectorAll<HTMLButtonElement>('[data-dock-action]').forEach((btn) => {
      const act = btn.dataset.dockAction;
      let pressed = false;
      if (tray?.kind === 'place' && act === `place:${tray.componentType}`) pressed = true;
      else if (tray?.kind === 'wire' && act === 'wire') pressed = true;
      else if (tray?.kind === 'move' && act === 'move') pressed = true;
      else if (tray?.kind === 'edit-wire' && act === 'edit-wire') pressed = true;
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    });
  }

  private renderDockTray(): void {
    const state = this.dockTrayState;
    if (!state) {
      this.dockTrayEl.hidden = true;
      this.renderedTrayKindKey = '';
      this.trayRowInputEl = null;
      this.trayColSelectEl = null;
      this.trayValidityEl = null;
      this.trayAngleEl = null;
      this.trayCommitBtnEl = null;
      return;
    }

    this.dockTrayEl.hidden = false;

    if (state.kind === 'wire') {
      const key = `wire:${this.selectedWireColor}:${this.wirePickActive}`;
      if (this.renderedTrayKindKey === key) return;
      this.renderedTrayKindKey = key;
      this.renderWireDockTray();
      return;
    }

    if (state.kind === 'edit-wire') {
      this.renderedTrayKindKey = `edit-wire:${state.sourceId}`;
      this.renderEditWireDockTray(state);
      return;
    }

    // Place or Move component tray: ultra-compact single row, preserves input focus
    const key =
      state.kind === 'place'
        ? `place:${state.componentType}`
        : `move:${state.sourceId}`;

    if (this.renderedTrayKindKey === key && this.trayRowInputEl && this.trayColSelectEl) {
      if (document.activeElement !== this.trayRowInputEl) {
        this.trayRowInputEl.value = String(state.anchorRow);
      }
      if (document.activeElement !== this.trayColSelectEl) {
        this.trayColSelectEl.value = state.anchorCol;
      }
      if (this.trayValidityEl) {
        this.trayValidityEl.dataset.valid = state.valid ? 'true' : 'false';
        this.trayValidityEl.textContent = state.valid ? state.summary : state.reason ?? t('충돌', 'Conflict');
      }
      if (this.trayAngleEl) {
        this.trayAngleEl.textContent = state.angleLabel;
      }
      if (this.trayCommitBtnEl) {
        this.trayCommitBtnEl.disabled =
          !state.valid || (state.kind === 'move' && !state.changed);
      }
      return;
    }

    this.renderedTrayKindKey = key;
    this.dockTrayEl.replaceChildren();

    const isButton = state.preview.type === 'button';

    // Compact 1-row controls bar: [icon+name] [coord pill] [row][col] [←↑↓→] [↻ 90°] | [✓] [✕] [🗑]
    const row = document.createElement('div');
    row.className = 'dock-tray-row';

    const chip = document.createElement('span');
    chip.className = 'dock-tray-title';
    chip.innerHTML = `${COMP_TYPE_ICONS[state.preview.type]}<span>${
      state.kind === 'place' ? COMP_TYPE_NAMES[state.componentType] : state.preview.label
    }</span>`;

    const validity = document.createElement('span');
    validity.className = 'dock-validity';
    validity.dataset.valid = state.valid ? 'true' : 'false';
    validity.textContent = state.valid ? state.summary : state.reason ?? t('충돌', 'Conflict');
    this.trayValidityEl = validity;

    const rowInput = document.createElement('input');
    rowInput.type = 'number';
    rowInput.className = 'dock-num-input';
    rowInput.min = '1';
    rowInput.max = '30';
    rowInput.step = '1';
    rowInput.value = String(state.anchorRow);
    rowInput.title = t('브레드보드 행 (1~30)', 'Breadboard row (1–30)');
    rowInput.setAttribute('aria-label', t('브레드보드 행 번호 (1~30)', 'Breadboard row (1–30)'));
    rowInput.addEventListener('input', () => {
      const parsed = Number(rowInput.value);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 30) {
        this.callbacks.onPreviewSetCoords(
          parsed,
          (colSelect.value as BreadboardMainCol) || state.anchorCol
        );
      }
    });
    this.trayRowInputEl = rowInput;

    const colSelect = document.createElement('select');
    colSelect.className = 'dock-col-select';
    colSelect.title = isButton ? t('중앙 홈 E·F 고정', 'Fixed across center ravine E·F') : t('브레드보드 열 (A~J)', 'Breadboard column (A–J)');
    colSelect.setAttribute('aria-label', t('브레드보드 열 (A~J)', 'Breadboard column (A–J)'));
    for (const c of MAIN_COL_OPTIONS) {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = isButton && c === 'E' ? 'E·F' : c;
      colSelect.appendChild(opt);
    }
    colSelect.value = state.anchorCol;
    if (isButton) colSelect.disabled = true;
    colSelect.addEventListener('change', () => {
      const r = Number(rowInput.value) || state.anchorRow;
      this.callbacks.onPreviewSetCoords(r, colSelect.value as BreadboardMainCol);
    });
    this.trayColSelectEl = colSelect;

    // Compact arrow nudge pad
    const nudgeGroup = document.createElement('div');
    nudgeGroup.className = 'dock-nudge-group';
    nudgeGroup.setAttribute('role', 'group');
    nudgeGroup.setAttribute('aria-label', t('방향 이동', 'Nudge direction'));
    const nudges: Array<{ label: string; aria: string; dr: number; dc: number }> = [
      { label: '←', aria: t('왼쪽으로 한 칸 (←)', 'Move left (←)'), dr: 0, dc: -1 },
      { label: '↑', aria: t('위로 한 칸 (↑)', 'Move up (↑)'), dr: -1, dc: 0 },
      { label: '↓', aria: t('아래로 한 칸 (↓)', 'Move down (↓)'), dr: 1, dc: 0 },
      { label: '→', aria: t('오른쪽으로 한 칸 (→)', 'Move right (→)'), dr: 0, dc: 1 },
    ];
    for (const n of nudges) {
      const nb = document.createElement('button');
      nb.type = 'button';
      nb.className = 'dock-nudge-btn';
      nb.textContent = n.label;
      nb.title = n.aria;
      nb.setAttribute('aria-label', n.aria);
      if (isButton && n.dc !== 0) nb.disabled = true;
      nb.addEventListener('click', () => this.callbacks.onPreviewNudge(n.dr, n.dc));
      nudgeGroup.appendChild(nb);
    }

    // 90° Rotate button with inline angle label
    const rotateBtn = document.createElement('button');
    rotateBtn.type = 'button';
    rotateBtn.className = 'dock-icon-btn';
    rotateBtn.title = t('90° 회전 (단축키 R)', 'Rotate 90° (R)');
    rotateBtn.setAttribute('aria-label', t('90도 회전', 'Rotate 90°'));
    const rotIcon = document.createElement('span');
    rotIcon.innerHTML = ICONS.rotate;
    const angleSpan = document.createElement('span');
    angleSpan.className = 'mono';
    angleSpan.textContent = state.angleLabel;
    this.trayAngleEl = angleSpan;
    rotateBtn.append(rotIcon, angleSpan);
    rotateBtn.addEventListener('click', () => this.callbacks.onPreviewFlipRotate());

    // Icon actions: Confirm (✓) / Cancel (✕) / Delete (🗑)
    const actions = document.createElement('div');
    actions.className = 'dock-tray-actions';

    const commitBtn = document.createElement('button');
    commitBtn.type = 'button';
    commitBtn.className = 'dock-icon-btn is-confirm';
    commitBtn.innerHTML = ICONS.check;
    commitBtn.title = state.kind === 'place' ? t('배치 확정 (Enter)', 'Confirm placement (Enter)') : t('위치 확정 (Enter)', 'Confirm move (Enter)');
    commitBtn.setAttribute('aria-label', state.kind === 'place' ? t('배치 확정', 'Confirm placement') : t('위치 확정', 'Confirm move'));
    commitBtn.disabled = !state.valid || (state.kind === 'move' && !state.changed);
    commitBtn.addEventListener('click', () => this.callbacks.onPreviewCommit());
    this.trayCommitBtnEl = commitBtn;

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'dock-icon-btn';
    cancelBtn.innerHTML = ICONS.close;
    cancelBtn.title = t('취소 (Esc)', 'Cancel (Esc)');
    cancelBtn.setAttribute('aria-label', t('취소', 'Cancel'));
    cancelBtn.addEventListener('click', () => this.callbacks.onPreviewCancel());

    actions.append(commitBtn, cancelBtn);

    if (state.kind === 'move' && this.currentMode === 'editor') {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'dock-icon-btn is-danger';
      delBtn.innerHTML = ICONS.trash;
      delBtn.title = t('부품 삭제', 'Delete component');
      delBtn.setAttribute('aria-label', t('부품 삭제', 'Delete component'));
      delBtn.addEventListener('click', () => this.callbacks.onEditorRemoveComponent(state.sourceId));
      actions.appendChild(delBtn);
    }

    row.append(chip, validity, rowInput, colSelect, nudgeGroup, rotateBtn, actions);
    this.dockTrayEl.appendChild(row);
  }

  private renderWireDockTray(): void {
    this.dockTrayEl.replaceChildren();
    this.trayRowInputEl = null;
    this.trayColSelectEl = null;
    this.trayValidityEl = null;
    this.trayAngleEl = null;
    this.trayCommitBtnEl = null;

    const row = document.createElement('div');
    row.className = 'dock-tray-row';

    const pickBtn = document.createElement('button');
    pickBtn.type = 'button';
    pickBtn.className = 'dock-icon-btn';
    pickBtn.setAttribute('aria-pressed', this.wirePickActive ? 'true' : 'false');
    pickBtn.title = t('3D에서 핀/구멍 두 곳을 클릭해 연결', 'Click two pins/holes in 3D to connect');
    pickBtn.innerHTML = `${ICONS.pin}<span>${t('3D 찍기', '3D Pick')}</span>`;
    pickBtn.addEventListener('click', () => {
      const next = !this.wirePickActive;
      this.setWirePickState(next);
      this.callbacks.onEditorToggleWirePick(next);
    });

    const fromSel = this.buildEndpointSelect(t('시작점', 'Start point'), 'esp32:D26');
    const toSel = this.buildEndpointSelect(t('도착점', 'End point'), 'bb:E:10');

    const colorRow = document.createElement('div');
    colorRow.className = 'dock-color-dots';
    colorRow.setAttribute('role', 'group');
    colorRow.setAttribute('aria-label', t('점퍼선 색상', 'Wire color'));
    for (const c of WIRE_COLORS) {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'wire-swatch-btn';
      sw.style.background = c.hex;
      sw.title = c.label;
      sw.setAttribute('aria-label', c.label);
      sw.setAttribute('aria-pressed', this.selectedWireColor === c.id ? 'true' : 'false');
      sw.addEventListener('click', () => {
        this.selectedWireColor = c.id;
        this.renderedTrayKindKey = '';
        this.renderDockTray();
      });
      colorRow.appendChild(sw);
    }

    const connectBtn = document.createElement('button');
    connectBtn.type = 'button';
    connectBtn.className = 'dock-icon-btn is-confirm';
    connectBtn.innerHTML = ICONS.check;
    connectBtn.title = t('점퍼선 연결', 'Connect wire');
    connectBtn.setAttribute('aria-label', t('점퍼선 연결', 'Connect wire'));
    connectBtn.addEventListener('click', () => {
      const fromEp = this.parseEndpointValue(fromSel.value);
      const toEp = this.parseEndpointValue(toSel.value);
      if (fromEp && toEp) {
        this.callbacks.onEditorAddWire(fromEp, toEp, this.selectedWireColor);
      }
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'dock-icon-btn';
    closeBtn.innerHTML = ICONS.close;
    closeBtn.title = t('닫기 (Esc)', 'Close (Esc)');
    closeBtn.setAttribute('aria-label', t('닫기', 'Close'));
    closeBtn.addEventListener('click', () => this.callbacks.onPreviewCancel());

    row.append(pickBtn, fromSel, toSel, colorRow, connectBtn, closeBtn);
    this.dockTrayEl.appendChild(row);
  }

  private renderEditWireDockTray(
    state: Extract<NonNullable<DockTrayState>, { kind: 'edit-wire' }>
  ): void {
    this.dockTrayEl.replaceChildren();
    this.trayRowInputEl = null;
    this.trayColSelectEl = null;
    this.trayValidityEl = null;
    this.trayAngleEl = null;
    this.trayCommitBtnEl = null;

    // Sleek 1-row wire editor: [● fromSel + 📍] [⇄] [● toSel + 📍] [color dots] | [✓] [✕] [🗑]
    const row = document.createElement('div');
    row.className = 'dock-tray-row';

    const buildEndChip = (end: 'from' | 'to', ep: Endpoint) => {
      const isActive = state.activeEnd === end;
      const chip = document.createElement('div');
      chip.className = isActive ? 'wire-end-chip is-active' : 'wire-end-chip';
      chip.dataset.wireEnd = end;
      chip.title =
        end === 'from'
          ? t('시작점 (클릭 또는 Tab으로 선택 후 방향키로 이동)', 'Start end (click or Tab, then nudge with arrows)')
          : t('도착점 (클릭 또는 Tab으로 선택 후 방향키로 이동)', 'Target end (click or Tab, then nudge with arrows)');

      const dot = document.createElement('span');
      dot.className = 'wire-end-dot';
      dot.addEventListener('click', () => this.callbacks.onWireEditSetActiveEnd(end));

      const sel = this.buildEndpointSelect(
        end === 'from' ? t('시작점', 'Start point') : t('도착점', 'End point'),
        serializeEndpointValue(ep)
      );
      sel.addEventListener('focus', () => {
        if (state.activeEnd !== end) {
          this.callbacks.onWireEditSetActiveEnd(end);
        }
      });
      sel.addEventListener('change', () => {
        const nextEp = this.parseEndpointValue(sel.value);
        if (nextEp) {
          this.callbacks.onWireEditChange(end === 'from' ? { from: nextEp } : { to: nextEp });
        }
      });

      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = 'dock-icon-btn';
      pickBtn.style.height = '24px';
      pickBtn.style.minWidth = '24px';
      pickBtn.style.padding = '0';
      pickBtn.style.border = '0';
      pickBtn.innerHTML = ICONS.pin;
      pickBtn.title = end === 'from' ? t('시작점 3D 찍기', 'Pick start in 3D') : t('도착점 3D 찍기', 'Pick end in 3D');
      pickBtn.setAttribute('aria-label', end === 'from' ? t('시작점 3D 찍기', 'Pick start in 3D') : t('도착점 3D 찍기', 'Pick end in 3D'));
      pickBtn.setAttribute('aria-pressed', state.pickingEnd === end ? 'true' : 'false');
      pickBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.callbacks.onWireEditTogglePickEnd(end);
      });

      chip.addEventListener('click', () => {
        if (state.activeEnd !== end) {
          this.callbacks.onWireEditSetActiveEnd(end);
        }
      });

      chip.append(dot, sel, pickBtn);
      return chip;
    };

    const fromChip = buildEndChip('from', state.draft.from);

    const swapBtn = document.createElement('button');
    swapBtn.type = 'button';
    swapBtn.className = 'dock-icon-btn';
    swapBtn.innerHTML = ICONS.swap;
    swapBtn.title = t('시작점 ↔ 도착점 맞바꾸기', 'Swap start & end');
    swapBtn.setAttribute('aria-label', t('시작점과 도착점 맞바꾸기', 'Swap start and end'));
    swapBtn.addEventListener('click', () => this.callbacks.onWireEditSwap());

    const toChip = buildEndChip('to', state.draft.to);

    const colorRow = document.createElement('div');
    colorRow.className = 'dock-color-dots';
    colorRow.setAttribute('role', 'group');
    colorRow.setAttribute('aria-label', t('점퍼선 색상', 'Wire color'));
    for (const c of WIRE_COLORS) {
      const sw = document.createElement('button');
      sw.type = 'button';
      sw.className = 'wire-swatch-btn';
      sw.style.background = c.hex;
      sw.title = c.label;
      sw.setAttribute('aria-label', c.label);
      sw.setAttribute('aria-pressed', state.draft.color === c.id ? 'true' : 'false');
      sw.addEventListener('click', () => this.callbacks.onWireEditChange({ color: c.id }));
      colorRow.appendChild(sw);
    }

    const actions = document.createElement('div');
    actions.className = 'dock-tray-actions';

    if (!state.valid) {
      const errPill = document.createElement('span');
      errPill.className = 'dock-validity';
      errPill.dataset.valid = 'false';
      errPill.textContent = t('동일 지점', 'Same point');
      errPill.title = state.reason ?? t('시작점과 도착점이 같아요', 'Start and end points are identical');
      actions.appendChild(errPill);
    }

    const commitBtn = document.createElement('button');
    commitBtn.type = 'button';
    commitBtn.className = 'dock-icon-btn is-confirm';
    commitBtn.innerHTML = ICONS.check;
    commitBtn.title = t('확정 (Enter)', 'Confirm (Enter)');
    commitBtn.setAttribute('aria-label', t('위치 확정', 'Confirm'));
    commitBtn.disabled = !state.valid || !state.changed;
    commitBtn.addEventListener('click', () => this.callbacks.onWireEditCommit());

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'dock-icon-btn';
    cancelBtn.innerHTML = ICONS.close;
    cancelBtn.title = t('취소 (Esc)', 'Cancel (Esc)');
    cancelBtn.setAttribute('aria-label', t('취소', 'Cancel'));
    cancelBtn.addEventListener('click', () => this.callbacks.onPreviewCancel());

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'dock-icon-btn is-danger';
    delBtn.innerHTML = ICONS.trash;
    delBtn.title = t('점퍼선 삭제', 'Delete wire');
    delBtn.setAttribute('aria-label', t('점퍼선 삭제', 'Delete wire'));
    delBtn.addEventListener('click', () => this.callbacks.onEditorRemoveWire(state.sourceId));

    actions.append(commitBtn, cancelBtn, delBtn);
    row.append(fromChip, swapBtn, toChip, colorRow, actions);
    this.dockTrayEl.appendChild(row);
  }

  private buildEndpointSelect(ariaLabel: string, defaultValue: string): HTMLSelectElement {
    const select = document.createElement('select');
    select.className = 'dock-wire-select';
    select.setAttribute('aria-label', ariaLabel);

    const espGroup = document.createElement('optgroup');
    espGroup.label = t('ESP32 핀', 'ESP32 Pins');
    for (const pin of ESP32_PIN_OPTIONS) {
      const opt = document.createElement('option');
      opt.value = `esp32:${pin}`;
      opt.textContent = pin === 'GND1' ? 'GND (L)' : pin === 'GND2' ? 'GND (R)' : `ESP32 ${pin}`;
      espGroup.appendChild(opt);
    }
    select.appendChild(espGroup);

    const railGroup = document.createElement('optgroup');
    railGroup.label = t('전원 레일', 'Power Rails');
    for (const col of ['L+', 'L-', 'R+', 'R-'] as const) {
      for (let row = 1; row <= 30; row++) {
        const opt = document.createElement('option');
        opt.value = `bb:${col}:${row}`;
        opt.textContent = `${col}${row}`;
        railGroup.appendChild(opt);
      }
    }
    select.appendChild(railGroup);

    const mainGroup = document.createElement('optgroup');
    mainGroup.label = t('브레드보드 (A~J)', 'Breadboard (A–J)');
    for (let r = 1; r <= 30; r++) {
      for (const col of MAIN_COL_OPTIONS) {
        const opt = document.createElement('option');
        opt.value = `bb:${col}:${r}`;
        opt.textContent = `${col}${r}`;
        mainGroup.appendChild(opt);
      }
    }
    select.appendChild(mainGroup);

    select.value = defaultValue;
    return select;
  }

  private parseEndpointValue(val: string): Endpoint | null {
    if (val.startsWith('esp32:')) {
      return { kind: 'esp32', pin: val.slice(6) as Esp32PinId };
    }
    if (val.startsWith('bb:')) {
      const parts = val.slice(3).split(':');
      if (parts.length === 2) {
        const col = parts[0] as BreadboardCol;
        const row = Number(parts[1]);
        if (row >= 1 && row <= 30) {
          return { kind: 'breadboard', hole: { col, row } };
        }
      }
    }
    return null;
  }

  // ==========================================================================
  // Native Modal Dialog 1: Large Booklet Glossary + Top Bookmarks + Lightbox
  // ==========================================================================

  private buildGlossaryBookletDialog(): {
    dialog: HTMLDialogElement;
    searchInput: HTMLInputElement;
    bookmarksEl: HTMLDivElement;
    spreadStageEl: HTMLDivElement;
    prevBtn: HTMLButtonElement;
    nextBtn: HTMLButtonElement;
    pageCounterEl: HTMLSpanElement;
  } {
    const dialog = document.createElement('dialog');
    dialog.id = 'glossary-dialog';
    dialog.className = 'lab-dialog glossary-booklet';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'glossary-dialog-title');

    const { closeAnimated } = enhanceModalDialog(dialog);

    const head = document.createElement('div');
    head.className = 'book-head';

    const headLeft = document.createElement('div');
    headLeft.className = 'book-head-left';

    const h1 = document.createElement('h1');
    h1.id = 'glossary-dialog-title';
    h1.textContent = t('초심자 전자·ESP32 용어 사전', 'Beginner Electronics & ESP32 Glossary');

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'field-input book-search';
    searchInput.placeholder = t('용어 검색 (GND, 저항, PWM...)', 'Search terms (GND, Resistor, PWM...)');
    searchInput.setAttribute('aria-label', t('용어 검색', 'Search glossary'));
    searchInput.addEventListener('input', () => {
      this.applyGlossaryFilter();
    });

    headLeft.append(h1, searchInput);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn';
    closeBtn.textContent = t('닫기', 'Close');
    closeBtn.addEventListener('click', () => closeAnimated());

    head.append(headLeft, closeBtn);

    const bookmarksEl = document.createElement('div');
    bookmarksEl.className = 'book-bookmarks';
    bookmarksEl.setAttribute('role', 'navigation');
    bookmarksEl.setAttribute('aria-label', t('용어 사전 섹션 북마크 목차', 'Glossary section bookmarks'));

    const spreadStageEl = document.createElement('div');
    spreadStageEl.className = 'book-spread-stage';

    const foot = document.createElement('div');
    foot.className = 'book-nav-foot';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'btn';
    prevBtn.textContent = t('◀ 이전 쪽', '◀ Prev');
    prevBtn.addEventListener('click', () => this.turnBookPage(-1));

    const center = document.createElement('div');
    center.className = 'book-nav-center';
    const pageCounterEl = document.createElement('span');
    pageCounterEl.className = 'book-page-counter';
    const navHint = document.createElement('span');
    navHint.className = 'book-nav-hint';
    navHint.textContent = t('← / → 페이지 넘김 · 그림 클릭 시 확대', '← / → flip pages · click diagram to zoom');
    center.append(pageCounterEl, navHint);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'btn';
    nextBtn.textContent = t('다음 쪽 ▶', 'Next ▶');
    nextBtn.addEventListener('click', () => this.turnBookPage(1));

    foot.append(prevBtn, center, nextBtn);

    dialog.append(head, bookmarksEl, spreadStageEl, foot);
    return { dialog, searchInput, bookmarksEl, spreadStageEl, prevBtn, nextBtn, pageCounterEl };
  }

  private buildLightboxDialog(): {
    dialog: HTMLDialogElement;
    titleEl: HTMLHeadingElement;
    stageEl: HTMLDivElement;
    captionEl: HTMLParagraphElement;
    analogyEl: HTMLParagraphElement;
  } {
    const dialog = document.createElement('dialog');
    dialog.id = 'glossary-lightbox';
    dialog.className = 'lab-dialog lightbox-dialog';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'lightbox-title');

    const { closeAnimated } = enhanceModalDialog(dialog);

    const head = document.createElement('div');
    head.className = 'dialog-head';
    const titleEl = document.createElement('h1');
    titleEl.id = 'lightbox-title';
    titleEl.textContent = t('시각자료 크게 보기', 'Diagram Lightbox');
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn';
    closeBtn.textContent = t('닫기', 'Close');
    closeBtn.autofocus = true;
    closeBtn.addEventListener('click', () => closeAnimated());
    head.append(titleEl, closeBtn);

    const body = document.createElement('div');
    body.className = 'dialog-body';

    const stageEl = document.createElement('div');
    stageEl.className = 'lightbox-stage';

    const captionEl = document.createElement('p');
    captionEl.className = 'ins-prose';
    captionEl.style.fontWeight = '600';

    const analogyEl = document.createElement('p');
    analogyEl.className = 'book-analogy-box';

    body.append(stageEl, captionEl, analogyEl);

    const foot = document.createElement('div');
    foot.className = 'dialog-foot';
    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn btn-primary';
    okBtn.textContent = t('사전으로 돌아가기', 'Back to Glossary');
    okBtn.addEventListener('click', () => closeAnimated());
    foot.appendChild(okBtn);

    dialog.append(head, body, foot);
    return { dialog, titleEl, stageEl, captionEl, analogyEl };
  }

  private openVisualLightbox(entry: GlossaryEntry, visual: GlossaryVisualAsset): void {
    this.lightboxTitleEl.textContent = entry.term;
    this.lightboxStageEl.className =
      visual.kind === 'svg' ? 'lightbox-stage is-svg' : 'lightbox-stage';
    mountVisualContent(this.lightboxStageEl, visual);
    this.lightboxCaptionEl.textContent = visual.caption;
    this.lightboxAnalogyEl.textContent = `${t('쉬운 비유: ', 'Analogy: ')}${stripGlossaryMarkup(entry.analogy)}`;

    if (!this.lightboxDialog.open) {
      this.lightboxDialog.showModal();
    }
  }

  public openGlossary(highlightTermId?: string): void {
    this.glossaryHighlightedId = highlightTermId ? highlightTermId.toLowerCase() : null;
    this.pinnedBookmarkSection = null;
    this.glossarySearchInput.value = '';
    this.glossaryFiltered = [...this.orderedGlossary];

    const perSpread = this.getPagesPerSpread();
    if (this.glossaryHighlightedId) {
      const idx = this.glossaryFiltered.findIndex(
        (e) => e.id.toLowerCase() === this.glossaryHighlightedId
      );
      this.bookPageIndex = idx >= 0 ? Math.floor(idx / perSpread) * perSpread : 0;
      if (idx >= 0) {
        this.pinnedBookmarkSection = this.glossaryFiltered[idx].category;
      }
    } else {
      this.bookPageIndex = 0;
    }

    this.renderBookBookmarks();
    this.renderBookSpread();

    if (!this.glossaryDialog.open) {
      this.glossaryDialog.showModal();
    }
  }

  private applyGlossaryFilter(): void {
    const q = this.glossarySearchInput.value.trim().toLowerCase();
    this.glossaryHighlightedId = null;
    this.pinnedBookmarkSection = null;
    if (!q) {
      this.glossaryFiltered = [...this.orderedGlossary];
    } else {
      this.glossaryFiltered = this.orderedGlossary.filter(
        (entry) =>
          entry.term.toLowerCase().includes(q) ||
          entry.id.toLowerCase().includes(q) ||
          entry.shortTip.toLowerCase().includes(q) ||
          entry.detail.toLowerCase().includes(q)
      );
    }
    this.bookPageIndex = 0;
    this.renderBookBookmarks();
    this.renderBookSpread();
  }

  private jumpToGlossarySection(category: GlossaryCategory): void {
    if (this.glossarySearchInput.value.trim().length > 0) {
      this.glossarySearchInput.value = '';
      this.glossaryFiltered = [...this.orderedGlossary];
    }
    const idx = this.glossaryFiltered.findIndex((e) => e.category === category);
    if (idx < 0) return;
    const perSpread = this.getPagesPerSpread();
    const targetStart = Math.floor(idx / perSpread) * perSpread;
    const dir = targetStart >= this.bookPageIndex ? 'next' : 'prev';
    this.bookPageIndex = targetStart;
    this.pinnedBookmarkSection = category;
    this.glossaryHighlightedId = this.glossaryFiltered[idx].id.toLowerCase();
    this.renderBookSpread(dir);
  }

  private turnBookPage(deltaSpread: number): void {
    const total = this.glossaryFiltered.length;
    if (total === 0) return;
    const perSpread = this.getPagesPerSpread();
    const maxStart = Math.floor((total - 1) / perSpread) * perSpread;
    const nextStart = Math.min(maxStart, Math.max(0, this.bookPageIndex + deltaSpread * perSpread));
    if (nextStart === this.bookPageIndex) return;
    this.bookPageIndex = nextStart;
    this.pinnedBookmarkSection = null;
    this.glossaryHighlightedId = null;
    this.renderBookSpread(deltaSpread > 0 ? 'next' : 'prev');
  }

  private resolveActiveBookmarkSection(): GlossaryCategory | null {
    const visibleEntries = this.glossaryFiltered.slice(
      this.bookPageIndex,
      this.bookPageIndex + this.getPagesPerSpread()
    );
    if (visibleEntries.length === 0) return null;
    if (
      this.pinnedBookmarkSection &&
      visibleEntries.some((e) => e.category === this.pinnedBookmarkSection)
    ) {
      return this.pinnedBookmarkSection;
    }
    return visibleEntries[0].category;
  }

  private renderBookBookmarks(): void {
    this.bookBookmarksEl.replaceChildren();
    const activeCat = this.resolveActiveBookmarkSection();

    for (const sec of GLOSSARY_SECTIONS) {
      const firstIdx = this.orderedGlossary.findIndex((e) => e.category === sec.id);
      const count = this.orderedGlossary.filter((e) => e.category === sec.id).length;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bookmark-tab';
      btn.dataset.section = sec.id;
      btn.style.setProperty('--bm-color', sec.colorVar);
      if (activeCat === sec.id) {
        btn.setAttribute('aria-current', 'true');
      }

      const name = document.createElement('span');
      name.textContent = sec.label;
      const meta = document.createElement('span');
      meta.className = 'bookmark-count';
      meta.textContent = firstIdx >= 0 ? `p.${firstIdx + 1} (${count})` : `(${count})`;

      btn.append(name, meta);
      btn.addEventListener('click', () => this.jumpToGlossarySection(sec.id));
      this.bookBookmarksEl.appendChild(btn);
    }
  }

  private syncActiveBookmark(): void {
    const activeCat = this.resolveActiveBookmarkSection();
    this.bookBookmarksEl.querySelectorAll<HTMLButtonElement>('.bookmark-tab').forEach((btn) => {
      if (btn.dataset.section === activeCat) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  private renderBookSpread(flipDir?: 'next' | 'prev'): void {
    const total = this.glossaryFiltered.length;
    const perSpread = this.getPagesPerSpread();
    this.bookPageIndex =
      total === 0 ? 0 : Math.min(Math.floor((total - 1) / perSpread) * perSpread, this.bookPageIndex);

    this.bookSpreadStageEl.classList.remove('flip-next', 'flip-prev');
    if (flipDir) {
      void this.bookSpreadStageEl.offsetWidth;
      this.bookSpreadStageEl.classList.add(flipDir === 'next' ? 'flip-next' : 'flip-prev');
    }

    this.bookSpreadStageEl.replaceChildren();

    if (total === 0) {
      const emptyLeft = document.createElement('div');
      emptyLeft.className = 'book-page page-left is-blank';
      emptyLeft.textContent = t('검색어와 일치하는 용어가 없어요.', 'No matching terms found.');
      const spine = document.createElement('div');
      spine.className = 'book-spine';
      const emptyRight = document.createElement('div');
      emptyRight.className = 'book-page page-right is-blank';
      emptyRight.textContent = t('상단 북마크를 누르면 전체 섹션으로 돌아가요.', 'Click a section tab above to browse all terms.');
      this.bookSpreadStageEl.append(emptyLeft, spine, emptyRight);

      this.bookPrevBtn.disabled = true;
      this.bookNextBtn.disabled = true;
      this.bookPageCounterEl.textContent = t('0 / 0쪽', '0 / 0');
      this.syncActiveBookmark();
      return;
    }

    const leftEntry = this.glossaryFiltered[this.bookPageIndex];
    const rightEntry = perSpread === 2 ? this.glossaryFiltered[this.bookPageIndex + 1] : undefined;

    const leftPage = this.buildBookPage(leftEntry, this.bookPageIndex + 1, 'left');
    const spine = document.createElement('div');
    spine.className = 'book-spine';
    spine.setAttribute('aria-hidden', 'true');

    const rightPage = rightEntry
      ? this.buildBookPage(rightEntry, this.bookPageIndex + 2, 'right')
      : this.buildBlankRightPage();

    this.bookSpreadStageEl.append(leftPage, spine, rightPage);

    const spreadNum = Math.floor(this.bookPageIndex / perSpread) + 1;
    const totalSpreads = Math.ceil(total / perSpread);
    const leftNum = this.bookPageIndex + 1;
    const rightNum = Math.min(total, this.bookPageIndex + perSpread);
    this.bookPageCounterEl.textContent =
      leftNum === rightNum
        ? t(`${leftNum} / ${total}쪽 · ${spreadNum} / ${totalSpreads} 펼침`, `p.${leftNum} / ${total} · Spread ${spreadNum}/${totalSpreads}`)
        : t(`${leftNum}–${rightNum} / ${total}쪽 · ${spreadNum} / ${totalSpreads} 펼침`, `p.${leftNum}–${rightNum} / ${total} · Spread ${spreadNum}/${totalSpreads}`);

    this.bookPrevBtn.disabled = this.bookPageIndex <= 0;
    this.bookNextBtn.disabled = this.bookPageIndex + perSpread >= total;
    this.syncActiveBookmark();
  }

  private buildBookPage(
    entry: GlossaryEntry,
    pageNum: number,
    side: 'left' | 'right'
  ): HTMLElement {
    const page = document.createElement('article');
    page.className = `book-page page-${side} scroll-pane`;
    page.dataset.glossaryId = entry.id.toLowerCase();
    if (this.glossaryHighlightedId && entry.id.toLowerCase() === this.glossaryHighlightedId) {
      page.classList.add('is-highlighted');
    }

    const secMeta = GLOSSARY_SECTIONS.find((s) => s.id === entry.category);

    const metaRow = document.createElement('div');
    metaRow.className = 'book-page-meta';
    const catSpan = document.createElement('span');
    catSpan.className = 'book-page-cat';
    const dot = document.createElement('i');
    dot.style.background = secMeta?.colorVar ?? 'var(--accent)';
    catSpan.append(dot, document.createTextNode(secMeta?.label ?? entry.category));

    const numSpan = document.createElement('span');
    numSpan.className = 'book-page-num';
    numSpan.textContent = `p. ${pageNum}`;
    metaRow.append(catSpan, numSpan);

    const title = document.createElement('h2');
    title.className = 'book-term-title';
    title.textContent = entry.term;

    page.append(metaRow, title);

    const visual = this.glossaryVisuals[entry.id] ?? this.glossaryVisuals[entry.id.toLowerCase()];
    if (visual) {
      const visualBtn = document.createElement('button');
      visualBtn.type = 'button';
      visualBtn.className =
        visual.kind === 'svg' ? 'book-visual-btn is-svg' : 'book-visual-btn';
      visualBtn.setAttribute('aria-label', t(`${entry.term} 시각자료 크게 보기`, `Zoom diagram for ${entry.term}`));

      const box = document.createElement('div');
      box.className = 'book-visual-box';
      mountVisualContent(box, visual);

      const hint = document.createElement('span');
      hint.className = 'book-zoom-hint';
      hint.textContent = t('클릭해 크게 보기', 'Click to zoom');

      visualBtn.append(box, hint);
      visualBtn.addEventListener('click', () => this.openVisualLightbox(entry, visual));
      page.appendChild(visualBtn);

      if (visual.caption) {
        const cap = document.createElement('p');
        cap.className = 'book-visual-caption';
        cap.textContent = visual.caption;
        page.appendChild(cap);
      }
    }

    const detail = document.createElement('p');
    detail.className = 'ins-prose';
    detail.textContent = stripGlossaryMarkup(entry.detail);
    page.appendChild(detail);

    const analogy = document.createElement('div');
    analogy.className = 'book-analogy-box';
    const anaStrong = document.createElement('strong');
    anaStrong.textContent = t('쉬운 비유: ', 'Analogy: ');
    analogy.append(anaStrong, document.createTextNode(stripGlossaryMarkup(entry.analogy)));
    page.appendChild(analogy);

    if (entry.caution) {
      const caution = document.createElement('div');
      caution.className = 'book-caution-box';
      const cStrong = document.createElement('strong');
      cStrong.textContent = t('주의할 점: ', 'Caution: ');
      caution.append(cStrong, document.createTextNode(stripGlossaryMarkup(entry.caution)));
      page.appendChild(caution);
    }

    return page;
  }

  private buildBlankRightPage(): HTMLElement {
    const page = document.createElement('div');
    page.className = 'book-page page-right is-blank';
    page.textContent = t('용어 사전의 마지막 페이지예요.', 'End of Glossary.');
    return page;
  }

  // ==========================================================================
  // Native Modal Dialog 2: JSON Export / Import
  // ==========================================================================

  private buildJsonDialog(): {
    dialog: HTMLDialogElement;
    textarea: HTMLTextAreaElement;
    feedbackEl: HTMLParagraphElement;
  } {
    const dialog = document.createElement('dialog');
    dialog.id = 'json-dialog';
    dialog.className = 'lab-dialog';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'json-dialog-title');

    const { closeAnimated } = enhanceModalDialog(dialog);

    const head = document.createElement('div');
    head.className = 'dialog-head';
    const h1 = document.createElement('h1');
    h1.id = 'json-dialog-title';
    h1.textContent = t('회로 JSON 공유', 'Share Circuit JSON');
    const closeTop = document.createElement('button');
    closeTop.type = 'button';
    closeTop.className = 'btn';
    closeTop.textContent = t('닫기', 'Close');
    closeTop.addEventListener('click', () => closeAnimated());
    head.append(h1, closeTop);

    const body = document.createElement('div');
    body.className = 'dialog-body scroll-pane';

    const textarea = document.createElement('textarea');
    textarea.className = 'field-textarea';
    textarea.setAttribute('aria-label', t('회로 JSON 데이터', 'Circuit JSON data'));
    textarea.spellcheck = false;

    const feedbackEl = document.createElement('p');
    feedbackEl.className = 'glossary-status';
    feedbackEl.setAttribute('role', 'status');

    body.append(textarea, feedbackEl);

    const foot = document.createElement('div');
    foot.className = 'dialog-foot';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn';
    copyBtn.textContent = t('복사', 'Copy');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(textarea.value);
        feedbackEl.textContent = t('클립보드에 복사했어요.', 'Copied to clipboard.');
      } catch {
        feedbackEl.textContent = t('직접 전체 선택(Ctrl+A) 후 복사해 주세요.', 'Select all (Ctrl+A) and copy manually.');
      }
    });

    const dlBtn = document.createElement('button');
    dlBtn.type = 'button';
    dlBtn.className = 'btn';
    dlBtn.textContent = t('파일 저장', 'Save File');
    dlBtn.addEventListener('click', () => {
      const blob = new Blob([textarea.value], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${this.activePresetId || 'esp32-circuit'}.json`;
      a.click();
      URL.revokeObjectURL(url);
      feedbackEl.textContent = t('JSON 파일 다운로드를 시작했어요.', 'JSON file download started.');
    });

    const applyBtn = document.createElement('button');
    applyBtn.type = 'button';
    applyBtn.className = 'btn btn-primary';
    applyBtn.textContent = t('불러오기', 'Import');
    applyBtn.addEventListener('click', () => {
      const result = this.callbacks.onImportJson(textarea.value);
      if (result.ok) {
        feedbackEl.textContent = t('회로를 성공적으로 불러왔어요.', 'Circuit imported successfully.');
        closeAnimated();
      } else {
        feedbackEl.textContent = t(
          `불러오기 실패: ${result.error ?? 'JSON 형식을 확인해 주세요.'}`,
          `Import failed: ${result.error ?? 'Please check the JSON format.'}`
        );
      }
    });

    foot.append(copyBtn, dlBtn, applyBtn);
    dialog.append(head, body, foot);
    return { dialog, textarea, feedbackEl };
  }

  public openJsonDialog(): void {
    this.jsonTextarea.value = this.callbacks.onExportJson();
    this.jsonFeedbackEl.textContent = '';
    if (!this.jsonDialog.open) {
      this.jsonDialog.showModal();
    }
  }
}
