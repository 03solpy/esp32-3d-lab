import type { GlossaryEntry } from '../types/circuit';
import { t } from '../i18n/lang';

/** Keywords in Arduino .ino code that map to glossary terms for hover learning */
const CODE_TERM_MAP: ReadonlyArray<{ pattern: RegExp; termId: string }> = [
  { pattern: /\bINPUT_PULLDOWN\b/g, termId: 'input_pulldown' },
  { pattern: /\bINPUT_PULLUP\b/g, termId: 'input_pullup' },
  { pattern: /\bOUTPUT\b/g, termId: 'output' },
  { pattern: /\bINPUT\b/g, termId: 'input' },
  { pattern: /\bHIGH\b/g, termId: 'high_low' },
  { pattern: /\bLOW\b/g, termId: 'high_low' },
  { pattern: /\bdigitalRead\b/g, termId: 'input' },
  { pattern: /\bdigitalWrite\b/g, termId: 'output' },
  { pattern: /\banalogRead\b/g, termId: 'adc' },
  { pattern: /\banalogReadMilliVolts\b/g, termId: 'voltage' },
  { pattern: /\bledcAttach\b/g, termId: 'pwm' },
  { pattern: /\bledcWrite\b/g, termId: 'pwm' },
  { pattern: /\bSerial\.begin\b/g, termId: 'serial' },
  { pattern: /\bSerial\.println\b/g, termId: 'serial' },
  { pattern: /\bSerial\.printf\b/g, termId: 'serial' },
  { pattern: /\bpinMode\b/g, termId: 'gpio' },
  { pattern: /\bWiFi\.begin\b/g, termId: 'wifi_http' },
  { pattern: /\bHTTPClient\b/g, termId: 'wifi_http' },
  { pattern: /\bWire\.begin\b/g, termId: 'i2c' },
  { pattern: /\btone\b/g, termId: 'buzzer' },
];

export interface GlossaryVisualAsset {
  termId: string;
  kind: 'image' | 'svg';
  src?: string;
  svg?: string;
  alt: string;
  caption: string;
}

export function buildGlossaryVisualElement(
  visual: GlossaryVisualAsset,
  options?: { compact?: boolean; onImageLoad?: () => void }
): HTMLElement {
  const fig = document.createElement('figure');
  fig.className = 'glossary-visual';

  const frame = document.createElement('div');
  frame.className =
    visual.kind === 'svg' ? 'glossary-visual-frame is-svg' : 'glossary-visual-frame';

  if (visual.kind === 'image' && visual.src) {
    const img = document.createElement('img');
    img.src = visual.src;
    img.alt = visual.alt;
    img.loading = options?.compact ? 'eager' : 'lazy';
    img.decoding = 'async';
    if (options?.onImageLoad) {
      img.addEventListener('load', options.onImageLoad, { once: true });
    }
    frame.appendChild(img);
  } else if (visual.kind === 'svg' && visual.svg) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(visual.svg, 'image/svg+xml');
    const svgEl = doc.documentElement;
    if (svgEl && svgEl.tagName.toLowerCase() === 'svg') {
      const imported = document.importNode(svgEl, true);
      imported.setAttribute('role', 'img');
      imported.setAttribute('aria-label', visual.alt);
      frame.appendChild(imported);
    }
  }

  fig.appendChild(frame);

  if (visual.caption && !options?.compact) {
    const cap = document.createElement('figcaption');
    cap.className = 'glossary-visual-caption';
    cap.textContent = visual.caption;
    fig.appendChild(cap);
  }

  return fig;
}

export interface Hover3DInfo {
  title: string;
  memo: string;
  cta?: string;
}

export class TooltipManager {
  private readonly glossaryMap = new Map<string, GlossaryEntry>();
  private readonly visualMap = new Map<string, GlossaryVisualAsset>();
  private readonly popoverEl: HTMLDivElement;
  private readonly supportsPopover: boolean;
  private activeTrigger: HTMLButtonElement | null = null;
  private readonly onOpenGlossaryTerm?: (termId: string) => void;

