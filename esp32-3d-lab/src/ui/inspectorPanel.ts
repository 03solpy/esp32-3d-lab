import type {
  CircuitComponent,
  CircuitDiagnostic,
  CircuitPreset,
  ComponentGuideEntry,
  ComponentGuideId,
  Esp32PartId,
  Esp32PartInfo,
  Esp32PinId,
  Esp32PinInfo,
  InspectTarget,
  PinSafetyTier,
  SimulationState,
  WireDef,
} from '../types/circuit';
import { holeKey } from '../types/circuit';
import type { BreadboardHole, Endpoint } from '../types/circuit';
import { isEn, t } from '../i18n/lang';
import type { TooltipManager } from './tooltipManager';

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

export type InspectorTabId = 'guide' | 'code' | 'serial' | 'challenge';

export interface InspectorDataSources {
  esp32Pins: ReadonlyMap<Esp32PinId, Esp32PinInfo>;
  esp32Parts: ReadonlyMap<Esp32PartId, Esp32PartInfo>;
  componentGuides: ReadonlyMap<ComponentGuideId, ComponentGuideEntry>;
}

export interface InspectorCallbacks {
  onSelectStep: (stepIndex: number) => void;
  onClearSelection: () => void;
  onClearSerialLogs: () => void;
}

const TAB_ICONS: Record<InspectorTabId, string> = {
  guide:
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 7.5v3.5M8 5h.01"/></svg>',
  code:
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/></svg>',
  serial:
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="2"/><path d="M5 7l2 1.5L5 10M8.5 10h2.5"/></svg>',
  challenge:
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 8.2 3.3 3.3L13 4.8"/></svg>',
};

const TIER_LABELS: Record<PinSafetyTier, string> = {
  safe: t('안전 (추천 핀)', 'Safe (Recommended)'),
  input_only: t('입력 전용 (듣기만 가능)', 'Input Only (Read-only)'),
  caution: t('주의 필요 (부팅·Wi-Fi)', 'Caution (Boot / Wi-Fi)'),
  avoid: t('사용 비권장', 'Not Recommended'),
  power: t('전원 공급 핀', 'Power Pin'),
  gnd: t('접지 (GND)', 'Ground (GND)'),
  ctrl: t('보드 제어 핀', 'Board Control Pin'),
};

const WIRE_COLOR_NAME: Record<string, string> = {
  red: t('빨간색', 'Red'),
  black: t('검정색', 'Black'),
  yellow: t('노란색', 'Yellow'),
  green: t('초록색', 'Green'),
  blue: t('파란색', 'Blue'),
  orange: t('주황색', 'Orange'),
  purple: t('보라색', 'Purple'),
  white: t('흰색', 'White'),
};

export class InspectorPanel {
  private readonly root: HTMLElement;
  private readonly tooltip: TooltipManager;
  private readonly data: InspectorDataSources;
  private readonly callbacks: InspectorCallbacks;

  private activeTab: InspectorTabId = 'guide';
  private tabButtons: HTMLButtonElement[] = [];
  private tabPanels: Record<InspectorTabId, HTMLElement>;
  private guideInner: HTMLDivElement;
  private codeInner: HTMLDivElement;
  private serialInner: HTMLDivElement;
  public readonly challengeInner: HTMLDivElement;
  private challengeBadgeEl: HTMLSpanElement | null = null;
  private challengeDoneCount = 0;
  private challengeTotalCount = 0;

  // Serial monitor DOM refs for flicker-free incremental updates
  private serialConsoleEl: HTMLDivElement | null = null;
  private serialMetricAdcEl: HTMLElement | null = null;
  private serialMetricVoltEl: HTMLElement | null = null;
  private serialMetricPwmEl: HTMLElement | null = null;
  private serialMetricBtnEl: HTMLElement | null = null;
  private renderedSerialEntries: Array<{ timestampMs: number; text: string }> = [];

  // Live partial-update refs inside Floating Explain popover (never rebuild DOM on 30Hz tick)
  private selectedLivePinEl: HTMLParagraphElement | null = null;
  private selectedLiveCompEl: HTMLParagraphElement | null = null;

  // Floating explanation popover (opened via right-click on 3D pin/component/part/wire)
  private readonly explainPopoverEl: HTMLDivElement;
  private readonly explainTitleEl: HTMLSpanElement;
  private readonly explainBodyEl: HTMLDivElement;
  private floatingTarget: InspectTarget | null = null;

  // Live AI 3-Brain Pipeline Monitor container ref inside Guide overview (updated in-place)
  private aiPipelineSecEl: HTMLElement | null = null;
  private aiPipelineHostEl: HTMLDivElement | null = null;
  private lastAiFingerprint = '';

  // Current view state
  private currentPreset: CircuitPreset | null = null;
  private currentComponents: CircuitComponent[] = [];
  private currentWires: WireDef[] = [];
  private currentStepIndex = 0;
  private lastSimState: SimulationState | null = null;
  private lastDiagFingerprint = '';
  private lastCodeRendered = '';

  constructor(
    container: HTMLElement,
    tooltip: TooltipManager,
    data: InspectorDataSources,
    callbacks: InspectorCallbacks
  ) {
    this.root = container;
    this.tooltip = tooltip;
    this.data = data;
    this.callbacks = callbacks;

    this.root.className = 'lab-inspector';
    this.root.replaceChildren();

    // Accessible tablist (modern-web-guidance `tabs`)
    const tablist = document.createElement('div');
    tablist.className = 'inspector-tablist';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('focusgroup', 'tablist nomemory');
    tablist.setAttribute('aria-label', t('회로 정보 패널 탭', 'Circuit info panel tabs'));

    const tabDefs: Array<{ id: InspectorTabId; label: string }> = [
      { id: 'guide', label: t('해설', 'Guide') },
      { id: 'code', label: t('코드', 'Code') },
      { id: 'serial', label: t('시리얼', 'Serial') },
      { id: 'challenge', label: t('과제', 'Quiz') },
    ];

    for (const def of tabDefs) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = `inspector-tab-${def.id}`;
      btn.className = 'inspector-tab';
      btn.setAttribute('role', 'tab');
      btn.dataset.tabId = def.id;
      btn.innerHTML = `${TAB_ICONS[def.id]}<span>${def.label}</span>`;
      if (def.id === 'challenge') {
        const badge = document.createElement('span');
        badge.className = 'inspector-tab-badge';
        badge.textContent = '0/3';
        btn.appendChild(badge);
        this.challengeBadgeEl = badge;
      }
      const isInit = def.id === this.activeTab;
      btn.setAttribute('aria-selected', isInit ? 'true' : 'false');
      btn.tabIndex = isInit ? 0 : -1;
      if (isInit) btn.setAttribute('focusgroupstart', '');

      btn.addEventListener('click', () => this.setActiveTab(def.id));
      btn.addEventListener('keydown', (ev) => this.handleTabKeydown(ev, def.id));
      tablist.appendChild(btn);
      this.tabButtons.push(btn);
    }

    const panelsWrap = document.createElement('div');
    panelsWrap.className = 'inspector-panels';

    const createPanel = (id: InspectorTabId) => {
      const panel = document.createElement('div');
      panel.className = 'inspector-panel scroll-pane';
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', `inspector-tab-${id}`);
      if (id === this.activeTab) {
        panel.tabIndex = 0;
      } else {
        // hidden="until-found" keeps inactive tab text findable via Ctrl+F
        panel.setAttribute('hidden', 'until-found');
      }
      panel.addEventListener('beforematch', () => {
        this.setActiveTab(id);
      });
      const inner = document.createElement('div');
      inner.className = 'inspector-panel-inner';
      panel.appendChild(inner);
      panelsWrap.appendChild(panel);
      return { panel, inner };
    };

    const pGuide = createPanel('guide');
    const pCode = createPanel('code');
    const pSerial = createPanel('serial');
    const pChallenge = createPanel('challenge');

    this.tabPanels = {
      guide: pGuide.panel,
      code: pCode.panel,
      serial: pSerial.panel,
      challenge: pChallenge.panel,
    };
    this.guideInner = pGuide.inner;
    this.codeInner = pCode.inner;
    this.serialInner = pSerial.inner;
    this.challengeInner = pChallenge.inner;

    this.root.append(tablist, panelsWrap);
    this.buildSerialScaffold();

    // Floating explanation window for right-click pin/component/part inspection
    this.explainPopoverEl = document.createElement('div');
    this.explainPopoverEl.id = 'target-explain-popover';
    this.explainPopoverEl.className = 'target-explain-popover';
    this.explainPopoverEl.setAttribute('role', 'dialog');
    this.explainPopoverEl.setAttribute('aria-label', t('부품·핀 기능 해설', 'Part & pin inspector'));
    this.explainPopoverEl.hidden = true;

