import { getChallengePack, LESSON_CHALLENGE_PACKS } from '../data/challenges';
import {
  computeMetacognitionSummary,
  evaluateQuizMetacognition,
  gradeCodeFillChallenge,
  loadChallengeProgress,
  resetChallengeProgress,
  saveChallengeProgress,
} from '../engine/challengeGrader';
import type {
  ChallengeItem,
  ChallengeProgressStore,
  CircuitChallenge,
  CircuitGradeResult,
  CodeFillChallenge,
  CodeGradeResult,
  ConfidenceLevel,
  LessonChallengePack,
  MasteryLevel,
  MetacogVerdict,
  PredictQuizChallenge,
  PresetProgressStats,
} from '../types/challenge';
import type { CircuitPreset } from '../types/circuit';
import { t } from '../i18n/lang';
import type { TooltipManager } from './tooltipManager';

export interface ChallengePanelCallbacks {
  onStartCircuitChallenge: (challenge: CircuitChallenge) => void;
  onGradeActiveCircuitChallenge: (challenge: CircuitChallenge) => CircuitGradeResult;
  onApplySolutionCircuit: (challenge: CircuitChallenge) => void;
  onExitCircuitChallenge: () => void;
  onOpenGlossaryTerm: (termId: string) => void;
  onJumpToPresetChallenges: (presetId: string) => void;
  onGoToNextPreset: (presetId: string) => void;
  onProgressChanged: (done: number, total: number, perPreset: Record<string, PresetProgressStats>) => void;
}

const BOOK_ICON_SVG =
  '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.5h4a2 2 0 0 1 2 2v8a1.5 1.5 0 0 0-1.5-1.5H2.5v-8.5Z"/><path d="M13.5 3.5h-4a2 2 0 0 0-2 2v8A1.5 1.5 0 0 1 9 12h4.5v-8.5Z"/></svg>';

const CHART_ICON_SVG =
  '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13V8M8 13V4M13 13V6"/></svg>';

const KIND_LABELS: Record<ChallengeItem['kind'], string> = {
  'code-fill': t('주석 보고 코드 완성', 'Fill in the Code'),
  'circuit-build': t('3D 회로 직접 배선', '3D Circuit Wiring'),
  'circuit-fix': t('고장 회로 수리', 'Fix Broken Circuit'),
  'predict-quiz': t('결과 예측 + 확신도', 'Predict & Confidence'),
};

const TAG_LABELS: Record<string, string> = {
  복습: t('복습', 'Review'),
  응용: t('응용', 'Apply'),
  예측: t('예측', 'Predict'),
};

const CONFIDENCE_OPTIONS: ReadonlyArray<{ id: ConfidenceLevel; label: string }> = [
  { id: 'sure', label: t('확신함', 'Sure') },
  { id: 'unsure', label: t('헷갈림', 'Unsure') },
  { id: 'guess', label: t('찍음', 'Guess') },
];

const MASTERY_OPTIONS: ReadonlyArray<{ id: MasteryLevel; label: string }> = [
  { id: 'unknown', label: t('모름', "Don't know") },
  { id: 'fuzzy', label: t('애매', 'Unsure') },
  { id: 'clear', label: t('설명 가능', 'Know') },
];

const VERDICT_META: Record<MetacogVerdict, { label: string }> = {
  mastered: { label: t('✓ 완전 이해 (확신 + 정답)', '✓ Mastered (Sure + Correct)') },
  illusion: { label: t('⚠ 위험한 착각 (확신했지만 오답!)', '⚠ Illusion of Competence (Sure, yet Wrong!)') },
  lucky: { label: t('◔ 복습 권장 (운 좋게 맞힘)', '◔ Lucky Guess (Worth Reviewing)') },
  'known-weakness': { label: t('ℹ 확인된 약점 (지금 익히면 완벽)', 'ℹ Known Gap (Great time to learn)') },
};

function enhanceDialogClose(dialog: HTMLDialogElement): { closeAnimated: () => void } {
  const closeAnimated = () => {
    if (dialog.open) dialog.close();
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
      if (pressedOutside && isOutside(ev)) closeAnimated();
      pressedOutside = false;
    });
  }
  return { closeAnimated };
}

export class ChallengePanel {
  private readonly root: HTMLElement;
  private readonly tooltip: TooltipManager;
  private readonly presets: readonly CircuitPreset[];
  private readonly presetTitleMap = new Map<string, string>();
  private readonly callbacks: ChallengePanelCallbacks;

  private progress: ChallengeProgressStore;
  private currentPresetId = '';
  private activeCircuitChallengeId: string | null = null;

  // Ephemeral interactive UI state keyed by challengeId
  private readonly revealedHints = new Map<string, number>();
  private readonly codeInputs = new Map<string, Record<string, string>>();
  private readonly codeGrades = new Map<string, CodeGradeResult>();
  private readonly codeAnswerShown = new Set<string>();
  private readonly circuitGrades = new Map<string, CircuitGradeResult>();
  private readonly quizDraftChoice = new Map<string, number>();
  private readonly quizDraftConf = new Map<string, ConfidenceLevel>();

  // Metacognition Dashboard Modal
  private readonly metacogDialog: HTMLDialogElement;
  private readonly metacogBodyEl: HTMLDivElement;
  private readonly metacogResetBtn: HTMLButtonElement;
  private resetConfirmArmed = false;

  constructor(
    container: HTMLElement,
    tooltip: TooltipManager,
    presets: readonly CircuitPreset[],
    callbacks: ChallengePanelCallbacks
  ) {
    this.root = container;
    this.tooltip = tooltip;
    this.presets = presets;
    this.callbacks = callbacks;

    for (const p of presets) {
      this.presetTitleMap.set(p.id, p.title);
    }

    this.progress = loadChallengeProgress();
    if (this.progress.codeAnswers) {
      for (const [cid, answers] of Object.entries(this.progress.codeAnswers)) {
        this.codeInputs.set(cid, { ...answers });
      }
    }

    const modal = this.buildMetacogModal();
    this.metacogDialog = modal.dialog;
    this.metacogBodyEl = modal.bodyEl;
    this.metacogResetBtn = modal.resetBtn;
    document.body.appendChild(this.metacogDialog);
  }

