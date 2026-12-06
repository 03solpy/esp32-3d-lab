import type {
  Esp32PartId,
  Esp32PartInfo,
  Esp32PinId,
  Esp32PinInfo,
  PinSafetyTier,
} from '../types/circuit';
import { isEn } from '../i18n/lang';
import {
  EN_ESP32_PART_GUIDES,
  EN_ESP32_PIN_GUIDES,
  EN_PIN_TIER_META,
} from '../i18n/enGuides';

const PIN_TIER_META_KO: Record<
  PinSafetyTier,
  { label: string; shortDesc: string; colorVar: string }
> = {
  safe: {
    label: '안심 추천',
    shortDesc: '입출력 모두 믿고 써도 되는 무난한 핀',
    colorVar: '--g-safe',
  },
  input_only: {
    label: '듣기 전용',
    shortDesc: '센서 읽기만 되고 출력은 안 되는 핀 (D34·D35·VN·VP)',
    colorVar: '--g-input',
  },
  caution: {
    label: '부팅 주의',
    shortDesc: '켤 때나 업로드할 때 조건을 살펴야 하는 핀',
    colorVar: '--g-caution',
  },
  power: {
    label: '전원 출력',
    shortDesc: '부품에 3.3V 또는 5V 전기를 공급하는 핀',
    colorVar: '--g-power',
  },
  gnd: {
    label: '접지 (GND)',
    shortDesc: '모든 부품의 (-)가 모여 돌아가는 0V 바닥',
    colorVar: '--g-gnd',
  },
  ctrl: {
    label: '제어 (리셋)',
    shortDesc: '보드를 다시 시작하게 만드는 전용 제어 핀',
    colorVar: '--g-ctrl',
  },
  avoid: {
    label: '비워 두기',
    shortDesc: 'PC 업로드·시리얼 모니터가 쓰는 핀이라 비워 둬요',
    colorVar: '--g-avoid',
  },
};

