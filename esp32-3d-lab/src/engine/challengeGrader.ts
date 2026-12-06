import type {
  ChallengeProgressStore,
  CircuitChallenge,
  CircuitGradeResult,
  CodeFillChallenge,
  CodeGradeResult,
  ConfidenceLevel,
  LessonChallengePack,
  MasteryLevel,
  MetacogVerdict,
  MetacognitionIllusionItem,
  MetacognitionSummary,
  MetacognitionWeakCheckItem,
  PresetProgressStats,
} from '../types/challenge';
import type { CircuitComponent, SimulationState, WireDef } from '../types/circuit';
import { t } from '../i18n/lang';
import { simulateCircuit } from './circuitSimulator';

export const CHALLENGE_STORAGE_KEY = 'esp32_3d_lab_challenges_v1';

// ============================================================================
// 1. Quiz Metacognition Verdict Helper
// ============================================================================

export function evaluateQuizMetacognition(
  correct: boolean,
  confidence: ConfidenceLevel
): MetacogVerdict {
  if (confidence === 'sure') {
    return correct ? 'mastered' : 'illusion';
  }
  return correct ? 'lucky' : 'known-weakness';
}

// ============================================================================
// 2. Code-Fill Auto Grader
// ============================================================================

function normalizeCodeToken(raw: string, caseSensitive: boolean): string {
  // Collapse whitespace around operators/parentheses/commas and strip optional trailing semicolon
  const compact = raw
    .trim()
    .replace(/;+$/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([(),==!=<>+-/*])\s*/g, '$1')
    .trim();
  return caseSensitive ? compact : compact.toLowerCase();
}

export function gradeCodeFillChallenge(
  challenge: CodeFillChallenge,
  userAnswers: Record<string, string>
): CodeGradeResult {
  const blankResults: CodeGradeResult['blankResults'] = {};
  let correctCount = 0;

  for (const blank of challenge.blanks) {
    const raw = (userAnswers[blank.id] ?? '').trim();
    if (!raw) {
      blankResults[blank.id] = {
        correct: false,
        feedback: t(`빈칸이 비어 있어요. ${blank.wrongHint}`, `Blank is empty. ${blank.wrongHint}`),
      };
      continue;
    }

    const caseSensitive = blank.caseSensitive ?? false;
    const normalizedInput = normalizeCodeToken(raw, caseSensitive);
    const matched = blank.expected.some(
      (exp) => normalizeCodeToken(exp, caseSensitive) === normalizedInput
    );

    if (matched) {
      correctCount += 1;
      blankResults[blank.id] = {
        correct: true,
        feedback: t('정답이에요!', 'Correct!'),
      };
    } else {
      blankResults[blank.id] = {
        correct: false,
        feedback: blank.wrongHint,
      };
    }
  }

  const total = challenge.blanks.length;
  const passed = correctCount === total;
  const summary = passed
    ? t(`완벽해요! 빈칸 ${total}개를 모두 정확히 채웠어요.`, `Perfect! All ${total} blanks are correct.`)
    : t(
        `${total}칸 중 ${correctCount}칸 맞혔어요. 빨간 표시된 빈칸 힌트를 보고 다시 고쳐 보세요!`,
        `${correctCount} of ${total} blanks correct. Check the hints on the red blanks and try again!`
      );

  return {
    passed,
    blankResults,
    summary,
  };
}

// ============================================================================
// 3. Electrical Simulation Circuit Grader (Zero Hardcoded Hole Coordinates!)
// ============================================================================

function firstProblemHint(states: SimulationState[], fallback: string): string {
  for (const st of states) {
    const issue = st.diagnostics.find((d) => d.severity === 'error' || d.severity === 'warn');
    if (issue) {
      return issue.fixHint ?? issue.title;
    }
  }
  return fallback;
}

function litLedIds(st: SimulationState, minBrightness = 0.1): string[] {
  return Object.entries(st.ledBrightness)
    .filter(([, b]) => b >= minBrightness)
    .map(([id]) => id);
}

function hasAnyOvercurrent(st: SimulationState): boolean {
  return Object.values(st.ledOvercurrent).some(Boolean);
}

export function gradeCircuitChallenge(
  challenge: CircuitChallenge,
  components: CircuitComponent[],
  wires: WireDef[]
): CircuitGradeResult {
  const rule = challenge.verificationRule;
  const details: string[] = [];

  switch (rule.kind) {
    case 'led_always_on': {
      const st = simulateCircuit(components, wires, {
        programMode: '01_led_always_on',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
      });
      const safe = st.health === 'ok' && !hasAnyOvercurrent(st);
      const lit = litLedIds(st, 0.1).length > 0;
      const safePath = st.activeCurrentPaths.some(
        (p) => p.id.startsWith('path_led_') && !p.isOvercurrent
      );

      details.push(safe ? t('✓ 합선·과전류·역극성 없이 안전함', '✓ Safe: no shorts, overcurrent, or reversed polarity') : t(`✕ 안전 점검 필요 (${st.healthSummary})`, `✕ Safety check failed (${st.healthSummary})`));
      details.push(lit && safePath ? t('✓ 3V3 → LED(+) → LED(-) → 220Ω 저항 → GND로 불이 켜짐', '✓ Current flows safely: 3V3 → LED(+) → LED(-) → 220Ω → GND') : t('✕ 아직 LED에 정상 전류가 흐르지 않아요', '✕ No safe current is flowing through the LED yet'));

      const passed = safe && lit && safePath;
      return {
        passed,
        summary: passed
          ? t('정답! 어떤 구멍을 썼든 3.3V에서 220Ω 저항을 거쳐 LED가 안전하게 켜졌어요.', 'Passed! Your LED lights up safely from 3.3V through a 220Ω resistor.')
          : t('아직 LED가 안전하게 켜지지 않았어요. 아래 점검 항목을 확인해 보세요.', 'The LED is not lighting safely yet. Review the checklist below.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([st], challenge.hints[0]),
      };
    }

    case 'led_output_blink': {
      const stHi = simulateCircuit(components, wires, {
        programMode: '02_led_output_blink',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100, // D26 = HIGH
      });
      const stLo = simulateCircuit(components, wires, {
        programMode: '02_led_output_blink',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 600, // D26 = LOW
      });
      const safe = stHi.health === 'ok' && stLo.health === 'ok' && !hasAnyOvercurrent(stHi);
      const hiIds = litLedIds(stHi, 0.1);
      const toggles = hiIds.some((id) => (stLo.ledBrightness[id] ?? 0) < 0.02);
      const stuckAlwaysOn = hiIds.length > 0 && !toggles;

      details.push(safe ? t('✓ 저항 보호 및 안전 배선 확인', '✓ Resistor protection & safe wiring verified') : t(`✕ 안전 점검 필요 (${stHi.healthSummary})`, `✕ Safety check failed (${stHi.healthSummary})`));
      details.push(hiIds.length > 0 ? t('✓ D26이 HIGH일 때 LED 켜짐', '✓ LED turns ON when D26 is HIGH') : t('✕ D26이 HIGH일 때 LED가 켜지지 않아요', '✕ LED stays OFF when D26 is HIGH'));
      details.push(
        toggles
          ? t('✓ D26이 LOW일 때 LED 꺼짐 (코드 제어 성공!)', '✓ LED turns OFF when D26 is LOW (code control works!)')
          : stuckAlwaysOn
            ? t('✕ LOW일 때도 LED가 계속 켜져 있어요 (3V3 대신 D26에 꽂아야 해요!)', '✕ LED stays ON even when LOW (move wire from 3V3 to D26!)')
            : t('✕ D26 출력 신호에 따라 깜빡이지 않아요', '✕ LED does not blink with D26 output')
      );

      const passed = safe && hiIds.length > 0 && toggles;
      return {
        passed,
        summary: passed
          ? t('정답! LED가 D26 핀의 HIGH/LOW 명령에 맞춰 깔끔하게 깜빡여요.', 'Passed! The LED blinks cleanly with D26 HIGH/LOW commands.')
          : stuckAlwaysOn
            ? t('LED가 3V3에 계속 붙어 있어 꺼지지 않아요! 빨간 선을 3V3에서 D26으로 옮겨 보세요.', 'The LED is still tied to 3V3! Move the red wire from 3V3 to D26.')
            : t('D26에서 LED로 전기가 깜빡이도록 배선을 확인해 보세요.', 'Check the wiring from D26 through the LED and resistor to GND.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stHi, stLo], challenge.hints[0]),
      };
    }

    case 'input_floating_probe': {
      const stFloat = simulateCircuit(components, wires, {
        programMode: '03_input_floating',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        floatingProbe: 'floating',
      });
      const st3v3 = simulateCircuit(components, wires, {
        programMode: '03_input_floating',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        floatingProbe: '3v3',
      });
      const stGnd = simulateCircuit(components, wires, {
        programMode: '03_input_floating',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        floatingProbe: 'gnd',
      });

      const hasD27Wire = wires.some(
        (w) =>
          (w.from.kind === 'esp32' && w.from.pin === 'D27') ||
          (w.to.kind === 'esp32' && w.to.pin === 'D27')
      );
      const noError = stFloat.health !== 'error' && st3v3.health !== 'error';
      const floatsInAir = stFloat.pinStates.D27?.logic === 'FLOATING';
      const locksCleanly = st3v3.floatingReadLogic === 'HIGH' && stGnd.floatingReadLogic === 'LOW';

      details.push(hasD27Wire ? t('✓ D27 핀에 탐침 점퍼선 연결됨', '✓ Probe wire connected to D27') : t('✕ D27 핀에 연결된 점퍼선이 없어요', '✕ No jumper wire connected to D27'));
      details.push(
        floatsInAir
          ? t('✓ 반대쪽이 허공(빈 구멍)에 있어 플로팅 체험 가능', '✓ Free end sits in an empty hole (floating state ready)')
          : t('✕ 반대쪽이 3V3이나 GND에 고정되어 있어요 (빈 브레드보드 구멍에 꽂아 보세요)', '✕ Other end is tied to 3V3 or GND (plug it into an empty breadboard hole)')
      );
      details.push(noError && locksCleanly ? t('✓ 3.3V/GND 접촉 시 정상 고정 확인', '✓ Locks cleanly when touching 3.3V or GND') : t('✕ 회로에 위험한 합선/5V 연결이 있어요', '✕ Dangerous short or 5V connection detected'));

      const passed = hasD27Wire && noError && floatsInAir && locksCleanly;
      return {
        passed,
        summary: passed
          ? t('정답! D27 탐침선이 안전하게 연결되어 플로팅과 3.3V/GND 고정을 체험할 수 있어요.', 'Passed! Your D27 probe wire is safely set up to test floating vs. 3.3V/GND.')
          : t('D27 핀과 브레드보드 빈 구멍 사이에 점퍼선 1개를 연결해 보세요.', 'Connect one jumper wire between ESP32 D27 and an empty breadboard hole.'),
        details,
        nextHint: passed ? undefined : challenge.hints[0],
      };
    }

    case 'input_pullup_button': {
      const stOff = simulateCircuit(components, wires, {
        programMode: '04_input_pullup',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
      });
      const stOn = simulateCircuit(components, wires, {
        programMode: '04_input_pullup',
        buttonPressed: { default: true },
        potAngle: {},
        elapsedMs: 200,
      });

      const safe = stOff.health === 'ok' && stOn.health === 'ok';
      const idleHigh = stOff.pinStates.D27?.logic === 'HIGH' && !stOff.buttonLogicalPressed;
      const pressLow = stOn.pinStates.D27?.logic === 'LOW' && stOn.buttonLogicalPressed;

      details.push(safe ? t('✓ 버튼 오배선·합선 없음', '✓ No button miswiring or short') : t(`✕ 점검 필요 (${stOff.healthSummary})`, `✕ Check needed (${stOff.healthSummary})`));
      details.push(idleHigh ? t('✓ 안 눌렀을 때 D27 = 1 (HIGH) 유지', '✓ Released: D27 stays 1 (HIGH)') : t('✕ 안 눌렀는데도 LOW가 되어 있어요 (버튼 대각선 다리 확인!)', '✕ Stuck LOW even when released (check diagonal button legs!)'));
      details.push(pressLow ? t('✓ 눌렀을 때 D27 = 0 (LOW) 감지 성공!', '✓ Pressed: D27 drops to 0 (LOW)!') : t('✕ 버튼을 눌러도 GND와 이어지지 않아 LOW로 안 떨어져요', '✕ Pressing does not connect D27 to GND'));

      const passed = safe && idleHigh && pressLow;
      return {
        passed,
        summary: passed
          ? t('정답! INPUT_PULLUP 버튼이 완벽하게 수리되어 누를 때 0(LOW)을 감지해요.', 'Passed! The INPUT_PULLUP button now reads 0 (LOW) when pressed.')
          : t('버튼을 눌렀을 때 D27이 GND로 이어지도록 배선을 점검해 보세요.', 'Check that pressing the button connects D27 to GND.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stOff, stOn], challenge.hints[0]),
      };
    }

    case 'input_pulldown_button': {
      const stOff = simulateCircuit(components, wires, {
        programMode: '05_input_pulldown',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
      });
      const stOn = simulateCircuit(components, wires, {
        programMode: '05_input_pulldown',
        buttonPressed: { default: true },
        potAngle: {},
        elapsedMs: 200,
      });

      const safe = stOff.health === 'ok' && stOn.health === 'ok';
      const idleLow = stOff.pinStates.D27?.logic === 'LOW' && !stOff.buttonLogicalPressed;
      const pressHigh = stOn.pinStates.D27?.logic === 'HIGH' && stOn.buttonLogicalPressed;

      details.push(safe ? t('✓ PULLDOWN 3.3V 안전 배선 확인', '✓ Safe PULLDOWN 3.3V wiring verified') : t(`✕ 점검 필요 (${stOff.healthSummary})`, `✕ Check needed (${stOff.healthSummary})`));
      details.push(idleLow ? t('✓ 안 눌렀을 때 D27 = 0 (LOW) 유지', '✓ Released: D27 stays 0 (LOW)') : t('✕ 안 눌렀는데도 HIGH가 되어 있어요 (버튼 대각선 다리 확인!)', '✕ Stuck HIGH even when released (check diagonal button legs!)'));
      details.push(pressHigh ? t('✓ 눌렀을 때 3V3 → 버튼 → D27로 1 (HIGH) 감지!', '✓ Pressed: 3V3 → Button → D27 reads 1 (HIGH)!') : t('✕ 버튼을 눌러도 3V3과 이어지지 않아 HIGH가 안 돼요', '✕ Pressing does not connect D27 to 3V3'));

      const passed = safe && idleLow && pressHigh;
      return {
        passed,
        summary: passed
          ? t('정답! INPUT_PULLDOWN에서 버튼 반대쪽을 3V3으로 옮겨 누를 때 1(HIGH)이 들어와요.', 'Passed! With INPUT_PULLDOWN, pressing connects 3V3 so D27 reads 1 (HIGH).')
          : t('INPUT_PULLDOWN은 버튼 반대쪽을 GND가 아닌 3V3에 연결해야 해요!', 'For INPUT_PULLDOWN, connect the other side of the button to 3V3, not GND!'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stOff, stOn], challenge.hints[0]),
      };
    }

    case 'button_controls_led': {
      const stOff = simulateCircuit(components, wires, {
        programMode: '06_button_led',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
      });
      const stOn = simulateCircuit(components, wires, {
        programMode: '06_button_led',
        buttonPressed: { default: true },
        potAngle: {},
        elapsedMs: 200,
      });

      const safe = stOff.health === 'ok' && stOn.health === 'ok' && !hasAnyOvercurrent(stOn);
      const offOk = !stOff.buttonLogicalPressed && litLedIds(stOff, 0.05).length === 0;
      const onOk = stOn.buttonLogicalPressed && litLedIds(stOn, 0.1).length > 0;

      details.push(safe ? t('✓ 합선·과전류 없이 안전함', '✓ Safe: no shorts or overcurrent') : t(`✕ 점검 필요 (${stOn.health !== 'ok' ? stOn.healthSummary : stOff.healthSummary})`, `✕ Check needed (${stOn.health !== 'ok' ? stOn.healthSummary : stOff.healthSummary})`));
      details.push(offOk ? t('✓ 버튼 뗌 → LED 꺼짐', '✓ Button released → LED OFF') : t('✕ 버튼을 안 눌렀는데 버튼이 눌렸거나 LED가 켜져 있어요', '✕ Button reads pressed or LED is ON while released'));
      details.push(onOk ? t('✓ 버튼 누름 → D27 감지 + D26 LED 점등!', '✓ Button pressed → D27 detected + D26 LED ON!') : t('✕ 버튼을 눌렀을 때 LED가 켜지지 않아요', '✕ LED does not turn ON when button is pressed'));

      const passed = safe && offOk && onOk;
      return {
        passed,
        summary: passed
          ? t('정답! 버튼 입력(D27)과 LED 출력(D26)이 하나의 보드에서 완벽하게 협동해요.', 'Passed! Button input (D27) and LED output (D26) work together seamlessly.')
          : t('버튼(D27↔GND)과 LED(D26→LED→220Ω→GND) 두 회로가 모두 완성되었는지 확인해 보세요.', 'Check both circuits: button (D27↔GND) and LED (D26→LED→220Ω→GND).'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stOff, stOn], challenge.hints[0]),
      };
    }

    case 'potentiometer_adc': {
      const stLow = simulateCircuit(components, wires, {
        programMode: '07_potentiometer',
        buttonPressed: {},
        potAngle: { default: 0.15 },
        elapsedMs: 100,
      });
      const stHigh = simulateCircuit(components, wires, {
        programMode: '07_potentiometer',
        buttonPressed: {},
        potAngle: { default: 0.85 },
        elapsedMs: 200,
      });

      const safe = stLow.health === 'ok' && stHigh.health === 'ok';
      const hasReadings = stLow.adcValue !== null && stHigh.adcValue !== null;
      const varies =
        hasReadings && Math.abs((stHigh.adcValue ?? 0) - (stLow.adcValue ?? 0)) >= 1500;

      details.push(safe ? t('✓ 3.3V 안전 전원 (5V VIN 과전압 없음)', '✓ Safe 3.3V power (no 5V VIN overvoltage)') : t(`✕ 점검 필요 (${stLow.healthSummary})`, `✕ Check needed (${stLow.healthSummary})`));
      details.push(hasReadings ? t(`✓ D34(ADC1) 읽기 성공 (${stLow.adcValue} ↔ ${stHigh.adcValue})`, `✓ D34 (ADC1) reading OK (${stLow.adcValue} ↔ ${stHigh.adcValue})`) : t('✕ D34 핀에서 가변저항 값이 읽히지 않아요', '✕ No potentiometer reading on D34'));
      details.push(varies ? t('✓ 손잡이 회전에 따라 전압이 부드럽게 변함', '✓ Voltage varies smoothly as knob turns') : t('✕ 손잡이를 돌려도 값이 변하지 않아요', '✕ Value does not change when knob turns'));

      const passed = safe && hasReadings && varies;
      return {
        passed,
        summary: passed
          ? t('정답! 가변저항 손잡이 위치가 D34(ADC1)로 정확하게 읽혀요.', 'Passed! Potentiometer angle is accurately read on D34 (ADC1).')
          : t('가변저항 양쪽 끝(3V3·GND)과 가운데 다리(D34) 연결을 확인해 보세요.', 'Check outer pins (3V3 & GND) and center wiper pin (D34).'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stLow, stHigh], challenge.hints[0]),
      };
    }

    case 'pwm_safe_led': {
      const stLow = simulateCircuit(components, wires, {
        programMode: '08_pwm_fade',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 512,
      });
      const stPeak = simulateCircuit(components, wires, {
        programMode: '08_pwm_fade',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 2048,
      });

      const safe = stLow.health === 'ok' && stPeak.health === 'ok' && !hasAnyOvercurrent(stPeak);
      const peakIds = litLedIds(stPeak, 0.45);
      const fades = peakIds.some(
        (id) => (stPeak.ledBrightness[id] ?? 0) > (stLow.ledBrightness[id] ?? 0) + 0.15
      );

      details.push(safe ? t('✓ 220Ω 보호 저항으로 과전류 위험 해소!', '✓ Overcurrent resolved with 220Ω resistor!') : t(`✕ 위험/경고 남음 (${stPeak.healthSummary})`, `✕ Warning/error remains (${stPeak.healthSummary})`));
      details.push(peakIds.length > 0 && fades ? t('✓ D26 PWM 밝기가 부드럽게 변함', '✓ D26 PWM brightness fades smoothly') : t('✕ D26에서 LED로 PWM 밝기 변화가 전달되지 않아요', '✕ D26 PWM fade is not reaching the LED'));

      const passed = safe && peakIds.length > 0 && fades;
      return {
        passed,
        summary: passed
          ? t('정답! 220Ω 저항 브레이크를 직렬로 끼워 안전한 숨쉬기 LED를 완성했어요.', 'Passed! Adding a 220Ω series resistor completes the safe breathing LED.')
          : t('저항 없이 직결된 선을 정리하고, LED와 GND 사이에 220Ω 저항을 끼워 주세요.', 'Remove the direct bypass wire and place a 220Ω resistor in series with the LED.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stPeak, stLow], challenge.hints[0]),
      };
    }

    case 's1_light_nightlamp': {
      const stDark = simulateCircuit(components, wires, {
        programMode: 's1_light_nightlamp',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        ambientLight: 20,
      });
      const stBright = simulateCircuit(components, wires, {
        programMode: 's1_light_nightlamp',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        ambientLight: 80,
      });
      const safe = stDark.health === 'ok' && stBright.health === 'ok' && !hasAnyOvercurrent(stDark);
      const darkOn = stDark.adcValue !== null && litLedIds(stDark, 0.1).length > 0;
      const brightOff = stBright.adcValue !== null && litLedIds(stBright, 0.05).length === 0;

      details.push(safe ? t('✓ 광센서 3.3V 및 LED 저항 보호 안전 확인', '✓ LDR 3.3V power & LED resistor verified') : t(`✕ 점검 필요 (${stDark.healthSummary})`, `✕ Check needed (${stDark.healthSummary})`));
      details.push(darkOn ? t('✓ 어두울 때(20%) 노란 무드등 자동 점등!', '✓ Dark (20%): night-lamp LED turns ON!') : t('✕ 어두워져도 LED가 켜지지 않아요 (광센서 D34·LED D26 확인)', '✕ LED stays OFF in the dark (check LDR D34 & LED D26)'));
      details.push(brightOff ? t('✓ 밝을 때(80%) 무드등 자동 소등!', '✓ Bright (80%): night-lamp LED turns OFF!') : t('✕ 밝아져도 LED가 꺼지지 않아요', '✕ LED stays ON in bright light'));

      const passed = safe && darkOn && brightOff;
      return {
        passed,
        summary: passed
          ? t('정답! 주변이 어두워지면 자동으로 켜지는 광센서 무드등을 완성했어요.', 'Passed! Your automatic LDR night-lamp turns ON in the dark and OFF in the light.')
          : t('광센서 신호(D34)와 노란 LED(D26) 연결을 확인해 보세요.', 'Check LDR signal (D34) and LED (D26) wiring.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stDark, stBright], challenge.hints[0]),
      };
    }

    case 's2_obstacle_alarm': {
      const stClear = simulateCircuit(components, wires, {
        programMode: 's2_obstacle_alarm',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        obstacleDetected: false,
      });
      const stHit = simulateCircuit(components, wires, {
        programMode: 's2_obstacle_alarm',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        obstacleDetected: true,
      });
      const safe = stClear.health === 'ok' && stHit.health === 'ok' && !hasAnyOvercurrent(stHit);
      const clearOk = !stClear.obstacleActive && litLedIds(stClear, 0.05).length === 0 && !stClear.buzzerActive;
      const hitOk = stHit.obstacleActive === true && litLedIds(stHit, 0.1).length > 0 && stHit.buzzerActive === true;

      details.push(safe ? t('✓ 장애물 센서 3.3V 및 안전 배선 확인', '✓ Obstacle sensor 3.3V & safe wiring verified') : t(`✕ 점검 필요 (${stHit.healthSummary})`, `✕ Check needed (${stHit.healthSummary})`));
      details.push(clearOk ? t('✓ 장애물 없음(OUT=HIGH) → 경보 대기', '✓ Clear (OUT=HIGH) → alarm standby') : t('✕ 장애물이 없는데 경보가 켜져 있어요', '✕ Alarm is active even with no obstacle'));
      details.push(hitOk ? t('✓ 장애물 감지(OUT=LOW) → 빨간 LED + 액티브 버저 경보!', '✓ Obstacle detected (OUT=LOW) → Red LED + Buzzer alarm!') : t('✕ 장애물 감지 시 LED와 버저(D25)가 함께 작동하지 않아요', '✕ LED and buzzer (D25) do not trigger together on obstacle'));

      const passed = safe && clearOk && hitOk;
      return {
        passed,
        summary: passed
          ? t('정답! Active LOW 장애물 센서와 LED·액티브 버저 경보기가 완벽히 동작해요.', 'Passed! Your Active-LOW obstacle alarm triggers both LED and buzzer.')
          : t('장애물 센서 OUT(D33)과 버저(D25) 연결을 확인해 보세요.', 'Check obstacle sensor OUT (D33) and buzzer (D25) wiring.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stHit, stClear], challenge.hints[0]),
      };
    }

    case 's3_pir_motion_light': {
      const stIdle = simulateCircuit(components, wires, {
        programMode: 's3_pir_motion_light',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        motionDetected: false,
      });
      const stMove = simulateCircuit(components, wires, {
        programMode: 's3_pir_motion_light',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        motionDetected: true,
      });
      const safe = stIdle.health === 'ok' && stMove.health === 'ok' && !hasAnyOvercurrent(stMove);
      const idleOk = !stIdle.pirMotionActive && litLedIds(stIdle, 0.05).length === 0 && !stIdle.buzzerActive;
      const moveOk = stMove.pirMotionActive === true && litLedIds(stMove, 0.1).length > 0 && stMove.buzzerActive === true;

      details.push(safe ? t('✓ PIR 5V(VIN) 전원 및 안전 배선 확인', '✓ PIR 5V (VIN) power & safe wiring verified') : t(`✕ 전원/배선 경고 (${stMove.healthSummary})`, `✕ Power/wiring warning (${stMove.healthSummary})`));
      details.push(idleOk ? t('✓ 움직임 없음(PIR=LOW) → 현관등 소등', '✓ No motion (PIR=LOW) → light OFF') : t('✕ 움직임이 없는데 켜져 있어요', '✕ Light stays ON with no motion'));
      details.push(moveOk ? t('✓ 움직임 감지(PIR=HIGH) → 초록 LED + 패시브 버저 차임!', '✓ Motion detected (PIR=HIGH) → Green LED + chime!') : t('✕ 움직임 감지 시 LED와 버저가 함께 켜지지 않아요', '✕ LED and buzzer do not activate together on motion'));

      const passed = safe && idleOk && moveOk;
      return {
        passed,
        summary: passed
          ? t('정답! PIR 5V(VIN) 전원을 포함해 현관 자동 센서등과 차임벨을 완성했어요.', 'Passed! Your PIR motion light and welcome chime work with proper 5V (VIN) power.')
          : t('PIR 센서의 VCC가 3V3이 아닌 VIN(5V)에 연결되어 있는지 확인해 보세요!', 'Check that PIR VCC is wired to VIN (5V), not 3V3!'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stMove, stIdle], challenge.hints[0]),
      };
    }

    case 's4_dht11_oled_monitor': {
      const stCool = simulateCircuit(components, wires, {
        programMode: 's4_dht11_oled_monitor',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        temperatureC: 19,
        humidityPct: 45,
      });
      const stHot = simulateCircuit(components, wires, {
        programMode: 's4_dht11_oled_monitor',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        temperatureC: 32,
        humidityPct: 60,
      });
      const safe = stCool.health === 'ok' && stHot.health === 'ok';
      const dhtOk = stCool.pinStates.D32 !== undefined;
      const oledOk =
        stCool.oledDisplay != null &&
        stHot.oledDisplay != null &&
        stCool.oledDisplay.line1.includes('19.0C') &&
        stHot.oledDisplay.line1.includes('32.0C');

      details.push(safe ? t('✓ DHT11·OLED 3.3V 안전 전원 확인', '✓ DHT11 & OLED 3.3V power verified') : t(`✕ 점검 필요 (${stHot.healthSummary})`, `✕ Check needed (${stHot.healthSummary})`));
      details.push(dhtOk ? t('✓ DHT11 DATA(D32) 정상 수신', '✓ DHT11 DATA (D32) reading OK') : t('✕ DHT11 DATA가 D32에 연결되지 않았어요', '✕ DHT11 DATA is not connected to D32'));
      details.push(oledOk ? t('✓ I2C OLED(D21 SDA · D22 SCL) 실시간 온습도 출력!', '✓ I2C OLED (D21 SDA · D22 SCL) displays live temp/humidity!') : t('✕ OLED 화면에 온습도가 표시되지 않아요 (D21/D22 확인)', '✕ OLED is not displaying readings (check D21/D22)'));

      const passed = safe && dhtOk && oledOk;
      return {
        passed,
        summary: passed
          ? t('정답! DHT11 온습도 값이 3D OLED 화면에 실시간으로 깔끔하게 표시돼요.', 'Passed! Live DHT11 temperature & humidity now appear on the 3D OLED.')
          : t('OLED SDA(D21)와 DHT11 DATA(D32) 연결을 확인해 보세요.', 'Check OLED SDA (D21) and DHT11 DATA (D32) wiring.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stHot, stCool], challenge.hints[0]),
      };
    }

    case 's5_rgb_mood_lamp': {
      const stR = simulateCircuit(components, wires, {
        programMode: 's5_rgb_mood_lamp',
        buttonPressed: {},
        potAngle: { default: 0.05 },
        elapsedMs: 100,
      });
      const stG = simulateCircuit(components, wires, {
        programMode: 's5_rgb_mood_lamp',
        buttonPressed: {},
        potAngle: { default: 0.45 },
        elapsedMs: 200,
      });
      const stB = simulateCircuit(components, wires, {
        programMode: 's5_rgb_mood_lamp',
        buttonPressed: {},
        potAngle: { default: 0.72 },
        elapsedMs: 300,
      });
      const safe = stR.health === 'ok' && stG.health === 'ok' && stB.health === 'ok';
      const cR = Object.values(stR.rgbColors ?? {})[0];
      const cG = Object.values(stG.rgbColors ?? {})[0];
      const cB = Object.values(stB.rgbColors ?? {})[0];
      const allColors =
        Boolean(cR && cG && cB) &&
        cR.r > 0.4 &&
        cG.g > 0.4 &&
        cB.b > 0.4;

      details.push(safe ? t('✓ RGB 3채널 220Ω 저항 보호 및 공통(-) GND 확인', '✓ RGB 3-channel 220Ω resistors & common GND verified') : t(`✕ 점검 필요 (${stR.healthSummary})`, `✕ Check needed (${stR.healthSummary})`));
      details.push(stR.adcValue !== null ? t('✓ 가변저항(D34) 입력 정상', '✓ Potentiometer (D34) input OK') : t('✕ 가변저항 가운데 다리가 D34에 연결되지 않았어요', '✕ Potentiometer wiper is not connected to D34'));
      details.push(allColors ? t('✓ 손잡이 회전에 따라 R · G · B 무지개 색상 전환 성공!', '✓ Knob smoothly transitions across R, G, and B!') : t('✕ RGB LED 색상이 정상적으로 섞이지 않아요 (공통 GND·저항 확인)', '✕ RGB LED colors are not mixing properly (check common GND & resistors)'));

      const passed = safe && stR.adcValue !== null && allColors;
      return {
        passed,
        summary: passed
          ? t('정답! 가변저항으로 빨강·초록·파랑 3채널 PWM을 섞는 RGB 무드등을 완성했어요.', 'Passed! Your potentiometer-controlled RGB rainbow mood lamp is complete.')
          : t('RGB LED의 공통(-) GND 선과 가변저항 가운데 다리(D34) 연결을 확인해 보세요.', 'Check the RGB LED common cathode GND wire and potentiometer wiper (D34).'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stR, stG, stB], challenge.hints[0]),
      };
    }

    case 's6_relay_smart_switch': {
      const stOff = simulateCircuit(components, wires, {
        programMode: 's6_relay_smart_switch',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
      });
      const stOn = simulateCircuit(components, wires, {
        programMode: 's6_relay_smart_switch',
        buttonPressed: { default: true },
        potAngle: {},
        elapsedMs: 200,
      });
      const safe = stOff.health === 'ok' && stOn.health === 'ok';
      const rOff = Object.values(stOff.relayStates ?? {})[0];
      const rOn = Object.values(stOn.relayStates ?? {})[0];
      const toggles =
        Boolean(rOff && rOn) &&
        !rOff.ch1 &&
        !rOff.ch2 &&
        (rOn.ch1 || rOn.ch2);

      details.push(safe ? t('✓ 5V 릴레이 VIN(5V) 전원 및 안전 배선 확인', '✓ 5V Relay VIN (5V) power & safe wiring verified') : t(`✕ 전원/배선 경고 (${stOn.healthSummary})`, `✕ Power/wiring warning (${stOn.healthSummary})`));
      details.push(!stOff.buttonLogicalPressed && stOn.buttonLogicalPressed ? t('✓ D14 버튼(INPUT_PULLUP) 정상 감지', '✓ D14 button (INPUT_PULLUP) detected properly') : t('✕ D14 버튼 입력이 정상 감지되지 않아요', '✕ D14 button input is not detected'));
      details.push(toggles ? t('✓ 버튼 누름 → 릴레이 CH1/CH2 딸깍 ON 전환 성공!', '✓ Button press → Relay CH1/CH2 clicks ON!') : t('✕ 버튼을 눌러도 릴레이가 켜지지 않아요 (VIN 5V·D26/D27 확인)', '✕ Relay does not click ON when pressed (check VIN 5V & D26/D27)'));

      const passed = safe && toggles;
      return {
        passed,
        summary: passed
          ? t('정답! 5V(VIN) 전원으로 2채널 릴레이 스위치가 딸깍 안전하게 작동해요.', 'Passed! Your 2-channel 5V relay clicks safely on VIN (5V) power.')
          : t('5V 릴레이 모듈의 VCC가 3V3이 아닌 VIN(5V)에 연결되었는지 확인해 보세요!', 'Check that the 5V relay VCC is wired to VIN (5V), not 3V3!'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stOn, stOff], challenge.hints[0]),
      };
    }

    case 'ai_wifi_led': {
      const stBright = simulateCircuit(components, wires, {
        programMode: '09_ai_wifi_led',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        ambientLight: 80,
      });
      const stPressed = simulateCircuit(components, wires, {
        programMode: '09_ai_wifi_led',
        buttonPressed: { default: true },
        potAngle: {},
        elapsedMs: 200,
        ambientLight: 80,
      });

      const safe = stBright.health === 'ok' && stPressed.health === 'ok' && !hasAnyOvercurrent(stPressed);
      const btnOk = !stBright.buttonLogicalPressed && stPressed.buttonLogicalPressed;
      const ledOk = litLedIds(stPressed, 0.5).some(
        (id) => (stPressed.ledBrightness[id] ?? 0) > (stBright.ledBrightness[id] ?? 0) + 0.1
      );

      details.push(safe ? t('✓ 안전 배선 확인', '✓ Safe wiring verified') : t(`✕ 점검 필요 (${stPressed.healthSummary})`, `✕ Check needed (${stPressed.healthSummary})`));
      details.push(btnOk ? t('✓ 버튼(D27)으로 LFM3 요청 트리거 가능', '✓ Button (D27) triggers LFM3 request') : t('✕ D27 버튼 입력이 정상 감지되지 않아요', '✕ D27 button input is not detected'));
      details.push(ledOk ? t('✓ LFM3 PWM 응답에 맞춰 D26 LED 밝기 상승!', '✓ D26 LED brightness responds to LFM3 PWM!') : t('✕ D26 LED가 LFM3 PWM 명령에 반응하지 않아요', '✕ D26 LED does not respond to LFM3 PWM commands'));

      const passed = safe && btnOk && ledOk;
      return {
        passed,
        summary: passed
          ? t('정답! 버튼 요청을 받아 LFM3가 D26 LED의 PWM 밝기를 제어할 수 있어요.', 'Passed! LFM3 now controls D26 LED PWM brightness in response to button requests.')
          : t('D26 LED 출력 회로와 D27 버튼 입력 회로를 모두 확인해 보세요.', 'Check both the D26 LED output circuit and the D27 button input circuit.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stPressed, stBright], challenge.hints[0]),
      };
    }

    case 'ai_sensor_router': {
      const stDark = simulateCircuit(components, wires, {
        programMode: '10_ai_sensor_router',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        ambientLight: 20,
        temperatureC: 24,
        motionDetected: true,
      });
      const stAway = simulateCircuit(components, wires, {
        programMode: '10_ai_sensor_router',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        ambientLight: 20,
        temperatureC: 24,
        motionDetected: false,
      });

      const safe = stDark.health === 'ok' && stAway.health === 'ok';
      const sensorsOk =
        stDark.adcValue !== null &&
        stDark.pinStates.D32 !== undefined &&
        stDark.pirMotionActive === true &&
        stAway.pirMotionActive === false;
      const ledResponds =
        litLedIds(stDark, 0.3).length > 0 && litLedIds(stAway, 0.05).length === 0;

      details.push(safe ? t('✓ PIR 5V(VIN) 포함 모든 센서 전원 정상', '✓ All sensor power rails OK (including PIR 5V VIN)') : t(`✕ 전원/배선 경고 (${stDark.healthSummary})`, `✕ Power/wiring warning (${stDark.healthSummary})`));
      details.push(sensorsOk ? t('✓ 광센서(D34)·DHT11(D32)·PIR(D33) 3종 센서 정상 수신', '✓ All 3 sensors (LDR D34, DHT11 D32, PIR D33) online') : t('✕ 3종 센서 중 신호가 끊긴 센서가 있어요', '✕ One or more of the 3 sensors has a disconnected signal'));
      details.push(ledResponds ? t('✓ 자리 있음(어두움) LED 켜짐 · 자리 비움 LED 꺼짐', '✓ Present & dark → LED ON · Away → LED OFF') : t('✕ Tev1 판단 결과가 LED 출력에 반영되지 않아요', '✕ Tev1 routing decisions are not reaching the LED'));

      const passed = safe && sensorsOk && ledResponds;
      return {
        passed,
        summary: passed
          ? t('정답! PIR 5V(VIN) 전원을 포함해 3종 센서와 Tev1 라우터가 완벽하게 작동해요.', 'Passed! All 3 sensors (with PIR on 5V VIN) and the Tev1 router work seamlessly.')
          : t('PIR 센서의 VCC가 3V3이 아닌 5V(VIN)에 연결되었는지 확인해 보세요!', 'Check that PIR VCC is wired to 5V (VIN), not 3V3!'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stDark, stAway], challenge.hints[0]),
      };
    }

    case 'ai_memory_oled': {
      const stNormal = simulateCircuit(components, wires, {
        programMode: '11_ai_memory_oled',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        ambientLight: 25,
        temperatureC: 24,
        motionDetected: true,
      });
      const stHot = simulateCircuit(components, wires, {
        programMode: '11_ai_memory_oled',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        ambientLight: 60,
        temperatureC: 32,
        motionDetected: true,
      });

      const safe = stNormal.health === 'ok' && stHot.health === 'ok';
      const oledOk = stNormal.oledDisplay !== null && stHot.oledDisplay !== null;
      const buzzerOk = stHot.buzzerActive === true;

      details.push(safe ? t('✓ 3.3V OLED / 5V PIR 전원 안전 확인', '✓ 3.3V OLED & 5V PIR power rails verified') : t(`✕ 점검 필요 (${stHot.healthSummary})`, `✕ Check needed (${stHot.healthSummary})`));
      details.push(oledOk ? t('✓ 0.96" I2C OLED(D21 SDA · D22 SCL) 정상 표시!', '✓ 0.96" I2C OLED (D21 SDA · D22 SCL) active!') : t('✕ OLED 화면이 켜지지 않아요 (3V3·GND·D21·D22 확인)', '✕ OLED is not turning on (check 3V3, GND, D21, D22)'));
      details.push(buzzerOk ? t('✓ 고온(32°C) 시 피에조 버저(D25) 알림 정상 작동!', '✓ Piezo buzzer (D25) alerts at high temp (32°C)!') : t('✕ 고온 상황에서 버저가 울리지 않아요 (D25 ↔ GND 확인)', '✕ Buzzer does not alert at high temp (check D25 ↔ GND)'));

      const passed = safe && oledOk && buzzerOk;
      return {
        passed,
        summary: passed
          ? t('정답! OLED(I2C)와 피에조 버저가 살아나 LFM3 장기기억 루프가 완성되었어요.', 'Passed! OLED (I2C) and piezo buzzer are live, completing the LFM3 memory loop.')
          : t('OLED의 I2C 선(SCL=D22, SDA=D21)과 버저(D25) 연결을 마무리해 보세요.', 'Finish wiring OLED I2C (SCL=D22, SDA=D21) and buzzer (D25).'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stNormal, stHot], challenge.hints[0]),
      };
    }

    case 'ai_multimodal_gemma': {
      const stVision = simulateCircuit(components, wires, {
        programMode: '12_ai_multimodal_gemma',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        buttonLongPress: true,
        visionScenario: 'sleepy',
      });
      const stShort = simulateCircuit(components, wires, {
        programMode: '12_ai_multimodal_gemma',
        buttonPressed: { default: true },
        potAngle: {},
        elapsedMs: 200,
        buttonLongPress: false,
        visionScenario: 'focus',
      });

      const safe = stVision.health === 'ok' && stShort.health === 'ok';
      const gemmaOk =
        stVision.oledDisplay?.modelTag === 'GEMMA4' &&
        stVision.buzzerActive === true &&
        litLedIds(stVision, 0.5).length > 0;
      const shortOk = stShort.buttonLogicalPressed && stShort.aiPipeline?.activeModel === 'lfm3';

      details.push(safe ? t('✓ 안전 배선 확인', '✓ Safe wiring verified') : t(`✕ 점검 필요 (${stVision.healthSummary})`, `✕ Check needed (${stVision.healthSummary})`));
      details.push(shortOk ? t('✓ 버튼(D27↔GND) 정상 감지 → LFM3 즉시 제어', '✓ Button (D27↔GND) detected → LFM3 instant control') : t('✕ 버튼 입력이 감지되지 않아요 (D27 ↔ GND 확인)', '✕ Button input not detected (check D27 ↔ GND)'));
      details.push(gemmaOk ? t('✓ Gemma 4 비전 조언 → OLED · LED · 버저(D25) 동시 출력!', '✓ Gemma 4 vision advice → OLED, LED & buzzer (D25) output!') : t('✕ Gemma 4 출력(OLED/버저/LED) 중 연결이 빠진 부품이 있어요', '✕ Missing connection on one of Gemma 4 outputs (OLED/buzzer/LED)'));

      const passed = safe && gemmaOk && shortOk;
      return {
        passed,
        summary: passed
          ? t('정답! 버튼으로 Gemma 4 비전을 깨우고 OLED·LED·버저로 조언을 받을 수 있어요.', 'Passed! Your button wakes Gemma 4 vision and outputs advice via OLED, LED, and buzzer.')
          : t('버튼 GND 선과 버저 D25 연결이 제대로 꽂혀 있는지 확인해 보세요.', 'Check the button GND wire and buzzer D25 connection.'),
        details,
        nextHint: passed ? undefined : firstProblemHint([stVision, stShort], challenge.hints[0]),
      };
    }

    case 'ai_deskmind_full': {
      const stAuto = simulateCircuit(components, wires, {
        programMode: '13_ai_deskmind_full',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 100,
        ambientLight: 22,
        temperatureC: 24,
        motionDetected: true,
      });
      const stHot = simulateCircuit(components, wires, {
        programMode: '13_ai_deskmind_full',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 200,
        ambientLight: 65,
        temperatureC: 32,
        motionDetected: true,
      });
      const stShort = simulateCircuit(components, wires, {
        programMode: '13_ai_deskmind_full',
        buttonPressed: { default: true },
        potAngle: {},
        elapsedMs: 300,
        ambientLight: 65,
        temperatureC: 24,
        motionDetected: true,
      });
      const stGemma = simulateCircuit(components, wires, {
        programMode: '13_ai_deskmind_full',
        buttonPressed: {},
        potAngle: {},
        elapsedMs: 400,
        ambientLight: 50,
        temperatureC: 24,
        motionDetected: true,
        buttonLongPress: true,
        visionScenario: 'empty_cup',
      });

      const safe = stAuto.health === 'ok' && stHot.health === 'ok' && stShort.health === 'ok';
      const sensorsOk =
        stAuto.adcValue !== null &&
        stAuto.pinStates.D32 !== undefined &&
        stAuto.pirMotionActive === true;
      const outputsOk =
        stAuto.oledDisplay !== null &&
        litLedIds(stAuto, 0.3).length > 0 &&
        stHot.buzzerActive === true;
      const brainsOk =
        stShort.buttonLogicalPressed &&
        stGemma.aiPipeline?.activeModel === 'gemma4' &&
        stGemma.oledDisplay?.modelTag === 'GEMMA4';

      details.push(safe ? t('✓ 7종 부품 전원(3.3V/5V VIN) 및 안전 점검 통과', '✓ All 7 components pass 3.3V/5V VIN safety checks') : t(`✕ 회로 경고 발견 (${stAuto.healthSummary})`, `✕ Circuit warning (${stAuto.healthSummary})`));
      details.push(sensorsOk ? t('✓ 3종 센서(LDR·DHT11·PIR) 정상 작동', '✓ All 3 sensors (LDR, DHT11, PIR) active') : t('✕ 센서 중 전원 또는 신호가 빠진 부품이 있어요', '✕ A sensor is missing power or signal wiring'));
      details.push(outputsOk ? t('✓ 3종 출력(LED·OLED·버저) 정상 작동', '✓ All 3 outputs (LED, OLED, Buzzer) active') : t('✕ OLED(D21/D22)·LED(D26)·버저(D25) 중 연결을 확인하세요', '✕ Check OLED (D21/D22), LED (D26), or Buzzer (D25) wiring'));
      details.push(brainsOk ? t('✓ 버튼 + Tev1/LFM3/Gemma 4 3-두뇌 연동 완벽!', '✓ Button + Tev1/LFM3/Gemma 4 3-brain pipeline complete!') : t('✕ 버튼(D27↔GND) 또는 Gemma 4 출력이 정상 동작하지 않아요', '✕ Button (D27↔GND) or Gemma 4 output is not working'));

      const passed = safe && sensorsOk && outputsOk && brainsOk;
      return {
        passed,
        summary: passed
          ? t('축하합니다! DeskMind 7종 부품과 3-두뇌 피지컬 AI 회로를 완벽히 수리했어요!', 'Congratulations! You repaired the full 7-part, 3-brain DeskMind Physical AI circuit!')
          : t('아직 고장 난 배선이 남아 있어요. PIR 5V(VIN), OLED SDA(D21), 버튼 GND 3곳을 점검해 보세요.', 'Some faults remain. Check PIR 5V (VIN), OLED SDA (D21), and button GND.'),
        details,
        nextHint: passed
          ? undefined
          : firstProblemHint([stAuto, stShort, stHot, stGemma], challenge.hints[0]),
      };
    }
  }
}

// ============================================================================
// 4. LocalStorage Persistence & Metacognition Summary Aggregation
// ============================================================================

export function createEmptyChallengeProgress(): ChallengeProgressStore {
  return {
    version: 1,
    completedIds: [],
    quizAttempts: {},
    codeAnswers: {},
    metacogChecks: {},
  };
}

export function loadChallengeProgress(): ChallengeProgressStore {
  try {
    if (typeof localStorage === 'undefined') {
      return createEmptyChallengeProgress();
    }
    const raw = localStorage.getItem(CHALLENGE_STORAGE_KEY);
    if (!raw) return createEmptyChallengeProgress();
    const parsed = JSON.parse(raw) as Partial<ChallengeProgressStore>;
    if (parsed.version !== 1) return createEmptyChallengeProgress();
    return {
      version: 1,
      completedIds: Array.isArray(parsed.completedIds)
        ? parsed.completedIds.filter((id): id is string => typeof id === 'string')
        : [],
      quizAttempts:
        parsed.quizAttempts && typeof parsed.quizAttempts === 'object' ? parsed.quizAttempts : {},
      codeAnswers:
        parsed.codeAnswers && typeof parsed.codeAnswers === 'object' ? parsed.codeAnswers : {},
      metacogChecks:
        parsed.metacogChecks && typeof parsed.metacogChecks === 'object'
          ? parsed.metacogChecks
          : {},
    };
  } catch {
    return createEmptyChallengeProgress();
  }
}

export function saveChallengeProgress(progress: ChallengeProgressStore): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(CHALLENGE_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or private-mode errors gracefully
  }
}

export function resetChallengeProgress(): ChallengeProgressStore {
  const fresh = createEmptyChallengeProgress();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(CHALLENGE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function computeMetacognitionSummary(
  packs: LessonChallengePack[],
  progress: ChallengeProgressStore
): MetacognitionSummary {
  const completedSet = new Set(progress.completedIds);
  let totalChallenges = 0;
  let completedChallenges = 0;
  let totalChecks = 0;
  let clearCount = 0;
  let fuzzyCount = 0;
  let unknownCount = 0;

  const illusions: MetacognitionIllusionItem[] = [];
  const weakChecks: MetacognitionWeakCheckItem[] = [];
  const perPreset: Record<string, PresetProgressStats> = {};

  for (const pack of packs) {
    let presetDone = 0;
    let presetClearChecks = 0;

    for (const ch of pack.challenges) {
      totalChallenges += 1;
      if (completedSet.has(ch.id)) {
        completedChallenges += 1;
        presetDone += 1;
      }

      if (ch.kind === 'predict-quiz') {
        const attempt = progress.quizAttempts[ch.id];
        if (attempt && attempt.confidence === 'sure' && !attempt.correct) {
          illusions.push({
            challengeId: ch.id,
            presetId: pack.presetId,
            title: ch.title,
            explanation: ch.explanation,
            relatedTermId: ch.relatedTermId,
          });
        }
      }
    }

    for (const chk of pack.metacogChecks) {
      totalChecks += 1;
      const level: MasteryLevel = progress.metacogChecks[chk.id] ?? 'unknown';
      if (level === 'clear') {
        clearCount += 1;
        presetClearChecks += 1;
      } else if (level === 'fuzzy') {
        fuzzyCount += 1;
        weakChecks.push({
          id: chk.id,
          presetId: pack.presetId,
          statement: chk.statement,
          level,
          relatedTermId: chk.relatedTermId,
        });
      } else {
        unknownCount += 1;
        weakChecks.push({
          id: chk.id,
          presetId: pack.presetId,
          statement: chk.statement,
          level: 'unknown',
          relatedTermId: chk.relatedTermId,
        });
      }
    }

    perPreset[pack.presetId] = {
      done: presetDone,
      total: pack.challenges.length,
      clearChecks: presetClearChecks,
      totalChecks: pack.metacogChecks.length,
    };
  }

  // Show 'fuzzy' (partially understood, closest to breakthrough) or 'unknown' cleanly:
  // Put explicitly marked 'fuzzy' alongside 'unknown', prioritizing 'fuzzy' only after 'unknown' or vice versa.
  // Actually showing 'unknown' first, then 'fuzzy' matches weakest-first ordering.
  weakChecks.sort((a, b) => {
    if (a.level === b.level) return 0;
    return a.level === 'unknown' ? -1 : 1;
  });

  return {
    totalChallenges,
    completedChallenges,
    totalChecks,
    clearCount,
    fuzzyCount,
    unknownCount,
    illusions,
    weakChecks,
    perPreset,
  };
}