  public setPreset(presetId: string): void {
    this.currentPresetId = presetId;
    this.activeCircuitChallengeId = null;
    this.notifyBadge();
    this.render();
  }

  public setActiveCircuitChallenge(challengeId: string | null): void {
    this.activeCircuitChallengeId = challengeId;
    this.render();
  }

  public recordCircuitGradeResult(challenge: CircuitChallenge, result: CircuitGradeResult): void {
    this.circuitGrades.set(challenge.id, result);
    if (result.passed) {
      this.markCompleted(challenge.id);
    }
    this.render();
  }

  public revealNextHintForActiveCircuit(): void {
    if (!this.activeCircuitChallengeId) return;
    const pack = getChallengePack(this.currentPresetId);
    const ch = pack?.challenges.find((c) => c.id === this.activeCircuitChallengeId);
    if (!ch) return;
    const cur = this.revealedHints.get(ch.id) ?? 0;
    const next = Math.min(ch.hints.length, cur + 1);
    this.revealedHints.set(ch.id, next);
    this.render();
  }

  public openMetacogModal(): void {
    this.resetConfirmArmed = false;
    this.metacogResetBtn.textContent = t('진행도 초기화', 'Reset Progress');
    this.renderMetacogModalBody();
    if (!this.metacogDialog.open) {
      this.metacogDialog.showModal();
    }
  }

  private isCompleted(challengeId: string): boolean {
    return this.progress.completedIds.includes(challengeId);
  }

  private markCompleted(challengeId: string): void {
    if (!this.progress.completedIds.includes(challengeId)) {
      this.progress.completedIds = [...this.progress.completedIds, challengeId];
      saveChallengeProgress(this.progress);
      this.notifyBadge();
    }
  }

  private notifyBadge(): void {
    const summary = computeMetacognitionSummary(LESSON_CHALLENGE_PACKS, this.progress);
    const pack = getChallengePack(this.currentPresetId);
    if (!pack) {
      this.callbacks.onProgressChanged(0, 0, summary.perPreset);
      return;
    }
    const done = pack.challenges.filter((c) => this.isCompleted(c.id)).length;
    this.callbacks.onProgressChanged(done, pack.challenges.length, summary.perPreset);
  }

  private getNextCoursePresetId(currentId: string): string | null {
    const ordered = [
      ...this.presets.filter((p) => p.category === 'lesson'),
      ...this.presets.filter((p) => p.category === 'sensor'),
      ...this.presets.filter((p) => p.category === 'ai'),
    ];
    const idx = ordered.findIndex((p) => p.id === currentId);
    if (idx < 0 || idx + 1 >= ordered.length) return null;
    return ordered[idx + 1].id;
  }

  private render(): void {
    this.root.replaceChildren();
    const pack = getChallengePack(this.currentPresetId);

    if (!pack) {
      const emptySec = document.createElement('section');
      emptySec.className = 'ins-section';

      const topBar = this.buildSummaryBar(null);
      emptySec.appendChild(topBar);

      const note = document.createElement('p');
      note.className = 'meta-empty-note';
      note.textContent = t(
        '이 화면은 실수 체험 또는 사용자 회로예요. 왼쪽 목록에서 00~13 실습을 선택하면 각 단계별 코드 완성·3D 배선 도전·예측 퀴즈와 메타인지 체크를 풀 수 있어요.',
        'This is a mistake demo or custom circuit. Select lessons 00–13 or S1–S6 on the left to practice code-fill, 3D wiring challenges, prediction quizzes, and self-checks.'
      );
      emptySec.appendChild(note);
      this.root.appendChild(emptySec);
      return;
    }

    this.root.appendChild(this.buildSummaryBar(pack));

    const list = document.createElement('div');
    list.className = 'chg-list';
    for (const ch of pack.challenges) {
      if (ch.kind === 'code-fill') {
        list.appendChild(this.renderCodeFillCard(ch));
      } else if (ch.kind === 'predict-quiz') {
        list.appendChild(this.renderPredictQuizCard(ch));
      } else {
        list.appendChild(this.renderCircuitCard(ch));
      }
    }
    this.root.appendChild(list);

    this.root.appendChild(this.renderMetacogCheckSection(pack));
  }

  private buildSummaryBar(pack: LessonChallengePack | null): HTMLElement {
    const bar = document.createElement('div');
    bar.className = 'chg-summary-bar';

    const top = document.createElement('div');
    top.className = 'chg-summary-top';

    const stat = document.createElement('div');
    stat.className = 'chg-summary-stat';
    const summary = computeMetacognitionSummary(LESSON_CHALLENGE_PACKS, this.progress);

    if (pack) {
      const done = pack.challenges.filter((c) => this.isCompleted(c.id)).length;
      const total = pack.challenges.length;
      const mainTxt = document.createElement('span');
      mainTxt.textContent = t(`이번 실습 과제 ${done}/${total}`, `Lesson Quizzes ${done}/${total}`);
      const subTxt = document.createElement('span');
      subTxt.className = 'chg-summary-sub';
      subTxt.textContent = t(
        `· 전체 ${summary.completedChallenges}/${summary.totalChallenges}`,
        `· Total ${summary.completedChallenges}/${summary.totalChallenges}`
      );
      stat.append(mainTxt, subTxt);
    } else {
      stat.textContent = t(
        `전체 과제 ${summary.completedChallenges}/${summary.totalChallenges} 완료`,
        `${summary.completedChallenges}/${summary.totalChallenges} quizzes completed`
      );
    }

    const dashBtn = document.createElement('button');
    dashBtn.type = 'button';
    dashBtn.className = 'btn btn-compact';
    dashBtn.id = 'btn-open-metacog';
    const illusionNote = summary.illusions.length > 0 ? ` (${summary.illusions.length})` : '';
    dashBtn.innerHTML = `${CHART_ICON_SVG}<span>${t('내 메타인지 현황', 'My Progress')}${illusionNote}</span>`;
    dashBtn.title = t(
      '전체 실습 완료율과 내가 착각한 개념·약한 개념 모아 보기',
      'View overall completion, illusions of competence, and weak concepts'
    );
    dashBtn.addEventListener('click', () => this.openMetacogModal());

    top.append(stat, dashBtn);
    bar.appendChild(top);

    if (pack) {
      const done = pack.challenges.filter((c) => this.isCompleted(c.id)).length;
      const pct = pack.challenges.length > 0 ? Math.round((done / pack.challenges.length) * 100) : 0;
      const track = document.createElement('span');
      track.className = 'chg-progress-track';
      const fill = document.createElement('span');
      fill.className = 'chg-progress-fill';
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      bar.appendChild(track);

      if (pack.challenges.length > 0 && done >= pack.challenges.length) {
        const nextId = this.getNextCoursePresetId(pack.presetId);
        if (nextId) {
          const nextBanner = document.createElement('div');
          nextBanner.className = 'chg-next-banner';
          const lbl = document.createElement('span');
          lbl.textContent = t('✓ 이번 실습 과제 모두 완료!', '✓ All quizzes completed!');
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'btn btn-primary btn-compact';
          nextBtn.id = 'btn-challenge-next-preset';
          nextBtn.textContent = t('다음 실습으로 →', 'Next Lesson →');
          nextBtn.addEventListener('click', () => this.callbacks.onGoToNextPreset(nextId));
          nextBanner.append(lbl, nextBtn);
          bar.appendChild(nextBanner);
        }
      }
    }

    return bar;
  }