  // 3D Stage hover tooltip
  private stageEl: HTMLElement | null = null;
  private hover3dEl: HTMLDivElement | null = null;

  constructor(
    glossary: readonly GlossaryEntry[],
    options?: {
      onOpenGlossaryTerm?: (termId: string) => void;
      visuals?: Record<string, GlossaryVisualAsset>;
    }
  ) {
    for (const entry of glossary) {
      this.glossaryMap.set(entry.id.toLowerCase(), entry);
    }
    if (options?.visuals) {
      for (const [k, v] of Object.entries(options.visuals)) {
        this.visualMap.set(k.toLowerCase(), v);
      }
    }
    this.onOpenGlossaryTerm = options?.onOpenGlossaryTerm;

    this.supportsPopover = Object.hasOwn(HTMLElement.prototype, 'popover');

    this.popoverEl = document.createElement('div');
    this.popoverEl.id = 'jargon-popover';
    this.popoverEl.className = 'jargon-popover';
    this.popoverEl.setAttribute('role', 'dialog');
    this.popoverEl.setAttribute('aria-label', t('용어 설명', 'Term definition'));
    // Use `manual` popover so open/close is 100% deterministic (click-only open, X / outside click / Esc close)
    if (this.supportsPopover) {
      this.popoverEl.setAttribute('popover', 'manual');
    }
    document.body.appendChild(this.popoverEl);

    this.bindGlobalListeners();
  }

  private bindGlobalListeners(): void {
    // Capture-phase `toggle` listener (toggle does not bubble) to keep aria-expanded synced
    document.addEventListener(
      'toggle',
      (ev) => {
        if (ev.target !== this.popoverEl) return;
        const toggleEv = ev as Event & { newState?: string };
        const isOpen = toggleEv.newState === 'open';
        if (this.activeTrigger) {
          this.activeTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        }
        if (!isOpen) {
          this.activeTrigger = null;
        }
      },
      true
    );

    // Close immediately when clicking/tapping anywhere outside the popover (capture phase catches 3D canvas too)
    document.addEventListener(
      'pointerdown',
      (ev) => {
        if (!this.isOpen()) return;
        const target = ev.target as HTMLElement | null;
        if (!target) return;
        if (this.popoverEl.contains(target)) return;
        if (target.closest('.jargon-term')) return;
        this.hide();
      },
      true
    );

    // Click-only open/toggle for `.jargon-term`, plus explicit X close and glossary deep-link
    document.addEventListener('click', (ev) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;

      if (target.closest('[data-close-jargon-popover]')) {
        ev.preventDefault();
        ev.stopPropagation();
        this.hide();
        return;
      }

      const openGlossaryBtn = target.closest<HTMLButtonElement>('[data-open-glossary-term]');
      if (openGlossaryBtn) {
        const termId = openGlossaryBtn.dataset.openGlossaryTerm;
        this.hide();
        if (termId && this.onOpenGlossaryTerm) {
          this.onOpenGlossaryTerm(termId);
        }
        return;
      }

      const btn = target.closest<HTMLButtonElement>('.jargon-term');
      if (btn) {
        ev.preventDefault();
        if (this.activeTrigger === btn && this.isOpen()) {
          this.hide();
        } else {
          this.showForTrigger(btn);
        }
        return;
      }

      if (this.isOpen() && !this.popoverEl.contains(target)) {
        this.hide();
      }
    });