const ESP32_PARTS_KO: Esp32PartInfo[] = [
  {
    id: 'mcu_shield',
    name: 'ESP32-WROOM-32 모듈 (금속 덮개)',
    subtitle: '보드의 진짜 두뇌 · 듀얼코어 CPU + 메모리',
    shortTip: '은색 금속 뚜껑 안에 ESP32 두뇌 칩과 코드가 저장되는 플래시 메모리가 들어 있어요.',
    description:
      '보드 위쪽을 차지하는 네모난 은색 덮개 안에 진짜 ESP32 칩과 우리가 올린 스케치를 기억하는 메모리가 담겨 있어요. 최대 240MHz로 도는 코어 두 개가 [[gpio|GPIO]] 핀들을 조종하고, Wi-Fi와 블루투스 통신까지 혼자 처리해요. 금속 뚜껑을 씌워 둔 이유는 무선 전파 잡음이 바깥으로 새거나 안으로 들어오는 일을 막기 위해서예요.',
    analogy:
      '스마트폰의 메인 프로세서와 저장공간을 방음 부스 안에 깔끔하게 넣어 둔 지휘 본부와 같아요.',
    whenUsed:
      '우리가 Arduino IDE에서 업로드 버튼을 누르면 코드가 이곳 메모리에 저장되고, 전원이 들어오는 동안 쉼 없이 `loop()`를 반복하며 회로를 움직여요.',
    tips: [
      '양쪽 30개 핀 중 대부분의 신호 핀은 이 모듈에서 나와 보드 속 구리선을 타고 이어져 있어요.',
      'Wi-Fi를 켜거나 오래 실행하면 뚜껑이 미지근해질 수 있어요. 살짝 따뜻한 정도는 정상이에요.',
    ],
    caution:
      '손을 댈 수 없을 만큼 뜨거워진다면 회로 어딘가에 [[short_circuit|합선]]이 생겼다는 신호이니 바로 USB 케이블을 뽑아 주세요.',
  },
  {
    id: 'wifi_antenna',
    name: 'PCB 안테나 (금색 지그재그 패턴)',
    subtitle: 'Wi-Fi · 블루투스 무선 전파 송수신부',
    shortTip: '모듈 맨 끝의 구불구불한 금색 선이 바로 Wi-Fi와 블루투스 안테나예요.',
    description:
      '보드 꼭대기의 검은 기판 위에 금색으로 구불구불 그려진 길이 무선 안테나예요. 라디오처럼 긴 막대 안테나를 따로 꽂지 않아도, 구리 패턴 길이를 2.4GHz 전파에 딱 맞게 구부려 두어 Wi-Fi 공유기나 스마트폰 블루투스와 신호를 주고받아요.',
    analogy:
      '종이 위에 정밀하게 그려 넣은 무선 귀와 입이에요. 막대 대신 얇은 길로 전파를 잡아내요.',
    whenUsed:
      '나중에 Wi-Fi 웹서버로 LED를 켜거나 온습도 데이터를 스마트폰으로 보낼 때 이 안테나가 활약해요.',
    tips: [
      '안테나 위를 손가락으로 덮거나 금속 물체·점퍼선 다발을 가까이 두면 Wi-Fi 신호가 약해져요.',
      '보드를 케이스에 담을 때는 안테나 쪽이 플라스틱 면이나 바깥쪽을 바라보게 놓아 주세요.',
    ],
  },
  {
    id: 'usb_port',
    name: 'Micro USB 단자',
    subtitle: '전원 공급 + 코드 업로드 + 시리얼 대화 통로',
    shortTip: 'PC와 보드를 이어 5V 전원을 공급하고, 코드를 올리며 시리얼 모니터 대화까지 한 번에 처리해요.',
    description:
      '보드 맨 아래에 있는 금속 포트예요. USB 케이블 하나로 보드를 켜는 5V 전기가 들어오고, Arduino IDE에서 작성한 코드가 보드로 건너가며, 보드가 보내는 [[serial|시리얼 모니터]] 글자도 이 통로로 PC에 돌아와요.',
    analogy:
      '전기를 주는 충전선과 대화를 주고받는 전화선을 한 가닥에 묶어 둔 현관문과 같아요.',
    whenUsed:
      '회로를 다 꽂은 뒤 마지막에 케이블을 연결해 업로드할 때, 그리고 회로를 고치기 전에 안전하게 전원을 끊을 때 가장 자주 만져요.',
    tips: [
      '충전 전용 케이블은 데이터 선이 빠져 있어 COM 포트가 안 떠요. 포트가 안 보이면 데이터 전송용 케이블로 바꿔 보세요.',
      'USB 허브보다 PC 본체의 포트에 직접 꽂으면 업로드가 끊기지 않고 안정적이에요.',
    ],
    caution:
      '브레드보드에 부품이나 점퍼선을 꽂고 뺄 때는 꼭 이 USB 케이블을 먼저 뽑아 두세요. 전기가 켜진 채로 선을 만지다 실수로 [[short_circuit|합선]]되는 일을 막아 줘요.',
  },
  {
    id: 'uart_chip',
    name: 'CP2102 (USB-시리얼 변환 칩)',
    subtitle: 'PC의 USB 언어를 ESP32의 UART 언어로 통역',
    shortTip: '컴퓨터의 USB 신호를 ESP32가 알아듣는 시리얼 신호로 통역해 주는 작은 검은 칩이에요.',
    description:
      'USB 단자 바로 위쪽에 붙은 작은 정사각형 칩(주로 CP2102, 보드에 따라 CH340)이에요. ESP32 칩은 컴퓨터의 USB 신호를 직접 알아듣지 못하고 [[uart|UART]]라는 직렬 통신만 이해하기 때문에, 중간에서 이 칩이 실시간 통역사 역할을 맡아 코드 업로드와 [[serial|시리얼 모니터]] 출력을 가능하게 해요.',
    analogy:
      '한국어(USB)만 쓰는 컴퓨터와 영어(UART)만 쓰는 ESP32 사이에서 쉬지 않고 동시통역을 해 주는 통역사와 같아요.',
    whenUsed:
      'PC에 보드를 처음 꽂았을 때 장치 관리자에서 COM 포트를 만들 때 쓰여요. 포트가 잡히지 않으면 이 칩에 맞는 드라이버를 확인하면 돼요.',
    tips: [
      '보드에 CP2102가 적혀 있으면 Silicon Labs CP210x 드라이버를, CH340이 적혀 있으면 CH340 드라이버를 설치해요.',
      '업로드 중 플래시 연결 오류가 뜨면 Arduino IDE의 도구 → Upload Speed를 115200으로 낮추면 깔끔하게 해결되는 경우가 많아요.',
    ],
  },
  {
    id: 'voltage_regulator',
    name: 'AMS1117 (전압 레귤레이터)',
    subtitle: '5V를 안전한 3.3V로 낮춰 주는 감압 칩',
    shortTip: 'USB나 VIN으로 들어온 5V를 ESP32가 쓰는 3.3V로 부드럽게 낮춰 주는 부품이에요.',
    description:
      'USB 단자 왼쪽 근처에 다리 3개와 넓은 방열 탭이 달린 검은 칩이 [[regulator|전압 레귤레이터]](AMS1117-3.3)예요. USB의 5V는 ESP32에게 너무 높아서, 이 부품이 [[voltage|전압]]을 일정한 3.3V로 깎아 ESP32 본체와 오른쪽 맨 아래 [[vcc_3v3|3V3]] 핀에 안정적으로 공급해요.',
    analogy:
      '강한 수압을 집 안 수도꼭지가 버틸 수 있는 적당한 압력으로 줄여 주는 감압 밸브와 같아요.',
    whenUsed:
      '보드가 켜져 있는 내내 조용히 일하며 3.3V 전원을 지켜 줘요. 특히 [[potentiometer|가변저항]]이나 OLED에 3V3 핀을 연결할 때 이곳에서 만든 전기가 흘러나가요.',
    tips: [
      'Wi-Fi를 켜면 전기를 더 쓰면서 칩이 따뜻해지는데, 자연스러운 현상이에요.',
      '5V가 필요한 PIR 센서나 릴레이는 이 칩을 거치지 않는 [[vin|VIN]] 핀에 꽂아 부담을 덜어 줘요.',
    ],
    caution:
      '[[vcc_3v3|3V3]] 핀에 모터처럼 [[current|전류]]를 크게 먹는 부품을 직접 물리면 레귤레이터가 과부하를 받아 보드가 갑자기 꺼지거나 재시작할 수 있어요.',
  },
  {
    id: 'btn_en',
    name: 'EN 버튼 (리셋 · 다시 시작)',
    subtitle: '보드를 처음부터 깔끔하게 재부팅하는 버튼',
    shortTip: '누르면 보드가 잠깐 멈췄다가 `setup()`부터 코드를 처음부터 다시 실행해요.',
    description:
      'USB 단자 옆에 있는 작은 누름 버튼 중 `EN`(또는 `RST`)이라고 적힌 버튼이에요. 누르는 순간 보드의 EN 제어선이 [[gnd|GND]]와 잠깐 이어져 ESP32가 전원을 껐다 켠 것처럼 깨끗하게 다시 시작해요. 저장된 코드가 지워지지는 않아요.',
    analogy:
      '컴퓨터 본체의 재시작(리셋) 버튼과 같아요. 프로그램은 그대로 둔 채 처음 화면부터 다시 돌려 줘요.',
    whenUsed:
      '업로드가 끝난 뒤 [[serial|시리얼 모니터]]를 뒤늦게 열어서 `setup()`에서 찍힌 `"ESP32 시작!"` 메시지를 놓쳤을 때 한 번 톡 누르면 처음부터 다시 볼 수 있어요.',
    tips: [
      '코드를 고치지 않고 방금 올린 스케치를 처음부터 다시 시험해 보고 싶을 때 아주 편해요.',
      'USB 케이블을 뺐다 꽂는 대신 EN 버튼을 누르면 단자 마모도 줄일 수 있어요.',
    ],
  },
  {
    id: 'btn_boot',
    name: 'BOOT 버튼 (업로드 모드 · GPIO 0)',
    subtitle: '새 코드를 받을 준비를 시키는 버튼',
    shortTip: '업로드가 `Connecting....`에서 멈출 때 눌러 주면 보드가 새 코드를 받아들여요.',
    description:
      'USB 단자 반대편에 있는 `BOOT` 버튼은 내부적으로 [[strapping_pin|스트래핑 핀]]인 GPIO 0에 연결되어 있어요. 평소에는 자동으로 업로드가 시작되지만, 가끔 PC와 타이밍이 어긋나면 이 버튼을 눌러 GPIO 0을 [[gnd|GND]]로 내려 주어야 보드가 "아, 새 코드를 받아야겠구나" 하고 업로드 모드로 들어가요.',
    analogy:
      '스마트폰을 업데이트 모드로 켤 때 누르고 있는 특수 조합 버튼과 같아요.',
    whenUsed:
      'Arduino IDE 아래 창에 `Connecting........_____`가 계속 찍히며 업로드가 진행되지 않을 때, 이 버튼을 꾹 누르고 있다가 퍼센트(%)가 올라가기 시작하면 손을 떼요.',
    tips: [
      '부팅이 끝난 평상시에는 코드에서 `pinMode(0, INPUT_PULLUP)`으로 설정해 일반 버튼처럼 활용할 수도 있어요.',
      '업로드가 잘될 때는 굳이 누르지 않아도 자동으로 넘어가요.',
    ],
  },
  {
    id: 'led_power',
    name: '빨간 LED (전원 표시등)',
    subtitle: '보드에 전기가 잘 들어오고 있는지 알려 주는 등',
    shortTip: 'USB나 VIN으로 전원이 정상 공급되면 늘 켜져 있는 빨간 불빛이에요. 코드로는 끌 수 없어요.',
    description:
      'USB 단자 근처에 붙어 있는 작은 빨간색 불빛이에요. 코드와 상관없이 보드에 전기가 들어오면 바로 켜지기 때문에, 케이블과 전원 상태가 건강한지 한눈에 확인하는 기준점이 돼요.',
    analogy:
      '멀티탭 스위치에 들어오는 빨간 전원 불빛과 같아요. 전기가 살아 있는지 바로 알려 줘요.',
    whenUsed:
      'USB를 꽂았는데 보드가 반응이 없을 때 가장 먼저 확인하는 곳이에요.',
    tips: [
      'USB를 꽂았는데도 빨간 불이 안 들어온다면 케이블 불량이거나 PC 포트 전원 문제일 가능성이 커요.',
    ],
    caution:
      '회로를 연결하는 순간 이 빨간 불이 갑자기 꺼지거나 깜빡이면 [[short_circuit|합선]]이 일어난 것이므로 즉시 USB 케이블을 뽑으세요.',
  },
  {
    id: 'led_builtin',
    name: '파란 LED (내장 LED · GPIO 2)',
    subtitle: '배선 없이 코드로 바로 켜고 끄는 연습용 LED',
    shortTip: 'GPIO 2에 미리 연결된 보드 내장 파란 불빛이에요. `00_blink` 실습에서 깜빡이는 LED가 바로 이거예요.',
    description:
      '보드 위에 기본으로 납땜되어 있는 파란색 LED로, [[gpio|GPIO]] 2번 핀과 연결되어 있어요. 브레드보드나 저항을 하나도 꽂지 않고 보드만 USB에 연결해도 `digitalWrite(2, HIGH)` 한 줄로 불을 켤 수 있어, 개발 환경과 업로드가 잘 되는지 처음 확인하는 데 쓰여요.',
    analogy:
      '새 노트를 샀을 때 펜이 잘 나오는지 맨 앞장에 살짝 그어 보는 시험선과 같아요.',
    whenUsed:
      '`00_blink` 첫 실습에서 0.5초마다 켜고 끄며 보드와 처음 인사할 때, 혹은 센서 테스트용 표시등이 급하게 필요할 때 사용해요.',
    tips: [
      '코드에서는 숫자 `2` 대신 `LED_BUILTIN`이라고 적어도 똑같이 GPIO 2의 파란 LED를 가리켜요.',
      '업로드가 진행되는 동안에도 잠깐씩 깜빡일 수 있어요.',
    ],
  },
  {
    id: 'pcb_board',
    name: 'PCB 기판 (DOIT ESP32 DEVKIT V1)',
    subtitle: '모든 칩과 30개 핀을 이어 주는 뼈대 기판',
    shortTip: '검은 기판 안쪽에 구리 배선이 숨어 있어, ESP32 모듈과 양쪽 30개 핀을 단단하게 이어 줘요.',
    description:
      '부품들이 올라앉아 있는 매트한 검은색 판이 PCB(인쇄회로기판)예요. 겉보기에는 평평한 판이지만 속에는 미세한 구리 길들이 겹겹이 깔려 있어, 위쪽의 ESP32 모듈과 아래쪽 USB·변환 칩·전원 칩 그리고 양옆 15개씩 총 30개의 금색 핀을 깔끔하게 연결해 줘요.',
    analogy:
      '도시의 건물(부품)들 아래로 상수도·전선·통신선이 정돈되어 지나가는 지하 도로망과 같아요.',
    whenUsed:
      '핀 번호를 찾을 때는 USB 단자가 아래, 금색 안테나가 위로 오게 놓고 기판 옆에 흰색으로 인쇄된 글자(D26, D27, GND 등)를 읽어요.',
    tips: [
      '이 보드는 가로 폭이 조금 넓어서 브레드보드에 직접 꽂으면 한쪽 구멍이 한 줄밖에 남지 않아요. 그래서 보드는 브레드보드 옆에 두고 F-M 점퍼선으로 연결하면 훨씬 편해요.',
      '금속 책상이나 전도성 물체 위에 맨 바닥을 올려두면 뒷면 납땜 부위가 닿아 [[short_circuit|합선]]될 수 있으니 나무 책상이나 절연 매트 위에 두고 쓰세요.',
    ],
  },
];

