import type { ChallengeItem, LessonChallengePack } from '../types/challenge';
import type { CircuitComponent, WireDef } from '../types/circuit';
import { getPresetById } from './presets';
import { isEn } from '../i18n/lang';
import { EN_CHALLENGES, EN_SELF_CHECKS } from '../i18n/enChallenges';

function clonePresetCircuit(presetId: string): {
  components: CircuitComponent[];
  wires: WireDef[];
} {
  const preset = getPresetById(presetId);
  if (!preset) {
    return { components: [], wires: [] };
  }
  return {
    components: structuredClone(preset.components),
    wires: structuredClone(preset.wires),
  };
}

function withoutWires(wires: WireDef[], dropIds: string[]): WireDef[] {
  const drop = new Set(dropIds);
  return structuredClone(wires.filter((w) => !drop.has(w.id)));
}

function cloneComponents(comps: CircuitComponent[]): CircuitComponent[] {
  return structuredClone(comps);
}

// Pre-extract base circuits from presets so every starter & solution stays 100% synced
const c01 = clonePresetCircuit('01_led_always_on');
const c02 = clonePresetCircuit('02_led_output_blink');
const c03 = clonePresetCircuit('03_input_floating');
const c04 = clonePresetCircuit('04_input_pullup');
const c05 = clonePresetCircuit('05_input_pulldown');
const c06 = clonePresetCircuit('06_button_led');
const c07 = clonePresetCircuit('07_potentiometer');
const c08 = clonePresetCircuit('08_pwm_fade');
const c08NoRes = clonePresetCircuit('mistake_no_resistor');
const cs1 = clonePresetCircuit('s1_light_nightlamp');
const cs2 = clonePresetCircuit('s2_obstacle_alarm');
const cs3 = clonePresetCircuit('s3_pir_motion_light');
const cs4 = clonePresetCircuit('s4_dht11_oled_monitor');
const cs5 = clonePresetCircuit('s5_rgb_mood_lamp');
const cs6 = clonePresetCircuit('s6_relay_smart_switch');
const c09 = clonePresetCircuit('09_ai_wifi_led');
const c10 = clonePresetCircuit('10_ai_sensor_router');
const c11 = clonePresetCircuit('11_ai_memory_oled');
const c12 = clonePresetCircuit('12_ai_multimodal_gemma');
const c13 = clonePresetCircuit('13_ai_deskmind_full');