    // Escape closes the popover immediately
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && this.isOpen()) {
        this.hide();
      }
    });

    // Reposition on scroll/resize if open
    const repositionIfOpen = () => {
      if (this.isOpen() && this.activeTrigger) {
        if (!this.activeTrigger.isConnected) {
          this.hide();
          return;
        }
        this.positionPopover(this.activeTrigger);
      }
    };
    window.addEventListener('resize', repositionIfOpen, { passive: true });
    document.addEventListener('scroll', repositionIfOpen, { passive: true, capture: true });
  }

  public isOpen(): boolean {
    if (this.supportsPopover && this.popoverEl.matches(':popover-open')) {
      return true;
    }
    return this.popoverEl.classList.contains('fallback-open');
  }

  public showForTrigger(trigger: HTMLButtonElement): void {
    const termId = trigger.dataset.termId?.toLowerCase();
    if (!termId) return;
    const entry = this.glossaryMap.get(termId);
    if (!entry) return;

    if (this.activeTrigger && this.activeTrigger !== trigger) {
      this.activeTrigger.setAttribute('aria-expanded', 'false');
    }
    this.activeTrigger = trigger;

    this.popoverEl.replaceChildren();

    const head = document.createElement('div');
    head.className = 'jargon-pop-head';
    const title = document.createElement('strong');
    title.className = 'jargon-pop-title';
    title.textContent = entry.term;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'jargon-pop-close';
    closeBtn.dataset.closeJargonPopover = '1';
    closeBtn.setAttribute('aria-label', t('용어 설명 닫기', 'Close term definition'));
    closeBtn.title = t('닫기 (Esc)', 'Close (Esc)');
    closeBtn.textContent = '×';
    head.append(title, closeBtn);
    this.popoverEl.appendChild(head);

    const visual = this.visualMap.get(termId);
    if (visual) {
      this.popoverEl.appendChild(
        buildGlossaryVisualElement(visual, {
          compact: true,
          onImageLoad: () => {
            if (this.isOpen() && this.activeTrigger === trigger) {
              this.positionPopover(trigger);
            }
          },
        })
      );
    }

    const tip = document.createElement('p');
    tip.textContent = this.stripTokens(entry.shortTip);
    this.popoverEl.appendChild(tip);

    if (entry.analogy) {
      const analogy = document.createElement('div');
      analogy.className = 'jargon-pop-analogy';
      const label = document.createElement('strong');
      label.textContent = t('쉬운 비유: ', 'Analogy: ');
      analogy.append(label, document.createTextNode(this.stripTokens(entry.analogy)));
      this.popoverEl.appendChild(analogy);
    }

    if (entry.caution) {
      const caution = document.createElement('p');
      caution.className = 'jargon-pop-caution';
      caution.textContent = `${t('주의: ', 'Note: ')}${this.stripTokens(entry.caution)}`;
      this.popoverEl.appendChild(caution);
    }

    if (this.onOpenGlossaryTerm) {
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'jargon-pop-action';
      moreBtn.dataset.openGlossaryTerm = entry.id;
      moreBtn.textContent = t('용어 사전에서 자세히 보기', 'View full entry in Glossary');
      this.popoverEl.appendChild(moreBtn);
    }

    if (this.supportsPopover) {
      try {
        if (!this.popoverEl.matches(':popover-open')) {
          this.popoverEl.showPopover();
        }
      } catch {
        this.popoverEl.classList.add('fallback-open');
      }
    } else {
      this.popoverEl.classList.add('fallback-open');
    }

    trigger.setAttribute('aria-expanded', 'true');
    this.positionPopover(trigger);
  }

  public hide(): void {
    if (this.activeTrigger) {
      this.activeTrigger.setAttribute('aria-expanded', 'false');
      this.activeTrigger = null;
    }
    this.popoverEl.classList.remove('fallback-open');
    if (this.supportsPopover) {
      try {
        if (this.popoverEl.matches(':popover-open')) {
          this.popoverEl.hidePopover();
        }
      } catch {
        // Already closed
      }
    }
  }

  /**
   * Positions the top-layer popover cleanly beside its trigger with automatic
   * flip-block and viewport clamping so tooltips NEVER clip at viewport edges.
   */
  private positionPopover(trigger: HTMLElement): void {
    const rect = trigger.getBoundingClientRect();
    // Place offscreen briefly to measure intrinsic rendered size accurately
    this.popoverEl.style.position = 'fixed';
    this.popoverEl.style.inset = 'auto';

    const popRect = this.popoverEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = 12;
    const gap = 8;

    // Prefer above trigger; flip below if insufficient top clearance
    let top = rect.top - popRect.height - gap;
    if (top < pad) {
      top = rect.bottom + gap;
    }
    if (top + popRect.height > vh - pad) {
      top = Math.max(pad, vh - popRect.height - pad);
    }

    // Center horizontally on trigger and clamp inside viewport
    let left = rect.left + rect.width / 2 - popRect.width / 2;
    if (left < pad) left = pad;
    if (left + popRect.width > vw - pad) {
      left = Math.max(pad, vw - popRect.width - pad);
    }

    this.popoverEl.style.left = `${Math.round(left)}px`;
    this.popoverEl.style.top = `${Math.round(top)}px`;
  }

  /** Strips `[[termId|표시텍스트]]`, `**bold**`, and `` `code` `` markup down to readable plain text */
  public stripTokens(text: string): string {
    return text
      .replace(/\[\[([a-z0-9_]+)\|([^\]]+)\]\]/gi, '$2')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1');
  }

  /**
   * Parses `[[termId|표시텍스트]]`, `**강조**`, and `` `코드` `` safely into DOM nodes
   * (zero innerHTML), turning glossary tokens into interactive hover/focus/click buttons.
   */
  public renderRichText(text: string): DocumentFragment {
    const frag = document.createDocumentFragment();
    const inlineRe = /\[\[([a-z0-9_]+)\|([^\]]+)\]\]|\*\*([^*]+)\*\*|`([^`]+)`/gi;
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    while ((match = inlineRe.exec(text)) !== null) {
      if (match.index > lastIdx) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }

      if (match[1] !== undefined && match[2] !== undefined) {
        const termId = match[1].toLowerCase();
        const displayText = match[2];
        if (this.glossaryMap.has(termId)) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'jargon-term';
          btn.dataset.termId = termId;
          btn.setAttribute('aria-expanded', 'false');
          btn.textContent = displayText;
          frag.appendChild(btn);
        } else {
          frag.appendChild(document.createTextNode(displayText));
        }
      } else if (match[3] !== undefined) {
        const strong = document.createElement('strong');
        strong.appendChild(this.renderRichText(match[3]));
        frag.appendChild(strong);
      } else if (match[4] !== undefined) {
        const codeEl = document.createElement('code');
        codeEl.className = 'inline-code';
        codeEl.textContent = match[4];
        frag.appendChild(codeEl);
      }

      lastIdx = inlineRe.lastIndex;
    }

    if (lastIdx < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
    return frag;
  }

  /**
   * Renders Arduino `.ino` source code with interactive hover tooltips for both
   * `[[termId|text]]` tokens in comments and key Arduino API keywords.
   */
  public renderAnnotatedCode(code: string): DocumentFragment {
    const frag = document.createDocumentFragment();
    const lines = code.split('\n');

    lines.forEach((line, lineIdx) => {
      const commentStart = line.indexOf('//');
      const codePart = commentStart >= 0 ? line.slice(0, commentStart) : line;
      const commentPart = commentStart >= 0 ? line.slice(commentStart) : '';

      if (codePart) {
        frag.appendChild(this.annotateCodeSegment(codePart));
      }
      if (commentPart) {
        const span = document.createElement('span');
        span.style.color = 'var(--muted)';
        span.appendChild(this.renderRichText(commentPart));
        frag.appendChild(span);
      }
      if (lineIdx < lines.length - 1) {
        frag.appendChild(document.createTextNode('\n'));
      }
    });

    return frag;
  }

  private annotateCodeSegment(segment: string): DocumentFragment {
    const frag = document.createDocumentFragment();

    interface MatchSpan {
      start: number;
      end: number;
      text: string;
      termId: string;
    }

    const spans: MatchSpan[] = [];
    for (const rule of CODE_TERM_MAP) {
      if (!this.glossaryMap.has(rule.termId)) continue;
      rule.pattern.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = rule.pattern.exec(segment)) !== null) {
        spans.push({
          start: m.index,
          end: m.index + m[0].length,
          text: m[0],
          termId: rule.termId,
        });
      }
    }

    if (spans.length === 0) {
      frag.appendChild(document.createTextNode(segment));
      return frag;
    }

    // Sort by start offset, longest match first on tie, drop overlaps
    spans.sort((a, b) => a.start - b.start || b.end - a.end);
    const nonOverlapping: MatchSpan[] = [];
    let cursor = 0;
    for (const s of spans) {
      if (s.start >= cursor) {
        nonOverlapping.push(s);
        cursor = s.end;
      }
    }

    let pos = 0;
    for (const s of nonOverlapping) {
      if (s.start > pos) {
        frag.appendChild(document.createTextNode(segment.slice(pos, s.start)));
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jargon-term';
      btn.dataset.termId = s.termId;
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = s.text;
      frag.appendChild(btn);
      pos = s.end;
    }
    if (pos < segment.length) {
      frag.appendChild(document.createTextNode(segment.slice(pos)));
    }
    return frag;
  }

  // ==========================================================================
  // Floating 3D Hover Tooltip (inside 3D stage)
  // ==========================================================================

  public attachStage(stageEl: HTMLElement): void {
    this.stageEl = stageEl;
    if (!this.hover3dEl) {
      this.hover3dEl = document.createElement('div');
      this.hover3dEl.className = 'hover-3d-tip';
      this.hover3dEl.hidden = true;
      stageEl.appendChild(this.hover3dEl);
    }
  }

  public show3DHover(info: Hover3DInfo | null, screenPos?: { x: number; y: number }): void {
    if (!this.hover3dEl || !this.stageEl) return;
    if (!info || !screenPos) {
      this.hover3dEl.hidden = true;
      return;
    }

    this.hover3dEl.replaceChildren();
    const titleEl = document.createElement('div');
    titleEl.className = 'hover-3d-title';
    titleEl.textContent = info.title;
    this.hover3dEl.appendChild(titleEl);

    if (info.memo) {
      const memoEl = document.createElement('div');
      memoEl.className = 'hover-3d-memo';
      memoEl.textContent = info.memo;
      this.hover3dEl.appendChild(memoEl);
    }

    const ctaEl = document.createElement('div');
    ctaEl.className = 'hover-3d-cta';
    ctaEl.textContent = info.cta ?? t('우클릭해서 기능 해설 보기', 'Right-click for inspector');
    this.hover3dEl.appendChild(ctaEl);

    this.hover3dEl.hidden = false;

    const stageRect = this.stageEl.getBoundingClientRect();
    const tipRect = this.hover3dEl.getBoundingClientRect();
    const pad = 10;

    // screenPos is relative to stage canvas (or viewport if outside stage bounds — normalize safely)
    let x = screenPos.x;
    let y = screenPos.y;
    if (x > stageRect.width + 20 || y > stageRect.height + 20) {
      x -= stageRect.left;
      y -= stageRect.top;
    }

    let left = x + 14;
    let top = y - tipRect.height - 12;

    if (left + tipRect.width > stageRect.width - pad) {
      left = Math.max(pad, x - tipRect.width - 14);
    }
    if (top < pad) {
      top = Math.min(stageRect.height - tipRect.height - pad, y + 18);
    }
    if (left < pad) left = pad;
    if (top < pad) top = pad;

    this.hover3dEl.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }

  public getGlossaryEntry(termId: string): GlossaryEntry | undefined {
    return this.glossaryMap.get(termId.toLowerCase());
  }
}