    const head = document.createElement('div');
    head.className = 'target-explain-head';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'target-explain-title-wrap';
    const badge = document.createElement('span');
    badge.className = 'target-explain-badge';
    badge.textContent = t('기능 해설', 'Inspector');
    this.explainTitleEl = document.createElement('span');
    this.explainTitleEl.className = 'target-explain-title';
    titleWrap.append(badge, this.explainTitleEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'target-explain-close';
    closeBtn.setAttribute('aria-label', t('해설 창 닫기', 'Close inspector'));
    closeBtn.title = t('닫기 (Esc)', 'Close (Esc)');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      this.closeFloatingExplain();
    });

    head.append(titleWrap, closeBtn);
    this.explainBodyEl = document.createElement('div');
    this.explainBodyEl.className = 'target-explain-body';
    this.explainPopoverEl.append(head, this.explainBodyEl);
    document.body.appendChild(this.explainPopoverEl);

    // Close on clicking anywhere outside the floating window (keep open when interacting with jargon-popover)
    document.addEventListener(
      'pointerdown',
      (ev) => {
        if (this.explainPopoverEl.hidden) return;
        const target = ev.target as HTMLElement | null;
        if (!target) return;
        if (this.explainPopoverEl.contains(target)) return;
        if (target.closest('#jargon-popover')) return;
        this.closeFloatingExplain();
      },
      true
    );

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !this.explainPopoverEl.hidden) {
        if (this.tooltip.isOpen()) return;
        this.closeFloatingExplain();
      }
    });
  }

  private handleTabKeydown(ev: KeyboardEvent, currentId: InspectorTabId): void {
    const order: InspectorTabId[] = ['guide', 'code', 'serial', 'challenge'];
    const idx = order.indexOf(currentId);
    let nextIdx = -1;
    if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % order.length;
    else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + order.length) % order.length;
    else if (ev.key === 'Home') nextIdx = 0;
    else if (ev.key === 'End') nextIdx = order.length - 1;
    if (nextIdx < 0) return;

    ev.preventDefault();
    const nextId = order[nextIdx];
    this.setActiveTab(nextId);
    this.tabButtons[nextIdx]?.focus();
  }

  public setChallengeBadge(done: number, total: number): void {
    const changed = this.challengeDoneCount !== done || this.challengeTotalCount !== total;
    this.challengeDoneCount = done;
    this.challengeTotalCount = total;
    if (this.challengeBadgeEl) {
      if (total <= 0) {
        this.challengeBadgeEl.hidden = true;
      } else {
        this.challengeBadgeEl.hidden = false;
        this.challengeBadgeEl.textContent = `${done}/${total}`;
        this.challengeBadgeEl.classList.toggle('is-all-done', done >= total);
      }
    }
    if (changed && this.currentPreset) {
      const lastIdx = this.currentPreset.steps.length - 1;
      if (lastIdx >= 0 && this.currentStepIndex >= lastIdx) {
        this.renderGuidePanel();
      }
    }
  }

  public setChallengeActive(_active: boolean): void {
    // Active tab preservation is always enabled on 3D clicks
  }

  public getActiveTab(): InspectorTabId {
    return this.activeTab;
  }

  public setActiveTab(tabId: InspectorTabId): void {
    if (this.activeTab === tabId) return;
    this.activeTab = tabId;

    for (const btn of this.tabButtons) {
      const selected = btn.dataset.tabId === tabId;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      btn.toggleAttribute('focusgroupstart', selected);
      if (selected) {
        btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }

    for (const id of ['guide', 'code', 'serial', 'challenge'] as InspectorTabId[]) {
      const panel = this.tabPanels[id];
      const active = id === tabId;
      if (active) {
        panel.removeAttribute('hidden');
        panel.tabIndex = 0;
      } else {
        panel.setAttribute('hidden', 'until-found');
        panel.removeAttribute('tabindex');
      }
    }
  }

  public setCircuitContext(
    preset: CircuitPreset,
    components: CircuitComponent[],
    wires: WireDef[],
    stepIndex: number
  ): void {
    this.currentPreset = preset;
    this.currentComponents = components;
    this.currentWires = wires;
    this.currentStepIndex = stepIndex;

    this.renderGuidePanel();
    this.renderCodePanel();
  }

  public setStepIndex(stepIndex: number): void {
    if (this.currentStepIndex === stepIndex) return;
    this.currentStepIndex = stepIndex;
    this.renderGuidePanel();
  }

  public setSelectedTarget(_target: InspectTarget | null): void {
    // Right-side 해설 tab always stays on the lesson overview & step guide.
    // Pin/component functional explanations open in the right-click floating window.
  }

  public openFloatingExplain(target: InspectTarget, screenPos?: { x: number; y: number }): void {
    this.floatingTarget = target;
    this.selectedLivePinEl = null;
    this.selectedLiveCompEl = null;
    this.explainTitleEl.textContent = this.getSelectedTargetShortName(target);
    this.explainBodyEl.replaceChildren();
    this.renderTargetDetailInto(this.explainBodyEl, target);
    this.explainBodyEl.scrollTop = 0;

    this.explainPopoverEl.hidden = false;
    this.positionExplainPopover(screenPos);
  }

  public closeFloatingExplain(): void {
    if (this.explainPopoverEl.hidden && !this.floatingTarget) return;
    this.explainPopoverEl.hidden = true;
    this.floatingTarget = null;
    this.selectedLivePinEl = null;
    this.selectedLiveCompEl = null;
  }

  private positionExplainPopover(screenPos?: { x: number; y: number }): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 12;
    const popRect = this.explainPopoverEl.getBoundingClientRect();
    const popW = popRect.width || Math.min(370, vw - pad * 2);
    const popH = popRect.height || Math.min(460, vh - pad * 2);

    let left: number;
    let top: number;
    if (screenPos) {
      // Prefer right of cursor; flip left if not enough space
      left = screenPos.x + 14;
      if (left + popW > vw - pad) {
        left = screenPos.x - popW - 14;
      }
      top = screenPos.y - 24;
    } else {
      left = Math.round((vw - popW) / 2);
      top = Math.round(Math.max(68, (vh - popH) / 2));
    }

    left = Math.max(pad, Math.min(vw - popW - pad, left));
    top = Math.max(pad, Math.min(vh - popH - pad, top));

    this.explainPopoverEl.style.left = `${Math.round(left)}px`;
    this.explainPopoverEl.style.top = `${Math.round(top)}px`;
  }

  public focusDiagnostics(): void {
    this.setActiveTab('guide');
    this.renderGuidePanel();
    const diagEl = this.guideInner.querySelector('#inspector-diagnostics');
    diagEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /**
   * Called on simulation ticks. Updates serial monitor and live metrics smoothly
   * without tearing down guide/code DOM unless diagnostics actually changed.
   */
  public updateSimulation(sim: SimulationState): void {
    this.lastSimState = sim;
    this.updateSerialMonitor(sim);
    this.updateSelectedLiveMetrics(sim);
    this.updateAiPipelineMonitor(sim);

    const diagFp = `${sim.health}|${sim.diagnostics.map((d) => `${d.id}:${d.severity}:${d.title}`).join(',')}`;
    if (diagFp !== this.lastDiagFingerprint) {
      this.lastDiagFingerprint = diagFp;
      this.renderGuidePanel();
    }
  }

  private updateSelectedLiveMetrics(sim: SimulationState): void {
    const active = this.floatingTarget;
    if (!active) return;
    if (active.kind === 'esp32-pin' && this.selectedLivePinEl) {
      const runtime = sim.pinStates[active.pinId];
      if (runtime && runtime.mode !== 'UNUSED') {
        const nextText = t(
          `모드: ${runtime.mode} · 상태: ${runtime.logic} · 전압: ${runtime.voltage.toFixed(2)}V`,
          `Mode: ${runtime.mode} · State: ${runtime.logic} · Voltage: ${runtime.voltage.toFixed(2)}V`
        );
        if (this.selectedLivePinEl.textContent !== nextText) {
          this.selectedLivePinEl.textContent = nextText;
        }
      }
    } else if (active.kind === 'component' && this.selectedLiveCompEl) {
      const targetComp = this.currentComponents.find(
        (c) => active.kind === 'component' && c.id === active.componentId
      );
      if (!targetComp) return;
      let nextText: string | null = null;
      if (targetComp.type === 'led') {
        const bright = Math.round((sim.ledBrightness[targetComp.id] ?? 0) * 100);
        const over = sim.ledOvercurrent[targetComp.id];
        nextText = t(
          `긴 다리(+): ${holeKey(targetComp.anode)} · 짧은 다리(-): ${holeKey(targetComp.cathode)} · 현재 밝기: ${bright}%${over ? ' (과전류 경고!)' : ''}`,
          `Anode (+): ${holeKey(targetComp.anode)} · Cathode (-): ${holeKey(targetComp.cathode)} · Brightness: ${bright}%${over ? ' (Overcurrent!)' : ''}`
        );
      } else if (targetComp.type === 'pir') {
        nextText = t(
          `VCC(5V): ${holeKey(targetComp.vcc)} · OUT: ${holeKey(targetComp.out)} · GND: ${holeKey(targetComp.gnd)} · 상태: ${sim.pirMotionActive ? '움직임 감지됨 (HIGH)' : '대기 (LOW)'}`,
          `VCC(5V): ${holeKey(targetComp.vcc)} · OUT: ${holeKey(targetComp.out)} · GND: ${holeKey(targetComp.gnd)} · State: ${sim.pirMotionActive ? 'Motion detected (HIGH)' : 'Idle (LOW)'}`
        );
      } else if (targetComp.type === 'buzzer') {
        nextText = t(
          `+(신호): ${holeKey(targetComp.pos)} · -(GND): ${holeKey(targetComp.neg)} · 상태: ${sim.buzzerActive ? '알림음 울리는 중' : '조용함'}`,
          `+(Signal): ${holeKey(targetComp.pos)} · -(GND): ${holeKey(targetComp.neg)} · State: ${sim.buzzerActive ? 'Beeping' : 'Silent'}`
        );
      } else if (targetComp.type === 'oled') {
        const scr = sim.oledDisplay;
        nextText = t(
          `GND: ${holeKey(targetComp.gnd)} · VCC(3.3V): ${holeKey(targetComp.vcc)} · SCL: ${holeKey(targetComp.scl)} · SDA: ${holeKey(targetComp.sda)}${scr ? ` · 화면: [${scr.modelTag}] ${scr.line1}` : ''}`,
          `GND: ${holeKey(targetComp.gnd)} · VCC(3.3V): ${holeKey(targetComp.vcc)} · SCL: ${holeKey(targetComp.scl)} · SDA: ${holeKey(targetComp.sda)}${scr ? ` · Screen: [${scr.modelTag}] ${scr.line1}` : ''}`
        );
      } else if (targetComp.type === 'obstacle') {
        nextText = t(
          `VCC(3.3V): ${holeKey(targetComp.vcc)} · OUT: ${holeKey(targetComp.out)} · GND: ${holeKey(targetComp.gnd)} · 상태: ${sim.obstacleActive ? '장애물 감지됨 (OUT=LOW)' : '없음 (OUT=HIGH)'}`,
          `VCC(3.3V): ${holeKey(targetComp.vcc)} · OUT: ${holeKey(targetComp.out)} · GND: ${holeKey(targetComp.gnd)} · State: ${sim.obstacleActive ? 'Obstacle detected (OUT=LOW)' : 'Clear (OUT=HIGH)'}`
        );
      } else if (targetComp.type === 'rgb_led') {
        const c = sim.rgbColors?.[targetComp.id];
        const rgbTxt = c
          ? `R:${Math.round(c.r * 100)}% G:${Math.round(c.g * 100)}% B:${Math.round(c.b * 100)}%`
          : t('꺼짐', 'Off');
        nextText = t(
          `R: ${holeKey(targetComp.r)} · GND(-): ${holeKey(targetComp.common)} · G: ${holeKey(targetComp.g)} · B: ${holeKey(targetComp.b)} · 출력: ${rgbTxt}`,
          `R: ${holeKey(targetComp.r)} · GND(-): ${holeKey(targetComp.common)} · G: ${holeKey(targetComp.g)} · B: ${holeKey(targetComp.b)} · Output: ${rgbTxt}`
        );
      } else if (targetComp.type === 'relay') {
        const r = sim.relayStates?.[targetComp.id];
        const rTxt = r
          ? `CH1:${r.ch1 ? t('ON(딸깍)', 'ON (Click)') : 'OFF'} · CH2:${r.ch2 ? t('ON(딸깍)', 'ON (Click)') : 'OFF'}`
          : 'OFF';
        nextText = t(
          `VCC(5V): ${holeKey(targetComp.vcc)} · IN1: ${holeKey(targetComp.in1)} · IN2: ${holeKey(targetComp.in2)} · GND: ${holeKey(targetComp.gnd)} · 상태: ${rTxt}`,
          `VCC(5V): ${holeKey(targetComp.vcc)} · IN1: ${holeKey(targetComp.in1)} · IN2: ${holeKey(targetComp.in2)} · GND: ${holeKey(targetComp.gnd)} · State: ${rTxt}`
        );
      }
      if (nextText !== null && this.selectedLiveCompEl.textContent !== nextText) {
        this.selectedLiveCompEl.textContent = nextText;
      }
    }
  }

  private updateAiPipelineMonitor(sim: SimulationState): void {
    if (!this.aiPipelineSecEl || !this.aiPipelineHostEl) return;
    const pipe = sim.aiPipeline ?? null;
    const oled = sim.oledDisplay ?? null;

    if (!pipe && !oled) {
      if (!this.aiPipelineSecEl.hidden) {
        this.aiPipelineSecEl.hidden = true;
        this.lastAiFingerprint = '';
      }
      return;
    }

    const fp = JSON.stringify({ pipe, oled });
    if (fp === this.lastAiFingerprint && !this.aiPipelineSecEl.hidden) return;
    this.lastAiFingerprint = fp;
    this.aiPipelineSecEl.hidden = false;

    const card = document.createElement('div');
    card.className = 'ai-pipe-card';

    if (pipe) {
      const head = document.createElement('div');
      head.className = 'ai-pipe-head';

      const pill = document.createElement('span');
      pill.className = 'ai-model-pill';
      pill.dataset.model = pipe.activeModel;
      const modelLabels: Record<typeof pipe.activeModel, string> = {
        tev1: t('Tev1 0.8B (초고속 라우터)', 'Tev1 0.8B (Fast Router)'),
        lfm3: t('LFM3-1.7B (도구 호출)', 'LFM3-1.7B (Tool Calling)'),
        gemma4: t('Gemma 4 E2B (멀티모달)', 'Gemma 4 E2B (Multimodal)'),
        idle: t('AI 대기 중', 'AI Idle'),
      };
      pill.textContent = modelLabels[pipe.activeModel];
      head.appendChild(pill);

      if (typeof pipe.latencyMs === 'number') {
        const lat = document.createElement('span');
        lat.className = 'ai-latency';
        lat.textContent = `${Math.round(pipe.latencyMs)} ms`;
        head.appendChild(lat);
      }

      if (typeof pipe.tev1GatePassed === 'boolean') {
        const gate = document.createElement('span');
        gate.className = 'ai-gate-pill';
        gate.dataset.passed = pipe.tev1GatePassed ? 'true' : 'false';
        gate.textContent = pipe.tev1GatePassed
          ? t('75% 게이트 통과', '75% Gate Passed')
          : t('75% 미만 · 안전 대기', 'Below 75% · Safe Standby');
        head.appendChild(gate);
      }
      card.appendChild(head);

      if (pipe.tev1Choices && pipe.tev1Choices.length > 0) {
        const probWrap = document.createElement('div');
        probWrap.className = 'ai-prob-list';
        for (const ch of pipe.tev1Choices) {
          const pct = Math.max(0, Math.min(100, Math.round(ch.prob * 100)));
          const row = document.createElement('div');
          row.className = ch.chosen ? 'ai-prob-row is-chosen' : 'ai-prob-row';

          const lbl = document.createElement('span');
          lbl.className = 'ai-prob-label';
          lbl.textContent = ch.label;

          const track = document.createElement('span');
          track.className = 'ai-prob-track';
          const fill = document.createElement('span');
          fill.className = 'ai-prob-fill';
          fill.style.width = `${pct}%`;
          track.appendChild(fill);

          const val = document.createElement('span');
          val.className = 'ai-prob-pct';
          val.textContent = `${pct}%`;

          row.append(lbl, track, val);
          probWrap.appendChild(row);
        }
        card.appendChild(probWrap);
      }

      if (pipe.lfm3ToolCall) {
        const pre = document.createElement('pre');
        pre.className = 'ai-tool-json';
        pre.textContent = pipe.lfm3ToolCall;
        card.appendChild(pre);
      }

      if (pipe.gemma4VisionNote) {
        const note = document.createElement('p');
        note.className = 'ai-vision-note';
        note.textContent = pipe.gemma4VisionNote;
        card.appendChild(note);
      }
    }

    if (oled) {
      const preview = document.createElement('div');
      preview.className = 'ai-oled-preview';
      const top = document.createElement('div');
      top.className = 'ai-oled-top';
      const tag = document.createElement('span');
      tag.textContent = `[${oled.modelTag}]`;
      const face = document.createElement('span');
      face.className = 'ai-oled-face';
      face.textContent = oled.face;
      top.append(tag, face);

      const l1 = document.createElement('div');
      l1.className = 'ai-oled-line1';
      l1.textContent = oled.line1;
      const l2 = document.createElement('div');
      l2.className = 'ai-oled-line2';
      l2.textContent = oled.line2;

      preview.append(top, l1, l2);
      card.appendChild(preview);
    }

    this.aiPipelineHostEl.replaceChildren(card);
  }

  // ==========================================================================
  // Tab 1: Guide & Part Inspector
  // ==========================================================================

  private renderGuidePanel(): void {
    this.aiPipelineSecEl = null;
    this.aiPipelineHostEl = null;
    this.lastAiFingerprint = '';
    this.guideInner.replaceChildren();

    const preset = this.currentPreset;
    if (!preset) return;

    // Overview section
    const overviewSec = document.createElement('section');
    overviewSec.className = 'ins-section';

    const titleEl = document.createElement('h2');
    titleEl.className = 'ins-title';
    titleEl.textContent = preset.title;
    overviewSec.appendChild(titleEl);

    const subEl = document.createElement('p');
    subEl.className = 'ins-subtitle';
    subEl.textContent = preset.subtitle;
    overviewSec.appendChild(subEl);

    const sumEl = document.createElement('p');
    sumEl.className = 'ins-prose';
    sumEl.appendChild(this.tooltip.renderRichText(preset.summary));
    overviewSec.appendChild(sumEl);

    if (preset.safetyNote) {
      const safetyBox = document.createElement('div');
      safetyBox.className = 'ins-tint-box warn';
      const lbl = document.createElement('span');
      lbl.className = 'ins-label';
      lbl.textContent = t('초심자 안전 메모', 'Safety Note');
      const txt = document.createElement('p');
      txt.className = 'ins-prose';
      txt.appendChild(this.tooltip.renderRichText(preset.safetyNote));
      safetyBox.append(lbl, txt);
      overviewSec.appendChild(safetyBox);
    }

    this.guideInner.appendChild(overviewSec);

    // Live Circuit Diagnostics section
    const diagSec = document.createElement('section');
    diagSec.id = 'inspector-diagnostics';
    diagSec.className = 'ins-section';
    const diagHead = document.createElement('h3');
    diagHead.className = 'ins-label';
    diagHead.textContent = t('회로 안전 진단', 'Circuit Safety Diagnostics');
    diagSec.appendChild(diagHead);

    const diagList = document.createElement('div');
    diagList.className = 'diag-list';

    const diagnostics: CircuitDiagnostic[] = this.lastSimState?.diagnostics ?? [];
    if (diagnostics.length === 0) {
      const okItem = document.createElement('div');
      okItem.className = 'diag-item';
      okItem.dataset.severity = 'ok';
      const tEl = document.createElement('strong');
      tEl.className = 'diag-title';
      tEl.textContent = t('회로가 안전하게 연결되어 있어요', 'Circuit is safely connected');
      const p = document.createElement('p');
      p.className = 'ins-prose';
      p.textContent = t(
        '3D 화면에서 부품이나 핀을 클릭하면 역할과 연결 원리를 자세히 볼 수 있어요.',
        'Right-click any part or pin in the 3D view to inspect its role and wiring principles.'
      );
      okItem.append(tEl, p);
      diagList.appendChild(okItem);
    } else {
      for (const d of diagnostics) {
        const item = document.createElement('div');
        item.className = 'diag-item';
        item.dataset.severity = d.severity;

        const tEl = document.createElement('strong');
        tEl.className = 'diag-title';
        tEl.textContent = d.title;
        item.appendChild(tEl);

        const msg = document.createElement('p');
        msg.className = 'ins-prose';
        msg.appendChild(this.tooltip.renderRichText(d.message));
        item.appendChild(msg);

        if (d.fixHint) {
          const fix = document.createElement('p');
          fix.className = 'diag-fix';
          fix.append(t('해결 방법: ', 'How to fix: '), this.tooltip.renderRichText(d.fixHint));
          item.appendChild(fix);
        }
        diagList.appendChild(item);
      }
    }
    diagSec.appendChild(diagList);
    this.guideInner.appendChild(diagSec);

    // Live Local AI 3-Brain Pipeline Monitor (shown & updated in-place for DeskMind presets 09..13)
    const aiSec = document.createElement('section');
    aiSec.id = 'inspector-ai-pipeline';
    aiSec.className = 'ins-section';
    aiSec.hidden = true;
    const aiHead = document.createElement('h3');
    aiHead.className = 'ins-label';
    aiHead.textContent = t('로컬 AI 3-두뇌 파이프라인 모니터', 'Local AI 3-Brain Pipeline Monitor');
    const aiHost = document.createElement('div');
    aiSec.append(aiHead, aiHost);
    this.guideInner.appendChild(aiSec);
    this.aiPipelineSecEl = aiSec;
    this.aiPipelineHostEl = aiHost;
    if (this.lastSimState) {
      this.updateAiPipelineMonitor(this.lastSimState);
    }

    // Step-by-step Walkthrough
    if (preset.steps.length > 0) {
      const stepSec = document.createElement('section');
      stepSec.className = 'ins-section';
      const stepHead = document.createElement('h3');
      stepHead.className = 'ins-label';
      stepHead.textContent = t('단계별 전기 흐름 따라가기', 'Step-by-Step Current Flow');
      stepSec.appendChild(stepHead);

      const safeIdx = Math.min(Math.max(0, this.currentStepIndex), preset.steps.length - 1);
      const activeStep = preset.steps[safeIdx];

      if (activeStep) {
        const activeBox = document.createElement('div');
        activeBox.className = 'ins-tint-box';
        const stTitle = document.createElement('strong');
        stTitle.textContent = isEn()
          ? /^Step\s*\d+/i.test(activeStep.title)
            ? activeStep.title
            : `Step ${safeIdx + 1}. ${activeStep.title}`
          : /^\d+단계/.test(activeStep.title)
            ? activeStep.title
            : `${safeIdx + 1}단계. ${activeStep.title}`;
        const stDesc = document.createElement('p');
        stDesc.className = 'ins-prose';
        stDesc.appendChild(this.tooltip.renderRichText(activeStep.description));
        const stWhy = document.createElement('p');
        stWhy.className = 'ins-prose';
        const whyB = document.createElement('strong');
        whyB.textContent = t('왜 이렇게 연결할까요? ', 'Why wire it this way? ');
        stWhy.append(whyB, this.tooltip.renderRichText(activeStep.why));
        activeBox.append(stTitle, stDesc, stWhy);

        if (safeIdx === preset.steps.length - 1 && this.challengeTotalCount > 0) {
          const ctaRow = document.createElement('div');
          ctaRow.className = 'ins-cta-row';
          const goChgBtn = document.createElement('button');
          goChgBtn.type = 'button';
          goChgBtn.className = 'btn btn-primary btn-compact';
          goChgBtn.id = 'btn-step-to-challenge';
          goChgBtn.textContent = t(
            `과제 풀기 (${this.challengeDoneCount}/${this.challengeTotalCount}) →`,
            `Take Quiz (${this.challengeDoneCount}/${this.challengeTotalCount}) →`
          );
          goChgBtn.addEventListener('click', () => this.setActiveTab('challenge'));
          ctaRow.appendChild(goChgBtn);
          activeBox.appendChild(ctaRow);
        }

        stepSec.appendChild(activeBox);
      }

      const ol = document.createElement('ol');
      ol.className = 'step-list';
      preset.steps.forEach((step, idx) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'step-item-btn';
        if (idx === safeIdx) {
          btn.setAttribute('aria-current', 'step');
        }
        const num = document.createElement('span');
        num.className = 'step-num';
        num.textContent = String(idx + 1);
        const label = document.createElement('span');
        label.textContent = step.title
          .replace(/^\d+단계\s*[:.\-]\s*/, '')
          .replace(/^Step\s*\d+\s*[:.\-]\s*/i, '');
        btn.append(num, label);
        btn.addEventListener('click', () => this.callbacks.onSelectStep(idx));
        li.appendChild(btn);
        ol.appendChild(li);
      });
      stepSec.appendChild(ol);
      this.guideInner.appendChild(stepSec);
    }

    // Notes
    if (preset.notes.length > 0) {
      const noteSec = document.createElement('section');
      noteSec.className = 'ins-section';
      const noteHead = document.createElement('h3');
      noteHead.className = 'ins-label';
      noteHead.textContent = t('기억해 두면 좋은 핵심 포인트', 'Key Takeaways');
      const ul = document.createElement('ul');
      ul.className = 'ins-list';
      for (const note of preset.notes) {
        const li = document.createElement('li');
        li.appendChild(this.tooltip.renderRichText(note));
        ul.appendChild(li);
      }
      noteSec.append(noteHead, ul);
      this.guideInner.appendChild(noteSec);
    }
  }

  private getSelectedTargetShortName(target: InspectTarget): string {
    if (target.kind === 'esp32-pin') return this.data.esp32Pins.get(target.pinId)?.label ?? target.pinId;
    if (target.kind === 'esp32-part') return this.data.esp32Parts.get(target.partId)?.name ?? target.partId;
    if (target.kind === 'breadboard-hole') return holeKey(target.hole);
    if (target.kind === 'breadboard-region') return this.data.componentGuides.get(target.guideId)?.name ?? t('브레드보드', 'Breadboard');
    if (target.kind === 'component') {
      return this.currentComponents.find((c) => c.id === target.componentId)?.label ?? target.componentType;
    }
    return this.currentWires.find((w) => w.id === target.wireId)?.label ?? t('점퍼선', 'Jumper Wire');
  }

  private renderTargetDetailInto(host: HTMLElement, target: InspectTarget): void {
    if (target.kind === 'esp32-pin') {
      this.renderEsp32Pin(host, target.pinId);
      return;
    }
    if (target.kind === 'esp32-part') {
      this.renderEsp32Part(host, target.partId);
      return;
    }
    if (target.kind === 'breadboard-hole') {
      this.renderBreadboardHole(host, target);
      return;
    }
    if (target.kind === 'breadboard-region') {
      this.renderComponentGuide(host, target.guideId);
      return;
    }
    if (target.kind === 'component') {
      this.renderCircuitComponent(host, target.componentId, target.componentType, target.subPart);
      return;
    }
    if (target.kind === 'wire') {
      this.renderWire(host, target.wireId);
    }
  }

  private renderEsp32Pin(host: HTMLElement, pinId: Esp32PinId): void {
    const info = this.data.esp32Pins.get(pinId);
    if (!info) return;

    const headSec = document.createElement('section');
    headSec.className = 'ins-section';

    const row = document.createElement('div');
    row.className = 'ins-header-row';
    const h2 = document.createElement('h2');
    h2.className = 'ins-title mono';
    h2.textContent = info.gpio !== null ? `${info.label} (GPIO ${info.gpio})` : info.label;
    const pill = document.createElement('span');
    pill.className = 'tier-pill';
    pill.dataset.tier = info.tier;
    pill.textContent = TIER_LABELS[info.tier];
    row.append(h2, pill);

    const posText = document.createElement('p');
    posText.className = 'ins-subtitle';
    posText.textContent = t(
      `${info.side === 'L' ? '왼쪽' : '오른쪽'} 줄 위에서 ${info.row + 1}번째 핀`,
      `${info.side === 'L' ? 'Left' : 'Right'} column, pin #${info.row + 1} from top`
    );
    headSec.append(row, posText);

    // Live pin runtime status if active
    const runtime = this.lastSimState?.pinStates[pinId];
    if (runtime && runtime.mode !== 'UNUSED') {
      const liveBox = document.createElement('div');
      liveBox.className = 'ins-tint-box ok';
      const lbl = document.createElement('span');
      lbl.className = 'ins-label';
      lbl.textContent = t('현재 회로에서의 동작 상태', 'Live Pin State');
      const val = document.createElement('p');
      val.className = 'mono tabular';
      val.textContent = t(
        `모드: ${runtime.mode} · 상태: ${runtime.logic} · 전압: ${runtime.voltage.toFixed(2)}V`,
        `Mode: ${runtime.mode} · State: ${runtime.logic} · Voltage: ${runtime.voltage.toFixed(2)}V`
      );
      this.selectedLivePinEl = val;
      liveBox.append(lbl, val);
      headSec.appendChild(liveBox);
    }

    const roleP = document.createElement('p');
    roleP.className = 'ins-prose';
    roleP.appendChild(this.tooltip.renderRichText(info.role));
    headSec.appendChild(roleP);

    host.appendChild(headSec);

    if (info.analogy) {
      const sec = document.createElement('section');
      sec.className = 'ins-section';
      const box = document.createElement('div');
      box.className = 'ins-tint-box';
      const lbl = document.createElement('span');
      lbl.className = 'ins-label';
      lbl.textContent = t('일상 비유로 이해하기', 'Everyday Analogy');
      const p = document.createElement('p');
      p.className = 'ins-prose';
      p.appendChild(this.tooltip.renderRichText(info.analogy));
      box.append(lbl, p);
      sec.appendChild(box);
      host.appendChild(sec);
    }

    if (info.misuseWarning) {
      const sec = document.createElement('section');
      sec.className = 'ins-section';
      const box = document.createElement('div');
      box.className = `ins-tint-box ${info.tier === 'avoid' || info.tier === 'power' ? 'error' : 'warn'}`;
      const lbl = document.createElement('span');
      lbl.className = 'ins-label';
      lbl.textContent = t('잘못 연결하면 어떻게 되나요?', 'What if wired wrong?');
      const p = document.createElement('p');
      p.className = 'ins-prose';
      p.appendChild(this.tooltip.renderRichText(info.misuseWarning));
      box.append(lbl, p);
      sec.appendChild(box);
      host.appendChild(sec);
    }

    if (info.functions.length > 0) {
      const sec = document.createElement('section');
      sec.className = 'ins-section';
      const lbl = document.createElement('h3');
      lbl.className = 'ins-label';
      lbl.textContent = t('이 핀이 지원하는 기능', 'Supported Functions');
      const fnRow = document.createElement('div');
      fnRow.className = 'fn-row';
      for (const fn of info.functions) {
        const tag = document.createElement('span');
        tag.className = 'fn-tag';
        tag.textContent = fn;
        fnRow.appendChild(tag);
      }
      sec.append(lbl, fnRow);
      host.appendChild(sec);
    }
  }

  private renderEsp32Part(host: HTMLElement, partId: Esp32PartId): void {
    const info = this.data.esp32Parts.get(partId);
    if (!info) return;

    const headSec = document.createElement('section');
    headSec.className = 'ins-section';
    const h2 = document.createElement('h2');
    h2.className = 'ins-title';
    h2.textContent = info.name;
    const sub = document.createElement('p');
    sub.className = 'ins-subtitle';
    sub.textContent = info.subtitle;
    const desc = document.createElement('p');
    desc.className = 'ins-prose';
    desc.appendChild(this.tooltip.renderRichText(info.description));
    headSec.append(h2, sub, desc);
    host.appendChild(headSec);

    const analogySec = document.createElement('section');
    analogySec.className = 'ins-section';
    const box = document.createElement('div');
    box.className = 'ins-tint-box';
    const lbl = document.createElement('span');
    lbl.className = 'ins-label';
    lbl.textContent = t('쉬운 비유', 'Everyday Analogy');
    const p = document.createElement('p');
    p.className = 'ins-prose';
    p.appendChild(this.tooltip.renderRichText(info.analogy));
    box.append(lbl, p);
    analogySec.appendChild(box);
    host.appendChild(analogySec);

    const whenSec = document.createElement('section');
    whenSec.className = 'ins-section';
    const wLbl = document.createElement('h3');
    wLbl.className = 'ins-label';
    wLbl.textContent = t('초심자는 언제 쓰거나 보게 되나요?', 'When will you use this?');
    const wP = document.createElement('p');
    wP.className = 'ins-prose';
    wP.appendChild(this.tooltip.renderRichText(info.whenUsed));
    whenSec.append(wLbl, wP);
    host.appendChild(whenSec);

    if (info.caution) {
      const cSec = document.createElement('section');
      cSec.className = 'ins-section';
      const cBox = document.createElement('div');
      cBox.className = 'ins-tint-box warn';
      const cLbl = document.createElement('span');
      cLbl.className = 'ins-label';
      cLbl.textContent = t('주의할 점', 'Caution');
      const cP = document.createElement('p');
      cP.className = 'ins-prose';
      cP.appendChild(this.tooltip.renderRichText(info.caution));
      cBox.append(cLbl, cP);
      cSec.appendChild(cBox);
      host.appendChild(cSec);
    }

    if (info.tips.length > 0) {
      const tSec = document.createElement('section');
      tSec.className = 'ins-section';
      const tLbl = document.createElement('h3');
      tLbl.className = 'ins-label';
      tLbl.textContent = t('알아두면 편한 팁', 'Helpful Tips');
      const ul = document.createElement('ul');
      ul.className = 'ins-list';
      for (const tip of info.tips) {
        const li = document.createElement('li');
        li.appendChild(this.tooltip.renderRichText(tip));
        ul.appendChild(li);
      }
      tSec.append(tLbl, ul);
      host.appendChild(tSec);
    }
  }

  private renderBreadboardHole(
    host: HTMLElement,
    target: Extract<InspectTarget, { kind: 'breadboard-hole' }>
  ): void {
    const sec = document.createElement('section');
    sec.className = 'ins-section';
    const h2 = document.createElement('h2');
    h2.className = 'ins-title';
    h2.textContent = formatHoleLabelLoc(target.hole);

    const connBox = document.createElement('div');
    connBox.className = 'ins-tint-box ok';
    const lbl = document.createElement('span');
    lbl.className = 'ins-label';
    lbl.textContent = t('속에서 쇠로 연결된 구멍들', 'Internally Connected Holes');
    const p = document.createElement('p');
    p.className = 'ins-prose';
    if (target.connectedHoles.length > 8) {
      p.textContent = t(
        `${target.hole.col} 세로 레일의 1번~30번 구멍(${target.connectedHoles.length}개)이 전부 하나의 긴 쇠막대로 이어져 있어요. X-ray 투시 버튼을 켜면 속 구조를 바로 볼 수 있어요.`,
        `All ${target.connectedHoles.length} holes (rows 1–30) in the ${target.hole.col} vertical rail are linked by a single metal strip. Toggle X-ray to see inside.`
      );
    } else {
      const listStr = target.connectedHoles.map((h) => holeKey(h)).join(', ');
      p.textContent = t(
        `${listStr} 구멍 5개가 플라스틱 아래 금속 클립으로 한 몸처럼 이어져 있어요. 이 5개 중 어디에 꽂아도 서로 전기가 통해요.`,
        `These 5 holes (${listStr}) are joined underneath by a single metal clip, so anything plugged into them is electrically connected.`
      );
    }
    connBox.append(lbl, p);
    sec.append(h2, connBox);
    host.appendChild(sec);

    let guideId: ComponentGuideId = 'breadboard_row';
    if (target.hole.col === 'L+' || target.hole.col === 'R+') {
      guideId = 'breadboard_rail_plus';
    } else if (target.hole.col === 'L-' || target.hole.col === 'R-') {
      guideId = 'breadboard_rail_minus';
    }
    this.renderComponentGuide(host, guideId, true);
  }

  private renderCircuitComponent(
    host: HTMLElement,
    componentId: string,
    componentType: CircuitComponent['type'],
    subPart?: 'anode' | 'cathode' | 'cap' | 'knob'
  ): void {
    const comp = this.currentComponents.find((c) => c.id === componentId);

    const sec = document.createElement('section');
    sec.className = 'ins-section';
    const h2 = document.createElement('h2');
    h2.className = 'ins-title';
    h2.textContent = comp ? comp.label : componentId;
    sec.appendChild(h2);

    if (comp) {
      const meta = document.createElement('div');
      meta.className = 'ins-tint-box';
      const lbl = document.createElement('span');
      lbl.className = 'ins-label';
      lbl.textContent = t('현재 꽂힌 위치와 상태', 'Current Placement & State');
      const p = document.createElement('p');
      p.className = 'ins-prose tabular';

      if (comp.type === 'led') {
        const bright = Math.round((this.lastSimState?.ledBrightness[comp.id] ?? 0) * 100);
        const over = this.lastSimState?.ledOvercurrent[comp.id];
        p.textContent = t(
          `긴 다리(+): ${holeKey(comp.anode)} · 짧은 다리(-): ${holeKey(comp.cathode)} · 현재 밝기: ${bright}%${over ? ' (과전류 경고!)' : ''}`,
          `Anode (+): ${holeKey(comp.anode)} · Cathode (-): ${holeKey(comp.cathode)} · Brightness: ${bright}%${over ? ' (Overcurrent!)' : ''}`
        );
        this.selectedLiveCompEl = p;
      } else if (comp.type === 'resistor') {
        p.textContent = t(
          `저항값: ${comp.ohms}Ω · 양쪽 다리: ${holeKey(comp.pinA)} ↔ ${holeKey(comp.pinB)} (방향 구분 없음)`,
          `Resistance: ${comp.ohms}Ω · Leads: ${holeKey(comp.pinA)} ↔ ${holeKey(comp.pinB)} (non-polarized)`
        );
      } else if (comp.type === 'button') {
        p.textContent = t(
          `4개 다리: ${holeKey(comp.topLeft)}, ${holeKey(comp.topRight)}, ${holeKey(comp.bottomLeft)}, ${holeKey(comp.bottomRight)} (가운데 홈을 가로질러 꽂힘)`,
          `4 legs: ${holeKey(comp.topLeft)}, ${holeKey(comp.topRight)}, ${holeKey(comp.bottomLeft)}, ${holeKey(comp.bottomRight)} (straddling center ravine)`
        );
      } else if (comp.type === 'potentiometer') {
        p.textContent = t(
          `왼쪽: ${holeKey(comp.leftPin)} · 가운데(와이퍼): ${holeKey(comp.wiperPin)} · 오른쪽: ${holeKey(comp.rightPin)} (최대 ${comp.maxOhms / 1000}kΩ)`,
          `Left: ${holeKey(comp.leftPin)} · Wiper: ${holeKey(comp.wiperPin)} · Right: ${holeKey(comp.rightPin)} (Max ${comp.maxOhms / 1000}kΩ)`
        );
      } else if (comp.type === 'ldr') {
        p.textContent = t(
          `VCC(3.3V): ${holeKey(comp.vcc)} · SIG(아날로그): ${holeKey(comp.sig)} · GND: ${holeKey(comp.gnd)}`,
          `VCC(3.3V): ${holeKey(comp.vcc)} · SIG(Analog): ${holeKey(comp.sig)} · GND: ${holeKey(comp.gnd)}`
        );
      } else if (comp.type === 'dht11') {
        p.textContent = t(
          `VCC(3.3V): ${holeKey(comp.vcc)} · DATA(온습도): ${holeKey(comp.data)} · GND: ${holeKey(comp.gnd)}`,
          `VCC(3.3V): ${holeKey(comp.vcc)} · DATA(Temp/Hum): ${holeKey(comp.data)} · GND: ${holeKey(comp.gnd)}`
        );
      } else if (comp.type === 'pir') {
        p.textContent = t(
          `VCC(5V): ${holeKey(comp.vcc)} · OUT: ${holeKey(comp.out)} · GND: ${holeKey(comp.gnd)} · 상태: ${this.lastSimState?.pirMotionActive ? '움직임 감지됨 (HIGH)' : '대기 (LOW)'}`,
          `VCC(5V): ${holeKey(comp.vcc)} · OUT: ${holeKey(comp.out)} · GND: ${holeKey(comp.gnd)} · State: ${this.lastSimState?.pirMotionActive ? 'Motion detected (HIGH)' : 'Idle (LOW)'}`
        );
        this.selectedLiveCompEl = p;
      } else if (comp.type === 'buzzer') {
        p.textContent = t(
          `+(신호): ${holeKey(comp.pos)} · -(GND): ${holeKey(comp.neg)} · 상태: ${this.lastSimState?.buzzerActive ? '알림음 울리는 중' : '조용함'}`,
          `+(Signal): ${holeKey(comp.pos)} · -(GND): ${holeKey(comp.neg)} · State: ${this.lastSimState?.buzzerActive ? 'Beeping' : 'Silent'}`
        );
        this.selectedLiveCompEl = p;
      } else if (comp.type === 'oled') {
        const scr = this.lastSimState?.oledDisplay;
        p.textContent = t(
          `GND: ${holeKey(comp.gnd)} · VCC(3.3V): ${holeKey(comp.vcc)} · SCL: ${holeKey(comp.scl)} · SDA: ${holeKey(comp.sda)}${scr ? ` · 화면: [${scr.modelTag}] ${scr.line1}` : ''}`,
          `GND: ${holeKey(comp.gnd)} · VCC(3.3V): ${holeKey(comp.vcc)} · SCL: ${holeKey(comp.scl)} · SDA: ${holeKey(comp.sda)}${scr ? ` · Screen: [${scr.modelTag}] ${scr.line1}` : ''}`
        );
        this.selectedLiveCompEl = p;
      } else if (comp.type === 'obstacle') {
        p.textContent = t(
          `VCC(3.3V): ${holeKey(comp.vcc)} · OUT: ${holeKey(comp.out)} · GND: ${holeKey(comp.gnd)} · 상태: ${this.lastSimState?.obstacleActive ? '장애물 감지됨 (OUT=LOW)' : '없음 (OUT=HIGH)'}`,
          `VCC(3.3V): ${holeKey(comp.vcc)} · OUT: ${holeKey(comp.out)} · GND: ${holeKey(comp.gnd)} · State: ${this.lastSimState?.obstacleActive ? 'Obstacle detected (OUT=LOW)' : 'Clear (OUT=HIGH)'}`
        );
        this.selectedLiveCompEl = p;
      } else if (comp.type === 'rgb_led') {
        const c = this.lastSimState?.rgbColors?.[comp.id];
        const rgbTxt = c
          ? `R:${Math.round(c.r * 100)}% G:${Math.round(c.g * 100)}% B:${Math.round(c.b * 100)}%`
          : t('꺼짐', 'Off');
        p.textContent = t(
          `R: ${holeKey(comp.r)} · GND(-): ${holeKey(comp.common)} · G: ${holeKey(comp.g)} · B: ${holeKey(comp.b)} · 출력: ${rgbTxt}`,
          `R: ${holeKey(comp.r)} · GND(-): ${holeKey(comp.common)} · G: ${holeKey(comp.g)} · B: ${holeKey(comp.b)} · Output: ${rgbTxt}`
        );
        this.selectedLiveCompEl = p;
      } else if (comp.type === 'relay') {
        const r = this.lastSimState?.relayStates?.[comp.id];
        const rTxt = r
          ? `CH1:${r.ch1 ? t('ON(딸깍)', 'ON (Click)') : 'OFF'} · CH2:${r.ch2 ? t('ON(딸깍)', 'ON (Click)') : 'OFF'}`
          : 'OFF';
        p.textContent = t(
          `VCC(5V): ${holeKey(comp.vcc)} · IN1: ${holeKey(comp.in1)} · IN2: ${holeKey(comp.in2)} · GND: ${holeKey(comp.gnd)} · 상태: ${rTxt}`,
          `VCC(5V): ${holeKey(comp.vcc)} · IN1: ${holeKey(comp.in1)} · IN2: ${holeKey(comp.in2)} · GND: ${holeKey(comp.gnd)} · State: ${rTxt}`
        );
        this.selectedLiveCompEl = p;
      }
      meta.append(lbl, p);
      sec.appendChild(meta);
    }
    host.appendChild(sec);

    let guideId: ComponentGuideId = componentType;
    if (componentType === 'led' && subPart === 'anode') guideId = 'led_anode';
    else if (componentType === 'led' && subPart === 'cathode') guideId = 'led_cathode';

    this.renderComponentGuide(host, guideId, true);
  }

  private renderWire(host: HTMLElement, wireId: string): void {
    const wire = this.currentWires.find((w) => w.id === wireId);
    const sec = document.createElement('section');
    sec.className = 'ins-section';

    const h2 = document.createElement('h2');
    h2.className = 'ins-title';
    h2.textContent = wire ? wire.label : t('점퍼선', 'Jumper Wire');
    sec.appendChild(h2);

    if (wire) {
      const box = document.createElement('div');
      box.className = 'ins-tint-box';
      const lbl = document.createElement('span');
      lbl.className = 'ins-label';
      lbl.textContent = t('연결 경로', 'Connection Path');
      const p = document.createElement('p');
      p.className = 'ins-prose';
      const colorName = WIRE_COLOR_NAME[wire.color] ?? wire.color;
      p.textContent = t(
        `${formatEndpointLabelLoc(wire.from)} → ${formatEndpointLabelLoc(wire.to)} (${colorName} 점퍼선)`,
        `${formatEndpointLabelLoc(wire.from)} → ${formatEndpointLabelLoc(wire.to)} (${colorName} wire)`
      );
      box.append(lbl, p);
      sec.appendChild(box);

      if (wire.description) {
        const desc = document.createElement('p');
        desc.className = 'ins-prose';
        desc.appendChild(this.tooltip.renderRichText(wire.description));
        sec.appendChild(desc);
      }
    }

    host.appendChild(sec);
    this.renderComponentGuide(host, 'wire', true);
  }

  private renderComponentGuide(host: HTMLElement, guideId: ComponentGuideId, appendMode = false): void {
    const guide = this.data.componentGuides.get(guideId);
    if (!guide) return;

    if (!appendMode) {
      const head = document.createElement('section');
      head.className = 'ins-section';
      const h2 = document.createElement('h2');
      h2.className = 'ins-title';
      h2.textContent = guide.name;
      const sub = document.createElement('p');
      sub.className = 'ins-subtitle';
      sub.textContent = guide.subtitle;
      head.append(h2, sub);
      host.appendChild(head);
    }

    const whySec = document.createElement('section');
    whySec.className = 'ins-section';
    const whyLbl = document.createElement('h3');
    whyLbl.className = 'ins-label';
    whyLbl.textContent = t('왜 필요할까요?', 'Why is it needed?');
    const whyP = document.createElement('p');
    whyP.className = 'ins-prose';
    whyP.appendChild(this.tooltip.renderRichText(guide.whyNeeded));
    whySec.append(whyLbl, whyP);

    const anaBox = document.createElement('div');
    anaBox.className = 'ins-tint-box';
    const anaLbl = document.createElement('span');
    anaLbl.className = 'ins-label';
    anaLbl.textContent = t('쉬운 비유', 'Everyday Analogy');
    const anaP = document.createElement('p');
    anaP.className = 'ins-prose';
    anaP.appendChild(this.tooltip.renderRichText(guide.analogy));
    anaBox.append(anaLbl, anaP);
    whySec.appendChild(anaBox);
    host.appendChild(whySec);

    const plugSec = document.createElement('section');
    plugSec.className = 'ins-section';
    const plugLbl = document.createElement('h3');
    plugLbl.className = 'ins-label';
    plugLbl.textContent = t('꽂을 때 주의할 점', 'How to Plug It In');
    const plugP = document.createElement('p');
    plugP.className = 'ins-prose';
    plugP.appendChild(this.tooltip.renderRichText(guide.howToPlug));
    plugSec.append(plugLbl, plugP);

    const mistakeBox = document.createElement('div');
    mistakeBox.className = 'ins-tint-box warn';
    const mLbl = document.createElement('span');
    mLbl.className = 'ins-label';
    mLbl.textContent = t('잘못 꽂으면 어떻게 될까요?', 'What if wired wrong?');
    const mP = document.createElement('p');
    mP.className = 'ins-prose';
    mP.appendChild(this.tooltip.renderRichText(guide.ifMistake));
    mistakeBox.append(mLbl, mP);
    plugSec.appendChild(mistakeBox);
    host.appendChild(plugSec);

    if (guide.tips.length > 0) {
      const tipSec = document.createElement('section');
      tipSec.className = 'ins-section';
      const tLbl = document.createElement('h3');
      tLbl.className = 'ins-label';
      tLbl.textContent = t('초심자 체크포인트', 'Beginner Checklist');
      const ul = document.createElement('ul');
      ul.className = 'ins-list';
      for (const tip of guide.tips) {
        const li = document.createElement('li');
        li.appendChild(this.tooltip.renderRichText(tip));
        ul.appendChild(li);
      }
      tipSec.append(tLbl, ul);
      host.appendChild(tipSec);
    }
  }

  // ==========================================================================
  // Tab 2: Synced .ino Code with Jargon Hover Annotations
  // ==========================================================================

  private renderCodePanel(): void {
    const preset = this.currentPreset;
    if (!preset) return;
    const codeKey = `${preset.codeFilename}::${preset.code}`;
    if (codeKey === this.lastCodeRendered) return;
    this.lastCodeRendered = codeKey;

    this.codeInner.replaceChildren();

    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const fileSpan = document.createElement('span');
    fileSpan.className = 'code-filename';
    fileSpan.textContent = preset.codeFilename;

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn btn-compact';
    copyBtn.textContent = t('복사', 'Copy');
    copyBtn.title = t('아두이노 코드 전체 복사', 'Copy full Arduino code');
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(preset.code);
        copyBtn.textContent = t('완료', 'Copied');
        window.setTimeout(() => {
          copyBtn.textContent = t('복사', 'Copy');
        }, 1400);
      } catch {
        copyBtn.textContent = t('실패', 'Failed');
      }
    });
    toolbar.append(fileSpan, copyBtn);

    const pre = document.createElement('pre');
    pre.className = 'code-block';
    pre.appendChild(this.tooltip.renderAnnotatedCode(preset.code));

    this.codeInner.append(toolbar, pre);
  }

  // ==========================================================================
  // Tab 3: Simulated Serial Monitor & Telemetry
  // ==========================================================================

  private buildSerialScaffold(): void {
    this.serialInner.replaceChildren();

    const metrics = document.createElement('div');
    metrics.className = 'serial-metrics';

    const makeMetric = (label: string) => {
      const cell = document.createElement('div');
      cell.className = 'metric-cell';
      const l = document.createElement('span');
      l.className = 'metric-label';
      l.textContent = label;
      const v = document.createElement('span');
      v.className = 'metric-val';
      v.textContent = '-';
      cell.append(l, v);
      metrics.appendChild(cell);
      return v;
    };

    this.serialMetricAdcEl = makeMetric(t('ADC 값 (0~4095)', 'ADC Value (0–4095)'));
    this.serialMetricVoltEl = makeMetric(t('측정 전압', 'Voltage'));
    this.serialMetricPwmEl = makeMetric(t('PWM 밝기 (0~255)', 'PWM Duty (0–255)'));
    this.serialMetricBtnEl = makeMetric(t('버튼 입력 (D27)', 'Button Input (D27)'));

    const bar = document.createElement('div');
    bar.className = 'code-toolbar';
    const baud = document.createElement('span');
    baud.className = 'code-filename';
    baud.textContent = 'Serial Monitor · 115200 baud';
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn';
    clearBtn.textContent = t('로그 지우기', 'Clear');
    clearBtn.addEventListener('click', () => this.callbacks.onClearSerialLogs());
    bar.append(baud, clearBtn);

    const consoleEl = document.createElement('div');
    consoleEl.className = 'serial-console scroll-pane';
    consoleEl.setAttribute('aria-live', 'polite');
    consoleEl.setAttribute('aria-label', t('시리얼 모니터 출력 로그', 'Serial Monitor output log'));
    this.serialConsoleEl = consoleEl;

    this.serialInner.append(metrics, bar, consoleEl);
  }

  private updateSerialMonitor(sim: SimulationState): void {
    if (this.serialMetricAdcEl) {
      this.serialMetricAdcEl.textContent = sim.adcValue !== null ? String(sim.adcValue) : '-';
    }
    if (this.serialMetricVoltEl) {
      this.serialMetricVoltEl.textContent =
        sim.adcMilliVolts !== null ? `${(sim.adcMilliVolts / 1000).toFixed(2)} V` : '-';
    }
    if (this.serialMetricPwmEl) {
      this.serialMetricPwmEl.textContent =
        sim.pwmDuty !== null ? `${sim.pwmDuty} (${Math.round((sim.pwmDuty / 255) * 100)}%)` : '-';
    }
    if (this.serialMetricBtnEl) {
      const btnPin =
        sim.pinStates.D27 && sim.pinStates.D27.mode.startsWith('INPUT')
          ? sim.pinStates.D27
          : sim.pinStates.D14 && sim.pinStates.D14.mode.startsWith('INPUT')
            ? sim.pinStates.D14
            : sim.pinStates.D27;
      if (!btnPin || btnPin.mode === 'UNUSED') {
        this.serialMetricBtnEl.textContent = '-';
      } else if (btnPin.mode === 'INPUT_PULLUP') {
        this.serialMetricBtnEl.textContent = sim.buttonLogicalPressed
          ? t('PULLUP · LOW (눌림)', 'PULLUP · LOW (Pressed)')
          : t('PULLUP · HIGH (뗌)', 'PULLUP · HIGH (Released)');
      } else if (btnPin.mode === 'INPUT_PULLDOWN') {
        this.serialMetricBtnEl.textContent = sim.buttonLogicalPressed
          ? t('PULLDOWN · HIGH (눌림)', 'PULLDOWN · HIGH (Pressed)')
          : t('PULLDOWN · LOW (뗌)', 'PULLDOWN · LOW (Released)');
      } else if (btnPin.mode === 'INPUT') {
        const valText =
          sim.floatingReadLogic === 'HIGH'
            ? 'HIGH (1)'
            : sim.floatingReadLogic === 'LOW'
              ? 'LOW (0)'
              : btnPin.logic;
        this.serialMetricBtnEl.textContent =
          btnPin.logic === 'FLOATING'
            ? t(`INPUT · ${valText} (흔들림)`, `INPUT · ${valText} (Floating)`)
            : `INPUT · ${valText}`;
      } else {
        this.serialMetricBtnEl.textContent = btnPin.logic;
      }
    }

    if (!this.serialConsoleEl) return;
    const logs = sim.serialLogs;
    const prev = this.renderedSerialEntries;

    // Fast path: identical log buffer -> touch zero DOM nodes
    if (
      logs.length === prev.length &&
      (logs.length === 0 ||
        (logs[0].timestampMs === prev[0].timestampMs &&
          logs[0].text === prev[0].text &&
          logs[logs.length - 1].timestampMs === prev[prev.length - 1].timestampMs &&
          logs[logs.length - 1].text === prev[prev.length - 1].text))
    ) {
      return;
    }

    const createLogRow = (entry: { timestampMs: number; text: string }) => {
      const row = document.createElement('div');
      row.className = 'serial-line';
      const ts = document.createElement('span');
      ts.className = 'serial-ts';
      const sec = (entry.timestampMs / 1000).toFixed(1).padStart(5, ' ');
      ts.textContent = `[${sec}s]`;
      const msg = document.createElement('span');
      msg.textContent = entry.text;
      row.append(ts, msg);
      return row;
    };

    const wasNearBottom =
      this.serialConsoleEl.scrollHeight -
        this.serialConsoleEl.scrollTop -
        this.serialConsoleEl.clientHeight <
      36;
    const sel = window.getSelection();
    const userSelectingInside = Boolean(
      sel &&
        !sel.isCollapsed &&
        sel.anchorNode &&
        this.serialConsoleEl.contains(sel.anchorNode)
    );

    if (logs.length === 0) {
      this.serialConsoleEl.replaceChildren();
      const empty = document.createElement('div');
      empty.className = 'serial-empty';
      empty.textContent = t(
        '회로를 조작하면 ESP32가 보내는 메시지가 여기에 표시돼요.',
        'Interact with the circuit to see live Serial messages from ESP32.'
      );
      this.serialConsoleEl.appendChild(empty);
      this.renderedSerialEntries = [];
      return;
    }

    // Check if new logs are a pure incremental append (possibly with head drop at ring buffer cap)
    let matchedPrefixOffset = -1;
    if (prev.length > 0) {
      for (let drop = 0; drop <= prev.length; drop++) {
        const remain = prev.length - drop;
        if (remain === 0 || remain > logs.length) continue;
        let allMatch = true;
        for (let i = 0; i < remain; i++) {
          if (
            logs[i].timestampMs !== prev[drop + i].timestampMs ||
            logs[i].text !== prev[drop + i].text
          ) {
            allMatch = false;
            break;
          }
        }
        if (allMatch) {
          matchedPrefixOffset = drop;
          break;
        }
      }
    }

    if (matchedPrefixOffset >= 0) {
      // Remove only dropped oldest rows from top and append only newly arrived rows at bottom
      for (let i = 0; i < matchedPrefixOffset; i++) {
        this.serialConsoleEl.firstElementChild?.remove();
      }
      const alreadyRendered = prev.length - matchedPrefixOffset;
      for (let i = alreadyRendered; i < logs.length; i++) {
        this.serialConsoleEl.appendChild(createLogRow(logs[i]));
      }
    } else {
      // Full reset (preset switch or manual clear)
      this.serialConsoleEl.replaceChildren();
      for (const entry of logs) {
        this.serialConsoleEl.appendChild(createLogRow(entry));
      }
    }

    this.renderedSerialEntries = logs.map((e) => ({ timestampMs: e.timestampMs, text: e.text }));

    if (wasNearBottom && !userSelectingInside) {
      this.serialConsoleEl.scrollTop = this.serialConsoleEl.scrollHeight;
    }
  }
}