const RAW_LESSON_CHALLENGE_PACKS: LessonChallengePack[] = [
  // ==========================================================================
  // 00. 내장 파란 LED 깜빡이기
  // ==========================================================================
  {
    presetId: '00_blink',
    challenges: [
      {
        id: 'ch_00_code_review',
        presetId: '00_blink',
        kind: 'code-fill',
        tag: '복습',
        title: '주석 보고 내장 파란 LED 깜빡이기 완성',
        goal: '주석의 설명만 읽고 GPIO 2를 출력으로 열고 켜기/끄기 빈칸 4개를 채워 보세요.',
        codeTemplate: `const int LED_PIN = 2; // 보드 내장 파란 LED

void setup() {
  // 1) LED_PIN을 전기를 내보내는 '출력' 모드로 설정
  pinMode(LED_PIN, {{b1}});
  // 2) 시리얼 모니터 통신 속도를 115200으로 시작
  Serial.begin({{b2}});
}

void loop() {
  // 3) 파란 LED 켜기 (3.3V 내보내기)
  digitalWrite(LED_PIN, {{b3}});
  delay(500);
  // 4) 파란 LED 끄기 (0V 내보내기)
  digitalWrite(LED_PIN, {{b4}});
  delay(500);
}`,
        blanks: [
          {
            id: 'b1',
            expected: ['OUTPUT'],
            placeholder: '출력 모드',
            wrongHint: '전기를 바깥으로 내보내는 모드는 OUTPUT이에요.',
          },
          {
            id: 'b2',
            expected: ['115200'],
            placeholder: '속도 숫자',
            wrongHint: 'ESP32 실습에서는 시리얼 속도를 115200으로 맞춰요.',
          },
          {
            id: 'b3',
            expected: ['HIGH', '1'],
            placeholder: '켜기',
            wrongHint: '3.3V를 내보내 LED를 켜는 값은 HIGH예요.',
          },
          {
            id: 'b4',
            expected: ['LOW', '0'],
            placeholder: '끄기',
            wrongHint: '0V로 내려 LED를 끄는 값은 LOW예요.',
          },
        ],
        hints: [
          '전기를 내보내는 핀 설정은 영어로 OUTPUT, 전기를 켜는 신호는 HIGH예요.',
          '시리얼 모니터 오른쪽 아래 숫자와 같은 115200을 적어요.',
        ],
        explanation:
          '[[output|OUTPUT]]은 핀을 수도꼭지처럼 여는 설정이고, [[high_low|HIGH/LOW]]로 3.3V와 0V를 번갈아 내보내면 LED가 깜빡여요.',
      },
      {
        id: 'ch_00_code_apply',
        presetId: '00_blink',
        kind: 'code-fill',
        tag: '응용',
        title: '응용: 1초 켜고 0.2초 끄는 비대칭 점멸 만들기',
        goal: 'delay() 단위가 밀리초(1000ms = 1초)라는 점을 이용해 1초 켜짐 / 0.2초 꺼짐 코드를 완성해 보세요.',
        codeTemplate: `const int LED_PIN = 2;

void setup() {
  {{b1}}(LED_PIN, OUTPUT); // 핀 모드를 정하는 함수
  Serial.begin(115200);
}

void loop() {
  {{b2}}(LED_PIN, HIGH);   // LED 켜기 함수
  Serial.println("ON");
  delay({{b3}});            // 1초 기다리기 (밀리초)

  digitalWrite(LED_PIN, LOW);
  delay({{b4}});            // 0.2초 기다리기 (밀리초)
}`,
        blanks: [
          {
            id: 'b1',
            expected: ['pinMode'],
            placeholder: '함수 이름',
            wrongHint: '핀의 역할을 정하는 아두이노 함수는 pinMode예요.',
          },
          {
            id: 'b2',
            expected: ['digitalWrite'],
            placeholder: '출력 함수',
            wrongHint: '디지털 핀에 HIGH/LOW를 내보내는 함수는 digitalWrite예요.',
          },
          {
            id: 'b3',
            expected: ['1000'],
            placeholder: '1초=?',
            wrongHint: '1초는 1000밀리초(ms)예요.',
          },
          {
            id: 'b4',
            expected: ['200'],
            placeholder: '0.2초=?',
            wrongHint: '0.2초는 200밀리초(ms)예요.',
          },
        ],
        hints: [
          '1초 = 1000ms, 0.5초 = 500ms, 0.2초 = 200ms예요.',
          '핀 역할 설정은 pinMode, 켜고 끄기는 digitalWrite예요.',
        ],
        explanation:
          'delay()는 밀리초(1/1000초) 단위를 써서, 1000과 200을 넣으면 비대칭 리듬으로 깜빡여요.',
      },
      {
        id: 'ch_00_quiz',
        presetId: '00_blink',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'delay(500)을 빼먹으면 어떻게 보일까?',
        question:
          'loop() 안에서 `digitalWrite(2, HIGH);` 바로 다음 줄에 `delay()` 없이 `digitalWrite(2, LOW);`를 쓰면 파란 LED는 우리 눈에 어떻게 보일까요?',
        choices: [
          '0.5초마다 천천히 깜빡인다',
          '너무 빠르게 켜졌다 꺼져서 흐릿하게 켜진 것처럼 보이거나 거의 안 보인다',
          'ESP32 보드가 과열되어 바로 고장 난다',
          '아두이노 컴파일 에러가 나서 업로드가 안 된다',
        ],
        answerIndex: 1,
        hints: ['ESP32는 1초에 수백만 번 이상 명령을 실행할 수 있어요.'],
        explanation:
          'ESP32는 1초에 수백만 번 루프를 돌아서 `delay()`가 없으면 사람 눈이 깜빡임을 따라가지 못해요. 보드가 고장 나진 않지만 깜빡임을 눈으로 보려면 기다림(`delay`)이 필요해요.',
        relatedTermId: 'high_low',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_00_1',
        presetId: '00_blink',
        statement: '나는 pinMode(2, OUTPUT)이 왜 필요한지 내 말로 설명할 수 있다.',
        relatedTermId: 'output',
      },
      {
        id: 'mc_00_2',
        presetId: '00_blink',
        statement: '나는 HIGH(3.3V)와 LOW(0V)가 LED를 켜고 끄는 원리를 안다.',
        relatedTermId: 'high_low',
      },
      {
        id: 'mc_00_3',
        presetId: '00_blink',
        statement: '나는 시리얼 모니터 속도(115200)를 코드와 맞춰야 글자가 깨지지 않는다는 걸 안다.',
        relatedTermId: 'serial',
      },
    ],
  },

  // ==========================================================================
  // 01. 브레드보드에 LED 상시 켜기
  // ==========================================================================
  {
    presetId: '01_led_always_on',
    challenges: [
      {
        id: 'ch_01_code',
        presetId: '01_led_always_on',
        kind: 'code-fill',
        tag: '복습',
        title: '상시 점등 안내 메시지 시리얼 출력 완성',
        goal: '3.3V 상시 점등 상태에서 3초마다 시리얼 모니터에 상태 문구를 출력하도록 채워 보세요.',
        codeTemplate: `void setup() {
  // 1) PC 시리얼 모니터와 115200 속도로 대화 시작
  {{b1}}(115200);
  Serial.println("01. LED 상시 점등 시작!");
}

void loop() {
  // 2) 줄바꿈을 포함해 안내 문구 출력
  Serial.{{b2}}("3.3V 전원이 LED와 220옴 저항을 지나 GND로 흐르는 중...");
  // 3) 3초(3000ms)마다 한 번씩 출력
  delay({{b3}});
}`,
        blanks: [
          {
            id: 'b1',
            expected: ['Serial.begin'],
            placeholder: '시리얼 시작',
            wrongHint: '시리얼 통신을 여는 명령은 Serial.begin이에요.',
          },
          {
            id: 'b2',
            expected: ['println'],
            placeholder: '줄바꿈 출력',
            wrongHint: '출력 후 자동으로 줄을 바꾸려면 println을 써요.',
          },
          {
            id: 'b3',
            expected: ['3000'],
            placeholder: '3초=?',
            wrongHint: '3초는 3000밀리초예요.',
          },
        ],
        hints: ['Serial.begin(115200)으로 시작하고 Serial.println()으로 한 줄씩 찍어요.'],
        explanation:
          '3V3 핀은 코드가 아무 핀도 제어하지 않아도 항상 3.3V를 내보내요. 시리얼 출력은 회로를 관찰하는 메모장처럼 쓸 수 있어요.',
      },
      {
        id: 'ch_01_circuit',
        presetId: '01_led_always_on',
        kind: 'circuit-build',
        tag: '복습',
        title: '3D 회로 완성: 3V3과 GND 선 연결해 LED 켜기',
        goal: '브레드보드에 빨간 LED와 220Ω 저항이 이미 꽂혀 있어요. 점퍼선을 직접 연결해 3V3 → LED(+) → LED(-) → 220Ω → GND 회로를 완성해 보세요!',
        starterComponents: cloneComponents(c01.components),
        starterWires: [],
        solutionComponents: cloneComponents(c01.components),
        solutionWires: structuredClone(c01.wires),
        verificationRule: { kind: 'led_always_on' },
        hints: [
          'ESP32의 3V3 핀에서 LED 긴 다리(+)가 꽂힌 8번 가로줄(A8~E8 중 빈 구멍)로 빨간 선을 연결하세요.',
          '220Ω 저항의 아래쪽 다리(14번 가로줄 A14~E14)에서 ESP32의 GND 핀(또는 파란색 - 레일 경유)으로 검은 선을 연결하세요.',
        ],
        explanation:
          '어떤 빈 구멍 번호를 쓰더라도 같은 [[breadboard_strip|가로줄]]을 통해 `3V3 → LED(+) → LED(-) → 220Ω 저항 → GND`로 한 바퀴가 이어지면 안전하게 불이 켜져요!',
      },
      {
        id: 'ch_01_quiz',
        presetId: '01_led_always_on',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'LED 다리를 거꾸로 꽂으면 어떻게 될까?',
        question:
          '3.3V와 220Ω 저항이 있는 정상 회로에서 LED의 긴 다리(+)와 짧은 다리(-)를 반대로(180° 돌려) 꽂으면 어떤 일이 벌어질까요?',
        choices: [
          'LED가 즉시 펑 하고 터지며 보드가 고장 난다',
          '불만 켜지지 않을 뿐, 3.3V에서는 고장 나지 않는다',
          'LED가 반대 색깔(파란색)로 빛난다',
          '평소보다 2배 더 밝게 켜진다',
        ],
        answerIndex: 1,
        hints: ['LED는 일방통행 문(다이오드)이에요. 문이 닫혀 있으면 전기가 흐르지 않아요.'],
        explanation:
          '[[led_polarity|LED]]는 긴 다리(+)에서 짧은 다리(-)로만 전기가 지나가는 일방통행 부품이에요. 3.3V에서 반대로 꽂아도 타지 않고 불만 안 켜지니 안심하고 방향을 뒤집어 보세요!',
        relatedTermId: 'led_polarity',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_01_1',
        presetId: '01_led_always_on',
        statement: '나는 브레드보드에서 같은 번호 가로줄(A~E)이 안에서 이어져 있다는 걸 안다.',
        relatedTermId: 'breadboard_strip',
      },
      {
        id: 'mc_01_2',
        presetId: '01_led_always_on',
        statement: '나는 LED 긴 다리(+)와 짧은 다리(-)를 구별하고 반대로 꽂아도 안 탄다는 걸 안다.',
        relatedTermId: 'led_polarity',
      },
      {
        id: 'mc_01_3',
        presetId: '01_led_always_on',
        statement: '나는 LED에 220Ω 저항(브레이크)을 꼭 함께 꽂아야 하는 이유를 설명할 수 있다.',
        relatedTermId: 'resistance',
      },
    ],
  },

  // ==========================================================================
  // 02. OUTPUT 핀(D26)으로 LED 깜빡이기
  // ==========================================================================
  {
    presetId: '02_led_output_blink',
    challenges: [
      {
        id: 'ch_02_code',
        presetId: '02_led_output_blink',
        kind: 'code-fill',
        tag: '복습',
        title: 'D26 OUTPUT 핀으로 외부 LED 깜빡이기',
        goal: 'D26 핀을 출력으로 열고 HIGH/LOW를 번갈아 보내 외부 LED를 깜빡이게 완성해 보세요.',
        codeTemplate: `// 외부 LED 긴 다리(+)가 연결된 핀 번호
const int LED_PIN = {{b1}};

void setup() {
  // D26을 전기 수도꼭지(출력)로 설정
  pinMode(LED_PIN, {{b2}});
}

void loop() {
  digitalWrite(LED_PIN, {{b3}}); // 수도꼭지 열기 (3.3V)
  delay(500);
  digitalWrite(LED_PIN, {{b4}}); // 수도꼭지 잠그기 (0V)
  delay(500);
}`,
        blanks: [
          { id: 'b1', expected: ['26'], placeholder: '핀 번호', wrongHint: '외부 LED는 GPIO 26(D26)에 꽂혀 있어요.' },
          { id: 'b2', expected: ['OUTPUT'], placeholder: '핀 모드', wrongHint: '전기를 내보내는 모드는 OUTPUT이에요.' },
          { id: 'b3', expected: ['HIGH', '1'], placeholder: '켜기', wrongHint: '3.3V를 내보낼 때는 HIGH예요.' },
          { id: 'b4', expected: ['LOW', '0'], placeholder: '끄기', wrongHint: '0V로 끌 때는 LOW예요.' },
        ],
        hints: ['LED 핀 번호는 26, 모드는 OUTPUT, 켜기/끄기는 HIGH와 LOW예요.'],
        explanation:
          '3V3 대신 `D26`을 [[output|OUTPUT]]으로 열면 코드가 원하는 순간에만 3.3V를 내보낼 수 있어요.',
      },
      {
        id: 'ch_02_circuit',
        presetId: '02_led_output_blink',
        kind: 'circuit-fix',
        tag: '응용',
        title: '3D 회로 수리: 꺼지지 않는 LED를 D26 제어로 바꾸기',
        goal: '지금 LED 선이 3V3에 꽂혀 있어서 코드가 LOW를 보내도 계속 켜져 있어요! 선 딱 하나만 옮겨서 D26으로 깜빡이게 고쳐 보세요.',
        starterComponents: cloneComponents(c01.components),
        starterWires: structuredClone(c01.wires),
        solutionComponents: cloneComponents(c02.components),
        solutionWires: structuredClone(c02.wires),
        verificationRule: { kind: 'led_output_blink' },
        hints: [
          '빨간 선(3V3 → A8)을 클릭해 선택하고, 시작점을 3V3에서 ESP32 D26 핀으로 옮겨 보세요!',
          '오른쪽 인스펙터나 하단 점퍼선 편집 트레이에서 시작점을 D26으로 바꾸고 확정하면 바로 통과돼요.',
        ],
        explanation:
          '[[vcc_3v3|3V3]]은 늘 열려 있는 상시 전원이고, `D26`은 코드로 여닫는 [[output|출력 핀]]이에요. 선 하나만 옮겨도 하드웨어 동작이 확 달라져요!',
      },
      {
        id: 'ch_02_quiz',
        presetId: '02_led_output_blink',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'LED를 D26 대신 D34에 꽂으면 켜질까?',
        question:
          '02번 코드를 `const int LED_PIN = 34;`로 바꾸고 LED 긴 다리(+)를 `D34`에 꽂으면 LED가 깜빡일까요?',
        choices: [
          'D26과 똑같이 0.5초마다 잘 깜빡인다',
          '켜지지 않는다 — D34~D39는 읽기만 가능한 입력 전용 핀이라 출력이 안 된다',
          '3.3V 대신 5V가 나와서 더 밝게 켜진다',
          '버튼을 눌러야만 켜진다',
        ],
        answerIndex: 1,
        hints: ['ESP32 핀맵에서 파란색(입력 전용)으로 표시된 D34, D35, VP, VN 핀의 특징을 떠올려 보세요.'],
        explanation:
          '[[input_only_pin|GPIO 34~39(D34, D35, VP, VN)]]는 아날로그/디지털 읽기 전용이라 `OUTPUT` 회로가 들어 있지 않아요. LED나 버저처럼 전기를 내보내려면 D26, D25, D32 같은 안전 핀을 써야 해요.',
        relatedTermId: 'input_only_pin',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_02_1',
        presetId: '02_led_output_blink',
        statement: '나는 3V3(상시 전원)과 D26 OUTPUT(제어 가능한 출력)의 차이를 설명할 수 있다.',
        relatedTermId: 'output',
      },
      {
        id: 'mc_02_2',
        presetId: '02_led_output_blink',
        statement: '나는 D26이 LOW(0V)일 때 LED가 꺼지는 이유(전압 차이 없음)를 안다.',
        relatedTermId: 'voltage',
      },
      {
        id: 'mc_02_3',
        presetId: '02_led_output_blink',
        statement: '나는 D34~D39 같은 입력 전용 핀에는 LED 출력을 꽂을 수 없다는 걸 안다.',
        relatedTermId: 'input_only_pin',
      },
    ],
  },

  // ==========================================================================
  // 03. INPUT과 플로팅(Floating) 체험
  // ==========================================================================
  {
    presetId: '03_input_floating',
    challenges: [
      {
        id: 'ch_03_code',
        presetId: '03_input_floating',
        kind: 'code-fill',
        tag: '복습',
        title: '순수 INPUT 모드로 D27 전압 읽기',
        goal: '내부 풀업/풀다운 없이 순수 INPUT 모드로 D27 값을 읽어 시리얼 모니터에 찍어 보세요.',
        codeTemplate: `const int PROBE_PIN = {{b1}}; // 탐침 선을 꽂은 핀

void setup() {
  // 1) 아무 용수철도 없는 순수 입력 모드
  pinMode(PROBE_PIN, {{b2}});
  Serial.begin(115200);
}

void loop() {
  // 2) 핀의 현재 디지털 값(0 또는 1) 읽기
  int val = {{b3}}(PROBE_PIN);
  Serial.println(val == HIGH ? "1 (HIGH)" : "0 (LOW)");
  delay(200);
}`,
        blanks: [
          { id: 'b1', expected: ['27'], placeholder: '핀 번호', wrongHint: '탐침 선을 꽂는 입력 핀은 27(D27)이에요.' },
          { id: 'b2', expected: ['INPUT'], placeholder: '입력 모드', wrongHint: '풀업·풀다운이 없는 기본 입력 모드는 INPUT이에요.' },
          { id: 'b3', expected: ['digitalRead'], placeholder: '읽기 함수', wrongHint: '디지털 핀의 0/1을 읽는 함수는 digitalRead예요.' },
        ],
        hints: ['출력이 digitalWrite라면, 입력으로 값을 읽는 함수는 digitalRead예요.'],
        explanation:
          '[[input|INPUT]] 모드와 `digitalRead()`는 핀에 들어오는 전압이 3.3V 쪽인지 0V 쪽인지 귀를 기울여 읽어요.',
      },
      {
        id: 'ch_03_circuit',
        presetId: '03_input_floating',
        kind: 'circuit-build',
        tag: '복습',
        title: '3D 회로 완성: D27에 탐침 점퍼선 1개 꽂기',
        goal: '플로팅 현상을 체험할 수 있도록 ESP32 D27 핀에서 브레드보드 빈 구멍(어느 번호든 좋아요!)으로 점퍼선 딱 1개를 연결해 보세요.',
        starterComponents: [],
        starterWires: [],
        solutionComponents: [],
        solutionWires: structuredClone(c03.wires),
        verificationRule: { kind: 'input_floating_probe' },
        hints: [
          '하단 플로팅 독의 [+ 선] 버튼을 누르고, 시작점을 D27, 도착점을 브레드보드 빈 구멍(예: D16)으로 연결하세요.',
          '반대쪽 끝이 3V3이나 GND에 닿지 않은 빈 구멍이어야 허공 플로팅을 체험할 수 있어요!',
        ],
        explanation:
          'D27에 전선 한 가닥만 꽂아 빈 구멍(허공)에 두면 안테나처럼 주변 노이즈를 받아 [[floating|플로팅]]을 직접 관찰할 수 있어요.',
      },
      {
        id: 'ch_03_quiz',
        presetId: '03_input_floating',
        kind: 'predict-quiz',
        tag: '예측',
        title: '허공에 둔 INPUT 핀은 0이 나올까, 1이 나올까?',
        question:
          '풀업·풀다운 없이 `pinMode(27, INPUT)`으로 두고 D27 선 끝을 아무 데도 안 대고 허공에 두면 시리얼 모니터에는 어떤 값이 나올까요?',
        choices: [
          '아무 전기도 안 꽂았으니 항상 정확히 0(LOW)만 나온다',
          '전선이 안테나처럼 주변 정전기·전파를 주워 먹어 0과 1이 제멋대로 흔들린다',
          '항상 1(HIGH)로 딱 고정된다',
          '보드가 0과 1을 못 골라서 자동으로 재부팅된다',
        ],
        answerIndex: 1,
        hints: ['"아무것도 안 꽂으면 0V일 것 같다"는 게 초심자가 가장 많이 하는 착각이에요!'],
        explanation:
          '허공은 0V(GND)가 아니에요! 기준이 없는 핀은 [[floating|플로팅(붕 뜸)]] 상태가 되어 주변 정전기나 손가락만 가까이 가도 0과 1이 마구 흔들려요.',
        relatedTermId: 'floating',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_03_1',
        presetId: '03_input_floating',
        statement: '나는 "허공(연결 안 함)은 0V(GND)와 다르다"는 사실을 설명할 수 있다.',
        relatedTermId: 'floating',
      },
      {
        id: 'mc_03_2',
        presetId: '03_input_floating',
        statement: '나는 그냥 INPUT 모드에 버튼만 달면 왜 오작동하는지 안다.',
        relatedTermId: 'input',
      },
      {
        id: 'mc_03_3',
        presetId: '03_input_floating',
        statement: '나는 선 끝을 3.3V에 대면 1(HIGH), GND에 대면 0(LOW)으로 고정된다는 걸 안다.',
        relatedTermId: 'high_low',
      },
    ],
  },

  // ==========================================================================
  // 04. INPUT_PULLUP + 푸시 버튼
  // ==========================================================================
  {
    presetId: '04_input_pullup',
    challenges: [
      {
        id: 'ch_04_code',
        presetId: '04_input_pullup',
        kind: 'code-fill',
        tag: '복습',
        title: 'INPUT_PULLUP으로 버튼 눌림 판별하기',
        goal: '내부 위쪽 용수철을 켜고, 버튼을 눌렀을 때(LOW)를 정확히 판별하는 코드를 완성해 보세요.',
        codeTemplate: `const int BUTTON_PIN = 27;

void setup() {
  // 1) 내부 위쪽 용수철을 켜서 평소 1(HIGH)로 고정
  pinMode(BUTTON_PIN, {{b1}});
  Serial.begin(115200);
}

void loop() {
  // 2) 버튼 상태 읽기
  int raw = {{b2}}(BUTTON_PIN);
  // 3) PULLUP에서는 어떤 값일 때 '눌림'일까?
  bool pressed = (raw == {{b3}});
  delay(10);
}`,
        blanks: [
          { id: 'b1', expected: ['INPUT_PULLUP'], placeholder: '풀업 모드', wrongHint: '내부 위쪽 용수철을 켜는 모드는 INPUT_PULLUP이에요.' },
          { id: 'b2', expected: ['digitalRead'], placeholder: '읽기 함수', wrongHint: '핀의 0/1 값을 읽는 함수는 digitalRead예요.' },
          { id: 'b3', expected: ['LOW', '0'], placeholder: '눌림 값', wrongHint: '버튼이 GND에 닿으면 0V가 되므로 LOW일 때 눌린 거예요!' },
        ],
        hints: ['PULLUP은 평소 HIGH, 버튼을 눌러 GND에 닿으면 LOW가 돼요.'],
        explanation:
          '[[input_pullup|INPUT_PULLUP]]에서는 안 누를 때 1(HIGH), 눌러서 [[gnd|GND]]에 닿을 때 0(LOW)이 되므로 `raw == LOW`로 눌림을 확인해요.',
      },
      {
        id: 'ch_04_circuit',
        presetId: '04_input_pullup',
        kind: 'circuit-fix',
        tag: '복습',
        title: '3D 회로 수리: 눌러도 반응 없는 버튼 고치기',
        goal: 'D27 선은 버튼에 잘 꽂혀 있는데, 버튼을 아무리 눌러도 0(LOW)으로 안 떨어져요! 빠진 선 1개를 찾아 연결해 보세요.',
        starterComponents: cloneComponents(c04.components),
        starterWires: withoutWires(c04.wires, ['w_btn_gnd']),
        solutionComponents: cloneComponents(c04.components),
        solutionWires: structuredClone(c04.wires),
        verificationRule: { kind: 'input_pullup_button' },
        hints: [
          '버튼의 대각선 반대쪽 다리(18번 줄, F18~J18 중 빈 구멍)가 어디에도 연결되어 있지 않아요!',
          '브레드보드 H18(또는 18번 줄 빈 구멍)에서 ESP32의 GND 핀으로 검은 전선을 이어 보세요.',
        ],
        explanation:
          '버튼을 눌렀을 때 D27의 전기가 빠져나갈 [[gnd|GND]] 출구가 있어야 0(LOW)으로 떨어져요. 초심자가 실전에서 가장 많이 겪는 실수 1위예요!',
      },
      {
        id: 'ch_04_quiz',
        presetId: '04_input_pullup',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'INPUT_PULLUP에서 손을 떼고 있을 때 읽히는 값은?',
        question:
          '`pinMode(27, INPUT_PULLUP)`으로 설정하고 버튼이 `D27 ↔ GND`에 정상 연결되어 있을 때, 버튼을 **누르지 않고 가만히 두면** `digitalRead(27)`은 어떤 값을 돌려줄까요?',
        choices: [
          '0 (LOW) — 안 눌렀으니 0이 나온다',
          '1 (HIGH) — 내부 위쪽 용수철이 3.3V로 당겨 두고 있다',
          '0과 1이 계속 흔들린다',
          '4095가 나온다',
        ],
        answerIndex: 1,
        hints: ['PULLUP의 "UP"은 전압을 위쪽(3.3V = 1)으로 당겨 둔다는 뜻이에요!'],
        explanation:
          '"안 눌렀으니 0이겠지?"가 가장 흔한 착각이에요! [[input_pullup|INPUT_PULLUP]]은 평소엔 내부 위쪽 저항이 3.3V(`1, HIGH`)로 당겨 두고, 누를 때 GND와 이어져 `0(LOW)`이 돼요.',
        relatedTermId: 'input_pullup',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_04_1',
        presetId: '04_input_pullup',
        statement: '나는 INPUT_PULLUP에서 안 누르면 1(HIGH), 누르면 0(LOW)이 되는 이유를 설명할 수 있다.',
        relatedTermId: 'input_pullup',
      },
      {
        id: 'mc_04_2',
        presetId: '04_input_pullup',
        statement: '나는 4핀 버튼의 대각선 반대쪽 다리를 쓰면 방향이 안전하다는 걸 안다.',
        relatedTermId: 'tact_switch',
      },
      {
        id: 'mc_04_3',
        presetId: '04_input_pullup',
        statement: '나는 버튼 반대쪽 GND 선이 빠져도 보드가 망가지지 않고 반응만 없다는 걸 안다.',
        relatedTermId: 'gnd',
      },
    ],
  },

  // ==========================================================================
  // 05. INPUT_PULLDOWN + 버튼으로 HIGH 만들기
  // ==========================================================================
  {
    presetId: '05_input_pulldown',
    challenges: [
      {
        id: 'ch_05_code',
        presetId: '05_input_pulldown',
        kind: 'code-fill',
        tag: '복습',
        title: 'INPUT_PULLDOWN으로 누르면 HIGH 만들기',
        goal: '내부 아래쪽 용수철을 켜서 평소 0(LOW), 버튼을 누르면 1(HIGH)로 읽히도록 코드를 완성해 보세요.',
        codeTemplate: `const int BUTTON_PIN = 27;

void setup() {
  // 1) 내부 아래쪽 용수철을 켜서 평소 0(LOW)으로 고정
  pinMode(BUTTON_PIN, {{b1}});
  Serial.begin(115200);
}

void loop() {
  int raw = digitalRead(BUTTON_PIN);
  // 2) PULLDOWN에서는 어떤 값일 때 '눌림'일까?
  bool pressed = (raw == {{b2}});
  Serial.println(pressed ? "눌림(1)" : "뗌(0)");
  delay(100);
}`,
        blanks: [
          { id: 'b1', expected: ['INPUT_PULLDOWN'], placeholder: '풀다운 모드', wrongHint: '아래쪽 용수철을 켜는 모드는 INPUT_PULLDOWN이에요.' },
          { id: 'b2', expected: ['HIGH', '1'], placeholder: '눌림 값', wrongHint: '3V3과 연결된 버튼을 누르면 HIGH(1)가 들어와요!' },
        ],
        hints: ['PULLDOWN은 평소 LOW(0), 버튼을 눌러 3V3이 들어오면 HIGH(1)예요.'],
        explanation:
          '[[input_pulldown|INPUT_PULLDOWN]]은 안쪽에서 0V로 당겨 두고, 버튼을 누르면 [[vcc_3v3|3V3]]이 들어와 `HIGH`가 돼요.',
      },
      {
        id: 'ch_05_circuit',
        presetId: '05_input_pulldown',
        kind: 'circuit-fix',
        tag: '응용',
        title: '3D 회로 수리: GND에 잘못 꽂힌 PULLDOWN 버튼 고치기',
        goal: '코드는 INPUT_PULLDOWN인데 버튼 반대쪽이 04번처럼 GND에 꽂혀 있어요! 선 하나를 옮겨 누를 때 1(HIGH)이 들어오게 고쳐 보세요.',
        starterComponents: cloneComponents(c05.components),
        starterWires: c05.wires.map((w) =>
          w.id === 'w_btn_3v3'
            ? {
                ...structuredClone(w),
                from: { kind: 'esp32' as const, pin: 'GND2' as const },
                color: 'black' as const,
                label: 'GND → 버튼 (PULLDOWN 오배선!)',
              }
            : structuredClone(w)
        ),
        solutionComponents: cloneComponents(c05.components),
        solutionWires: structuredClone(c05.wires),
        verificationRule: { kind: 'input_pulldown_button' },
        hints: [
          'INPUT_PULLDOWN은 이미 D27을 0V(GND)로 당기고 있어서, 반대쪽에 GND를 연결하면 눌러도 0V→0V로 변화가 없어요.',
          '검은 선(GND2 → H18)을 클릭해 시작점을 ESP32 3V3 핀으로 옮겨 보세요! (주의: 5V인 VIN은 금지!)',
        ],
        explanation:
          '[[input_pulldown|INPUT_PULLDOWN]]은 반드시 버튼 반대쪽을 [[vcc_3v3|3V3]]에 연결해야 누르는 순간 3.3V가 들어와 `HIGH(1)`로 바뀌어요.',
      },
      {
        id: 'ch_05_quiz',
        presetId: '05_input_pulldown',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'D34 핀에 INPUT_PULLDOWN을 쓰면 어떻게 될까?',
        question:
          '05번 실습에서 버튼을 `D27` 대신 `D34`에 꽂고 `pinMode(34, INPUT_PULLDOWN);`을 실행하면 어떻게 될까요?',
        choices: [
          'D27과 똑같이 평소 0(LOW)으로 안정된다',
          'D34~D39에는 내부 풀업·풀다운 저항이 없어 플로팅(흔들림)이 그대로 남는다',
          'D34가 자동으로 OUTPUT 모드로 바뀐다',
          '3.3V 대신 5V를 읽을 수 있게 된다',
        ],
        answerIndex: 1,
        hints: ['ESP32 하드웨어 설계상 GPIO 34, 35, 36(VP), 39(VN)은 아날로그 센서 입력에 특화된 핀이에요.'],
        explanation:
          '[[input_only_pin|GPIO 34~39]]는 출력 회로뿐 아니라 내부 풀업/풀다운 용수철도 없어요! `INPUT_PULLUP`이나 `INPUT_PULLDOWN`은 D27, D32, D33 같은 일반 GPIO 핀에서 써야 해요.',
        relatedTermId: 'input_pulldown',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_05_1',
        presetId: '05_input_pulldown',
        statement: '나는 INPUT_PULLUP(버튼↔GND)과 INPUT_PULLDOWN(버튼↔3V3)의 배선 차이를 설명할 수 있다.',
        relatedTermId: 'input_pulldown',
      },
      {
        id: 'mc_05_2',
        presetId: '05_input_pulldown',
        statement: '나는 PULLDOWN 버튼에 5V(VIN)가 아니라 3.3V(3V3)를 연결해야 하는 이유를 안다.',
        relatedTermId: 'vcc_3v3',
      },
      {
        id: 'mc_05_3',
        presetId: '05_input_pulldown',
        statement: '나는 D34~D39 핀에는 내부 풀업/풀다운 저항이 없다는 주의사항을 기억한다.',
        relatedTermId: 'input_only_pin',
      },
    ],
  },

  // ==========================================================================
  // 06. 버튼으로 LED 켜기 (입출력 합체)
  // ==========================================================================
  {
    presetId: '06_button_led',
    challenges: [
      {
        id: 'ch_06_code',
        presetId: '06_button_led',
        kind: 'code-fill',
        tag: '복습',
        title: '버튼 입력(D27)으로 LED 출력(D26) 제어 완성',
        goal: '02번 출력과 04번 INPUT_PULLUP을 한 스케치로 합쳐 버튼 누르는 동안만 LED를 켜 보세요.',
        codeTemplate: `const int LED_PIN = 26;
const int BUTTON_PIN = 27;

void setup() {
  pinMode(LED_PIN, {{b1}});       // LED 출력
  pinMode(BUTTON_PIN, {{b2}});    // 버튼 내부 풀업 입력
}

void loop() {
  // 버튼이 눌렸는지 확인 (PULLUP에서 눌림 = ?)
  bool pressed = (digitalRead(BUTTON_PIN) == {{b3}});
  // 눌렸으면 HIGH, 뗐으면 LOW 출력
  digitalWrite(LED_PIN, pressed ? {{b4}} : LOW);
  delay(10);
}`,
        blanks: [
          { id: 'b1', expected: ['OUTPUT'], placeholder: 'LED 모드', wrongHint: 'LED 핀은 전기를 내보내는 OUTPUT이에요.' },
          { id: 'b2', expected: ['INPUT_PULLUP'], placeholder: '버튼 모드', wrongHint: '저항 없이 GND와 잇는 버튼은 INPUT_PULLUP이에요.' },
          { id: 'b3', expected: ['LOW', '0'], placeholder: '눌림 값', wrongHint: 'INPUT_PULLUP에서는 LOW일 때 눌린 상태예요.' },
          { id: 'b4', expected: ['HIGH', '1'], placeholder: 'LED 켜기', wrongHint: 'LED를 켜려면 HIGH를 내보내야 해요.' },
        ],
        hints: ['LED는 OUTPUT/HIGH, 버튼은 INPUT_PULLUP/LOW 조합이에요.'],
        explanation:
          '입력(`D27`)이 `LOW`를 감지하면 ESP32 두뇌가 출력(`D26`)을 `HIGH`로 열어 주는, 임베디드 시스템의 가장 기본적인 입력→처리→출력 구조예요!',
      },
      {
        id: 'ch_06_circuit',
        presetId: '06_button_led',
        kind: 'circuit-build',
        tag: '응용',
        title: '3D 회로 완성: LED + 버튼 4가닥 배선 직접 연결하기',
        goal: '부품(LED, 220Ω 저항, 버튼)과 공통 GND 레일만 준비되어 있어요. D26→LED(+), 220Ω→GND, D27→버튼, 버튼 대각선→GND 4가닥 선을 직접 연결해 보세요!',
        starterComponents: cloneComponents(c06.components),
        starterWires: structuredClone(c06.wires.filter((w) => w.id === 'w_gnd_rail')),
        solutionComponents: cloneComponents(c06.components),
        solutionWires: structuredClone(c06.wires),
        verificationRule: { kind: 'button_controls_led' },
        hints: [
          'LED 쪽: D26 → 8번 줄(예: A8), 저항 아래 14번 줄(예: A14) → 파란색 (-) 레일(L-14).',
          '버튼 쪽: D27 → 20번 줄(예: B20), 버튼 대각선 반대쪽 22번 줄(예: H22) → 파란색 (-) 레일(L-22).',
        ],
        explanation:
          '파란색 [[power_rail|(-) 전원 레일]] 하나에 LED와 버튼의 GND를 모두 모으면 부품이 늘어나도 배선이 깔끔하게 정리돼요.',
      },
      {
        id: 'ch_06_quiz',
        presetId: '06_button_led',
        kind: 'predict-quiz',
        tag: '예측',
        title: '버튼의 같은 줄 양옆 다리에 D27과 GND를 꽂으면?',
        question:
          '4핀 푸시 버튼의 대각선 다리 대신, 안쪽에서 이미 이어져 있는 **같은 가로줄 양옆 다리(예: E20과 F20)**에 `D27`과 `GND`를 꽂으면 어떻게 될까요?',
        choices: [
          '버튼을 누를 때만 LED가 정상적으로 켜진다',
          '버튼을 누르지 않아도 LED가 계속 켜져 있고, 눌러도 안 꺼진다',
          '버튼을 아무리 눌러도 LED가 절대 안 켜진다',
          'ESP32 보드가 합선되어 전원이 꺼진다',
        ],
        answerIndex: 1,
        hints: ['4핀 택트 스위치의 같은 쪽 다리 둘은 안쪽 금속판으로 항상 이어져 있어요.'],
        explanation:
          '[[tact_switch|푸시 버튼]]의 이미 붙어 있는 두 다리에 연결하면 스위치를 거치지 않고 D27이 항상 GND에 닿아 `LOW(눌림)` 상태가 유지되므로 LED가 계속 켜져 있어요.',
        relatedTermId: 'tact_switch',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_06_1',
        presetId: '06_button_led',
        statement: '나는 브레드보드 파란색 (-) 레일에 여러 부품의 GND를 함께 모으는 이유를 안다.',
        relatedTermId: 'power_rail',
      },
      {
        id: 'mc_06_2',
        presetId: '06_button_led',
        statement: '나는 버튼을 누를 때 D27→GND(입력)와 D26→LED→GND(출력) 두 회로가 따로 흐른다는 걸 안다.',
        relatedTermId: 'current',
      },
      {
        id: 'mc_06_3',
        presetId: '06_button_led',
        statement: '나는 버튼이 안 눌릴 때도 LED가 계속 켜져 있다면 같은 쪽 다리에 꽂았는지 점검할 수 있다.',
        relatedTermId: 'tact_switch',
      },
    ],
  },

  // ==========================================================================
  // 07. 가변저항으로 아날로그 값 읽기
  // ==========================================================================
  {
    presetId: '07_potentiometer',
    challenges: [
      {
        id: 'ch_07_code',
        presetId: '07_potentiometer',
        kind: 'code-fill',
        tag: '복습',
        title: '12비트 ADC로 가변저항 값과 전압(mV) 읽기',
        goal: 'D34(ADC1)에서 0~4095 숫자와 밀리볼트(mV) 전압을 읽는 코드를 완성해 보세요.',
        codeTemplate: `const int POT_PIN = {{b1}}; // Wi-Fi와 충돌 없는 ADC1 핀

void setup() {
  Serial.begin(115200);
  // 0~4095까지 나누는 12비트 해상도 설정
  analogReadResolution({{b2}});
}

void loop() {
  // 1) 0~4095 원시 숫자 읽기
  int raw = {{b3}}(POT_PIN);
  // 2) 실제 전압(mV)으로 바로 읽기
  int mv  = {{b4}}(POT_PIN);
  Serial.println(raw);
  delay(100);
}`,
        blanks: [
          { id: 'b1', expected: ['34'], placeholder: '핀 번호', wrongHint: '가변저항 가운데 다리는 GPIO 34(D34)에 꽂아요.' },
          { id: 'b2', expected: ['12'], placeholder: '비트 수', wrongHint: '0~4095(2^12 - 1)는 12비트 해상도예요.' },
          { id: 'b3', expected: ['analogRead'], placeholder: '아날로그 읽기', wrongHint: '아날로그 숫자(0~4095)를 읽는 함수는 analogRead예요.' },
          { id: 'b4', expected: ['analogReadMilliVolts'], placeholder: 'mV 읽기', wrongHint: '밀리볼트 전압을 읽는 ESP32 함수는 analogReadMilliVolts예요.' },
        ],
        hints: ['디지털 읽기가 digitalRead라면, 아날로그 읽기는 analogRead / analogReadMilliVolts예요.'],
        explanation:
          '[[adc|ADC]](아날로그-디지털 변환기)는 0V~3.3V 사이의 연속 전압을 12비트(0~4095) 눈금 숫자로 바꿔 줘요.',
      },
      {
        id: 'ch_07_circuit',
        presetId: '07_potentiometer',
        kind: 'circuit-fix',
        tag: '복습',
        title: '3D 회로 수리: 가변저항 신호선(D34) 연결하기',
        goal: '가변저항 양쪽 끝(3V3, GND)에는 전원이 들어갔는데, 가운데 다리가 비어 있어서 손잡이를 돌려도 값이 안 읽혀요! 가운데 다리를 올바른 ADC1 핀에 연결해 보세요.',
        starterComponents: cloneComponents(c07.components),
        starterWires: withoutWires(c07.wires, ['w_d34_pot']),
        solutionComponents: cloneComponents(c07.components),
        solutionWires: structuredClone(c07.wires),
        verificationRule: { kind: 'potentiometer_adc' },
        hints: [
          '가변저항 가운데 다리는 12번 가로줄(F12~J12)에 꽂혀 있어요.',
          '브레드보드 J12(또는 12번 줄 빈 구멍)에서 ESP32의 D34 핀으로 파란 점퍼선을 연결해 보세요!',
        ],
        explanation:
          '[[potentiometer|가변저항]]은 양쪽에 3.3V와 GND를 걸고, 가운데 다리(와이퍼)에서 나눠진 전압을 `D34`로 읽어 들이는 구조예요.',
      },
      {
        id: 'ch_07_quiz',
        presetId: '07_potentiometer',
        kind: 'predict-quiz',
        tag: '예측',
        title: '가변저항 왼쪽(3V3)과 오른쪽(GND) 선을 바꿔 꽂으면?',
        question:
          '가변저항의 가운데 다리는 그대로 `D34`에 두고, 양쪽 끝 다리의 `3V3` 선과 `GND` 선만 서로 바꿔 꽂으면 어떻게 될까요?',
        choices: [
          '합선이 일어나 가변저항이 타 버린다',
          '고장 나지 않고, 손잡이를 돌릴 때 값이 커지는 방향만 반대가 된다',
          '항상 0만 읽힌다',
          '음수(-4095~0)가 출력된다',
        ],
        answerIndex: 1,
        hints: ['가변저항 내부는 양 끝 사이에 10kΩ 저항 길 하나가 놓인 대칭 구조예요.'],
        explanation:
          '[[potentiometer|가변저항]]의 양 끝은 대칭이라 3V3과 GND를 바꿔 꽂아도 안전하며 시계/반시계 방향만 바뀌어요! 단, 가운데 다리를 전원/GND와 바꾸거나 5V(`VIN`)를 꽂는 것은 피해야 해요.',
        relatedTermId: 'potentiometer',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_07_1',
        presetId: '07_potentiometer',
        statement: '나는 가변저항 3개 다리(3V3 · 가운데 신호 · GND)의 역할을 각각 설명할 수 있다.',
        relatedTermId: 'potentiometer',
      },
      {
        id: 'mc_07_2',
        presetId: '07_potentiometer',
        statement: '나는 ESP32에서 아날로그 센서를 ADC1(32~39번)에 꽂아야 Wi-Fi와 안 부딪힌다는 걸 안다.',
        relatedTermId: 'adc',
      },
      {
        id: 'mc_07_3',
        presetId: '07_potentiometer',
        statement: '나는 가변저항에 5V(VIN)를 꽂으면 D34 입력 핀(최대 3.3V)이 위험하다는 걸 안다.',
        relatedTermId: 'vin',
      },
    ],
  },

  // ==========================================================================
  // 08. PWM으로 LED 밝기 서서히 조절
  // ==========================================================================
  {
    presetId: '08_pwm_fade',
    challenges: [
      {
        id: 'ch_08_code',
        presetId: '08_pwm_fade',
        kind: 'code-fill',
        tag: '복습',
        title: 'ESP32 3.x 최신 PWM(ledcAttach / ledcWrite) 완성',
        goal: '5000Hz, 8비트(0~255) PWM을 설정하고 LED가 가장 밝을 때 최대값까지 올리는 코드를 완성해 보세요.',
        codeTemplate: `const int LED_PIN = 26;
const int FREQ = 5000;
const int RESOLUTION = 8; // 8비트 → 0~255

void setup() {
  // 1) ESP32 보드 패키지 3.x에서 핀에 PWM을 한 번에 붙이는 함수
  {{b1}}(LED_PIN, FREQ, RESOLUTION);
}

void loop() {
  // 2) 0부터 8비트 최대 밝기(255)까지 서서히 증가
  for (int duty = 0; duty <= {{b2}}; duty++) {
    {{b3}}(LED_PIN, duty); // PWM 밝기 출력
    delay(8);
  }
}`,
        blanks: [
          { id: 'b1', expected: ['ledcAttach'], placeholder: 'PWM 설정 함수', wrongHint: 'ESP32 3.x에서는 ledcSetup 대신 ledcAttach(핀, 주파수, 해상도)를 써요.' },
          { id: 'b2', expected: ['255'], placeholder: '8비트 최대값', wrongHint: '8비트(2^8 - 1)의 최대 밝기 숫자는 255예요.' },
          { id: 'b3', expected: ['ledcWrite'], placeholder: 'PWM 출력 함수', wrongHint: 'PWM 듀티 값을 내보내는 함수는 ledcWrite예요.' },
        ],
        hints: ['설정 함수는 ledcAttach, 밝기 출력은 ledcWrite, 8비트 최대값은 255예요.'],
        explanation:
          '[[pwm|PWM]]은 `ledcAttach`로 주파수·해상도를 정하고 `ledcWrite(핀, 0~255)`로 켜진 시간 비율을 조절해 부드러운 밝기를 만들어요.',
      },
      {
        id: 'ch_08_circuit',
        presetId: '08_pwm_fade',
        kind: 'circuit-fix',
        tag: '응용',
        title: '3D 회로 수리: 저항 없이 직결된 위험한 LED 구하기!',
        goal: '지금 LED 짧은 다리(-)가 저항 없이 GND에 바로 연결되어 빨간 과전류 경고가 뜨고 있어요! 위험한 직결선을 지우고 220Ω 저항을 끼워 안전하게 수리해 보세요.',
        starterComponents: cloneComponents(c08NoRes.components),
        starterWires: structuredClone(c08NoRes.wires),
        solutionComponents: cloneComponents(c08.components),
        solutionWires: structuredClone(c08.wires),
        verificationRule: { kind: 'pwm_safe_led' },
        hints: [
          '먼저 빨간 경고선(A10 → L-10)을 선택해 삭제하세요.',
          '하단 독의 [+ 저항]으로 220Ω 저항을 LED 짧은 다리(-) 줄(10번 줄, 예: C10↔C14)에 꽂고, 반대쪽(14번 줄, 예: A14)에서 파란색 (-) 레일(L-14)로 선을 연결하면 안전하게 통과돼요!',
        ],
        explanation:
          '[[resistance|220Ω 저항]]은 LED 앞이든 뒤든 직렬 길목에 끼워 주기만 하면 [[current|전류]]를 ~6mA로 제한해 LED와 ESP32를 완벽히 지켜 줘요.',
      },
      {
        id: 'ch_08_quiz',
        presetId: '08_pwm_fade',
        kind: 'predict-quiz',
        tag: '예측',
        title: '디지털 핀이 어떻게 50% 중간 밝기를 만들까?',
        question:
          'PWM `ledcWrite(26, 128)`(약 50%)을 실행할 때, `D26` 핀에서 실제로 나오는 전기의 모습은 무엇일까요?',
        choices: [
          '핀이 진짜로 1.65V의 절반 전압을 꾸준히 내보낸다',
          '3.3V와 0V를 1초에 5,000번씩 반반 시간 비율로 아주 빠르게 껐다 켠다',
          '220Ω 저항 크기가 자동으로 2배로 커진다',
          'LED 안의 전구 2개 중 1개만 켜진다',
        ],
        answerIndex: 1,
        hints: ['PWM은 Pulse Width Modulation — 펄스(켜짐)의 폭(시간)을 조절하는 기술이에요!'],
        explanation:
          '[[pwm|PWM]]은 실제로 1.65V를 만드는 게 아니라 3.3V와 0V를 눈이 못 따라갈 속도(5000Hz)로 깜빡이며 켜져 있는 시간 비율(듀티)을 조절해 중간 밝기처럼 보이게 해요.',
        relatedTermId: 'pwm',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_08_1',
        presetId: '08_pwm_fade',
        statement: '나는 PWM이 진짜 전압을 낮추는 게 아니라 빠르게 껐다 켜는 비율 조절이라는 걸 설명할 수 있다.',
        relatedTermId: 'pwm',
      },
      {
        id: 'mc_08_2',
        presetId: '08_pwm_fade',
        statement: '나는 ESP32 3.x에서 ledcAttach와 ledcWrite를 써야 컴파일 에러가 안 난다는 걸 안다.',
        relatedTermId: 'pwm',
      },
      {
        id: 'mc_08_3',
        presetId: '08_pwm_fade',
        statement: '나는 저항 없이 LED를 직결했을 때 왜 위험하고 어떻게 220Ω 저항을 끼우는지 안다.',
        relatedTermId: 'resistance',
      },
    ],
  },

  // ==========================================================================
  // S1. 광센서 자동 무드등
  // ==========================================================================
  {
    presetId: 's1_light_nightlamp',
    challenges: [
      {
        id: 'ch_s1_code',
        presetId: 's1_light_nightlamp',
        kind: 'code-fill',
        tag: '복습',
        title: '광센서 밝기 읽어 40% 이하일 때 자동 점등 완성',
        goal: 'D34에서 아날로그 밝기를 읽고 40% 이하이면 노란 LED(D26)를 켜도록 빈칸을 채워 보세요.',
        codeTemplate: `const int LDR_PIN = {{b1}}; // Wi-Fi 안전 ADC1 핀
const int LED_PIN = 26;

void loop() {
  // 1) 광센서에서 0~4095 밝기 읽기
  int raw = {{b2}}(LDR_PIN);
  int lightPct = map(raw, 0, 4095, 0, 100);
  // 2) 밝기가 40% 이하(어두움)면 HIGH, 밝으면 LOW
  digitalWrite(LED_PIN, lightPct <= 40 ? {{b3}} : LOW);
}`,
        blanks: [
          { id: 'b1', expected: ['34'], placeholder: '핀 번호', wrongHint: '광센서 아날로그 입력은 ADC1 핀인 34(D34)예요.' },
          { id: 'b2', expected: ['analogRead'], placeholder: '읽기 함수', wrongHint: '0~4095 아날로그 값을 읽는 함수는 analogRead예요.' },
          { id: 'b3', expected: ['HIGH', '1'], placeholder: '켜기', wrongHint: '어두울 때 무드등을 켜려면 HIGH를 내보내야 해요.' },
        ],
        hints: ['핀 번호 34, 읽기 함수 analogRead, 켜기 값 HIGH예요.'],
        explanation:
          '[[ldr|광센서]]의 아날로그 값을 [[adc|analogRead]]로 읽어 조건(`<= 40`)에 따라 LED를 켜면 자동 무드등이 완성돼요.',
      },
      {
        id: 'ch_s1_circuit',
        presetId: 's1_light_nightlamp',
        kind: 'circuit-fix',
        tag: '복습',
        title: '3D 회로 수리: 광센서 신호선(D34) 연결하기',
        goal: '광센서 전원(3V3, GND)과 노란 LED는 연결됐는데, 밝기를 읽을 광센서 가운데 신호 다리(SIG)가 빠져 있어요! D34에 연결해 무드등을 살려 보세요.',
        starterComponents: cloneComponents(cs1.components),
        starterWires: withoutWires(cs1.wires, ['w_ldr_sig']),
        solutionComponents: cloneComponents(cs1.components),
        solutionWires: structuredClone(cs1.wires),
        verificationRule: { kind: 's1_light_nightlamp' },
        hints: [
          '광센서 가운데 다리(SIG)는 7번 가로줄(F7~J7)에 꽂혀 있어요.',
          '브레드보드 J7(또는 7번 줄 빈 구멍)에서 ESP32 D34 핀으로 파란 선을 연결해 보세요!',
        ],
        explanation:
          '[[ldr|광센서]]의 가운데 다리(SIG)가 [[adc|D34(ADC1)]]와 이어져야 ESP32가 어두워진 걸 알아채고 LED를 켤 수 있어요.',
      },
      {
        id: 'ch_s1_quiz',
        presetId: 's1_light_nightlamp',
        kind: 'predict-quiz',
        tag: '예측',
        title: '어두울 때 켜고 싶으면 DARK_LIMIT 값을 올릴까, 내릴까?',
        question:
          '지금보다 **덜 어두운 저녁 무렵(예: 밝기 55%)**에도 무드등이 일찍 켜지게 만들고 싶다면, `const int DARK_LIMIT = 40;` 숫자를 어떻게 바꿔야 할까요?',
        choices: [
          '20처럼 더 작은 숫자로 낮춘다',
          '60처럼 더 큰 숫자로 올린다',
          '0으로 바꾼다',
          '숫자와 상관없이 항상 같은 밝기에서 켜진다',
        ],
        answerIndex: 1,
        hints: ['`lightPct <= DARK_LIMIT` 조건에서 55%가 참(true)이 되려면 기준값이 55보다 커야 해요!'],
        explanation:
          '밝기(`lightPct`)가 기준(`DARK_LIMIT`) 이하일 때 켜지므로, 기준을 `60`으로 올리면 55%처럼 살짝 어두워진 저녁에도 무드등이 일찍 켜져요.',
        relatedTermId: 'ldr',
      },
    ],
    metacogChecks: [
      { id: 'mc_s1_1', presetId: 's1_light_nightlamp', statement: '나는 광센서(LDR)가 주변 빛의 세기를 아날로그 전압으로 바꾼다는 걸 안다.', relatedTermId: 'ldr' },
      { id: 'mc_s1_2', presetId: 's1_light_nightlamp', statement: '나는 광센서에 5V(VIN) 대신 3.3V(3V3)와 D34(ADC1)를 쓰는 이유를 설명할 수 있다.', relatedTermId: 'adc' },
      { id: 'mc_s1_3', presetId: 's1_light_nightlamp', statement: '나는 기준값(DARK_LIMIT)을 바꿔 자동 점등 민감도를 조절할 수 있다.', relatedTermId: 'ldr' },
    ],
  },

  // ==========================================================================
  // S2. 적외선 장애물 근접 경보기
  // ==========================================================================
  {
    presetId: 's2_obstacle_alarm',
    challenges: [
      {
        id: 'ch_s2_code',
        presetId: 's2_obstacle_alarm',
        kind: 'code-fill',
        tag: '복습',
        title: 'Active LOW 장애물 감지 + 액티브 버저 경보 완성',
        goal: '장애물이 다가오면 LOW가 되는 Active LOW 조건과 LED·액티브 버저 출력을 완성해 보세요.',
        codeTemplate: `const int OBSTACLE_PIN = 33;
const int LED_PIN      = 26;
const int BUZZER_PIN   = 25;

void loop() {
  // 1) 적외선 장애물 센서는 감지할 때 어떤 값이 나올까? (Active LOW)
  bool detected = ({{b1}}(OBSTACLE_PIN) == {{b2}});
  digitalWrite(LED_PIN, detected ? HIGH : LOW);
  // 2) 액티브 버저를 울리기 위해 HIGH 출력
  digitalWrite(BUZZER_PIN, detected ? {{b3}} : LOW);
}`,
        blanks: [
          { id: 'b1', expected: ['digitalRead'], placeholder: '읽기 함수', wrongHint: '센서의 HIGH/LOW 디지털 신호를 읽는 함수는 digitalRead예요.' },
          { id: 'b2', expected: ['LOW', '0'], placeholder: '감지 값', wrongHint: '이 적외선 장애물 센서는 감지 시 LOW(0)가 되는 Active LOW 방식이에요!' },
          { id: 'b3', expected: ['HIGH', '1'], placeholder: '버저 울리기', wrongHint: '액티브 버저는 HIGH를 주면 자체 회로가 삑 소리를 내요.' },
        ],
        hints: ['Active LOW이므로 감지 시 == LOW, 액티브 버저 울림은 HIGH예요.'],
        explanation:
          '[[obstacle_sensor|적외선 장애물 센서]]는 감지하면 `LOW`를 내보내고, [[active_buzzer|액티브 버저]]는 `HIGH`만 주면 바로 경보음을 울려요.',
      },
      {
        id: 'ch_s2_circuit',
        presetId: 's2_obstacle_alarm',
        kind: 'circuit-fix',
        tag: '복습',
        title: '3D 회로 수리: 장애물 센서 OUT(D33)과 버저(D25) 연결하기',
        goal: '전원과 빨간 LED는 연결됐지만 장애물 센서 신호선(D33)과 액티브 버저 신호선(D25)이 빠져 있어요! 두 선을 연결해 경보기를 살려 보세요.',
        starterComponents: cloneComponents(cs2.components),
        starterWires: withoutWires(cs2.wires, ['w_obs_out', 'w_buz_pos']),
        solutionComponents: cloneComponents(cs2.components),
        solutionWires: structuredClone(cs2.wires),
        verificationRule: { kind: 's2_obstacle_alarm' },
        hints: [
          '장애물 센서 가운데 다리 OUT(12번 줄, 예: J12) → ESP32 D33 핀을 연결하세요.',
          '액티브 버저 (+) 다리(20번 줄, 예: A20) → ESP32 D25 핀을 연결하면 통과돼요!',
        ],
        explanation:
          '입력(장애물 센서 `D33`)과 출력(버저 `D25`, LED `D26`)이 모두 이어져야 비접촉 근접 경보기가 완성돼요.',
      },
      {
        id: 'ch_s2_quiz',
        presetId: 's2_obstacle_alarm',
        kind: 'predict-quiz',
        tag: '예측',
        title: '적외선 장애물 센서 앞에 아무것도 없을 때 OUT 핀 값은?',
        question:
          'Active LOW 방식의 적외선 장애물 센서를 정상 연결했을 때, 센서 앞에 **아무 물체도 없는 평상시** `digitalRead(33)`은 어떤 값을 돌려줄까요?',
        choices: [
          'LOW (0) — 아무것도 없으니 0이 나온다',
          'HIGH (1) — 평상시엔 HIGH이고, 물체가 다가와 반사될 때 LOW(0)로 떨어진다',
          '0~4095 아날로그 숫자가 나온다',
          '전원이 자동으로 꺼진다',
        ],
        answerIndex: 1,
        hints: ['Active LOW는 "작동(감지)할 때 LOW가 된다"는 뜻이에요!'],
        explanation:
          '[[obstacle_sensor|적외선 장애물 센서]]는 `INPUT_PULLUP` 버튼처럼 평상시엔 `HIGH(1)`를 유지하다가, 물체가 다가와 적외선이 반사되면 `LOW(0)`로 떨어져요.',
        relatedTermId: 'obstacle_sensor',
      },
    ],
    metacogChecks: [
      { id: 'mc_s2_1', presetId: 's2_obstacle_alarm', statement: '나는 장애물 센서가 감지 시 LOW가 되는 Active LOW 원리를 설명할 수 있다.', relatedTermId: 'obstacle_sensor' },
      { id: 'mc_s2_2', presetId: 's2_obstacle_alarm', statement: '나는 액티브 버저가 digitalWrite HIGH만으로 소리가 난다는 걸 안다.', relatedTermId: 'active_buzzer' },
      { id: 'mc_s2_3', presetId: 's2_obstacle_alarm', statement: '나는 적외선 장애물 센서의 파란 트리머로 감지 거리를 조절할 수 있다는 걸 안다.', relatedTermId: 'obstacle_sensor' },
    ],
  },

  // ==========================================================================
  // S3. PIR 현관 자동 센서등 & 차임벨
  // ==========================================================================
  {
    presetId: 's3_pir_motion_light',
    challenges: [
      {
        id: 'ch_s3_code',
        presetId: 's3_pir_motion_light',
        kind: 'code-fill',
        tag: '복습',
        title: 'PIR 감지 + 패시브 버저 도-미-솔 차임벨 완성',
        goal: 'PIR의 HIGH 움직임 신호를 읽고 패시브 버저로 멜로디를 연주하는 핵심 함수 빈칸을 채워 보세요.',
        codeTemplate: `void playWelcomeChime() {
  for (int i = 0; i < 3; i++) {
    // 1) 패시브 버저에 지정 주파수(Hz) 음정을 내는 함수
    {{b1}}(BUZZER_PIN, CHIME_NOTES[i], 140);
    delay(170);
  }
  {{b2}}(BUZZER_PIN); // 소리 끄기
}

void loop() {
  // 2) PIR 센서는 사람이 움직이면 어떤 값을 내보낼까?
  bool motion = (digitalRead(PIR_PIN) == {{b3}});
}`,
        blanks: [
          { id: 'b1', expected: ['tone'], placeholder: '음정 함수', wrongHint: '패시브 버저로 원하는 주파수(Hz)의 음을 내는 함수는 tone이에요.' },
          { id: 'b2', expected: ['noTone'], placeholder: '소리 끄기', wrongHint: 'tone으로 낸 버저 소리를 깔끔히 멈추는 함수는 noTone이에요.' },
          { id: 'b3', expected: ['HIGH', '1'], placeholder: '감지 값', wrongHint: 'PIR 모션 센서는 움직임이 감지되면 HIGH(1)를 출력해요!' },
        ],
        hints: ['패시브 버저 멜로디는 tone / noTone, PIR 감지는 HIGH예요.'],
        explanation:
          '[[pir|PIR 센서]]는 움직임 시 `HIGH`를 출력하고, [[passive_buzzer|패시브 버저]]는 `tone(핀, 주파수, 시간)`으로 도-미-솔 멜로디를 연주할 수 있어요.',
      },
      {
        id: 'ch_s3_circuit',
        presetId: 's3_pir_motion_light',
        kind: 'circuit-fix',
        tag: '응용',
        title: '3D 회로 수리: 3V3에 잘못 꽂힌 PIR 전원 5V(VIN)로 옮기기',
        goal: 'PIR 모션 센서의 VCC 선이 3V3에 잘못 꽂혀 감도 부족 경고가 떴어요! PIR VCC 선을 5V가 나오는 VIN 핀으로 옮겨 수리해 보세요.',
        starterComponents: cloneComponents(cs3.components),
        starterWires: cs3.wires.map((w) =>
          w.id === 'w_pir_vin'
            ? { ...structuredClone(w), from: { kind: 'esp32' as const, pin: '3V3' as const }, label: 'PIR VCC → 3V3 (5V 필요!)' }
            : structuredClone(w)
        ),
        solutionComponents: cloneComponents(cs3.components),
        solutionWires: structuredClone(cs3.wires),
        verificationRule: { kind: 's3_pir_motion_light' },
        hints: [
          'PIR 센서 위쪽 다리(J12)에 연결된 빨간 전원 선을 클릭해 보세요.',
          '시작점을 3V3에서 ESP32 왼쪽 맨 아래 VIN(5V) 핀으로 옮기고 확정하면 통과돼요!',
        ],
        explanation:
          '[[pir|PIR 센서]]는 5V([[vin|VIN]]) 전원을 써야 안정적으로 작동하며, 출력(OUT)은 내부에서 3.3V로 낮춰 나와 D33에 안전해요.',
      },
      {
        id: 'ch_s3_quiz',
        presetId: 's3_pir_motion_light',
        kind: 'predict-quiz',
        tag: '예측',
        title: '패시브 버저에 digitalWrite(25, HIGH)만 주면 멜로디가 나올까?',
        question:
          '키트에 든 **패시브 버저**에 `tone()` 대신 `digitalWrite(25, HIGH);`만 계속 주면 어떻게 될까요?',
        choices: [
          '도-미-솔 멜로디가 자동으로 연주된다',
          '딱 한 번 "틱" 소리만 나거나 조용하다 — 패시브 버저는 빠르게 진동(tone)을 줘야 소리가 난다',
          '액티브 버저보다 2배 크게 삐- 소리가 난다',
          'ESP32 보드가 재부팅된다',
        ],
        answerIndex: 1,
        hints: ['패시브(수동) 버저는 안에 소리 발생 칩이 없는 작은 스피커예요!'],
        explanation:
          '[[passive_buzzer|패시브 버저]]는 스스로 떨리지 못해 ESP32가 `tone(핀, 주파수)`으로 전기 진동을 만들어 줘야 음높이가 있는 소리가 나요. 반대로 [[active_buzzer|액티브 버저]]는 `HIGH`만 줘도 한 음으로 삑 울려요.',
        relatedTermId: 'passive_buzzer',
      },
    ],
    metacogChecks: [
      { id: 'mc_s3_1', presetId: 's3_pir_motion_light', statement: '나는 액티브 버저(HIGH)와 패시브 버저(tone 멜로디)의 차이를 구별할 수 있다.', relatedTermId: 'passive_buzzer' },
      { id: 'mc_s3_2', presetId: 's3_pir_motion_light', statement: '나는 PIR 센서를 5V(VIN)에 꽂아도 OUT 신호는 3.3V라 안전하다는 걸 안다.', relatedTermId: 'pir' },
      { id: 'mc_s3_3', presetId: 's3_pir_motion_light', statement: '나는 장애물 센서(Active LOW)와 PIR 센서(Active HIGH)의 출력 차이를 설명할 수 있다.', relatedTermId: 'pir' },
    ],
  },

  // ==========================================================================
  // S4. DHT11 + OLED 실시간 온습도계
  // ==========================================================================
  {
    presetId: 's4_dht11_oled_monitor',
    challenges: [
      {
        id: 'ch_s4_code',
        presetId: 's4_dht11_oled_monitor',
        kind: 'code-fill',
        tag: '복습',
        title: 'DHT11 온습도 읽기 & I2C OLED 출력 완성',
        goal: 'DHT11에서 온도·습도를 읽고 I2C OLED 화면을 갱신하는 핵심 함수 빈칸을 채워 보세요.',
        codeTemplate: `void setup() {
  dht.begin();
  Wire.begin(21, 22);
  display.begin(SSD1306_SWITCHCAPVCC, {{b1}}); // OLED I2C 주소
}

void loop() {
  float tempC  = dht.{{b2}}();  // 온도 읽기
  float humPct = dht.{{b3}}();  // 습도 읽기
  display.printf("%.1fC %.0f%%", tempC, humPct);
  display.{{b4}}();             // 버퍼에 그린 내용을 실제 화면에 전송!
}`,
        blanks: [
          { id: 'b1', expected: ['0x3C', '0x3c'], placeholder: 'I2C 주소', wrongHint: '0.96인치 SSD1306 OLED의 기본 I2C 주소는 0x3C예요.' },
          { id: 'b2', expected: ['readTemperature'], placeholder: '온도 함수', wrongHint: '온도를 읽는 DHT 함수는 readTemperature예요.' },
          { id: 'b3', expected: ['readHumidity'], placeholder: '습도 함수', wrongHint: '습도를 읽는 DHT 함수는 readHumidity예요.' },
          { id: 'b4', expected: ['display'], placeholder: '화면 반영', wrongHint: '메모리에 그린 글자를 OLED에 실제 띄우려면 display.display()를 호출해요!' },
        ],
        hints: ['주소 0x3C, readTemperature, readHumidity, 그리고 마지막 display.display()!'],
        explanation:
          '[[oled|OLED]]는 메모리에 글자를 먼저 그린 뒤 `display.display()`를 호출하는 순간 [[i2c|I2C]]로 실제 화면에 한 번에 전송해요.',
      },
      {
        id: 'ch_s4_circuit',
        presetId: 's4_dht11_oled_monitor',
        kind: 'circuit-build',
        tag: '응용',
        title: '3D 회로 완성: OLED SDA(D21)와 DHT11 DATA(D32) 연결하기',
        goal: '전원 레일과 OLED SCL(D22)은 연결됐지만, OLED 데이터선(SDA→D21)과 DHT11 데이터선(DATA→D32)이 비어 있어요! 두 신호선을 완성해 3D OLED 온습도계를 켜 보세요.',
        starterComponents: cloneComponents(cs4.components),
        starterWires: withoutWires(cs4.wires, ['w_oled_sda', 'w_dht_data']),
        solutionComponents: cloneComponents(cs4.components),
        solutionWires: structuredClone(cs4.wires),
        verificationRule: { kind: 's4_dht11_oled_monitor' },
        hints: [
          'OLED의 SDA 다리(7번 줄, 예: A7) → ESP32 D21 핀을 파란 선으로 연결하세요.',
          'DHT11의 가운데 DATA 다리(12번 줄, 예: J12) → ESP32 D32 핀을 초록 선으로 연결하면 3D OLED에 온도가 바로 떠요!',
        ],
        explanation:
          '[[dht11|DHT11]] 데이터(`D32`)와 [[oled|OLED]] SDA(`D21`)가 연결되면 PC 모니터 없이도 실시간 온습도계가 동작해요.',
      },
      {
        id: 'ch_s4_quiz',
        presetId: 's4_dht11_oled_monitor',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'display.println()만 쓰고 display.display()를 빼먹으면?',
        question:
          'OLED 코드에서 `display.clearDisplay();`와 `display.println("24.0C");`까지 다 적었는데, 맨 마지막 **`display.display();` 한 줄을 깜빡**하면 OLED 화면은 어떻게 보일까요?',
        choices: [
          '글자가 정상적으로 출력된다',
          '화면이 검게 비어 있거나 이전 화면 그대로 바뀌지 않는다',
          '글자가 거꾸로 뒤집혀 나온다',
          'OLED가 5V로 과열된다',
        ],
        answerIndex: 1,
        hints: ['`println()`은 아직 ESP32 메모리(스케치북)에만 그려 둔 상태예요!'],
        explanation:
          'Adafruit SSD1306은 깜빡임을 없애기 위해 메모리 버퍼에 먼저 다 그린 뒤 `display.display()`를 부를 때만 실제 [[oled|OLED]] 화면으로 전송해요.',
        relatedTermId: 'oled',
      },
    ],
    metacogChecks: [
      { id: 'mc_s4_1', presetId: 's4_dht11_oled_monitor', statement: '나는 DHT11을 2초 이상 간격으로 읽어야 NaN 오류가 안 난다는 걸 안다.', relatedTermId: 'dht11' },
      { id: 'mc_s4_2', presetId: 's4_dht11_oled_monitor', statement: '나는 OLED의 display.display()가 메모리 내용을 실제 화면으로 보내는 명령임을 안다.', relatedTermId: 'oled' },
      { id: 'mc_s4_3', presetId: 's4_dht11_oled_monitor', statement: '나는 I2C 기본 핀이 SDA=D21, SCL=D22라는 걸 기억한다.', relatedTermId: 'i2c' },
    ],
  },

  // ==========================================================================
  // S5. 가변저항 RGB 무지개 무드등
  // ==========================================================================
  {
    presetId: 's5_rgb_mood_lamp',
    challenges: [
      {
        id: 'ch_s5_code',
        presetId: 's5_rgb_mood_lamp',
        kind: 'code-fill',
        tag: '복습',
        title: '3채널 PWM으로 RGB LED 색상 출력 완성',
        goal: 'R(D25)·G(D26)·B(D27) 세 핀에 PWM을 붙이고 가변저항 값을 0~359 색상환으로 바꾸는 빈칸을 채워 보세요.',
        codeTemplate: `void setup() {
  analogReadResolution(12);
  // 1) R, G, B 3채널에 5000Hz 8비트 PWM 설정
  {{b1}}(PIN_R, 5000, 8);
  ledcAttach(PIN_G, 5000, 8);
  ledcAttach(PIN_B, 5000, 8);
}

void loop() {
  int raw = analogRead(POT_PIN);
  // 2) 0~4095 숫자를 0~359도 색상환으로 변환
  int hue = {{b2}}(raw, 0, 4095, 0, 359);
  // 3) 빨강 채널 밝기 출력
  {{b3}}(PIN_R, 255);
}`,
        blanks: [
          { id: 'b1', expected: ['ledcAttach'], placeholder: 'PWM 설정', wrongHint: 'ESP32 3.x에서 PWM 핀을 설정하는 함수는 ledcAttach예요.' },
          { id: 'b2', expected: ['map'], placeholder: '범위 변환', wrongHint: '한 범위의 숫자를 다른 범위로 비례 변환하는 아두이노 함수는 map이에요.' },
          { id: 'b3', expected: ['ledcWrite'], placeholder: 'PWM 출력', wrongHint: 'PWM 밝기(0~255)를 내보내는 함수는 ledcWrite예요.' },
        ],
        hints: ['PWM 설정은 ledcAttach, 범위 비례 변환은 map, 출력은 ledcWrite예요!'],
        explanation:
          '[[rgb_led|RGB LED]]는 3개의 독립된 [[pwm|PWM]] 채널(`D25/D26/D27`)에 `ledcWrite`로 비율을 줘서 무지개 색상을 만들어요.',
      },
      {
        id: 'ch_s5_circuit',
        presetId: 's5_rgb_mood_lamp',
        kind: 'circuit-fix',
        tag: '응용',
        title: '3D 회로 수리: RGB 공통 GND와 가변저항 D34 복구하기',
        goal: '3개의 220Ω 저항과 R·G·B 신호선은 완벽한데, RGB LED의 가장 긴 공통 음극(-) 다리 GND 선과 가변저항 가운데 다리(D34) 선이 빠져 있어요! 두 선을 연결해 무지개 빛을 켜 보세요.',
        starterComponents: cloneComponents(cs5.components),
        starterWires: withoutWires(cs5.wires, ['w_rgb_com', 'w_pot_d34']),
        solutionComponents: cloneComponents(cs5.components),
        solutionWires: structuredClone(cs5.wires),
        verificationRule: { kind: 's5_rgb_mood_lamp' },
        hints: [
          'RGB LED의 공통(-) 다리(10번 줄, 예: A10) → 왼쪽 파란색 (-) 레일(L-10)로 검은 선을 연결하세요.',
          '가변저항 가운데 다리(12번 줄, 예: J12) → ESP32 D34 핀으로 노란/파란 선을 연결하면 무지개 색이 살아나요!',
        ],
        explanation:
          '4핀 [[rgb_led|RGB LED]]는 가장 긴 공통(-) 다리가 [[gnd|GND]]에 닿아야 R·G·B 세 LED의 전류가 모두 빠져나가며 빛이 섞여요.',
      },
      {
        id: 'ch_s5_quiz',
        presetId: 's5_rgb_mood_lamp',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'RGB LED에서 R과 G만 최대로 켜면 무슨 색이 나올까?',
        question:
          'RGB LED에 `setRgb(255, 255, 0)` (빨강 최대, 초록 최대, 파랑 꺼짐)을 보내면 빛의 삼원색 혼합으로 어떤 색깔이 보일까요?',
        choices: [
          '보라색(마젠타)',
          '노란색(옐로우)',
          '하늘색(시안)',
          '검은색(꺼짐)',
        ],
        answerIndex: 1,
        hints: ['물감이 아니라 "빛의 삼원색(가산 혼합)"이에요! 빨강 빛 + 초록 빛 = ?'],
        explanation:
          '[[rgb_led|RGB LED]]는 빛을 더하는 가산 혼합이라 빨강+초록 = **노랑**, 초록+파랑 = **시안**, 빨강+파랑 = **보라**, 세 개 다 켜면 **흰색**이 나와요!',
        relatedTermId: 'rgb_led',
      },
    ],
    metacogChecks: [
      { id: 'mc_s5_1', presetId: 's5_rgb_mood_lamp', statement: '나는 4핀 RGB LED에서 가장 긴 다리가 공통(-) GND이고 R·G·B마다 220Ω 저항이 필요한 이유를 안다.', relatedTermId: 'rgb_led' },
      { id: 'mc_s5_2', presetId: 's5_rgb_mood_lamp', statement: '나는 map() 함수로 가변저항 0~4095 값을 0~359 색상환으로 바꾸는 원리를 이해한다.', relatedTermId: 'potentiometer' },
      { id: 'mc_s5_3', presetId: 's5_rgb_mood_lamp', statement: '나는 R·G·B 3채널 PWM 비율을 섞어 노랑·시안·보라색을 만들 수 있다.', relatedTermId: 'pwm' },
    ],
  },

  // ==========================================================================
  // S6. 5V 2채널 릴레이 스마트 스위치
  // ==========================================================================
  {
    presetId: 's6_relay_smart_switch',
    challenges: [
      {
        id: 'ch_s6_code',
        presetId: 's6_relay_smart_switch',
        kind: 'code-fill',
        tag: '복습',
        title: 'Active LOW 2채널 릴레이 안전 초기화 & 제어 완성',
        goal: '부팅 시 오작동을 막기 위해 HIGH(꺼짐)로 먼저 초기화하고, Active LOW로 릴레이를 켜고 끄는 코드를 완성해 보세요.',
        codeTemplate: `void applyRelays() {
  // 1) Active LOW 릴레이: 켜짐(true) = LOW, 꺼짐(false) = HIGH
  digitalWrite(RELAY_IN1, ch1On ? {{b1}} : {{b2}});
}

void setup() {
  // 2) 부팅 순간 '딸깍' 오작동 방지를 위해 꺼짐(HIGH)부터 설정
  digitalWrite(RELAY_IN1, HIGH);
  pinMode(RELAY_IN1, {{b3}});
  pinMode(BUTTON_PIN, INPUT_PULLUP);
}`,
        blanks: [
          { id: 'b1', expected: ['LOW', '0'], placeholder: '릴레이 켜짐', wrongHint: 'Active LOW 릴레이는 LOW를 줄 때 딸깍 켜져요!' },
          { id: 'b2', expected: ['HIGH', '1'], placeholder: '릴레이 꺼짐', wrongHint: 'Active LOW 릴레이는 HIGH를 줄 때 꺼져요.' },
          { id: 'b3', expected: ['OUTPUT'], placeholder: '핀 모드', wrongHint: '릴레이로 제어 신호를 내보내므로 OUTPUT이에요.' },
        ],
        hints: ['Active LOW이므로 켜짐=LOW, 꺼짐=HIGH, 핀 모드는 OUTPUT이에요.'],
        explanation:
          '[[relay|2채널 릴레이 모듈]]은 대부분 `LOW`에서 켜지는 Active LOW라, `pinMode(..., OUTPUT)` 전에 `digitalWrite(..., HIGH)`를 먼저 해 두면 부팅 순간 덜컥 켜지는 걸 막아 줘요.',
      },
      {
        id: 'ch_s6_circuit',
        presetId: 's6_relay_smart_switch',
        kind: 'circuit-fix',
        tag: '응용',
        title: '3D 회로 수리: 3V3에 잘못 꽂힌 릴레이 전원 VIN(5V)로 옮기기',
        goal: '5V 2채널 릴레이 모듈의 VCC가 3V3에 잘못 꽂혀 전자석 코일 힘이 부족하다는 경고가 떴어요! 릴레이 VCC를 5V가 나오는 VIN 핀으로 옮겨 수리해 보세요.',
        starterComponents: cloneComponents(cs6.components),
        starterWires: cs6.wires.map((w) =>
          w.id === 'w_rel_vin'
            ? { ...structuredClone(w), from: { kind: 'esp32' as const, pin: '3V3' as const }, label: '릴레이 VCC → 3V3 (5V 필요!)' }
            : structuredClone(w)
        ),
        solutionComponents: cloneComponents(cs6.components),
        solutionWires: structuredClone(cs6.wires),
        verificationRule: { kind: 's6_relay_smart_switch' },
        hints: [
          '파란 릴레이 모듈의 VCC(8번 줄, J8)에 연결된 빨간 전원 선을 클릭해 보세요.',
          '시작점을 3V3에서 ESP32 왼쪽 맨 아래 VIN(5V) 핀으로 옮기고 확정하면 통과돼요!',
        ],
        explanation:
          '[[relay|5V 릴레이 모듈]]은 안쪽 전자석 코일을 당길 5V 힘이 필요하므로 PIR과 마찬가지로 반드시 [[vin|VIN(5V)]]에 연결해야 해요!',
      },
      {
        id: 'ch_s6_quiz',
        presetId: 's6_relay_smart_switch',
        kind: 'predict-quiz',
        tag: '예측',
        title: '키트 릴레이 모듈 실습 시 절대 해서는 안 되는 행동은?',
        question:
          '스타터 키트의 5V 2채널 릴레이 모듈로 초심자 실습을 할 때, 가장 중요하게 지켜야 할 안전 수칙은 무엇일까요?',
        choices: [
          '릴레이 VCC를 VIN(5V)에 연결하지 않는다',
          '초록 나사 단자에 집 콘센트(220V AC)나 가정용 가전제품을 절대 연결하지 않는다',
          '버튼을 INPUT_PULLUP으로 쓰지 않는다',
          '시리얼 모니터를 115200으로 열지 않는다',
        ],
        answerIndex: 1,
        hints: ['집 벽 콘센트의 220V 교류 전기는 감전·화재 위험이 매우 커요!'],
        explanation:
          '[[relay|릴레이]] 모듈의 노출된 기판 바닥과 나사 단자에 220V 가전을 연결하면 매우 위험해요! 초심자 실습에서는 220V 없이 릴레이의 "딸깍" 소리와 CH1/CH2 상태 LED만으로 안전하게 원리를 익혀요.',
        relatedTermId: 'relay',
      },
    ],
    metacogChecks: [
      { id: 'mc_s6_1', presetId: 's6_relay_smart_switch', statement: '나는 릴레이가 작은 전기 신호로 전자석 스위치를 딸깍 여닫는 부품임을 설명할 수 있다.', relatedTermId: 'relay' },
      { id: 'mc_s6_2', presetId: 's6_relay_smart_switch', statement: '나는 5V 릴레이 모듈의 VCC를 VIN(5V)에 꽂아야 하는 이유를 안다.', relatedTermId: 'vin' },
      { id: 'mc_s6_3', presetId: 's6_relay_smart_switch', statement: '나는 키트 릴레이에 220V 가전을 절대 연결하지 않아야 한다는 안전 수칙을 안다.', relatedTermId: 'relay' },
    ],
  },

  // ==========================================================================
  // 09. Wi-Fi + LFM3 LED 제어 (DeskMind Stage 1)
  // ==========================================================================
  {
    presetId: '09_ai_wifi_led',
    challenges: [
      {
        id: 'ch_09_code',
        presetId: '09_ai_wifi_led',
        kind: 'code-fill',
        tag: '복습',
        title: 'Wi-Fi 연결 후 LFM3 HTTP JSON 응답으로 LED 제어',
        goal: 'Wi-Fi를 연결하고 로컬 서버에 POST 요청을 보내 받은 pwm_duty를 LED에 적용하는 빈칸을 채워 보세요.',
        codeTemplate: `// 1) 공유기 이름과 비밀번호로 Wi-Fi 접속 시작
{{b1}}(WIFI_SSID, WIFI_PASS);

// 2) JSON 본문을 담아 PC 서버(deskmind_server.py)로 POST 전송
int code = http.{{b2}}(payload);
if (code == 200) {
  String resp = http.getString();
  int duty = extractJsonInt(resp, "pwm_duty", 0);
  // 3) AI가 정해 준 밝기(0~255)를 D26에 반영
  {{b3}}(LED_PIN, duty);
}`,
        blanks: [
          { id: 'b1', expected: ['WiFi.begin'], placeholder: 'Wi-Fi 시작', wrongHint: 'ESP32에서 Wi-Fi 접속을 시작하는 함수는 WiFi.begin이에요.' },
          { id: 'b2', expected: ['POST'], placeholder: 'HTTP 메서드', wrongHint: 'JSON 데이터를 서버로 실어 보낼 때는 http.POST()를 써요.' },
          { id: 'b3', expected: ['ledcWrite'], placeholder: 'PWM 출력', wrongHint: '0~255 밝기를 LED 핀에 쓰는 함수는 ledcWrite예요.' },
        ],
        hints: ['WiFi.begin, http.POST, ledcWrite 3가지가 핵심 흐름이에요!'],
        explanation:
          'ESP32는 [[wifi_http|Wi-Fi HTTP POST]]로 센서/버튼 이벤트를 PC로 보내고, 로컬 LFM3가 준 숫자(`pwm_duty`)를 `ledcWrite`로 실행해요.',
      },
      {
        id: 'ch_09_circuit',
        presetId: '09_ai_wifi_led',
        kind: 'circuit-fix',
        tag: '복습',
        title: '3D 회로 수리: LFM3가 켤 LED 출력선(D26) 연결하기',
        goal: '버튼(D27)은 연결되어 있는데, LFM3의 PWM 명령을 받을 LED 긴 다리(+)가 D26과 끊어져 있어요! 빠진 출력 선 1개를 연결해 보세요.',
        starterComponents: cloneComponents(c09.components),
        starterWires: withoutWires(c09.wires, ['w_d26_led']),
        solutionComponents: cloneComponents(c09.components),
        solutionWires: structuredClone(c09.wires),
        verificationRule: { kind: 'ai_wifi_led' },
        hints: [
          '빨간 LED의 긴 다리(+)는 9번 가로줄(D9)에 꽂혀 있어요.',
          'ESP32 D26 핀에서 브레드보드 9번 줄(예: A9)로 주황 점퍼선을 연결해 보세요!',
        ],
        explanation:
          '로컬 AI가 아무리 똑똑한 `pwm_duty` 숫자를 내려줘도, `D26`에서 LED(+)로 가는 물리적 전선이 이어져 있어야 빛으로 나타나요.',
      },
      {
        id: 'ch_09_quiz',
        presetId: '09_ai_wifi_led',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'AI에게 긴 한국어 설명 대신 JSON Tool Call을 시키는 이유는?',
        question:
          'DeskMind 서버가 LFM3 모델에게 "방이 좀 어두우니 불을 켜는 게 좋겠어요" 같은 문장 대신 `{"tool":"set_led_pwm","args":{"pwm":200}}` JSON만 출력하게 하는 가장 큰 이유는 무엇일까요?',
        choices: [
          'ESP32가 한국어 글자를 출력하면 고장 나기 때문에',
          'ESP32가 숫자(200)와 명령을 오차 없이 바로 꺼내 하드웨어 핀에 적용하기 위해',
          'JSON을 쓰면 Wi-Fi 비밀번호가 필요 없어서',
          'LLM이 한국어를 전혀 못 알아들어서',
        ],
        answerIndex: 1,
        hints: ['ESP32의 `ledcWrite(26, duty)`는 문장이 아니라 정확한 정수 `0~255`를 요구해요!'],
        explanation:
          '[[tool_calling|Tool Calling]]은 AI의 판단을 기계가 즉시 실행할 수 있는 구조화된 JSON 명령으로 바꾸는 다리예요. 덕분에 피지컬 AI가 실수 없이 LED와 버저를 제어할 수 있어요.',
        relatedTermId: 'tool_calling',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_09_1',
        presetId: '09_ai_wifi_led',
        statement: '나는 ESP32가 Wi-Fi HTTP POST로 PC 로컬 LLM 서버와 통신하는 흐름을 설명할 수 있다.',
        relatedTermId: 'wifi_http',
      },
      {
        id: 'mc_09_2',
        presetId: '09_ai_wifi_led',
        statement: '나는 AI 응답을 JSON Tool Call로 받는 이유를 내 말로 설명할 수 있다.',
        relatedTermId: 'tool_calling',
      },
      {
        id: 'mc_09_3',
        presetId: '09_ai_wifi_led',
        statement: '나는 06번 버튼+LED 배선 그대로 코드만 바꿔 Wi-Fi AI 제어를 붙일 수 있다는 걸 안다.',
        relatedTermId: 'pwm',
      },
    ],
  },

  // ==========================================================================
  // 10. 3종 센서 + Tev1 라우터 (DeskMind Stage 2)
  // ==========================================================================
  {
    presetId: '10_ai_sensor_router',
    challenges: [
      {
        id: 'ch_10_code',
        presetId: '10_ai_sensor_router',
        kind: 'code-fill',
        tag: '복습',
        title: '광센서·DHT11·PIR 3종 센서 읽기 완성',
        goal: '3가지 센서(아날로그 광센서, DHT11 온도, 디지털 PIR 움직임)를 각각의 올바른 함수로 읽어 보세요.',
        codeTemplate: `// 1) 광센서(D34)에서 0~4095 아날로그 밝기 읽기
int lightRaw = {{b1}}(LDR_PIN);
// 2) DHT11에서 섭씨 온도 읽기
float tempC  = dht.{{b2}}();
// 3) PIR 센서(D33)에서 움직임(HIGH/LOW) 읽기
bool motion  = ({{b3}}(PIR_PIN) == HIGH);`,
        blanks: [
          { id: 'b1', expected: ['analogRead'], placeholder: '아날로그 읽기', wrongHint: '광센서(LDR)의 연속 밝기 값은 analogRead로 읽어요.' },
          { id: 'b2', expected: ['readTemperature'], placeholder: '온도 읽기', wrongHint: 'Adafruit DHT 라이브러리에서 온도를 읽는 함수는 readTemperature예요.' },
          { id: 'b3', expected: ['digitalRead'], placeholder: '디지털 읽기', wrongHint: 'PIR 센서의 HIGH/LOW 움직임 신호는 digitalRead로 읽어요.' },
        ],
        hints: ['연속 밝기는 analogRead, 온도는 readTemperature, 유/무(HIGH/LOW)는 digitalRead예요.'],
        explanation:
          '[[ldr|광센서]](아날로그), [[dht11|DHT11]](디지털 통신), [[pir|PIR]](HIGH/LOW) 3종 감각이 모이면 AI가 책상 상황을 입체적으로 이해할 수 있어요.',
      },
      {
        id: 'ch_10_circuit',
        presetId: '10_ai_sensor_router',
        kind: 'circuit-fix',
        tag: '응용',
        title: '3D 회로 수리: 3V3에 잘못 꽂힌 PIR 센서 5V(VIN)로 옮기기',
        goal: 'PIR 인체감지 센서의 VCC 선이 실수로 3V3에 꽂혀 경고가 떴어요! PIR VCC 선을 5V가 나오는 VIN 핀으로 올바르게 옮겨 보세요.',
        starterComponents: cloneComponents(c10.components),
        starterWires: c10.wires.map((w) =>
          w.id === 'w_pir_vin'
            ? {
                ...structuredClone(w),
                from: { kind: 'esp32' as const, pin: '3V3' as const },
                label: 'PIR VCC → 3V3 (전압 부족!)',
              }
            : structuredClone(w)
        ),
        solutionComponents: cloneComponents(c10.components),
        solutionWires: structuredClone(c10.wires),
        verificationRule: { kind: 'ai_sensor_router' },
        hints: [
          'PIR 센서(브레드보드 오른쪽 아래 23번 줄)로 연결된 주황색 전원 선을 클릭해 보세요.',
          '시작점을 3V3에서 ESP32 왼쪽 맨 아래 VIN(5V) 핀으로 옮기고 확정하면 경고가 사라지고 통과돼요!',
        ],
        explanation:
          '[[pir|PIR 센서(HC-SR501)]]는 내부 레귤레이터 때문에 [[vin|VIN(5V)]] 전원이 필요해요. 반대로 출력(OUT) 신호는 3.3V로 낮춰 나와 D33에 바로 연결해도 안전해요!',
      },
      {
        id: 'ch_10_quiz',
        presetId: '10_ai_sensor_router',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'Tev1의 확신도가 60%로 애매할 때 75% 안전 게이트의 행동은?',
        question:
          '방 밝기가 어중간해서 초고속 라우터 **Tev1(0.8B)**의 최고 선택지 확신도가 **60%**로 나왔을 때, **75% 안전 게이트**는 어떻게 동작할까요?',
        choices: [
          '가장 높은 확률인 60% 선택지로 LED를 즉시 켜 버린다',
          '확신도가 75% 미만이므로 LFM3 실행을 잠시 보류(대기)해 오작동을 막는다',
          '무조건 최대 밝기 255로 켠다',
          '센서 전원을 꺼 버린다',
        ],
        answerIndex: 1,
        hints: ['애매한 조명에서 AI가 켜졌다 꺼졌다를 반복하지 않도록 세워 둔 문지기가 안전 게이트예요.'],
        explanation:
          '피지컬 AI는 화면 글자가 아니라 실제 불빛과 소리를 바꾸기 때문에, 애매할 때(<75%) 행동을 보류하는 **안전 게이트**가 오작동과 깜빡임을 막아 줘요.',
        relatedTermId: 'tool_calling',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_10_1',
        presetId: '10_ai_sensor_router',
        statement: '나는 PIR 센서는 5V(VIN)에, 광센서와 DHT11은 3.3V(3V3)에 연결해야 하는 차이를 안다.',
        relatedTermId: 'pir',
      },
      {
        id: 'mc_10_2',
        presetId: '10_ai_sensor_router',
        statement: '나는 광센서를 Wi-Fi와 충돌하지 않는 D34(ADC1)에 꽂는 이유를 설명할 수 있다.',
        relatedTermId: 'ldr',
      },
      {
        id: 'mc_10_3',
        presetId: '10_ai_sensor_router',
        statement: '나는 DHT11 온습도 센서를 너무 자주 읽지 않고 2초 간격으로 읽는 이유를 안다.',
        relatedTermId: 'dht11',
      },
    ],
  },

  // ==========================================================================
  // 11. OLED + 버저 · LFM3 장기기억 (DeskMind Stage 3)
  // ==========================================================================
  {
    presetId: '11_ai_memory_oled',
    challenges: [
      {
        id: 'ch_11_code',
        presetId: '11_ai_memory_oled',
        kind: 'code-fill',
        tag: '복습',
        title: 'I2C OLED 초기화 & 피에조 버저 알림음 완성',
        goal: 'D21(SDA)/D22(SCL)로 I2C OLED를 켜고, 고온 알림 시 버저를 울리는 코드를 완성해 보세요.',
        codeTemplate: `void setup() {
  // 1) I2C 통신 시작 (SDA=21, SCL=22)
  {{b1}}(21, 22);
  // 2) 0.96인치 OLED 기본 I2C 주소(0x3C)로 화면 켜기
  display.begin(SSD1306_SWITCHCAPVCC, {{b2}});
}

void alertBeep(int buzMs) {
  // 3) 피에조 버저(BUZZER_PIN)로 1800Hz 알림음 울리기
  if (buzMs > 0) {{b3}}(BUZZER_PIN, 1800, buzMs);
}`,
        blanks: [
          { id: 'b1', expected: ['Wire.begin'], placeholder: 'I2C 시작', wrongHint: 'I2C 통신을 시작하는 Wire 라이브러리 함수는 Wire.begin이에요.' },
          { id: 'b2', expected: ['0x3C', '0x3c'], placeholder: 'I2C 주소', wrongHint: '0.96인치 SSD1306 OLED의 대표 I2C 주소는 0x3C예요.' },
          { id: 'b3', expected: ['tone'], placeholder: '버저 함수', wrongHint: '지정한 주파수(Hz)로 버저 소리를 내는 함수는 tone이에요.' },
        ],
        hints: ['I2C 시작은 Wire.begin(21, 22), OLED 주소는 0x3C, 버저 소리는 tone()이에요.'],
        explanation:
          '[[i2c|I2C]] 통신은 `Wire.begin(21, 22)`와 주소(`0x3C`)만으로 [[oled|OLED 화면]]에 표정과 글자를 보내고, `tone()`으로 [[buzzer|버저]] 소리를 울려요.',
      },
      {
        id: 'ch_11_circuit',
        presetId: '11_ai_memory_oled',
        kind: 'circuit-build',
        tag: '응용',
        title: '3D 회로 완성: OLED I2C(D21/D22)와 버저(D25) 연결하기',
        goal: 'OLED 전원과 3종 센서는 연결됐지만, OLED I2C 2선(SCL→D22, SDA→D21)과 버저(+)→D25 선이 비어 있어요! 3가닥 선을 마저 연결해 OLED 화면과 버저를 깨워 보세요.',
        starterComponents: cloneComponents(c11.components),
        starterWires: withoutWires(c11.wires, ['w_oled_scl', 'w_oled_sda', 'w_buz_pos']),
        solutionComponents: cloneComponents(c11.components),
        solutionWires: structuredClone(c11.wires),
        verificationRule: { kind: 'ai_memory_oled' },
        hints: [
          'OLED의 SCL(4번 줄, 예: A4) → ESP32 D22, SDA(5번 줄, 예: A5) → ESP32 D21로 연결하세요.',
          '피에조 버저의 (+) 다리(24번 줄, 예: A24) → ESP32 D25로 연결하면 완료!',
        ],
        explanation:
          'I2C의 `SCL(시계)=D22`, `SDA(데이터)=D21`과 버저 `D25`가 이어지면 3D 화면 속 OLED가 즉시 켜지고 고온 시 버저 음파 링이 울려요!',
      },
      {
        id: 'ch_11_quiz',
        presetId: '11_ai_memory_oled',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'OLED와 PIR의 전원은 왜 다를까?',
        question:
          '11번 회로에서 `PIR`은 `VIN(5V)`에 꽂는데, `0.96" I2C OLED`는 왜 반드시 `3V3(3.3V)`에 꽂아야 할까요?',
        choices: [
          'OLED는 3.3V를 쓰면 글자가 파란색으로 바뀌기 때문에',
          'OLED I2C 통신선(SDA/SCL)이 전원 전압에 맞춰지므로, ESP32(3.3V)와 안전하게 전압을 맞추기 위해',
          'VIN 핀은 전기가 나오지 않아서',
          'OLED는 전원이 없어도 I2C 선만으로 켜져서',
        ],
        answerIndex: 1,
        hints: ['ESP32의 모든 GPIO(D21, D22 포함) 신호 높이는 3.3V예요!'],
        explanation:
          '[[oled|OLED]]의 I2C 선(SDA/SCL)은 VCC 전압으로 풀업되어 통신하므로, ESP32와 같은 [[vcc_3v3|3V3]]에 연결해야 D21/D22 핀이 과전압 없이 안전해요.',
        relatedTermId: 'oled',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_11_1',
        presetId: '11_ai_memory_oled',
        statement: '나는 I2C가 SCL(D22)과 SDA(D21) 선 2개만으로 화면에 글자를 보내는 방식이라는 걸 안다.',
        relatedTermId: 'i2c',
      },
      {
        id: 'mc_11_2',
        presetId: '11_ai_memory_oled',
        statement: '나는 OLED에 3.3V(3V3)를 연결하고 주소 0x3C로 초기화한다는 걸 기억한다.',
        relatedTermId: 'oled',
      },
      {
        id: 'mc_11_3',
        presetId: '11_ai_memory_oled',
        statement: '나는 피에조 버저의 (+)를 D25에, (-)를 GND에 연결해 알림음을 낼 수 있다.',
        relatedTermId: 'buzzer',
      },
    ],
  },

  // ==========================================================================
  // 12. Gemma 4 멀티모달 비전 (DeskMind Stage 4)
  // ==========================================================================
  {
    presetId: '12_ai_multimodal_gemma',
    challenges: [
      {
        id: 'ch_12_code',
        presetId: '12_ai_multimodal_gemma',
        kind: 'code-fill',
        tag: '복습',
        title: '버튼 짧게(LFM3) vs 1.5초 길게(Gemma 4) 구분 코드 완성',
        goal: '버튼을 누른 시간(millis 차이)을 재서 1.5초 이상이면 "long", 짧으면 "short"를 서버로 보내게 완성해 보세요.',
        codeTemplate: `if (pressed && !wasPressed) {
  // 1) 버튼을 누르기 시작한 현재 시각(ms) 저장
  pressedAt = {{b1}};
} else if (!pressed && wasPressed) {
  unsigned long heldMs = millis() - pressedAt;
  // 2) 1.5초(1500ms) 이상 길게 눌렀으면 Gemma 4 호출!
  if (heldMs >= {{b2}}) {
    sendButtonEvent({{b3}});
  } else if (heldMs >= 40) {
    // 3) 짧게 눌렀으면 빠른 LFM3 호출!
    sendButtonEvent({{b4}});
  }
}`,
        blanks: [
          { id: 'b1', expected: ['millis()'], placeholder: '현재 시각 함수', wrongHint: '부팅 후 경과 밀리초를 돌려주는 함수는 millis()예요.' },
          { id: 'b2', expected: ['1500'], placeholder: '1.5초=?', wrongHint: '1.5초는 1500밀리초예요.' },
          { id: 'b3', expected: ['"long"', "'long'"], placeholder: '길게 이벤트', wrongHint: '서버에 보내는 길게 누름 이벤트 문자열은 "long"이에요.' },
          { id: 'b4', expected: ['"short"', "'short'"], placeholder: '짧게 이벤트', wrongHint: '서버에 보내는 짧게 누름 이벤트 문자열은 "short"예요.' },
        ],
        hints: ['현재 시각은 millis(), 1.5초는 1500, 문자열은 "long"과 "short"예요.'],
        explanation:
          '`millis()`로 누른 시작 시각과 뗀 시각의 차이를 재면 버튼 딱 1개로도 빠른 두뇌(`LFM3`)와 비전 두뇌(`Gemma 4`)를 깔끔히 나눠 부를 수 있어요!',
      },
      {
        id: 'ch_12_circuit',
        presetId: '12_ai_multimodal_gemma',
        kind: 'circuit-fix',
        tag: '복습',
        title: '3D 회로 수리: 버튼 GND와 버저 D25 복구하기',
        goal: 'OLED와 LED는 잘 연결됐는데, 비전을 부를 버튼의 GND 선과 졸음 알림을 울릴 버저 D25 선이 빠져 있어요! 두 선을 복구해 보세요.',
        starterComponents: cloneComponents(c12.components),
        starterWires: withoutWires(c12.wires, ['w_btn_gnd', 'w_buz_pos']),
        solutionComponents: cloneComponents(c12.components),
        solutionWires: structuredClone(c12.wires),
        verificationRule: { kind: 'ai_multimodal_gemma' },
        hints: [
          '버튼 대각선 아래쪽(21번 줄, 예: H21) → 파란색 (-) 레일(L-21)로 검은 선을 연결하세요.',
          '피에조 버저(+) (24번 줄, 예: A24) → ESP32 D25로 초록 선을 연결하세요.',
        ],
        explanation:
          '버튼(`D27↔GND`)이 살아야 짧게/길게 이벤트를 감지할 수 있고, 버저(`D25↔GND`)가 살아야 Gemma 4의 기지개 알림이 소리로 전해져요.',
      },
      {
        id: 'ch_12_quiz',
        presetId: '12_ai_multimodal_gemma',
        kind: 'predict-quiz',
        tag: '예측',
        title: '왜 Gemma 4 웹캠 분석을 2초마다 계속 돌리지 않을까?',
        question:
          'DeskMind에서 이미지까지 보는 **Gemma 4 E2B**를 매 2초마다 계속 실행하지 않고, 사용자가 **버튼을 길게 눌렀을 때만** 호출하는 이유는 무엇일까요?',
        choices: [
          'Gemma 4는 하루에 딱 1번만 실행할 수 있어서',
          '비전 모델은 무겁고 느리며(수백 ms+) 사생활 보호도 중요하므로, 꼭 필요할 때만 깨워야 효율적이어서',
          'ESP32 버튼이 없으면 웹캠이 꺼져서',
          'Gemma 4는 JSON을 만들지 못해서',
        ],
        answerIndex: 1,
        hints: ['0.8B 초고속 라우터(Tev1)와 멀티모달 비전 모델(Gemma 4)의 속도와 역할 차이를 생각해 보세요!'],
        explanation:
          '평소엔 가벼운 센서+초고속 모델(`Tev1`/`LFM3`)이 0.1~0.2초 만에 반응하고, 카메라가 필요한 순간에만 사용자가 버튼으로 `Gemma 4`를 깨우는 것이 실전 피지컬 AI의 모범 설계예요.',
        relatedTermId: 'tool_calling',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_12_1',
        presetId: '12_ai_multimodal_gemma',
        statement: '나는 millis()를 이용해 버튼 짧게 누름과 길게 누름을 구분하는 원리를 안다.',
        relatedTermId: 'tact_switch',
      },
      {
        id: 'mc_12_2',
        presetId: '12_ai_multimodal_gemma',
        statement: '나는 Gemma 4 같은 멀티모달 비전 모델을 상시 실행하지 않고 필요할 때만 부르는 이유를 설명할 수 있다.',
        relatedTermId: 'tool_calling',
      },
      {
        id: 'mc_12_3',
        presetId: '12_ai_multimodal_gemma',
        statement: '나는 웹캠 비전 결과가 OLED 표정·LED 밝기·버저 알림으로 이어지는 흐름을 이해한다.',
        relatedTermId: 'oled',
      },
    ],
  },

  // ==========================================================================
  // 13. DeskMind 최종 완성 (3-두뇌 풀셋)
  // ==========================================================================
  {
    presetId: '13_ai_deskmind_full',
    challenges: [
      {
        id: 'ch_13_code',
        presetId: '13_ai_deskmind_full',
        kind: 'code-fill',
        tag: '응용',
        title: '최종 3-두뇌 풀 파이프라인 루프 완성하기',
        goal: '버튼 짧게/길게 호출과 3초마다 센서 자동 동기화를 함께 돌리는 완성 코드를 채워 보세요.',
        codeTemplate: `void setup() {
  pinMode(BUTTON_PIN, {{b1}}); // 내부 풀업 버튼
  pinMode(PIR_PIN, INPUT);
  Wire.begin(21, 22);
}

void loop() {
  if (!pressed && wasPressed) {
    unsigned long heldMs = millis() - pressedAt;
    if (heldMs >= {{b2}}) {{b3}}("long");       // 1.5초 이상 → Gemma 4
    else if (heldMs >= 40) syncWithDeskMind("short");
  }
  // 3초(3000ms)마다 자동으로 Tev1 → LFM3 센서 동기화
  if (millis() - lastPoll >= {{b4}}) {
    lastPoll = millis();
    syncWithDeskMind("none");
  }
}`,
        blanks: [
          { id: 'b1', expected: ['INPUT_PULLUP'], placeholder: '버튼 모드', wrongHint: 'D27↔GND 버튼은 INPUT_PULLUP으로 설정해요.' },
          { id: 'b2', expected: ['1500'], placeholder: '1.5초=?', wrongHint: '1.5초는 1500밀리초예요.' },
          { id: 'b3', expected: ['syncWithDeskMind'], placeholder: '동기화 함수', wrongHint: '센서와 버튼 이벤트를 서버로 보내는 함수는 syncWithDeskMind예요.' },
          { id: 'b4', expected: ['3000'], placeholder: '3초=?', wrongHint: '3초는 3000밀리초예요.' },
        ],
        hints: ['INPUT_PULLUP, 1500, syncWithDeskMind, 3000 순서로 들어가요!'],
        explanation:
          '`millis()` 비동기 타이머를 쓰면 `delay(3000)`으로 멈추지 않아서, 3초 자동 센서 폴링 중에도 버튼 입력을 놓치지 않고 즉시 반응해요!',
      },
      {
        id: 'ch_13_circuit',
        presetId: '13_ai_deskmind_full',
        kind: 'circuit-fix',
        tag: '응용',
        title: '최종 미션: DeskMind 7종 보드의 숨은 고장 3곳 수리하기!',
        goal: '완성형 보드에서 3곳이 고장 났어요: (1) PIR 전원이 3V3에 잘못 꽂힘, (2) OLED SDA 선 빠짐, (3) 버튼 GND 선 빠짐. 3곳을 모두 고쳐 3-두뇌 풀 파이프라인을 살려 보세요!',
        starterComponents: cloneComponents(c13.components),
        starterWires: withoutWires(c13.wires, ['w_oled_sda', 'w_btn_gnd']).map((w) =>
          w.id === 'w_pir_vin'
            ? {
                ...structuredClone(w),
                from: { kind: 'esp32' as const, pin: '3V3' as const },
                label: 'PIR VCC → 3V3 (고장 1: 5V VIN 필요!)',
              }
            : structuredClone(w)
        ),
        solutionComponents: cloneComponents(c13.components),
        solutionWires: structuredClone(c13.wires),
        verificationRule: { kind: 'ai_deskmind_full' },
        hints: [
          '고장 1: PIR 전원선(J23 연결선)의 시작점을 3V3 → VIN(5V)으로 옮기세요.',
          '고장 2: OLED SDA(5번 줄, 예: A5) → ESP32 D21로 파란 선을 추가하세요.',
          '고장 3: 버튼 대각선 아래쪽(21번 줄, 예: H21) → 오른쪽 파란 (-) 레일(R-21) 또는 GND로 검은 선을 추가하세요.',
        ],
        explanation:
          '축하해요! 3.3V/5V 전원 구분([[vin|VIN]]), [[i2c|I2C]](`D21/D22`), [[input_pullup|INPUT_PULLUP]] 버튼 GND까지 실전 하드웨어 디버깅 3대 핵심을 모두 스스로 해결했어요!',
      },
      {
        id: 'ch_13_quiz',
        presetId: '13_ai_deskmind_full',
        kind: 'predict-quiz',
        tag: '예측',
        title: 'Wi-Fi를 켠 완성형 보드에서 광센서를 D34에 꽂는 결정적 이유는?',
        question:
          'DeskMind 완성형(13번)에서 Wi-Fi로 로컬 AI 서버와 통신하면서 광센서(아날로그)를 읽을 때, `D25`나 `D26` 대신 `D34`에 꽂아야 하는 진짜 이유는 무엇일까요?',
        choices: [
          'D34가 5V를 출력하기 때문에',
          'Wi-Fi를 켜면 ADC2 핀(D25·D26 등)은 아날로그 읽기가 막히고, ADC1 핀(D32~D39)만 정상 동작하기 때문에',
          'D34에 내장 파란 LED가 붙어 있어서',
          'D25와 D26은 디지털 입력만 가능해서',
        ],
        answerIndex: 1,
        hints: ['ESP32의 ADC1과 ADC2 하드웨어 제약을 떠올려 보세요!'],
        explanation:
          'ESP32는 Wi-Fi 드라이버가 내부 [[adc|ADC2]] 회로를 점유해 버려요. 그래서 Wi-Fi 피지컬 AI 프로젝트에서는 광센서·가변저항 같은 아날로그 센서를 반드시 **ADC1 핀(`D32~D39`)**에 배치해야 해요!',
        relatedTermId: 'adc',
      },
    ],
    metacogChecks: [
      {
        id: 'mc_13_1',
        presetId: '13_ai_deskmind_full',
        statement: '나는 Wi-Fi를 켜는 프로젝트에서 아날로그 센서를 ADC1(D32~D39)에 배치해야 하는 이유를 안다.',
        relatedTermId: 'adc',
      },
      {
        id: 'mc_13_2',
        presetId: '13_ai_deskmind_full',
        statement: '나는 Tev1(분류·게이트) → LFM3(도구 호출) → Gemma 4(비전) 3-두뇌 역할 분담을 설명할 수 있다.',
        relatedTermId: 'tool_calling',
      },
      {
        id: 'mc_13_3',
        presetId: '13_ai_deskmind_full',
        statement: '나는 7종 부품을 한 보드에 올릴 때 3.3V/5V 전원과 I2C·ADC1 핀 충돌을 피해 설계할 수 있다.',
        relatedTermId: 'pir',
      },
    ],
  },
];