const ESP32_PINS_KO: Esp32PinInfo[] = [
  // ======================== 왼쪽 15핀 (위 → 아래, row 0..14) ========================
  {
    id: 'EN',
    label: 'EN',
    gpio: null,
    side: 'L',
    row: 0,
    tier: 'ctrl',
    shortMemo: '칩 켜기·리셋 핀 (GND에 닿으면 재시작)',
    role: 'ESP32 칩을 켜고 끄는 전원 허가(Enable) 핀이에요. 평소에는 내부에서 3.3V로 당겨져 칩이 켜져 있고, 이 핀을 [[gnd|GND]]에 잠깐 닿게 하면 보드가 처음부터 다시 시작해요. 보드 아래쪽 EN 버튼이 바로 이 핀을 GND에 이어 주는 스위치예요.',
    analogy: '기계의 비상 정지·재시동 레버와 같아요. 잠깐 내렸다 놓으면 모든 동작이 깨끗하게 처음부터 다시 출발해요.',
    misuseWarning: '이 핀을 GND에 계속 묶어 두면 보드가 꺼진 상태로 멈춰 아무 코드도 돌지 않아요. 일반 센서나 LED를 꽂는 자리가 아니므로 평소에는 비워 두세요.',
    functions: ['칩 활성화 (Enable)', '하드웨어 리셋'],
    lessons: [],
  },
  {
    id: 'VP',
    label: 'VP',
    gpio: 36,
    side: 'L',
    row: 1,
    tier: 'input_only',
    shortMemo: 'GPIO 36 · 듣기 전용 아날로그 핀 (ADC1)',
    role: '보드에는 VP라고 적혀 있지만 코드에서는 36번으로 부르는 [[input_only_pin|입력 전용 핀]]이에요. [[adc|ADC1]]을 지원해서 나중에 Wi-Fi를 켜더라도 [[potentiometer|가변저항]]이나 아날로그 센서 값을 끊김 없이 읽을 수 있어요.',
    analogy: '소리만 또렷하게 듣는 전용 마이크 단자와 같아요. 바깥 전압을 읽는 일은 아주 잘하지만, 전기를 밖으로 내보내지는 못해요.',
    misuseWarning: '출력([[output|OUTPUT]])이 안 되므로 LED를 꽂아도 켜지지 않아요. 또한 [[input_pullup|내부 풀업 저항]]이 없어 [[tact_switch|푸시 버튼]]을 저항 없이 꽂으면 [[floating|플로팅]]이 생겨 값이 흔들려요.',
    functions: ['ADC1_CH0', 'RTC_GPIO0', '입력 전용'],
    lessons: [],
  },
  {
    id: 'VN',
    label: 'VN',
    gpio: 39,
    side: 'L',
    row: 2,
    tier: 'input_only',
    shortMemo: 'GPIO 39 · 듣기 전용 아날로그 핀 (ADC1)',
    role: '코드에서 39번으로 부르는 [[input_only_pin|입력 전용 핀]]이에요. VP 바로 아래에 있으며 똑같이 [[adc|ADC1]]을 지원해 Wi-Fi와 함께 써도 아날로그 센서 값을 안정적으로 읽어요.',
    analogy: 'VP와 쌍둥이처럼 나란히 붙어 있는 두 번째 전용 마이크 단자예요.',
    misuseWarning: 'LED나 버저를 켜는 출력 용도로는 쓸 수 없고, [[input_pullup|INPUT_PULLUP]]도 동작하지 않으니 아날로그 센서나 자체 신호를 내는 모듈 전용으로 남겨 두세요.',
    functions: ['ADC1_CH3', 'RTC_GPIO3', '입력 전용'],
    lessons: [],
  },
  {
    id: 'D34',
    label: 'D34',
    gpio: 34,
    side: 'L',
    row: 3,
    tier: 'input_only',
    shortMemo: '가변저항 실습(02) 자리 · 듣기 전용 ADC1',
    role: '`02_potentiometer` 실습에서 [[potentiometer|가변저항]]의 가운데 다리를 꽂는 대표 [[input_only_pin|입력 전용 핀]]이에요. 0V~3.3V 사이의 아날로그 [[voltage|전압]]을 [[adc|ADC1]]으로 0~4095 숫자로 깔끔하게 읽어 내며, Wi-Fi를 켜도 충돌하지 않아요.',
    analogy: '물높이를 4,096칸 눈금으로 정밀하게 재는 수위 측정계와 같아요. 물을 내보내지는 않고 높이만 정확히 읽어 줘요.',
    misuseWarning: '출력 회로와 [[input_pullup|내부 풀업]]이 없어서 LED를 켜거나 저항 없는 버튼을 달면 작동하지 않아요. 반드시 3.3V 이하의 입력 신호만 넣어 주세요.',
    functions: ['ADC1_CH6', 'RTC_GPIO4', '입력 전용'],
    lessons: ['02_potentiometer'],
  },
  {
    id: 'D35',
    label: 'D35',
    gpio: 35,
    side: 'L',
    row: 4,
    tier: 'input_only',
    shortMemo: '광센서 아날로그 읽기 추천 · 듣기 전용 ADC1',
    role: 'D34와 쌍둥이 성격의 [[input_only_pin|입력 전용 핀]]이에요. Wi-Fi와 부딪히지 않는 [[adc|ADC1]] 채널이라 광센서(조도센서)나 두 번째 [[potentiometer|가변저항]]을 꽂아 밝기나 다이얼 값을 읽기에 아주 좋아요.',
    analogy: 'D34 옆에 나란히 준비된 여분의 정밀 계측기 자리예요.',
    misuseWarning: '출력이 불가능해 LED나 릴레이를 움직일 수 없고, [[input_pullup|내부 풀업 저항]]도 없으니 센서 읽기 전용으로만 써 주세요.',
    functions: ['ADC1_CH7', 'RTC_GPIO5', '입력 전용'],
    lessons: [],
  },
  {
    id: 'D32',
    label: 'D32',
    gpio: 32,
    side: 'L',
    row: 5,
    tier: 'safe',
    shortMemo: '입출력·ADC1·터치·PWM 다 되는 만능 안심 핀',
    role: '입력과 [[output|출력]]은 물론, Wi-Fi와 같이 써도 괜찮은 [[adc|ADC1]], [[pwm|PWM]], 정전식 터치 기능까지 고루 갖춘 아주 든든한 핀이에요. 부팅 때 까다로운 제약도 없어 초보자가 어떤 부품을 꽂아도 마음 편히 쓸 수 있어요.',
    analogy: '어떤 공구든 척척 소화하는 올라운더 작업대 자리와 같아요.',
    misuseWarning: '다른 [[gpio|GPIO]] 핀과 마찬가지로 5V를 직접 넣거나 [[resistance|저항]] 없이 LED를 물리지 않도록만 조심하면 돼요.',
    functions: ['ADC1_CH4', 'Touch9', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D33',
    label: 'D33',
    gpio: 33,
    side: 'L',
    row: 6,
    tier: 'safe',
    shortMemo: 'PIR 센서 추천 · 제약 없는 만능 안심 핀',
    role: 'D32와 마찬가지로 [[output|출력]], [[input_pullup|입력 풀업]], [[adc|ADC1]], [[pwm|PWM]], 터치까지 모두 지원하는 팔방미인 핀이에요. 키트 확장 실습에서는 PIR 모션 센서의 신호선 자리로 자주 쓰여요.',
    analogy: 'D32 바로 아래에 나란히 놓인 두 번째 만능 작업대 자리예요.',
    misuseWarning: '3.3V를 넘는 [[voltage|전압]]을 직접 넣거나 과도한 [[current|전류]]를 끌어 쓰지만 않으면 부팅 방해 없이 안전하게 동작해요.',
    functions: ['ADC1_CH5', 'Touch8', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D25',
    label: 'D25',
    gpio: 25,
    side: 'L',
    row: 7,
    tier: 'safe',
    shortMemo: '진짜 전압 출력(DAC1) · 버저 추천 안심 핀',
    role: '일반 입출력과 [[pwm|PWM]]은 물론, 0~255 숫자를 실제 0V~3.3V [[voltage|전압]]으로 내보내는 [[dac|DAC1]] 기능이 들어 있는 특별한 핀이에요. 키트의 액티브·패시브 버저를 꽂아 소리를 내기에 좋아요.',
    analogy: '디지털 스위치에 진짜 볼륨 다이얼 출력 기능까지 얹어 둔 다재다능한 포트예요.',
    misuseWarning: '아날로그 입력은 ADC2에 속해서 Wi-Fi를 켜면 `analogRead()`가 안 돼요. Wi-Fi와 함께 아날로그 센서를 읽을 때는 D32~D35를 써 주세요(출력은 Wi-Fi와 상관없이 잘 돼요).',
    functions: ['DAC1', 'ADC2_CH8', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D26',
    label: 'D26',
    gpio: 26,
    side: 'L',
    row: 8,
    tier: 'safe',
    shortMemo: '실습 01·03 LED 자리 · PWM/DAC2 안심 핀',
    role: '`01_button_led`와 `03_pwm_fade` 실습에서 외부 LED를 켜고 밝기를 조절하는 주력 [[output|출력]] 핀이에요. [[pwm|PWM]]으로 부드러운 밝기 조절이 가능하고, [[dac|DAC2]] 기능도 갖추고 있어 믿고 쓸 수 있어요.',
    analogy: 'LED에 전기를 열어 주고 잠그는 정밀 수도꼭지 역할을 맡은 주인공 핀이에요.',
    misuseWarning: 'LED를 꽂을 때 220[[ohm|Ω]] [[resistance|저항]]을 빼먹으면 D26 핀에서 [[current|전류]]가 너무 많이 빠져나가 LED와 핀이 함께 상할 수 있어요. 또 ADC2라 Wi-Fi 사용 중 아날로그 입력은 피해 주세요.',
    functions: ['DAC2', 'ADC2_CH9', 'PWM', '입출력(GPIO)'],
    lessons: ['01_button_led', '03_pwm_fade'],
  },
  {
    id: 'D27',
    label: 'D27',
    gpio: 27,
    side: 'L',
    row: 9,
    tier: 'safe',
    shortMemo: '실습 01 버튼 자리 · INPUT_PULLUP 안심 핀',
    role: '`01_button_led` 실습에서 [[tact_switch|푸시 버튼]]을 꽂는 핀이에요. [[input_pullup|INPUT_PULLUP]]이 잘 동작해서 외부 저항 없이 버튼 하나만 D27과 [[gnd|GND]] 사이에 연결해도 눌림과 뗌을 깔끔하게 읽어 내요.',
    analogy: '버튼이 눌렸는지 귀 기울여 듣다가, 손을 떼면 안쪽 용수철로 제자리를 지키는 똑똑한 센서 포트예요.',
    misuseWarning: '버튼 반대쪽 다리가 [[gnd|GND]]에 이어지지 않으면 눌러도 계속 HIGH로만 읽혀요. ADC2 핀이므로 Wi-Fi 사용 중 아날로그 읽기 용도로는 피하는 편이 좋아요.',
    functions: ['ADC2_CH7', 'Touch7', 'PWM', '입출력(GPIO)'],
    lessons: ['01_button_led'],
  },
  {
    id: 'D14',
    label: 'D14',
    gpio: 14,
    side: 'L',
    row: 10,
    tier: 'caution',
    shortMemo: '켤 때 PWM이 잠깐 나와요 (부팅 주의)',
    role: '입출력과 [[pwm|PWM]], SPI 통신을 모두 쓸 수 있지만, 보드에 전원이 들어오는 찰나에 잠깐 PWM 신호가 뿜어져 나오는 특성이 있어요. 센서 입력으로 쓰는 것은 괜찮아요.',
    analogy: '아침에 전원을 켜면 기지개를 켜듯 잠깐 신호를 흔드는 핀이에요.',
    misuseWarning: '릴레이나 버저처럼 잠깐의 신호에도 반응하는 부품을 꽂으면 보드를 켤 때마다 딸깍거리거나 삑 소리가 날 수 있어요. 처음에는 D26·D27·D32 같은 초록색 핀부터 쓰는 편이 편해요.',
    functions: ['ADC2_CH6', 'Touch6', 'HSPI_CLK', 'PWM'],
    lessons: [],
  },
  {
    id: 'D12',
    label: 'D12',
    gpio: 12,
    side: 'L',
    row: 11,
    tier: 'caution',
    shortMemo: '켤 때 HIGH면 부팅 실패 · 스트래핑 핀',
    role: '보드가 켜지는 순간 내부 플래시 메모리의 동작 전압을 정하는 아주 중요한 [[strapping_pin|스트래핑 핀]]이에요. 부팅이 끝난 뒤에는 일반 핀처럼 쓸 수 있지만, 전원을 넣을 때 상태가 중요해요.',
    analogy: '기계의 전원 전압 선택 스위치와 연결된 핀이에요. 켤 때 잘못 눌려 있으면 시동 자체가 안 걸려요.',
    misuseWarning: '전원을 켤 때 이 핀에 [[high_low|HIGH]](3.3V)를 밀어 넣는 센서나 풀업 저항이 붙어 있으면 보드가 부팅되지 않거나 업로드에 실패해요. 초보 때는 가급적 피하고 다른 안전 핀을 써 주세요.',
    functions: ['스트래핑(MTDI)', 'ADC2_CH5', 'Touch5', 'HSPI_MISO', 'PWM'],
    lessons: [],
  },
  {
    id: 'D13',
    label: 'D13',
    gpio: 13,
    side: 'L',
    row: 12,
    tier: 'safe',
    shortMemo: '부팅 제약 없는 무난한 입출력 안심 핀',
    role: '입력과 [[output|출력]], [[pwm|PWM]], 터치, SPI까지 두루 쓸 수 있는 편안한 핀이에요. 바로 위의 D12·D14와 달리 부팅 시 까다로운 제약이 거의 없어 여분 핀이 필요할 때 부담 없이 골라 쓸 수 있어요.',
    analogy: '까다로운 조건 없이 시키는 일을 묵묵히 해내는 성실한 보조 작업자예요.',
    misuseWarning: 'ADC2에 속하므로 Wi-Fi를 켠 상태에서 아날로그 센서(`analogRead`)를 읽는 용도로만 피하면 문제없이 쓸 수 있어요.',
    functions: ['ADC2_CH4', 'Touch4', 'HSPI_MOSI', 'PWM'],
    lessons: [],
  },
  {
    id: 'GND1',
    label: 'GND',
    gpio: null,
    side: 'L',
    row: 13,
    tier: 'gnd',
    shortMemo: '왼쪽 접지 (0V) · 모든 부품의 (-)가 모이는 곳',
    role: '회로 전체의 0V 기준점이자 전기가 한 바퀴 돌고 돌아오는 [[gnd|GND]] 핀이에요. 왼쪽 줄 아래에서 두 번째에 있어 브레드보드의 파란색 [[power_rail|(-) 레일]]에 점퍼선 한 가닥으로 이어 두기 가장 좋은 위치예요.',
    analogy: '모든 부품에서 흘러나온 전기물이 마지막에 모여 빠져나가는 공용 하수구예요.',
    misuseWarning: '[[vcc_3v3|3V3]]나 [[vin|VIN]] 핀과 직접 이어지면 [[short_circuit|합선]]이 발생해요. 오른쪽의 GND와 내부에서 서로 이어져 있으므로 두 개 중 가까운 쪽을 골라 쓰면 똑같아요.',
    functions: ['0V 기준점 (GND)', '오른쪽 GND와 내부 연결'],
    lessons: ['01_button_led', '02_potentiometer', '03_pwm_fade'],
  },
  {
    id: 'VIN',
    label: 'VIN',
    gpio: null,
    side: 'L',
    row: 14,
    tier: 'power',
    shortMemo: '약 5V 전원 · PIR 센서·릴레이 전용 전원',
    role: 'USB를 꽂으면 약 5V 전기가 나오는 [[vin|VIN]] 핀이에요. 3.3V로는 동작이 불안정한 PIR 모션 센서나 2채널 릴레이 모듈의 VCC에 전원을 줄 때 사용해요. 반대로 USB 없이 외부 5V 전원으로 보드를 켜는 입력 단자 역할도 해요.',
    analogy: '감압 밸브를 거치기 전의 강한 5V 원수 수도꼭지예요.',
    misuseWarning: '5V가 나오는 핀이므로 [[potentiometer|가변저항]]이나 스위치 회로를 통해 ESP32 신호 핀([[gpio|GPIO]])으로 연결하면 3.3V 한계를 넘어 칩이 손상될 수 있어요. [[gnd|GND]]와 닿으면 [[short_circuit|합선]]되니 꼭 주의하세요.',
    functions: ['5V 전원 출력 (USB 연결 시)', '5V 외부 전원 입력'],
    lessons: [],
  },

  // ======================== 오른쪽 15핀 (위 → 아래, row 0..14) ========================
  {
    id: 'D23',
    label: 'D23',
    gpio: 23,
    side: 'R',
    row: 0,
    tier: 'safe',
    shortMemo: '제약 없는 출력 안심 핀 · SPI 기본 MOSI',
    role: '부팅 간섭이 전혀 없는 깔끔한 디지털 입출력 및 [[pwm|PWM]] 핀이에요. 빠른 화면이나 SD카드와 통신하는 SPI의 기본 데이터 송신(MOSI) 자리이기도 하고, 키트에서는 RGB LED의 빨강(R) 다리 자리로 추천해요.',
    analogy: '오른쪽 줄 맨 위에서 바로 꺼내 쓸 수 있는 깔끔한 기본 스위치 포트예요.',
    misuseWarning: '아날로그 입력([[adc|ADC]]) 기능은 없는 핀이므로 [[potentiometer|가변저항]] 읽기에는 쓰지 말고 디지털 입출력이나 PWM에 활용해 주세요.',
    functions: ['VSPI_MOSI', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D22',
    label: 'D22',
    gpio: 22,
    side: 'R',
    row: 1,
    tier: 'safe',
    shortMemo: 'I2C 기본 SCL(박자선) · OLED 연결 안심 핀',
    role: '[[i2c|I2C]] 통신의 기본 클럭(SCL) 핀이에요. 0.96인치 OLED 화면이나 I2C 센서의 SCL을 여기에 꽂으면 코드에서 핀 번호를 따로 지정하지 않아도 바로 인식해요. I2C를 안 쓸 때는 일반 입출력·[[pwm|PWM]] 핀으로 써도 좋아요.',
    analogy: 'OLED 화면과 대화를 맞출 때 박자를 쳐 주는 지휘자 손과 같은 핀이에요.',
    misuseWarning: '아날로그 입력([[adc|ADC]])은 지원하지 않아요. 나중에 OLED를 쓸 계획이 있다면 D21과 짝으로 비워 두면 배선이 깔끔해요.',
    functions: ['I2C SCL (기본)', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'TX0',
    label: 'TX0',
    gpio: 1,
    side: 'R',
    row: 2,
    tier: 'avoid',
    shortMemo: 'USB 시리얼 송신선 · 초보 때는 비워 두세요',
    role: 'ESP32가 PC로 글자를 보내는 [[uart|UART0]] 송신(TX) 핀이에요. 코드에서 `Serial.println()`을 부르면 그 글자가 바로 이 선을 타고 변환 칩을 거쳐 PC [[serial|시리얼 모니터]]로 전달돼요.',
    analogy: 'ESP32가 컴퓨터와 통화할 때 쓰는 전용 전화기 마이크 선이에요.',
    misuseWarning: '여기에 LED나 버튼 같은 부품을 꽂아 두면 코드 업로드가 실패하거나 시리얼 모니터에 이상한 글자가 쏟아져요. 처음 실습할 때는 반드시 비워 두세요.',
    functions: ['U0_TXD (USB 시리얼 송신)'],
    lessons: [],
  },
  {
    id: 'RX0',
    label: 'RX0',
    gpio: 3,
    side: 'R',
    row: 3,
    tier: 'avoid',
    shortMemo: 'USB 시리얼 수신선 · 초보 때는 비워 두세요',
    role: 'PC에서 보낸 새 코드와 명령이 ESP32로 들어오는 [[uart|UART0]] 수신(RX) 핀이에요. 업로드할 때 스케치 데이터가 바로 이 통로를 통해 보드 안으로 흘러 들어와요.',
    analogy: 'ESP32가 컴퓨터의 목소리를 듣는 전용 전화기 수화기 선이에요.',
    misuseWarning: '부품을 꽂아 두면 업로드 데이터가 가로막혀 스케치가 아예 올라가지 않을 수 있어요. TX0과 함께 늘 비워 두는 편이 안전해요.',
    functions: ['U0_RXD (USB 시리얼 수신)'],
    lessons: [],
  },
  {
    id: 'D21',
    label: 'D21',
    gpio: 21,
    side: 'R',
    row: 4,
    tier: 'safe',
    shortMemo: 'I2C 기본 SDA(데이터선) · OLED 연결 안심 핀',
    role: '[[i2c|I2C]] 통신의 기본 데이터(SDA) 핀이에요. D22(SCL)와 짝을 이루어 OLED 화면에 글자와 그림 데이터를 실어 날라요. I2C 부품이 없을 때는 제약 없는 일반 입출력·[[pwm|PWM]] 핀으로 편하게 쓸 수 있어요.',
    analogy: 'D22가 맞춰 주는 박자에 맞춰 글자와 숫자 짐을 나르는 화물 통로예요.',
    misuseWarning: '아날로그 입력([[adc|ADC]]) 기능은 없어요. I2C 모듈 여러 개를 동시에 연결할 때는 주소가 겹치지 않는지만 확인하면 돼요.',
    functions: ['I2C SDA (기본)', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D19',
    label: 'D19',
    gpio: 19,
    side: 'R',
    row: 5,
    tier: 'safe',
    shortMemo: '제약 없는 안심 핀 · SPI 기본 MISO',
    role: '입출력, [[input_pullup|내부 풀업]], [[pwm|PWM]]을 모두 깔끔하게 지원하는 믿음직한 핀이에요. SPI 통신에서는 데이터 수신(MISO) 기본 자리이며, 키트에서는 RGB LED의 초록(G) 다리 자리로 배정해 두었어요.',
    analogy: '부팅 간섭이나 까다로운 조건 없이 바로 꽂아 쓸 수 있는 깔끔한 여분 콘센트예요.',
    misuseWarning: '아날로그 입력([[adc|ADC]])은 안 되므로 디지털 입출력이나 LED·버튼·SPI 용도로 사용해 주세요.',
    functions: ['VSPI_MISO', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D18',
    label: 'D18',
    gpio: 18,
    side: 'R',
    row: 6,
    tier: 'safe',
    shortMemo: '제약 없는 안심 핀 · SPI 기본 SCK',
    role: 'D19 바로 아래에 있는 똑같이 무난한 디지털 입출력 및 [[pwm|PWM]] 핀이에요. SPI 통신의 기본 클럭(SCK) 자리이며, 키트에서는 RGB LED의 파랑(B) 다리 자리로 쓰기 좋아요.',
    analogy: 'D19와 나란히 대기하고 있는 또 하나의 든든한 디지털 포트예요.',
    misuseWarning: '아날로그 입력([[adc|ADC]])은 지원하지 않으니 가변저항 같은 아날로그 센서는 D34 쪽에 꽂아 주세요.',
    functions: ['VSPI_SCK', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D5',
    label: 'D5',
    gpio: 5,
    side: 'R',
    row: 7,
    tier: 'caution',
    shortMemo: '켤 때 PWM 출력 · 스트래핑 핀 (부팅 주의)',
    role: 'SPI 선택선(CS)과 [[pwm|PWM]] 출력으로 쓸 수 있지만, 보드가 켜질 때 SDIO 타이밍을 정하는 [[strapping_pin|스트래핑 핀]]이자 부팅 순간 잠깐 PWM 신호가 나오는 핀이에요.',
    analogy: '시동을 거는 순간 잠깐 신호를 내보내는 예민한 문지기 핀이에요.',
    misuseWarning: 'LED를 꽂으면 보드를 켤 때마다 한 번 반짝일 수 있고, 릴레이를 꽂으면 원치 않게 딸깍할 수 있어요. 초보 때는 D18·D19·D23 같은 초록색 핀부터 써 주세요.',
    functions: ['스트래핑', 'VSPI_CS', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'TX2',
    label: 'TX2',
    gpio: 17,
    side: 'R',
    row: 8,
    tier: 'safe',
    shortMemo: 'GPIO 17 · 두 번째 시리얼 송신 / 일반 안심 핀',
    role: '보드에는 TX2라고 적혀 있고 코드에서는 17번으로 써요. PC 업로드용인 TX0과 달리 별도의 [[uart|UART2]] 송신 핀이라, GPS 같은 시리얼 부품을 안 쓸 때는 일반 입출력·[[pwm|PWM]] 핀으로 마음 편히 써도 돼요.',
    analogy: '두 번째 전화 회선이지만, 통화할 일이 없을 때는 일반 스위치 선으로 빌려 써도 되는 깔끔한 포트예요.',
    misuseWarning: '이름이 TX0과 비슷해서 헷갈리기 쉬워요. 비워 둬야 하는 건 위쪽의 TX0·RX0이고, 여기 TX2(GPIO 17)는 안전하게 쓸 수 있어요.',
    functions: ['U2_TXD (Serial2)', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'RX2',
    label: 'RX2',
    gpio: 16,
    side: 'R',
    row: 9,
    tier: 'safe',
    shortMemo: 'GPIO 16 · 두 번째 시리얼 수신 / 일반 안심 핀',
    role: '코드에서 16번으로 부르는 두 번째 시리얼([[uart|UART2]]) 수신 핀이에요. PC 업로드에 전혀 영향을 주지 않아서 일반 LED, 버튼, 릴레이 제어 핀으로 부담 없이 활용할 수 있어요.',
    analogy: 'TX2와 짝을 이루는 두 번째 여유 통로로, 일반 입출력에도 제약이 없어요.',
    misuseWarning: '아날로그 입력([[adc|ADC]])은 지원하지 않아요. 위쪽의 RX0(GPIO 3)과 헷갈리지 않게 위치만 한 번 확인해 주세요.',
    functions: ['U2_RXD (Serial2)', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D4',
    label: 'D4',
    gpio: 4,
    side: 'R',
    row: 10,
    tier: 'safe',
    shortMemo: 'DHT11 온습도 센서 추천 · 무난한 안심 핀',
    role: '입력과 [[output|출력]], [[pwm|PWM]], 터치 기능을 모두 지원하는 편안한 핀이에요. 일부 구형 자료에서는 스트래핑 핀이라고 잘못 적혀 있기도 하지만, Espressif 공식 규격상 스트래핑 핀이 아니어서 DHT11 온습도 센서 같은 부품에 마음 놓고 써도 돼요.',
    analogy: '오해를 받기도 했지만 실제로는 아주 온순하고 믿음직한 작업 포트예요.',
    misuseWarning: 'ADC2에 속해 있어 Wi-Fi를 켜면 아날로그 입력(`analogRead`)만 못 써요. 디지털 센서(DHT11)나 LED·버튼에는 Wi-Fi와 함께 써도 완벽하게 동작해요.',
    functions: ['ADC2_CH0', 'Touch0', 'PWM', '입출력(GPIO)'],
    lessons: [],
  },
  {
    id: 'D2',
    label: 'D2',
    gpio: 2,
    side: 'R',
    row: 11,
    tier: 'caution',
    shortMemo: '내장 파란 LED (실습 00) · 업로드 때 LOW 필요',
    role: '`00_blink` 실습에서 깜빡이는 보드 내장 파란 LED(`LED_BUILTIN`)가 연결된 핀이에요. 동시에 코드 업로드 모드 진입에 관여하는 [[strapping_pin|스트래핑 핀]]이기도 해요.',
    analogy: '보드에 기본으로 달린 신호등이자, 업로드할 때 문이 열려 있는지 확인하는 자물쇠 핀이에요.',
    misuseWarning: '코드를 업로드할 때 이 핀이 외부 부품 때문에 [[high_low|HIGH]]로 붙잡혀 있으면 업로드가 실패해요. `00_blink`처럼 내장 LED만 쓰거나, 외부 부품을 달더라도 평소 LOW 상태인 부품만 연결하는 것이 안전해요.',
    functions: ['LED_BUILTIN (파란 LED)', '스트래핑', 'ADC2_CH2', 'Touch2', 'PWM'],
    lessons: ['00_blink'],
  },
  {
    id: 'D15',
    label: 'D15',
    gpio: 15,
    side: 'R',
    row: 12,
    tier: 'caution',
    shortMemo: '켤 때 PWM 출력 · 부팅 로그 스트래핑 핀',
    role: '보드를 켤 때 부팅 안내 메시지를 시리얼로 내보낼지 결정하는 [[strapping_pin|스트래핑 핀]]이에요. 또한 전원이 들어올 때 잠깐 [[pwm|PWM]] 신호가 출력돼요.',
    analogy: '컴퓨터를 켤 때 안내 문구를 띄울지 말지 결정하는 설정 스위치와 같아요.',
    misuseWarning: '전원을 켤 때 LOW로 당겨져 있으면 부팅 로그가 꺼지고, 출력 부품을 꽂으면 켤 때마다 잠깐 반응할 수 있어요. 초보 때는 여유가 많으니 다른 초록색 핀부터 골라 쓰세요.',
    functions: ['스트래핑(MTDO)', 'ADC2_CH3', 'Touch3', 'HSPI_CS', 'PWM'],
    lessons: [],
  },
  {
    id: 'GND2',
    label: 'GND',
    gpio: null,
    side: 'R',
    row: 13,
    tier: 'gnd',
    shortMemo: '오른쪽 접지 (0V) · 왼쪽 GND와 내부에서 연결됨',
    role: '오른쪽 줄 아래에서 두 번째에 있는 [[gnd|GND]] 핀이에요. 왼쪽 줄의 GND와 보드 안에서 이미 구리선으로 이어져 있기 때문에 전기적으로 완전히 똑같고, 오른쪽 줄 부품을 연결할 때 선 길이를 짧게 줄여 줘요.',
    analogy: '집 반대편에 하나 더 마련된 똑같은 공용 하수구예요. 가까운 쪽을 쓰면 배관이 깔끔해져요.',
    misuseWarning: '바로 아래의 [[vcc_3v3|3V3]] 핀과 딱 붙어 있어요! 점퍼선을 꽂을 때 두 핀이 닿아 [[short_circuit|합선]]되지 않도록 핀 위치를 꼭 눈으로 확인하세요.',
    functions: ['0V 기준점 (GND)', '왼쪽 GND와 내부 연결'],
    lessons: ['01_button_led', '02_potentiometer', '03_pwm_fade'],
  },
  {
    id: '3V3',
    label: '3V3',
    gpio: null,
    side: 'R',
    row: 14,
    tier: 'power',
    shortMemo: '3.3V 전원 · 가변저항(02)·센서·OLED 전원',
    role: '보드의 [[regulator|전압 레귤레이터]](AMS1117)가 만든 안정적인 3.3V가 나오는 [[vcc_3v3|3V3]] 핀이에요. `02_potentiometer` 실습에서 [[potentiometer|가변저항]]의 한쪽 끝에 3.3V를 공급하고, 앞으로 OLED나 DHT11 센서 전원도 여기에서 끌어다 써요.',
    analogy: '부품들이 먹기 딱 좋은 3.3V 압력으로 맞춰 둔 깨끗한 정수기 수도꼭지예요.',
    misuseWarning: '바로 위의 [[gnd|GND]] 핀과 닿으면 [[short_circuit|합선]]으로 보드가 꺼지거나 상할 수 있어요. 또 모터처럼 전기를 아주 많이 쓰는 부품은 3V3에 직접 물리지 마세요.',
    functions: ['3.3V 안정화 전원 출력'],
    lessons: ['02_potentiometer'],
  },
];

export const PIN_TIER_META: Record<
  PinSafetyTier,
  { label: string; shortDesc: string; colorVar: string }
> = isEn()
  ? (Object.fromEntries(
      (Object.keys(PIN_TIER_META_KO) as PinSafetyTier[]).map((tier) => [
        tier,
        { ...PIN_TIER_META_KO[tier], ...EN_PIN_TIER_META[tier] },
      ])
    ) as Record<PinSafetyTier, { label: string; shortDesc: string; colorVar: string }>)
  : PIN_TIER_META_KO;

export const ESP32_PARTS: Esp32PartInfo[] = isEn()
  ? ESP32_PARTS_KO.map((part) => ({ ...part, ...EN_ESP32_PART_GUIDES[part.id] }))
  : ESP32_PARTS_KO;

export const ESP32_PINS: Esp32PinInfo[] = isEn()
  ? ESP32_PINS_KO.map((pin) => ({ ...pin, ...EN_ESP32_PIN_GUIDES[pin.id] }))
  : ESP32_PINS_KO;

export const ESP32_PART_MAP: Record<Esp32PartId, Esp32PartInfo> = Object.fromEntries(
  ESP32_PARTS.map((part) => [part.id, part])
) as Record<Esp32PartId, Esp32PartInfo>;

export const ESP32_PIN_MAP: Record<Esp32PinId, Esp32PinInfo> = Object.fromEntries(
  ESP32_PINS.map((pin) => [pin.id, pin])
) as Record<Esp32PinId, Esp32PinInfo>;

export function getEsp32Part(id: Esp32PartId): Esp32PartInfo {
  return ESP32_PART_MAP[id];
}

export function getEsp32Pin(id: Esp32PinId): Esp32PinInfo {
  return ESP32_PIN_MAP[id];
}