  private buildCardShell(ch: ChallengeItem, extraClass = ''): HTMLElement {
    const done = this.isCompleted(ch.id);
    const card = document.createElement('article');
    card.className = `chg-card${done ? ' is-done' : ''}${extraClass ? ` ${extraClass}` : ''}`;
    card.dataset.challengeId = ch.id;
    card.dataset.challengeKind = ch.kind;

    const head = document.createElement('div');
    head.className = 'chg-card-head';

    const left = document.createElement('div');
    left.className = 'chg-card-head-left';

    const tagRow = document.createElement('div');
    tagRow.className = 'chg-tag-row';
    const tag = document.createElement('span');
    tag.className = 'chg-tag';
    tag.dataset.tag = ch.tag;
    tag.textContent = TAG_LABELS[ch.tag] ?? ch.tag;
    const kindLbl = document.createElement('span');
    kindLbl.className = 'chg-kind-label';
    kindLbl.textContent = KIND_LABELS[ch.kind];
    tagRow.append(tag, kindLbl);

    const title = document.createElement('h3');
    title.className = 'chg-card-title';
    title.textContent = ch.title;

    left.append(tagRow, title);
    head.appendChild(left);

    if (done) {
      const donePill = document.createElement('span');
      donePill.className = 'chg-done-pill';
      donePill.textContent = t('✓ 완료', '✓ Done');
      head.appendChild(donePill);
    }

    card.appendChild(head);
    return card;
  }

  // --------------------------------------------------------------------------
  // 1. Code-Fill Challenge Card
  // --------------------------------------------------------------------------

