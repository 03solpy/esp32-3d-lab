import type { CircuitComponent, WireDef } from './circuit';

export type ChallengeKind = 'code-fill' | 'circuit-build' | 'circuit-fix' | 'predict-quiz';

export type ChallengeTag = '복습' | '응용' | '예측';

export type ConfidenceLevel = 'sure' | 'unsure' | 'guess';

export type MasteryLevel = 'unknown' | 'fuzzy' | 'clear';

export type MetacogVerdict = 'mastered' | 'illusion' | 'lucky' | 'known-weakness';

export interface CodeFillBlank {
  id: string;
  /** Accepted answer variants (whitespace-normalized during grading) */
  expected: string[];
  placeholder?: string;
  /** Beginner-friendly feedback shown when this blank is wrong */
  wrongHint: string;
  /** Set true if exact letter casing matters (defaults to false for beginner tolerance) */
  caseSensitive?: boolean;
}

export interface CodeFillChallenge {
  id: string;
  presetId: string;
  kind: 'code-fill';
  tag: ChallengeTag;
  title: string;
  goal: string;
  /** Arduino code containing {{blankId}} placeholders with comments explaining intent */
  codeTemplate: string;
  blanks: CodeFillBlank[];
  hints: string[];
  explanation: string;
}

export type CircuitVerificationRule =
  | { kind: 'led_always_on' }
  | { kind: 'led_output_blink' }
  | { kind: 'input_floating_probe' }
  | { kind: 'input_pullup_button' }
  | { kind: 'input_pulldown_button' }
  | { kind: 'button_controls_led' }
  | { kind: 'potentiometer_adc' }
  | { kind: 'pwm_safe_led' }
  | { kind: 's1_light_nightlamp' }
  | { kind: 's2_obstacle_alarm' }
  | { kind: 's3_pir_motion_light' }
  | { kind: 's4_dht11_oled_monitor' }
  | { kind: 's5_rgb_mood_lamp' }
  | { kind: 's6_relay_smart_switch' }
  | { kind: 'ai_wifi_led' }
  | { kind: 'ai_sensor_router' }
  | { kind: 'ai_memory_oled' }
  | { kind: 'ai_multimodal_gemma' }
  | { kind: 'ai_deskmind_full' };

export interface CircuitChallenge {
  id: string;
  presetId: string;
  kind: 'circuit-build' | 'circuit-fix';
  tag: ChallengeTag;
  title: string;
  goal: string;
  starterComponents: CircuitComponent[];
  starterWires: WireDef[];
  solutionComponents: CircuitComponent[];
  solutionWires: WireDef[];
  verificationRule: CircuitVerificationRule;
  hints: string[];
  explanation: string;
}

export interface PredictQuizChallenge {
  id: string;
  presetId: string;
  kind: 'predict-quiz';
  tag: '예측';
  title: string;
  question: string;
  choices: string[];
  answerIndex: number;
  hints: string[];
  explanation: string;
  relatedTermId?: string;
}

export type ChallengeItem = CodeFillChallenge | CircuitChallenge | PredictQuizChallenge;

export interface MetacogCheckItem {
  id: string;
  presetId: string;
  statement: string;
  relatedTermId?: string;
}

export interface LessonChallengePack {
  presetId: string;
  challenges: ChallengeItem[];
  metacogChecks: MetacogCheckItem[];
}

export interface QuizAttemptRecord {
  selectedIndex: number;
  confidence: ConfidenceLevel;
  correct: boolean;
  verdict: MetacogVerdict;
  updatedAt: number;
}

export interface ChallengeProgressStore {
  version: 1;
  /** Challenge IDs passed/completed by the user */
  completedIds: string[];
  /** Saved quiz attempts with confidence + correctness for metacognition tracking */
  quizAttempts: Record<string, QuizAttemptRecord>;
  /** Saved code-fill user inputs keyed by challengeId -> blankId -> text */
  codeAnswers?: Record<string, Record<string, string>>;
  /** Metacognition self-check mastery map keyed by MetacogCheckItem.id */
  metacogChecks: Record<string, MasteryLevel>;
}

export interface CircuitGradeResult {
  passed: boolean;
  summary: string;
  details: string[];
  nextHint?: string;
}

export interface CodeBlankGrade {
  correct: boolean;
  feedback: string;
}

export interface CodeGradeResult {
  passed: boolean;
  blankResults: Record<string, CodeBlankGrade>;
  summary: string;
}

export interface MetacognitionIllusionItem {
  challengeId: string;
  presetId: string;
  title: string;
  explanation: string;
  relatedTermId?: string;
}

export interface MetacognitionWeakCheckItem {
  id: string;
  presetId: string;
  statement: string;
  level: MasteryLevel;
  relatedTermId?: string;
}

export interface PresetProgressStats {
  done: number;
  total: number;
  clearChecks: number;
  totalChecks: number;
}

export interface MetacognitionSummary {
  totalChallenges: number;
  completedChallenges: number;
  totalChecks: number;
  clearCount: number;
  fuzzyCount: number;
  unknownCount: number;
  illusions: MetacognitionIllusionItem[];
  weakChecks: MetacognitionWeakCheckItem[];
  perPreset: Record<string, PresetProgressStats>;
}