function applyChallengeEn(ch: ChallengeItem): ChallengeItem {
  const ov = EN_CHALLENGES[ch.id];
  if (!ov) return ch;
  if (ch.kind === 'code-fill') {
    return {
      ...ch,
      title: ov.title,
      goal: ov.goal ?? ch.goal,
      codeTemplate: ov.codeTemplate ?? ch.codeTemplate,
      blanks: ch.blanks.map((b) => {
        const bov = ov.blanks?.[b.id];
        if (!bov) return b;
        return {
          ...b,
          placeholder: bov.placeholder ?? b.placeholder,
          wrongHint: bov.wrongHint,
        };
      }),
      hints: ov.hints,
      explanation: ov.explanation,
    };
  }
  if (ch.kind === 'predict-quiz') {
    return {
      ...ch,
      title: ov.title,
      question: ov.question ?? ch.question,
      choices: ov.choices ?? ch.choices,
      hints: ov.hints,
      explanation: ov.explanation,
    };
  }
  return {
    ...ch,
    title: ov.title,
    goal: ov.goal ?? ch.goal,
    starterWires: ov.starterWireLabels
      ? ch.starterWires.map((w) =>
          ov.starterWireLabels?.[w.id] ? { ...w, label: ov.starterWireLabels[w.id] } : w
        )
      : ch.starterWires,
    hints: ov.hints,
    explanation: ov.explanation,
  };
}

export const LESSON_CHALLENGE_PACKS: LessonChallengePack[] = isEn()
  ? RAW_LESSON_CHALLENGE_PACKS.map((pack) => ({
      ...pack,
      challenges: pack.challenges.map(applyChallengeEn),
      metacogChecks: pack.metacogChecks.map((mc) => ({
        ...mc,
        statement: EN_SELF_CHECKS[mc.id] ?? mc.statement,
      })),
    }))
  : RAW_LESSON_CHALLENGE_PACKS;

export const CHALLENGE_PACK_MAP: Record<string, LessonChallengePack> = Object.fromEntries(
  LESSON_CHALLENGE_PACKS.map((pack) => [pack.presetId, pack])
);

export function getChallengePack(presetId: string): LessonChallengePack | undefined {
  return CHALLENGE_PACK_MAP[presetId];
}

export function getChallengeById(challengeId: string): ChallengeItem | undefined {
  for (const pack of LESSON_CHALLENGE_PACKS) {
    const found = pack.challenges.find((ch) => ch.id === challengeId);
    if (found) return found;
  }
  return undefined;
}