  private renderCodeFillCard(ch: CodeFillChallenge): HTMLElement {
    const card = this.buildCardShell(ch);

    const goal = document.createElement('p');
    goal.className = 'chg-goal';
    goal.appendChild(this.tooltip.renderRichText(ch.goal));
    card.appendChild(goal);

    const saved = this.codeInputs.get(ch.id) ?? {};
    const grade = this.codeGrades.get(ch.id);
    const blankMap = new Map(ch.blanks.map((b) => [b.id, b]));
    const inputRefs = new Map<string, HTMLInputElement>();

    const pre = document.createElement('pre');
    pre.className = 'chg-code-pre';

    const runGrade = () => {
      const cur: Record<string, string> = {};
      for (const b of ch.blanks) {
        cur[b.id] = inputRefs.get(b.id)?.value ?? '';
      }
      this.codeInputs.set(ch.id, cur);
      this.progress.codeAnswers = {
        ...(this.progress.codeAnswers ?? {}),
        [ch.id]: cur,
      };
      const result = gradeCodeFillChallenge(ch, cur);
      this.codeGrades.set(ch.id, result);
      if (result.passed) {
        this.markCompleted(ch.id);
      } else {
        saveChallengeProgress(this.progress);
      }
      this.render();
    };

    const parts = ch.codeTemplate.split(/(\{\{[a-z0-9_]+\}\})/gi);
    for (const part of parts) {
      const match = part.match(/^\{\{([a-z0-9_]+)\}\}$/i);
      if (match) {
        const blankId = match[1];
        const blank = blankMap.get(blankId);
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'chg-blank-input';
        inp.dataset.blankId = blankId;
        inp.spellcheck = false;
        inp.autocomplete = 'off';
        inp.value = saved[blankId] ?? '';
        inp.placeholder = blank?.placeholder ?? blankId;
        inp.setAttribute('aria-label', t(`${ch.title} 빈칸 ${blankId}`, `${ch.title} blank ${blankId}`));
        const maxLen = Math.max(
          (blank?.expected[0]?.length ?? 6) + 2,
          (blank?.placeholder?.length ?? 4) + 2,
          8
        );
        inp.style.width = `${Math.min(22, maxLen)}ch`;

        if (grade?.blankResults[blankId]) {
          inp.dataset.state = grade.blankResults[blankId].correct ? 'correct' : 'wrong';
        }
        inp.addEventListener('input', () => {
          const next = { ...(this.codeInputs.get(ch.id) ?? {}), [blankId]: inp.value };
          this.codeInputs.set(ch.id, next);
          delete inp.dataset.state;
        });
        inp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            runGrade();
          }
        });
        inputRefs.set(blankId, inp);
        pre.appendChild(inp);
      } else {
        pre.appendChild(document.createTextNode(part));
      }
    }
    card.appendChild(pre);

    const actions = document.createElement('div');
    actions.className = 'chg-action-row';

    const gradeBtn = document.createElement('button');
    gradeBtn.type = 'button';
    gradeBtn.className = 'btn btn-primary btn-compact';
    gradeBtn.textContent = t('채점하기', 'Check Answer');
    gradeBtn.addEventListener('click', runGrade);

    const hintCount = this.revealedHints.get(ch.id) ?? 0;
    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn btn-compact';
    hintBtn.textContent =
      hintCount >= ch.hints.length
        ? t('힌트 모두 봄', 'All hints shown')
        : t(`힌트 (${hintCount}/${ch.hints.length})`, `Hint (${hintCount}/${ch.hints.length})`);
    hintBtn.disabled = hintCount >= ch.hints.length;
    hintBtn.addEventListener('click', () => {
      this.revealedHints.set(ch.id, Math.min(ch.hints.length, hintCount + 1));
      this.render();
    });

    const ansBtn = document.createElement('button');
    ansBtn.type = 'button';
    ansBtn.className = 'btn btn-compact';
    ansBtn.textContent = t('정답 보기', 'Show Answer');
    ansBtn.addEventListener('click', () => {
      const filled: Record<string, string> = {};
      for (const b of ch.blanks) {
        filled[b.id] = b.expected[0] ?? '';
      }
      this.codeInputs.set(ch.id, filled);
      this.codeAnswerShown.add(ch.id);
      this.codeGrades.set(ch.id, gradeCodeFillChallenge(ch, filled));
      this.render();
    });

    actions.append(gradeBtn, hintBtn, ansBtn);
    card.appendChild(actions);

    if (hintCount > 0) {
      card.appendChild(this.renderHintBox(ch.hints.slice(0, hintCount)));
    }

    if (grade) {
      const fbList = document.createElement('div');
      fbList.className = 'chg-feedback-list';

      const sumRow = document.createElement('div');
      sumRow.className = 'chg-feedback-item';
      sumRow.dataset.ok = grade.passed ? 'true' : 'false';
      sumRow.textContent = `${grade.passed ? '✓' : '✕'} ${grade.summary}`;
      fbList.appendChild(sumRow);

      for (const b of ch.blanks) {
        const res = grade.blankResults[b.id];
        if (!res || res.correct) continue;
        const row = document.createElement('div');
        row.className = 'chg-feedback-item';
        row.dataset.ok = 'false';
        const txt = document.createElement('span');
        txt.append(`✕ [${b.id}] `, this.tooltip.renderRichText(res.feedback));
        row.appendChild(txt);
        fbList.appendChild(row);
      }
      card.appendChild(fbList);
    }

    if (grade?.passed || this.codeAnswerShown.has(ch.id)) {
      card.appendChild(this.renderExplanationBox(ch.explanation));
    }

    return card;
  }

  // --------------------------------------------------------------------------
  // 2. 3D Circuit Build / Fix Challenge Card
  // --------------------------------------------------------------------------

  private renderCircuitCard(ch: CircuitChallenge): HTMLElement {
    const isActive = this.activeCircuitChallengeId === ch.id;
    const card = this.buildCardShell(ch, isActive ? 'is-active-3d' : '');

    const goal = document.createElement('p');
    goal.className = 'chg-goal';
    goal.appendChild(this.tooltip.renderRichText(ch.goal));
    card.appendChild(goal);

    const actions = document.createElement('div');
    actions.className = 'chg-action-row';

    const hintCount = this.revealedHints.get(ch.id) ?? 0;

    if (!isActive) {
      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'btn btn-primary btn-compact';
      startBtn.textContent = t('3D 도전 시작', 'Start 3D Challenge');
      startBtn.addEventListener('click', () => {
        this.callbacks.onStartCircuitChallenge(ch);
      });
      actions.appendChild(startBtn);
    } else {
      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'btn btn-primary btn-compact';
      checkBtn.textContent = t('자동 채점', 'Auto-Grade');
      checkBtn.addEventListener('click', () => {
        const res = this.callbacks.onGradeActiveCircuitChallenge(ch);
        this.recordCircuitGradeResult(ch, res);
      });

      const solBtn = document.createElement('button');
      solBtn.type = 'button';
      solBtn.className = 'btn btn-compact';
      solBtn.textContent = t('모범 회로', 'Solution');
      solBtn.title = t('모범 정답 회로를 3D 브레드보드에 불러오기', 'Load reference solution circuit onto the 3D breadboard');
      solBtn.addEventListener('click', () => {
        this.callbacks.onApplySolutionCircuit(ch);
      });

      const exitBtn = document.createElement('button');
      exitBtn.type = 'button';
      exitBtn.className = 'btn btn-compact';
      exitBtn.textContent = t('종료', 'Exit');
      exitBtn.addEventListener('click', () => {
        this.callbacks.onExitCircuitChallenge();
      });

      actions.append(checkBtn, solBtn, exitBtn);
    }

    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn btn-compact';
    hintBtn.textContent =
      hintCount >= ch.hints.length
        ? t('힌트 모두 봄', 'All hints shown')
        : t(`힌트 (${hintCount}/${ch.hints.length})`, `Hint (${hintCount}/${ch.hints.length})`);
    hintBtn.disabled = hintCount >= ch.hints.length;
    hintBtn.addEventListener('click', () => {
      this.revealedHints.set(ch.id, Math.min(ch.hints.length, hintCount + 1));
      this.render();
    });
    actions.appendChild(hintBtn);
    card.appendChild(actions);

    if (hintCount > 0) {
      card.appendChild(this.renderHintBox(ch.hints.slice(0, hintCount)));
    }

    const grade = this.circuitGrades.get(ch.id);
    if (grade) {
      const box = document.createElement('div');
      box.className = 'chg-grade-box';
      box.dataset.passed = grade.passed ? 'true' : 'false';

      const sum = document.createElement('div');
      sum.className = 'chg-grade-summary';
      sum.textContent = grade.summary;
      box.appendChild(sum);

      if (grade.details.length > 0) {
        const ul = document.createElement('ul');
        ul.className = 'chg-grade-details';
        for (const d of grade.details) {
          const li = document.createElement('li');
          li.textContent = d;
          ul.appendChild(li);
        }
        box.appendChild(ul);
      }

      if (!grade.passed && grade.nextHint) {
        const tip = document.createElement('p');
        tip.className = 'chg-goal';
        tip.append(t('다음 힌트: ', 'Next hint: '), this.tooltip.renderRichText(grade.nextHint));
        box.appendChild(tip);
      }
      card.appendChild(box);
    }

    if (grade?.passed || this.isCompleted(ch.id)) {
      card.appendChild(this.renderExplanationBox(ch.explanation));
    }

    return card;
  }

  // --------------------------------------------------------------------------
  // 3. Predict Quiz + Confidence Metacognition Card
  // --------------------------------------------------------------------------

  private renderPredictQuizCard(ch: PredictQuizChallenge): HTMLElement {
    const card = this.buildCardShell(ch);

    const qEl = document.createElement('p');
    qEl.className = 'chg-goal';
    qEl.appendChild(this.tooltip.renderRichText(ch.question));
    card.appendChild(qEl);

    const savedAttempt = this.progress.quizAttempts[ch.id];
    const selectedIdx = this.quizDraftChoice.has(ch.id)
      ? this.quizDraftChoice.get(ch.id)!
      : savedAttempt?.selectedIndex ?? -1;
    const selectedConf = this.quizDraftConf.has(ch.id)
      ? this.quizDraftConf.get(ch.id)!
      : savedAttempt?.confidence ?? null;
    const isDraftDirty =
      this.quizDraftChoice.has(ch.id) || this.quizDraftConf.has(ch.id);
    const showingResult = Boolean(savedAttempt && !isDraftDirty);

    const choicesWrap = document.createElement('div');
    choicesWrap.className = 'chg-quiz-choices';
    choicesWrap.setAttribute('role', 'group');
    choicesWrap.setAttribute('aria-label', t(`${ch.title} 선택지`, `${ch.title} choices`));

    ch.choices.forEach((choiceText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chg-choice-btn';
      btn.dataset.choiceIndex = String(idx);
      btn.setAttribute('aria-pressed', selectedIdx === idx ? 'true' : 'false');

      if (showingResult) {
        if (idx === ch.answerIndex) {
          btn.dataset.result = 'correct';
        } else if (idx === savedAttempt.selectedIndex && !savedAttempt.correct) {
          btn.dataset.result = 'wrong';
        }
      }

      const num = document.createElement('span');
      num.className = 'chg-choice-num';
      num.textContent = String(idx + 1);
      const txt = document.createElement('span');
      txt.appendChild(this.tooltip.renderRichText(choiceText));
      btn.append(num, txt);

      btn.addEventListener('click', () => {
        this.quizDraftChoice.set(ch.id, idx);
        if (!this.quizDraftConf.has(ch.id) && savedAttempt) {
          this.quizDraftConf.set(ch.id, savedAttempt.confidence);
        }
        this.render();
      });
      choicesWrap.appendChild(btn);
    });
    card.appendChild(choicesWrap);

    // 3-step Confidence Selector
    const confWrap = document.createElement('div');
    confWrap.className = 'chg-conf-wrap';
    const confLbl = document.createElement('span');
    confLbl.className = 'chg-conf-label';
    confLbl.textContent = t('내 확신도', 'Confidence');

    const confSeg = document.createElement('div');
    confSeg.className = 'chg-conf-seg';
    confSeg.setAttribute('role', 'group');
    confSeg.setAttribute('aria-label', t('정답 확신도 선택', 'Select answer confidence'));

    for (const opt of CONFIDENCE_OPTIONS) {
      const cBtn = document.createElement('button');
      cBtn.type = 'button';
      cBtn.className = 'chg-conf-btn';
      cBtn.dataset.confidence = opt.id;
      cBtn.textContent = opt.label;
      cBtn.setAttribute('aria-pressed', selectedConf === opt.id ? 'true' : 'false');
      cBtn.addEventListener('click', () => {
        this.quizDraftConf.set(ch.id, opt.id);
        if (!this.quizDraftChoice.has(ch.id) && savedAttempt) {
          this.quizDraftChoice.set(ch.id, savedAttempt.selectedIndex);
        }
        this.render();
      });
      confSeg.appendChild(cBtn);
    }
    confWrap.append(confLbl, confSeg);
    card.appendChild(confWrap);

    const actions = document.createElement('div');
    actions.className = 'chg-action-row';

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'btn btn-primary btn-compact';
    submitBtn.textContent = showingResult ? t('다시 채점하기', 'Check Again') : t('정답 확인', 'Check Answer');
    submitBtn.disabled = selectedIdx < 0 || selectedConf === null;
    if (submitBtn.disabled) {
      submitBtn.title = t('선택지와 확신도를 모두 고른 뒤 눌러 주세요', 'Choose both an answer and your confidence level');
    }
    submitBtn.addEventListener('click', () => {
      if (selectedIdx < 0 || selectedConf === null) return;
      const correct = selectedIdx === ch.answerIndex;
      const verdict = evaluateQuizMetacognition(correct, selectedConf);
      this.progress.quizAttempts = {
        ...this.progress.quizAttempts,
        [ch.id]: {
          selectedIndex: selectedIdx,
          confidence: selectedConf,
          correct,
          verdict,
          updatedAt: Date.now(),
        },
      };
      this.quizDraftChoice.delete(ch.id);
      this.quizDraftConf.delete(ch.id);
      if (correct) {
        this.markCompleted(ch.id);
      } else {
        saveChallengeProgress(this.progress);
      }
      this.render();
    });

    const hintCount = this.revealedHints.get(ch.id) ?? 0;
    const hintBtn = document.createElement('button');
    hintBtn.type = 'button';
    hintBtn.className = 'btn btn-compact';
    hintBtn.textContent =
      hintCount >= ch.hints.length
        ? t('힌트 모두 봄', 'All hints shown')
        : t(`힌트 (${hintCount}/${ch.hints.length})`, `Hint (${hintCount}/${ch.hints.length})`);
    hintBtn.disabled = hintCount >= ch.hints.length;
    hintBtn.addEventListener('click', () => {
      this.revealedHints.set(ch.id, Math.min(ch.hints.length, hintCount + 1));
      this.render();
    });

    actions.append(submitBtn, hintBtn);

    if (ch.relatedTermId) {
      const termId = ch.relatedTermId;
      const glossBtn = document.createElement('button');
      glossBtn.type = 'button';
      glossBtn.className = 'btn btn-compact';
      glossBtn.innerHTML = `${BOOK_ICON_SVG}<span>${t('용어 사전', 'Glossary')}</span>`;
      glossBtn.addEventListener('click', () => this.callbacks.onOpenGlossaryTerm(termId));
      actions.appendChild(glossBtn);
    }

    card.appendChild(actions);

    if (hintCount > 0) {
      card.appendChild(this.renderHintBox(ch.hints.slice(0, hintCount)));
    }

    if (showingResult && savedAttempt) {
      const verdictBadge = document.createElement('div');
      verdictBadge.className = 'chg-verdict-badge';
      verdictBadge.dataset.verdict = savedAttempt.verdict;
      verdictBadge.textContent = VERDICT_META[savedAttempt.verdict].label;
      card.appendChild(verdictBadge);
      card.appendChild(this.renderExplanationBox(ch.explanation));
    }

    return card;
  }

  private renderHintBox(hints: string[]): HTMLElement {
    const box = document.createElement('div');
    box.className = 'chg-hint-box';
    hints.forEach((h, i) => {
      const p = document.createElement('p');
      p.style.margin = i === 0 ? '0' : '4px 0 0';
      p.append(t(`힌트 ${i + 1}: `, `Hint ${i + 1}: `), this.tooltip.renderRichText(h));
      box.appendChild(p);
    });
    return box;
  }

  private renderExplanationBox(explanation: string): HTMLElement {
    const box = document.createElement('div');
    box.className = 'chg-explain-box';
    const strong = document.createElement('strong');
    strong.textContent = t('핵심 해설: ', 'Explanation: ');
    box.append(strong, this.tooltip.renderRichText(explanation));
    return box;
  }

  // --------------------------------------------------------------------------
  // 4. Bottom Metacognition Self-Check Section
  // --------------------------------------------------------------------------

  private renderMetacogCheckSection(pack: LessonChallengePack): HTMLElement {
    const sec = document.createElement('section');
    sec.className = 'chg-metacog-sec';
    sec.setAttribute('aria-label', t('메타인지 셀프 체크', 'Metacognition self-check'));

    const head = document.createElement('h3');
    head.className = 'ins-label';
    head.textContent = t('메타인지 셀프 체크 (내 말로 설명할 수 있나요?)', 'Self-Check (Can I explain this in my own words?)');
    sec.appendChild(head);

    for (const item of pack.metacogChecks) {
      const box = document.createElement('div');
      box.className = 'chg-metacog-item';
      box.dataset.checkId = item.id;

      const row = document.createElement('div');
      row.className = 'chg-metacog-row';

      const stmt = document.createElement('p');
      stmt.className = 'chg-metacog-stmt';
      stmt.appendChild(this.tooltip.renderRichText(item.statement));
      row.appendChild(stmt);

      if (item.relatedTermId) {
        const tid = item.relatedTermId;
        const tBtn = document.createElement('button');
        tBtn.type = 'button';
        tBtn.className = 'chg-term-link-btn';
        tBtn.innerHTML = BOOK_ICON_SVG;
        tBtn.title = t('관련 용어 사전 페이지 열기', 'Open related Glossary entry');
        tBtn.setAttribute('aria-label', t('관련 용어 사전 페이지 열기', 'Open related Glossary entry'));
        tBtn.addEventListener('click', () => this.callbacks.onOpenGlossaryTerm(tid));
        row.appendChild(tBtn);
      }

      const seg = document.createElement('div');
      seg.className = 'chg-metacog-seg';
      seg.setAttribute('role', 'group');
      seg.setAttribute('aria-label', item.statement);

      const currentLevel = this.progress.metacogChecks[item.id];

      for (const opt of MASTERY_OPTIONS) {
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.className = 'chg-mastery-btn';
        mBtn.dataset.level = opt.id;
        mBtn.textContent = opt.label;
        mBtn.setAttribute('aria-pressed', currentLevel === opt.id ? 'true' : 'false');
        mBtn.addEventListener('click', () => {
          this.progress.metacogChecks = {
            ...this.progress.metacogChecks,
            [item.id]: opt.id,
          };
          saveChallengeProgress(this.progress);
          this.render();
        });
        seg.appendChild(mBtn);
      }

      box.append(row, seg);
      sec.appendChild(box);
    }

    return sec;
  }

  // --------------------------------------------------------------------------
  // 5. Metacognition Dashboard Modal (<dialog closedby="any">)
  // --------------------------------------------------------------------------

  private buildMetacogModal(): {
    dialog: HTMLDialogElement;
    bodyEl: HTMLDivElement;
    resetBtn: HTMLButtonElement;
  } {
    const dialog = document.createElement('dialog');
    dialog.id = 'metacog-dialog';
    dialog.className = 'lab-dialog metacog-dialog';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-labelledby', 'metacog-dialog-title');

    const { closeAnimated } = enhanceDialogClose(dialog);

    const head = document.createElement('div');
    head.className = 'dialog-head';
    const h1 = document.createElement('h1');
    h1.id = 'metacog-dialog-title';
    h1.textContent = t('내 메타인지 현황 · 약점 대시보드', 'Learning Progress & Weakness Dashboard');
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'btn';
    closeBtn.textContent = t('닫기', 'Close');
    closeBtn.addEventListener('click', () => closeAnimated());
    head.append(h1, closeBtn);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'dialog-body scroll-pane';

    const foot = document.createElement('div');
    foot.className = 'dialog-foot';

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'btn btn-danger';
    resetBtn.textContent = t('진행도 초기화', 'Reset Progress');
    resetBtn.addEventListener('click', () => {
      if (!this.resetConfirmArmed) {
        this.resetConfirmArmed = true;
        resetBtn.textContent = t('정말 초기화할까요? (다시 클릭)', 'Confirm Reset? (Click again)');
        return;
      }
      this.resetConfirmArmed = false;
      resetBtn.textContent = t('진행도 초기화', 'Reset Progress');
      this.progress = resetChallengeProgress();
      this.codeInputs.clear();
      this.codeGrades.clear();
      this.codeAnswerShown.clear();
      this.circuitGrades.clear();
      this.quizDraftChoice.clear();
      this.quizDraftConf.clear();
      this.revealedHints.clear();
      this.notifyBadge();
      this.render();
      this.renderMetacogModalBody();
    });

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'btn btn-primary';
    okBtn.textContent = t('닫기', 'Close');
    okBtn.addEventListener('click', () => closeAnimated());

    foot.append(resetBtn, okBtn);
    dialog.append(head, bodyEl, foot);
    return { dialog, bodyEl, resetBtn };
  }

  private renderMetacogModalBody(): void {
    this.metacogBodyEl.replaceChildren();
    const summary = computeMetacognitionSummary(LESSON_CHALLENGE_PACKS, this.progress);

    // 1. KPI Summary Grid
    const kpiGrid = document.createElement('div');
    kpiGrid.className = 'meta-kpi-grid';

    // KPI A: Overall Challenge Completion
    const chgKpi = document.createElement('div');
    chgKpi.className = 'meta-kpi-card';
    const chgLbl = document.createElement('span');
    chgLbl.className = 'ins-label';
    chgLbl.textContent = t('전체 과제 완료율 (전체 실습)', 'Overall Quiz Completion');
    const chgPct =
      summary.totalChallenges > 0
        ? Math.round((summary.completedChallenges / summary.totalChallenges) * 100)
        : 0;
    const chgVal = document.createElement('div');
    chgVal.className = 'meta-kpi-value';
    chgVal.textContent = `${summary.completedChallenges} / ${summary.totalChallenges} (${chgPct}%)`;
    const chgTrack = document.createElement('span');
    chgTrack.className = 'chg-progress-track';
    const chgFill = document.createElement('span');
    chgFill.className = 'chg-progress-fill';
    chgFill.style.width = `${chgPct}%`;
    chgTrack.appendChild(chgFill);
    chgKpi.append(chgLbl, chgVal, chgTrack);

    // KPI B: Concept Mastery Breakdown
    const chkKpi = document.createElement('div');
    chkKpi.className = 'meta-kpi-card';
    const chkLbl = document.createElement('span');
    chkLbl.className = 'ins-label';
    chkLbl.textContent = t('개념 숙달도 (메타인지 체크)', 'Concept Mastery (Self-Check)');
    const chkVal = document.createElement('div');
    chkVal.className = 'meta-kpi-value';
    const clearPct =
      summary.totalChecks > 0 ? Math.round((summary.clearCount / summary.totalChecks) * 100) : 0;
    chkVal.textContent = t(
      `설명 가능 ${summary.clearCount} / ${summary.totalChecks} (${clearPct}%)`,
      `Mastered ${summary.clearCount} / ${summary.totalChecks} (${clearPct}%)`
    );

    const stack = document.createElement('div');
    stack.className = 'meta-stacked-bar';
    const denom = Math.max(1, summary.totalChecks);
    const segClear = document.createElement('span');
    segClear.className = 'meta-seg-clear';
    segClear.style.width = `${(summary.clearCount / denom) * 100}%`;
    const segFuzzy = document.createElement('span');
    segFuzzy.className = 'meta-seg-fuzzy';
    segFuzzy.style.width = `${(summary.fuzzyCount / denom) * 100}%`;
    const segUnknown = document.createElement('span');
    segUnknown.className = 'meta-seg-unknown';
    segUnknown.style.width = `${(summary.unknownCount / denom) * 100}%`;
    stack.append(segClear, segFuzzy, segUnknown);

    const legend = document.createElement('div');
    legend.className = 'meta-legend';
    legend.innerHTML =
      `<span><i class="meta-legend-dot" style="background:var(--g-safe)"></i>${t('설명 가능', 'Know')} ${summary.clearCount}</span>` +
      `<span><i class="meta-legend-dot" style="background:var(--g-caution)"></i>${t('애매', 'Unsure')} ${summary.fuzzyCount}</span>` +
      `<span><i class="meta-legend-dot" style="background:var(--g-avoid)"></i>${t('모름', "Don't know")} ${summary.unknownCount}</span>`;

    chkKpi.append(chkLbl, chkVal, stack, legend);
    kpiGrid.append(chgKpi, chkKpi);
    this.metacogBodyEl.appendChild(kpiGrid);

    // 2. Dangerous Illusions (확신했지만 틀린 퀴즈)
    const illSec = document.createElement('section');
    illSec.className = 'meta-section';
    const illHead = document.createElement('h2');
    illHead.className = 'meta-section-title';
    illHead.textContent = t(
      `⚠ 내가 착각했던 개념 (확신했지만 오답: ${summary.illusions.length}건)`,
      `⚠ Illusions of Competence (Sure, yet Wrong: ${summary.illusions.length})`
    );
    illSec.appendChild(illHead);

    if (summary.illusions.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'meta-empty-note';
      empty.textContent = t(
        '아직 "확신했지만 틀린" 위험한 착각 기록이 없어요. 예측 퀴즈를 풀며 내 직관과 실제 전기 동작이 다른 지점을 찾아보세요!',
        'No illusions of competence recorded yet. Try prediction quizzes to spot gaps between intuition and actual circuit behavior!'
      );
      illSec.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'meta-item-list';
      for (const ill of summary.illusions) {
        const row = document.createElement('div');
        row.className = 'meta-jump-row is-illusion';

        const info = document.createElement('div');
        info.className = 'meta-jump-info';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'meta-jump-title';
        titleSpan.textContent = `${this.presetTitleMap.get(ill.presetId) ?? ill.presetId} · ${ill.title}`;
        const sub = document.createElement('span');
        sub.className = 'meta-jump-sub';
        sub.appendChild(this.tooltip.renderRichText(ill.explanation));
        info.append(titleSpan, sub);

        const acts = document.createElement('div');
        acts.className = 'meta-jump-actions';
        const goBtn = document.createElement('button');
        goBtn.type = 'button';
        goBtn.className = 'btn btn-compact';
        goBtn.textContent = t('과제로 이동', 'Go to Quiz');
        goBtn.addEventListener('click', () => {
          this.metacogDialog.close();
          this.callbacks.onJumpToPresetChallenges(ill.presetId);
        });
        acts.appendChild(goBtn);

        if (ill.relatedTermId) {
          const tid = ill.relatedTermId;
          const gBtn = document.createElement('button');
          gBtn.type = 'button';
          gBtn.className = 'btn btn-compact';
          gBtn.innerHTML = `${BOOK_ICON_SVG}<span>${t('사전', 'Glossary')}</span>`;
          gBtn.addEventListener('click', () => {
            this.metacogDialog.close();
            this.callbacks.onOpenGlossaryTerm(tid);
          });
          acts.appendChild(gBtn);
        }

        row.append(info, acts);
        list.appendChild(row);
      }
      illSec.appendChild(list);
    }
    this.metacogBodyEl.appendChild(illSec);

    // 3. Weak Concepts (모름 / 애매)
    const weakSec = document.createElement('section');
    weakSec.className = 'meta-section';
    const weakHead = document.createElement('h2');
    weakHead.className = 'meta-section-title';
    weakHead.textContent = t(
      `◔ 아직 약한 개념 (모름·애매 체크: ${summary.weakChecks.length}건)`,
      `◔ Weak Concepts (Unsure / Don't know: ${summary.weakChecks.length})`
    );
    weakSec.appendChild(weakHead);

    const explicitlyMarkedWeak = summary.weakChecks.filter(
      (w) => this.progress.metacogChecks[w.id] !== undefined
    );
    const displayWeak = explicitlyMarkedWeak.length > 0 ? explicitlyMarkedWeak : summary.weakChecks.slice(0, 6);

    if (summary.weakChecks.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'meta-empty-note';
      empty.textContent = t(
        '모든 실습 핵심 개념을 "설명 가능"으로 마스터했어요!',
        'You mastered every core concept across all lessons!'
      );
      weakSec.appendChild(empty);
    } else {
      const list = document.createElement('div');
      list.className = 'meta-item-list';
      for (const w of displayWeak) {
        const row = document.createElement('div');
        row.className = 'meta-jump-row is-weak';

        const info = document.createElement('div');
        info.className = 'meta-jump-info';
        const titleSpan = document.createElement('span');
        titleSpan.className = 'meta-jump-title';
        const badgeTxt =
          this.progress.metacogChecks[w.id] === undefined
            ? t('미체크', 'Unchecked')
            : w.level === 'fuzzy'
              ? t('애매', 'Unsure')
              : t('모름', "Don't know");
        titleSpan.append(`[${badgeTxt}] `, this.tooltip.renderRichText(w.statement));
        const sub = document.createElement('span');
        sub.className = 'meta-jump-sub';
        sub.textContent = this.presetTitleMap.get(w.presetId) ?? w.presetId;
        info.append(titleSpan, sub);

        const acts = document.createElement('div');
        acts.className = 'meta-jump-actions';
        const goBtn = document.createElement('button');
        goBtn.type = 'button';
        goBtn.className = 'btn btn-compact';
        goBtn.textContent = t('실습 이동', 'Go to Lesson');
        goBtn.addEventListener('click', () => {
          this.metacogDialog.close();
          this.callbacks.onJumpToPresetChallenges(w.presetId);
        });
        acts.appendChild(goBtn);

        if (w.relatedTermId) {
          const tid = w.relatedTermId;
          const gBtn = document.createElement('button');
          gBtn.type = 'button';
          gBtn.className = 'btn btn-compact';
          gBtn.innerHTML = `${BOOK_ICON_SVG}<span>${t('사전', 'Glossary')}</span>`;
          gBtn.addEventListener('click', () => {
            this.metacogDialog.close();
            this.callbacks.onOpenGlossaryTerm(tid);
          });
          acts.appendChild(gBtn);
        }

        row.append(info, acts);
        list.appendChild(row);
      }
      weakSec.appendChild(list);
    }
    this.metacogBodyEl.appendChild(weakSec);

    // 4. Per-Preset Overview Grid (00~13)
    const gridSec = document.createElement('section');
    gridSec.className = 'meta-section';
    const gridHead = document.createElement('h2');
    gridHead.className = 'meta-section-title';
    gridHead.textContent = t('실습별 과제 현황 (클릭해 바로 이동)', 'Progress by Lesson (Click to jump)');
    gridSec.appendChild(gridHead);

    const grid = document.createElement('div');
    grid.className = 'meta-preset-grid';
    for (const pack of LESSON_CHALLENGE_PACKS) {
      const stats = summary.perPreset[pack.presetId];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className =
        stats && stats.done === stats.total && stats.total > 0
          ? 'meta-preset-chip is-complete'
          : 'meta-preset-chip';
      const title = document.createElement('span');
      title.style.overflow = 'hidden';
      title.style.textOverflow = 'ellipsis';
      title.style.whiteSpace = 'nowrap';
      title.textContent = this.presetTitleMap.get(pack.presetId) ?? pack.presetId;

      const count = document.createElement('span');
      count.className = 'mono tabular';
      count.style.fontWeight = '700';
      count.textContent = stats ? `${stats.done}/${stats.total}` : '0/0';

      chip.append(title, count);
      chip.addEventListener('click', () => {
        this.metacogDialog.close();
        this.callbacks.onJumpToPresetChallenges(pack.presetId);
      });
      grid.appendChild(chip);
    }
    gridSec.appendChild(grid);
    this.metacogBodyEl.appendChild(gridSec);
  }
}
