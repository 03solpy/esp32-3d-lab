import { isEn } from '../i18n/lang';
import { EN_GLOSSARY_VISUALS } from '../i18n/enVisuals';

export interface GlossaryVisual {
  termId: string;
  kind: 'image' | 'svg';
  src?: string;
  svg?: string;
  alt: string;
  caption: string;
}

const SVG_VOLTAGE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="전압 높이 차이 물탱크 비유 도해">
  <defs>
    <linearGradient id="gv-volt-water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#5AA2EE" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#2B73C2" stop-opacity="0.95"/>
    </linearGradient>
    <marker id="gv-volt-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-caution, #C98A1A)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Height difference vertical bracket -->
  <line x1="22" y1="30" x2="22" y2="146" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8" stroke-dasharray="3 3"/>
  <line x1="17" y1="30" x2="27" y2="30" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <line x1="17" y1="146" x2="27" y2="146" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <rect x="30" y="68" width="44" height="36" rx="7" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.3"/>
  <text x="52" y="84" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">높이 차</text>
  <text x="52" y="97" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">3.3V</text>

  <!-- Elevated water tank (3.3V) -->
  <rect x="86" y="28" width="76" height="62" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.8"/>
  <rect x="90" y="44" width="68" height="42" rx="6" fill="url(#gv-volt-water)"/>
  <text x="124" y="69" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3.3V</text>
  <text x="124" y="21" text-anchor="middle" font-size="9.2" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">높은 물탱크 (+)</text>
  <!-- Stand legs -->
  <line x1="98" y1="90" x2="98" y2="148" stroke="var(--g-gnd, #59636B)" stroke-width="2.5"/>
  <line x1="150" y1="90" x2="150" y2="148" stroke="var(--g-gnd, #59636B)" stroke-width="2.5"/>

  <!-- Sloped glass pipe carrying pressure -->
  <path d="M162 72 C198 72, 200 132, 236 132" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="11" stroke-linecap="round" opacity="0.22"/>
  <path d="M162 72 C198 72, 200 132, 236 132" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="3" stroke-linecap="round"/>
  <!-- Pressure push arrow -->
  <path d="M180 62 Q204 72 214 96" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.2" marker-end="url(#gv-volt-arr)"/>
  <text x="228" y="72" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">미는 힘 (수압)</text>

  <!-- Ground basin (0V GND) -->
  <rect x="234" y="114" width="70" height="34" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-gnd, #59636B)" stroke-width="1.8"/>
  <text x="269" y="135" text-anchor="middle" font-size="11" font-weight="800" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">0V GND</text>
  <line x1="84" y1="148" x2="306" y2="148" stroke="var(--line, #C9D2CE)" stroke-width="2"/>
  <text x="196" y="166" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">높은 곳(3.3V)에서 낮은 바닥(0V)으로 전기가 밀려 내려와요</text>
</svg>`;

const SVG_LED_POLARITY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="LED 극성 긴 다리와 짧은 다리 일방통행 도해">
  <defs>
    <radialGradient id="gv-led-glow" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#FF7B68" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#C8402F" stop-opacity="0"/>
    </radialGradient>
    <marker id="gv-led-ok" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left: LED anatomy -->
  <circle cx="96" cy="64" r="36" fill="url(#gv-led-glow)"/>
  <!-- LED plastic dome -->
  <path d="M74 84 V56 A22 22 0 0 1 118 56 V84 Z" fill="#E3533F" stroke="#A62D1F" stroke-width="1.8"/>
  <!-- Highlight reflection -->
  <path d="M82 54 A14 14 0 0 1 92 42" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
  <!-- Rim (flat notch on right/cathode) -->
  <rect x="70" y="84" width="49" height="7" rx="2" fill="#C8402F" stroke="#A62D1F" stroke-width="1.4"/>
  <!-- Long leg (+) Anode -->
  <line x1="86" y1="91" x2="86" y2="152" stroke="var(--g-caution, #C98A1A)" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="86" cy="152" r="9" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="86" y="156" text-anchor="middle" font-size="11" font-weight="900" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">+</text>
  <!-- Short leg (-) Cathode -->
  <line x1="106" y1="91" x2="106" y2="132" stroke="var(--g-gnd, #59636B)" stroke-width="3.2" stroke-linecap="round"/>
  <circle cx="106" cy="132" r="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="106" y="136" text-anchor="middle" font-size="12" font-weight="900" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">-</text>
  <!-- Labels for legs -->
  <text x="44" y="148" text-anchor="middle" font-size="9.2" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">긴 다리</text>
  <text x="44" y="160" text-anchor="middle" font-size="8.2" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">(+ 애노드)</text>
  <text x="142" y="128" text-anchor="middle" font-size="9.2" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">짧은 다리</text>
  <text x="142" y="140" text-anchor="middle" font-size="8.2" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">(- 캐소드)</text>

  <!-- Right: One-way turnstile rules -->
  <rect x="174" y="24" width="130" height="58" rx="9" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="239" y="44" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ 정방향: 불 켜짐!</text>
  <text x="192" y="66" font-size="10.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">(+)</text>
  <line x1="214" y1="62" x2="262" y2="62" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" marker-end="url(#gv-led-ok)"/>
  <text x="272" y="66" font-size="10.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">(-)</text>

  <rect x="174" y="96" width="130" height="58" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <text x="239" y="116" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">✕ 거꾸로: 통과 차단</text>
  <text x="192" y="138" font-size="10.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">(-)</text>
  <line x1="214" y1="134" x2="246" y2="134" stroke="var(--g-avoid, #C8402F)" stroke-width="2.2" stroke-dasharray="3 3"/>
  <line x1="250" y1="125" x2="250" y2="143" stroke="var(--g-avoid, #C8402F)" stroke-width="3" stroke-linecap="round"/>
  <text x="272" y="138" font-size="10.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">(+)</text>
  <text x="239" y="168" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">반대로 꽂아도 타진 않아요</text>
</svg>`;

const SVG_SHORT_CIRCUIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="합선 쇼트 위험과 정상 회로 비교 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left: Danger short circuit -->
  <rect x="14" y="18" width="144" height="144" rx="10" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.8"/>
  <text x="86" y="38" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">⚠ 합선 (브레이크 0)</text>
  <!-- Direct wire loop -->
  <rect x="36" y="54" width="36" height="24" rx="5" fill="var(--g-avoid, #C8402F)"/>
  <text x="54" y="70" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3V3</text>
  <rect x="36" y="106" width="36" height="24" rx="5" fill="var(--g-input, #2B73C2)"/>
  <text x="54" y="122" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">GND</text>
  <path d="M72 66 H124 V118 H72" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Spark burst -->
  <polygon points="124,74 128,85 140,84 131,92 136,104 124,97 112,104 117,92 108,84 120,85" fill="#F59E0B" stroke="#C8402F" stroke-width="1.3"/>
  <text x="86" y="149" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">전류 폭주 · 보드 발열!</text>

  <!-- Right: Safe circuit with resistor + LED -->
  <rect x="166" y="18" width="140" height="144" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="236" y="38" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ 정상 안전 회로</text>
  <rect x="180" y="54" width="36" height="24" rx="5" fill="var(--g-safe, #1F8A57)"/>
  <text x="198" y="70" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3V3</text>
  <rect x="180" y="106" width="36" height="24" rx="5" fill="var(--g-input, #2B73C2)"/>
  <text x="198" y="122" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">GND</text>
  <path d="M216 66 H274 V118 H216" fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" stroke-linejoin="round"/>
  <!-- Resistor + LED load -->
  <rect x="256" y="75" width="36" height="34" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.6"/>
  <text x="274" y="90" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">220Ω</text>
  <text x="274" y="102" text-anchor="middle" font-size="8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">+ LED</text>
  <text x="236" y="149" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">부품·저항 거쳐 안전 순환</text>
</svg>`;

const SVG_INPUT_PULLUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="INPUT_PULLUP 내부 용수철 풀업 버튼 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left panel: Released (HIGH) -->
  <rect x="14" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="85" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">평소 (안 누름)</text>
  <!-- 3.3V ceiling -->
  <rect x="52" y="42" width="66" height="18" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="85" y="54.5" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3.3V HIGH</text>
  <!-- Brass spring -->
  <polyline points="85,60 85,66 78,70 92,76 78,82 92,88 85,92 85,98" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.2" stroke-linejoin="round"/>
  <!-- Pin node D27 pulled UP -->
  <circle cx="85" cy="98" r="5" fill="var(--g-safe, #1F8A57)"/>
  <text x="42" y="102" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">D27</text>
  <line x1="56" y1="98" x2="80" y2="98" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <!-- Open switch gap -->
  <line x1="85" y1="103" x2="85" y2="114" stroke="var(--g-gnd, #59636B)" stroke-width="2"/>
  <line x1="85" y1="114" x2="100" y2="124" stroke="var(--g-gnd, #59636B)" stroke-width="2.2" stroke-linecap="round"/>
  <line x1="85" y1="132" x2="85" y2="142" stroke="var(--g-input, #2B73C2)" stroke-width="2"/>
  <text x="85" y="155" text-anchor="middle" font-size="9" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">읽힘 = HIGH (1)</text>

  <!-- Right panel: Pressed (LOW) -->
  <rect x="164" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="235" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">버튼 누름! ↓</text>
  <rect x="202" y="42" width="66" height="18" rx="5" fill="var(--surface, #F6F8F7)"/>
  <text x="235" y="54.5" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">3.3V</text>
  <!-- Stretched spring -->
  <polyline points="235,60 235,66 229,72 241,80 229,88 241,96 235,102 235,112" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2" stroke-linejoin="round" opacity="0.75"/>
  <!-- Pin node D27 pulled DOWN to GND -->
  <circle cx="235" cy="112" r="5" fill="var(--g-input, #2B73C2)"/>
  <text x="192" y="116" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">D27</text>
  <line x1="206" y1="112" x2="230" y2="112" stroke="var(--g-input, #2B73C2)" stroke-width="2"/>
  <!-- Closed switch directly to GND -->
  <line x1="235" y1="112" x2="235" y2="140" stroke="var(--g-input, #2B73C2)" stroke-width="3"/>
  <rect x="194" y="140" width="82" height="18" rx="5" fill="var(--g-input, #2B73C2)"/>
  <text x="235" y="152.5" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">GND = LOW (0)</text>
</svg>`;

const SVG_INPUT_PULLDOWN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="INPUT_PULLDOWN 아래쪽 내부 용수철 풀다운 버튼 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left panel: Released (LOW) -->
  <rect x="14" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="85" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">평소 (안 누름)</text>
  <!-- 3.3V ceiling open -->
  <rect x="52" y="42" width="66" height="18" rx="5" fill="var(--surface, #F6F8F7)"/>
  <text x="85" y="54.5" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">3.3V</text>
  <!-- Open switch gap above -->
  <line x1="85" y1="60" x2="85" y2="69" stroke="var(--g-gnd, #59636B)" stroke-width="2"/>
  <line x1="85" y1="69" x2="100" y2="79" stroke="var(--g-gnd, #59636B)" stroke-width="2.2" stroke-linecap="round"/>
  <line x1="85" y1="86" x2="85" y2="95" stroke="var(--g-input, #2B73C2)" stroke-width="2"/>
  <!-- Pin node D27 pulled DOWN to GND -->
  <circle cx="85" cy="95" r="5" fill="var(--g-input, #2B73C2)"/>
  <text x="42" y="99" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">D27</text>
  <line x1="56" y1="95" x2="80" y2="95" stroke="var(--g-input, #2B73C2)" stroke-width="2"/>
  <!-- Bottom brass spring pulling to 0V GND -->
  <polyline points="85,100 85,106 78,110 92,116 78,122 92,128 85,132 85,138" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="44" y="138" width="82" height="18" rx="5" fill="var(--g-input, #2B73C2)"/>
  <text x="85" y="150.5" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">읽힘 = LOW (0)</text>

  <!-- Right panel: Pressed (HIGH) -->
  <rect x="164" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="235" y="34" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">버튼 누름! ↑</text>
  <!-- 3.3V ceiling closed -->
  <rect x="194" y="42" width="82" height="18" rx="5" fill="var(--g-safe, #1F8A57)"/>
  <text x="235" y="54.5" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3.3V = HIGH (1)</text>
  <!-- Closed switch directly to 3.3V -->
  <line x1="235" y1="60" x2="235" y2="86" stroke="var(--g-safe, #1F8A57)" stroke-width="3"/>
  <!-- Pin node D27 pulled UP to 3.3V -->
  <circle cx="235" cy="86" r="5" fill="var(--g-safe, #1F8A57)"/>
  <text x="192" y="90" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">D27</text>
  <line x1="206" y1="86" x2="230" y2="86" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <!-- Stretched bottom spring -->
  <polyline points="235,91 235,98 229,104 241,112 229,120 241,128 235,134 235,140" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2" stroke-linejoin="round" opacity="0.75"/>
  <rect x="202" y="140" width="66" height="18" rx="5" fill="var(--surface, #F6F8F7)"/>
  <text x="235" y="152.5" text-anchor="middle" font-size="9" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">0V GND</text>
</svg>`;

const SVG_BREADBOARD_STRIP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="브레드보드 내부 가로 5칸 금속 연결줄 단면 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Breadboard plastic body -->
  <rect x="18" y="24" width="284" height="114" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.8"/>
  <!-- Column headers -->
  <g font-family="ui-monospace, monospace" font-size="9" font-weight="800" fill="var(--muted, #55625D)">
    <text x="48" y="42" text-anchor="middle">A</text><text x="68" y="42" text-anchor="middle">B</text><text x="88" y="42" text-anchor="middle">C</text><text x="108" y="42" text-anchor="middle">D</text><text x="128" y="42" text-anchor="middle">E</text>
    <text x="192" y="42" text-anchor="middle">F</text><text x="212" y="42" text-anchor="middle">G</text><text x="232" y="42" text-anchor="middle">H</text><text x="252" y="42" text-anchor="middle">I</text><text x="272" y="42" text-anchor="middle">J</text>
  </g>
  <!-- Center trench divider -->
  <rect x="148" y="30" width="24" height="102" rx="4" fill="var(--sunk, #DCE3E0)"/>
  <text x="160" y="84" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif" transform="rotate(-90 160 84)">가운데 홈 (단절)</text>

  <!-- Row 16 brass metal strip Left (A-E) & Right (F-J) -->
  <rect x="38" y="50" width="100" height="20" rx="5" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.6"/>
  <rect x="182" y="50" width="100" height="20" rx="5" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <!-- Row 17 brass metal strip -->
  <rect x="38" y="78" width="100" height="20" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <rect x="182" y="78" width="100" height="20" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <!-- Row 18 -->
  <rect x="38" y="106" width="100" height="20" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <rect x="182" y="106" width="100" height="20" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>

  <!-- Holes -->
  <g fill="var(--fg, #121B18)">
    <circle cx="48" cy="60" r="3"/><circle cx="68" cy="60" r="3"/><circle cx="88" cy="60" r="3"/><circle cx="108" cy="60" r="3"/><circle cx="128" cy="60" r="3"/>
    <circle cx="192" cy="60" r="3"/><circle cx="212" cy="60" r="3"/><circle cx="232" cy="60" r="3"/><circle cx="252" cy="60" r="3"/><circle cx="272" cy="60" r="3"/>
    <circle cx="48" cy="88" r="2.6" opacity="0.5"/><circle cx="68" cy="88" r="2.6" opacity="0.5"/><circle cx="88" cy="88" r="2.6" opacity="0.5"/><circle cx="108" cy="88" r="2.6" opacity="0.5"/><circle cx="128" cy="88" r="2.6" opacity="0.5"/>
    <circle cx="192" cy="88" r="2.6" opacity="0.5"/><circle cx="212" cy="88" r="2.6" opacity="0.5"/><circle cx="232" cy="88" r="2.6" opacity="0.5"/><circle cx="252" cy="88" r="2.6" opacity="0.5"/><circle cx="272" cy="88" r="2.6" opacity="0.5"/>
    <circle cx="48" cy="116" r="2.6" opacity="0.5"/><circle cx="68" cy="116" r="2.6" opacity="0.5"/><circle cx="88" cy="116" r="2.6" opacity="0.5"/><circle cx="108" cy="116" r="2.6" opacity="0.5"/><circle cx="128" cy="116" r="2.6" opacity="0.5"/>
    <circle cx="192" cy="116" r="2.6" opacity="0.5"/><circle cx="212" cy="116" r="2.6" opacity="0.5"/><circle cx="232" cy="116" r="2.6" opacity="0.5"/><circle cx="252" cy="116" r="2.6" opacity="0.5"/><circle cx="272" cy="116" r="2.6" opacity="0.5"/>
  </g>
  <!-- Bottom callouts -->
  <text x="88" y="156" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">A~E 가로 5칸 한 몸</text>
  <text x="232" y="156" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">F~J 가로 5칸 한 몸</text>
</svg>`;

const SVG_TACT_SWITCH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="4다리 택트 스위치 내부 도개교 연결 구조 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Switch housing -->
  <rect x="64" y="34" width="112" height="112" rx="14" fill="var(--raised, #FFFFFF)" stroke="var(--fg, #121B18)" stroke-width="2"/>
  <!-- 4 metal legs sticking out left/right -->
  <rect x="44" y="52" width="20" height="12" rx="3" fill="var(--g-caution, #C98A1A)"/>
  <rect x="44" y="116" width="20" height="12" rx="3" fill="var(--g-caution, #C98A1A)"/>
  <rect x="176" y="52" width="20" height="12" rx="3" fill="var(--g-input, #2B73C2)"/>
  <rect x="176" y="116" width="20" height="12" rx="3" fill="var(--g-input, #2B73C2)"/>

  <!-- Internal always-connected vertical rails -->
  <line x1="86" y1="58" x2="86" y2="122" stroke="var(--g-caution, #C98A1A)" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="154" y1="58" x2="154" y2="122" stroke="var(--g-input, #2B73C2)" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="64" y1="58" x2="86" y2="58" stroke="var(--g-caution, #C98A1A)" stroke-width="3"/>
  <line x1="64" y1="122" x2="86" y2="122" stroke="var(--g-caution, #C98A1A)" stroke-width="3"/>
  <line x1="154" y1="58" x2="176" y2="58" stroke="var(--g-input, #2B73C2)" stroke-width="3"/>
  <line x1="154" y1="122" x2="176" y2="122" stroke="var(--g-input, #2B73C2)" stroke-width="3"/>

  <!-- Center push button dome & bridge -->
  <circle cx="120" cy="90" r="22" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="2" stroke-dasharray="4 3"/>
  <line x1="94" y1="90" x2="146" y2="90" stroke="var(--g-safe, #1F8A57)" stroke-width="3.2" stroke-linecap="round"/>
  <text x="120" y="79" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">누를 때만</text>
  <text x="120" y="106" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">다리 연결!</text>

  <!-- Diagonal pin markers -->
  <circle cx="34" cy="58" r="9" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="34" y="61.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">1</text>
  <circle cx="206" cy="122" r="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.5"/>
  <text x="206" y="125.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">2</text>

  <!-- Legend box on right -->
  <rect x="220" y="34" width="86" height="112" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="263" y="54" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">배선 꿀팁</text>
  <text x="263" y="74" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">대각선 2다리</text>
  <text x="263" y="90" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">① → D27 핀</text>
  <text x="263" y="106" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">② → GND</text>
  <text x="263" y="130" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">방향 고민 끝!</text>
</svg>`;

const SVG_PWM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="PWM 펄스 폭 변조 듀티별 LED 밝기 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Row 1: 20% dim -->
  <rect x="16" y="16" width="288" height="44" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <text x="28" y="42" font-size="10" font-weight="800" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">20%</text>
  <polyline points="68,48 76,48 76,26 88,26 88,48 136,48 136,26 148,26 148,48 196,48 196,26 208,26 208,48 242,48"
            fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="276" cy="38" r="11" fill="#F59E0B" opacity="0.25" stroke="var(--g-caution, #C98A1A)" stroke-width="1.4"/>
  <text x="276" y="41" text-anchor="middle" font-size="8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">은은</text>

  <!-- Row 2: 50% medium -->
  <rect x="16" y="68" width="288" height="44" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <text x="28" y="94" font-size="10" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">50%</text>
  <polyline points="68,100 76,100 76,78 106,78 106,100 136,100 136,78 166,78 166,100 196,100 196,78 226,78 226,100 242,100"
            fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="276" cy="90" r="12" fill="#F59E0B" opacity="0.55" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="276" y="93" text-anchor="middle" font-size="8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">중간</text>

  <!-- Row 3: 85% bright -->
  <rect x="16" y="120" width="288" height="44" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.5"/>
  <text x="28" y="146" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">85%</text>
  <polyline points="68,152 76,152 76,130 126,130 126,152 136,152 136,130 186,130 186,152 196,152 196,130 240,130 240,152"
            fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="276" cy="142" r="15" fill="#F59E0B" opacity="0.3"/>
  <circle cx="276" cy="142" r="10.5" fill="#F59E0B" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="276" y="145" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFFFF" font-family="system-ui, sans-serif">밝음</text>
</svg>`;

const SVG_POTENTIOMETER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="가변저항 다이얼과 3개 다리 전압 분배 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Rotary dial base -->
  <circle cx="114" cy="82" r="52" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.6"/>
  <!-- Curved resistive carbon track -->
  <path d="M78 112 A46 46 0 1 1 150 112" fill="none" stroke="var(--g-gnd, #59636B)" stroke-width="9" stroke-linecap="round" opacity="0.35"/>
  <path d="M78 112 A46 46 0 0 1 114 36" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="9" stroke-linecap="round"/>
  <!-- Inner knob & brass wiper -->
  <circle cx="114" cy="82" r="24" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <line x1="114" y1="82" x2="114" y2="42" stroke="var(--g-safe, #1F8A57)" stroke-width="3.5" stroke-linecap="round"/>
  <circle cx="114" cy="82" r="5" fill="var(--g-caution, #C98A1A)"/>
  <!-- 3 legs -->
  <line x1="84" y1="132" x2="84" y2="150" stroke="var(--g-avoid, #C8402F)" stroke-width="3" stroke-linecap="round"/>
  <line x1="114" y1="134" x2="114" y2="150" stroke="var(--g-safe, #1F8A57)" stroke-width="3" stroke-linecap="round"/>
  <line x1="144" y1="132" x2="144" y2="150" stroke="var(--g-input, #2B73C2)" stroke-width="3" stroke-linecap="round"/>
  <text x="84" y="164" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">3V3</text>
  <text x="114" y="164" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">가운데</text>
  <text x="144" y="164" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">GND</text>

  <!-- Voltage readout card on right -->
  <rect x="184" y="24" width="120" height="132" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <text x="244" y="45" text-anchor="middle" font-size="10" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">가운데 다리 출력</text>
  <rect x="198" y="56" width="92" height="32" rx="7" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.3"/>
  <text x="244" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">1.65 V</text>
  <text x="244" y="106" text-anchor="middle" font-size="9" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D34 (ADC) = 2048</text>
  <text x="244" y="124" text-anchor="middle" font-size="8.6" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">왼쪽 돌리면 → 3.3V</text>
  <text x="244" y="139" text-anchor="middle" font-size="8.6" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">오른쪽 돌리면 → 0V</text>
</svg>`;

const SVG_GPIO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32 GPIO 범용 입출력 핀 도해">
  <defs>
    <marker id="gv-gpio-out" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
    <marker id="gv-gpio-in" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Center ESP32 board silhouette -->
  <rect x="122" y="34" width="76" height="114" rx="10" fill="var(--fg, #121B18)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <!-- Wi-Fi arcs above -->
  <path d="M148 26 A16 16 0 0 1 172 26" fill="none" stroke="var(--g-ctrl, #0E8C80)" stroke-width="2" stroke-linecap="round"/>
  <path d="M153 30 A9 9 0 0 1 167 30" fill="none" stroke="var(--g-ctrl, #0E8C80)" stroke-width="2" stroke-linecap="round"/>
  <!-- Metal RF shield inside board -->
  <rect x="136" y="46" width="48" height="38" rx="5" fill="#94A39D"/>
  <text x="160" y="69" text-anchor="middle" font-size="10" font-weight="800" fill="#121B18" font-family="ui-monospace, monospace">ESP32</text>
  <!-- Pin dots left & right -->
  <g fill="#E3B547">
    <circle cx="128" cy="96" r="2.5"/><circle cx="128" cy="108" r="2.5"/><circle cx="128" cy="120" r="2.5"/><circle cx="128" cy="132" r="2.5"/>
    <circle cx="192" cy="96" r="2.5"/><circle cx="192" cy="108" r="2.5"/><circle cx="192" cy="120" r="2.5"/><circle cx="192" cy="132" r="2.5"/>
  </g>
  <!-- USB plug bottom -->
  <rect x="148" y="146" width="24" height="12" rx="3" fill="var(--g-gnd, #59636B)"/>
  <text x="160" y="170" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">USB 전원·코드</text>

  <!-- Left branch: Input (Ear) -->
  <rect x="14" y="54" width="76" height="72" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="52" y="75" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">입력 (귀)</text>
  <text x="52" y="94" text-anchor="middle" font-size="9" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">버튼 · 센서</text>
  <text x="52" y="112" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D27 / D34</text>
  <line x1="90" y1="96" x2="120" y2="96" stroke="var(--g-input, #2B73C2)" stroke-width="2.4" marker-end="url(#gv-gpio-in)"/>

  <!-- Right branch: Output (Hand) -->
  <rect x="230" y="54" width="76" height="72" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="268" y="75" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">출력 (손)</text>
  <text x="268" y="94" text-anchor="middle" font-size="9" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">LED · 버저</text>
  <text x="268" y="112" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">D26 / D25</text>
  <line x1="198" y1="96" x2="226" y2="96" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4" marker-end="url(#gv-gpio-out)"/>
</svg>`;

const SVG_VCC_3V3 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="3.3V 전원 공급 도해">
  <defs>
    <marker id="gv-vcc-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
    <marker id="gv-vcc-arr-amber" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-caution, #C98A1A)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <g fill="var(--line, #C9D2CE)" opacity="0.55">
    <circle cx="24" cy="24" r="1.2"/><circle cx="56" cy="24" r="1.2"/><circle cx="88" cy="24" r="1.2"/>
    <circle cx="232" cy="24" r="1.2"/><circle cx="264" cy="24" r="1.2"/><circle cx="296" cy="24" r="1.2"/>
  </g>
  <rect x="16" y="54" width="56" height="44" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="44" y="73" text-anchor="middle" font-size="11" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">USB</text>
  <text x="44" y="88" text-anchor="middle" font-size="10" font-weight="600" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">5V 입력</text>
  <line x1="72" y1="76" x2="98" y2="76" stroke="var(--g-caution, #C98A1A)" stroke-width="2.4" marker-end="url(#gv-vcc-arr-amber)"/>
  <rect x="102" y="50" width="66" height="52" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <text x="135" y="72" text-anchor="middle" font-size="12" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3V3</text>
  <text x="135" y="88" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">안정 급수</text>
  <path d="M168 76 H196 M196 44 V108" fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="196" y1="44" x2="220" y2="44" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-vcc-arr)"/>
  <line x1="196" y1="76" x2="220" y2="76" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-vcc-arr)"/>
  <line x1="196" y1="108" x2="220" y2="108" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-vcc-arr)"/>
  <g font-family="system-ui, sans-serif" font-size="10" font-weight="600">
    <rect x="225" y="30" width="79" height="26" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
    <circle cx="236" cy="43" r="3.5" fill="var(--g-safe, #1F8A57)"/>
    <text x="245" y="47" fill="var(--fg, #121B18)">ESP32 칩</text>
    <rect x="225" y="63" width="79" height="26" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
    <circle cx="236" cy="76" r="3.5" fill="var(--g-safe, #1F8A57)"/>
    <text x="245" y="80" fill="var(--fg, #121B18)">가변저항</text>
    <rect x="225" y="96" width="79" height="26" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
    <circle cx="236" cy="109" r="3.5" fill="var(--g-safe, #1F8A57)"/>
    <text x="245" y="113" fill="var(--fg, #121B18)">센서 · OLED</text>
  </g>
  <line x1="20" y1="148" x2="300" y2="148" stroke="var(--g-input, #2B73C2)" stroke-width="2" stroke-dasharray="5 4"/>
  <rect x="116" y="137" width="88" height="22" rx="11" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.4"/>
  <text x="160" y="151" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">GND (0V 바닥)</text>
  <rect x="112" y="14" width="96" height="20" rx="10" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="160" y="27.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">표준 안전 전압 3.3V</text>
</svg>`;

const SVG_VIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="VIN 5V 전원 핀 도해">
  <defs>
    <marker id="gv-vin-arr-safe" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="64" width="60" height="52" rx="9" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <text x="46" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">VIN</text>
  <text x="46" y="103" text-anchor="middle" font-size="10" font-weight="700" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">5V 원수</text>
  <path d="M76 80 H116 V48 H152" fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4" marker-end="url(#gv-vin-arr-safe)"/>
  <rect x="158" y="24" width="144" height="48" rx="9" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="172" y="45" font-size="10.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ 5V 전용 부품 VCC</text>
  <text x="172" y="61" font-size="9.5" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">PIR 모션 센서 · 릴레이 모듈</text>
  <path d="M76 100 H116 V132 H152" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="2.2" stroke-dasharray="4 3"/>
  <circle cx="136" cy="132" r="10" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.8"/>
  <path d="M132 128 L140 136 M140 128 L132 136" stroke="var(--g-avoid, #C8402F)" stroke-width="2" stroke-linecap="round"/>
  <rect x="158" y="108" width="144" height="48" rx="9" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.6"/>
  <text x="172" y="129" font-size="10.5" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">✕ GPIO 신호 핀 직결 금지</text>
  <text x="172" y="145" font-size="9.5" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">신호 핀 한계 3.3V 초과 위험</text>
  <text x="46" y="138" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">USB 5V 직결</text>
</svg>`;

const SVG_CURRENT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="전류 흐름 양 비교 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="18" width="288" height="66" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
  <rect x="26" y="28" width="76" height="18" rx="9" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="64" y="40.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">안전 · 약 6mA</text>
  <rect x="26" y="54" width="214" height="20" rx="10" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <rect x="118" y="52" width="32" height="24" rx="4" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.6"/>
  <text x="134" y="67.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">220Ω</text>
  <g fill="var(--g-input, #2B73C2)">
    <circle cx="48" cy="64" r="3.8"/><circle cx="72" cy="64" r="3.8"/><circle cx="96" cy="64" r="3.8"/>
    <circle cx="170" cy="64" r="3.2"/><circle cx="196" cy="64" r="3.2"/><circle cx="222" cy="64" r="3.2"/>
  </g>
  <circle cx="272" cy="60" r="14" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="272" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">LED</text>

  <rect x="16" y="96" width="288" height="66" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.4"/>
  <rect x="26" y="106" width="96" height="18" rx="9" fill="var(--err-bg, #FCE6E3)"/>
  <text x="74" y="118.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">과전류 · 저항 없음!</text>
  <rect x="26" y="132" width="214" height="20" rx="10" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.6"/>
  <g fill="var(--g-avoid, #C8402F)">
    <circle cx="42" cy="142" r="4.5"/><circle cx="58" cy="142" r="4.5"/><circle cx="74" cy="142" r="4.5"/>
    <circle cx="90" cy="142" r="4.5"/><circle cx="106" cy="142" r="4.5"/><circle cx="122" cy="142" r="4.5"/>
    <circle cx="138" cy="142" r="4.5"/><circle cx="154" cy="142" r="4.5"/><circle cx="170" cy="142" r="4.5"/>
    <circle cx="186" cy="142" r="4.5"/><circle cx="202" cy="142" r="4.5"/><circle cx="218" cy="142" r="4.5"/>
  </g>
  <circle cx="272" cy="138" r="14" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.8"/>
  <text x="272" y="143" text-anchor="middle" font-size="14" font-weight="900" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">!</text>
</svg>`;

const SVG_OHM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="220옴과 10k옴 저항 세기 비교 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="18" width="136" height="144" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="84" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">220 Ω</text>
  <text x="84" y="53" text-anchor="middle" font-size="9.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">가벼운 브레이크</text>
  <line x1="28" y1="78" x2="140" y2="78" stroke="var(--g-gnd, #59636B)" stroke-width="2.4"/>
  <rect x="48" y="66" width="72" height="24" rx="8" fill="#E8D3A2" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <rect x="59" y="66.5" width="7" height="23" fill="#C8402F"/>
  <rect x="72" y="66.5" width="7" height="23" fill="#C8402F"/>
  <rect x="85" y="66.5" width="7" height="23" fill="#7A481E"/>
  <rect x="104" y="66.5" width="5" height="23" fill="#C98A1A"/>
  <rect x="34" y="106" width="100" height="14" rx="7" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <rect x="34" y="106" width="68" height="14" rx="7" fill="var(--g-safe, #1F8A57)" opacity="0.85"/>
  <text x="84" y="138" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">LED 보호 (적당히 통과)</text>
  <text x="84" y="152" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">약 6mA 흐름</text>

  <rect x="168" y="18" width="136" height="144" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="236" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">10 kΩ</text>
  <text x="236" y="53" text-anchor="middle" font-size="9.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">10,000Ω 강한 브레이크</text>
  <line x1="180" y1="78" x2="292" y2="78" stroke="var(--g-gnd, #59636B)" stroke-width="2.4"/>
  <rect x="200" y="66" width="72" height="24" rx="8" fill="#E8D3A2" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <rect x="211" y="66.5" width="7" height="23" fill="#7A481E"/>
  <rect x="224" y="66.5" width="7" height="23" fill="#1F2421"/>
  <rect x="237" y="66.5" width="7" height="23" fill="#E07A18"/>
  <rect x="256" y="66.5" width="5" height="23" fill="#C98A1A"/>
  <rect x="186" y="106" width="100" height="14" rx="7" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <rect x="186" y="106" width="14" height="14" rx="7" fill="var(--g-input, #2B73C2)"/>
  <text x="236" y="138" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">버튼 · 센서 전압 읽기</text>
  <text x="236" y="152" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">아주 미세한 전류</text>
</svg>`;

const SVG_OUTPUT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="OUTPUT 출력 모드 도해">
  <defs>
    <marker id="gv-out-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="34" width="96" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <text x="66" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <rect x="30" y="72" width="72" height="24" rx="6" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="66" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">OUTPUT</text>
  <text x="66" y="118" text-anchor="middle" font-size="9.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">밖으로 전기 밀기</text>
  <rect x="108" y="76" width="18" height="16" rx="3" fill="var(--g-caution, #C98A1A)"/>
  <line x1="130" y1="84" x2="196" y2="84" stroke="var(--g-safe, #1F8A57)" stroke-width="3.2" marker-end="url(#gv-out-arr)"/>
  <rect x="134" y="54" width="58" height="20" rx="10" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="163" y="67.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3.3V / 0V</text>
  <rect x="206" y="34" width="96" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <circle cx="254" cy="70" r="20" fill="var(--err-bg, #FCE6E3)"/>
  <path d="M244 76 V66 A10 10 0 0 1 264 66 V76 Z" fill="var(--g-avoid, #C8402F)"/>
  <line x1="249" y1="76" x2="249" y2="92" stroke="var(--g-gnd, #59636B)" stroke-width="2"/>
  <line x1="259" y1="76" x2="259" y2="88" stroke="var(--g-gnd, #59636B)" stroke-width="2"/>
  <text x="254" y="114" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">HIGH → 켜짐</text>
  <text x="254" y="131" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">LOW  → 꺼짐</text>
</svg>`;

const SVG_INPUT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="INPUT 입력 모드 도해">
  <defs>
    <marker id="gv-in-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="34" width="96" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <text x="66" y="60" text-anchor="middle" font-size="11" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">센서 · 버튼</text>
  <polyline points="34,94 48,94 48,74 68,74 68,94 82,94 82,74 98,74" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="2.4" stroke-linejoin="round"/>
  <text x="66" y="122" text-anchor="middle" font-size="9.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">바깥 신호 발생</text>
  <line x1="118" y1="88" x2="188" y2="88" stroke="var(--g-input, #2B73C2)" stroke-width="3.2" marker-end="url(#gv-in-arr)"/>
  <rect x="122" y="58" width="62" height="20" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.2"/>
  <text x="153" y="71.5" text-anchor="middle" font-size="9" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">신호 읽기</text>
  <rect x="200" y="34" width="102" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="2"/>
  <rect x="192" y="80" width="16" height="16" rx="3" fill="var(--g-caution, #C98A1A)"/>
  <text x="251" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <rect x="216" y="72" width="70" height="24" rx="6" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.4"/>
  <text x="251" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">INPUT</text>
  <text x="251" y="116" text-anchor="middle" font-size="9" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">digitalRead()</text>
  <text x="251" y="131" text-anchor="middle" font-size="9" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">가만히 귀 기울이기</text>
</svg>`;

const SVG_FLOATING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="플로팅 상태 흔들리는 신호 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="20" width="112" height="140" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="72" y="40" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">연결 끊긴 입력 핀</text>
  <ellipse cx="72" cy="76" rx="15" ry="18" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="72" y="81" text-anchor="middle" font-size="12" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">?</text>
  <path d="M72 94 Q64 106 74 116 Q82 126 70 136" fill="none" stroke="var(--g-gnd, #59636B)" stroke-width="1.8" stroke-dasharray="3 3"/>
  <path d="M40 66 L47 62 L44 70 L50 68" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.5"/>
  <path d="M98 70 L105 65 L102 73 L108 71" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.5"/>
  <text x="72" y="150" text-anchor="middle" font-size="8.8" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">주변 정전기·잡음 유입</text>

  <rect x="140" y="20" width="164" height="140" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="222" y="40" text-anchor="middle" font-size="10" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">값이 제멋대로 튐!</text>
  <line x1="154" y1="60" x2="290" y2="60" stroke="var(--g-safe, #1F8A57)" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
  <line x1="154" y1="110" x2="290" y2="110" stroke="var(--g-input, #2B73C2)" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
  <text x="155" y="56" font-size="8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">HIGH</text>
  <text x="155" y="121" font-size="8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">LOW</text>
  <polyline points="154,88 164,62 170,108 178,70 185,105 193,61 202,94 210,111 218,63 226,104 234,72 242,109 250,60 258,95 266,64 274,108 286,78"
            fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="2" stroke-linejoin="round"/>
  <rect x="154" y="130" width="136" height="20" rx="10" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="222" y="143.5" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">해결: INPUT_PULLUP 켜기</text>
</svg>`;

const SVG_HIGH_LOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="HIGH와 LOW 디지털 논리 상태 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <line x1="56" y1="52" x2="298" y2="52" stroke="var(--g-safe, #1F8A57)" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.55"/>
  <line x1="56" y1="128" x2="298" y2="128" stroke="var(--g-gnd, #59636B)" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.55"/>
  <text x="48" y="56" text-anchor="end" font-size="10.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3.3V</text>
  <text x="48" y="132" text-anchor="end" font-size="10.5" font-weight="800" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">0V</text>
  <rect x="64" y="52" width="70" height="76" fill="var(--ok-bg, #E3F3EA)" opacity="0.65"/>
  <rect x="204" y="52" width="70" height="76" fill="var(--ok-bg, #E3F3EA)" opacity="0.65"/>
  <polyline points="56,128 64,128 64,52 134,52 134,128 204,128 204,52 274,52 274,128 296,128"
            fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>
  <rect x="66" y="20" width="66" height="22" rx="11" fill="var(--g-safe, #1F8A57)"/>
  <text x="99" y="34.5" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">HIGH (1)</text>
  <rect x="206" y="20" width="66" height="22" rx="11" fill="var(--g-safe, #1F8A57)"/>
  <text x="239" y="34.5" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">HIGH (1)</text>
  <rect x="138" y="138" width="62" height="22" rx="11" fill="var(--raised, #FFFFFF)" stroke="var(--g-gnd, #59636B)" stroke-width="1.5"/>
  <text x="169" y="152.5" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">LOW (0)</text>
  <text x="99" y="94" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">켜짐 ON</text>
  <text x="169" y="94" text-anchor="middle" font-size="10" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">꺼짐 OFF</text>
  <text x="239" y="94" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">켜짐 ON</text>
</svg>`;

const SVG_POWER_RAIL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="브레드보드 세로 전원 레일 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="26" y="16" width="84" height="148" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.6"/>
  <rect x="44" y="24" width="16" height="132" rx="4" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.6"/>
  <text x="52" y="38" text-anchor="middle" font-size="12" font-weight="900" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">+</text>
  <rect x="76" y="24" width="16" height="132" rx="4" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="84" y="38" text-anchor="middle" font-size="13" font-weight="900" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">-</text>
  <g fill="var(--fg, #121B18)" opacity="0.65">
    <circle cx="52" cy="54" r="2.6"/><circle cx="52" cy="74" r="2.6"/><circle cx="52" cy="94" r="2.6"/><circle cx="52" cy="114" r="2.6"/><circle cx="52" cy="136" r="2.6"/>
    <circle cx="84" cy="54" r="2.6"/><circle cx="84" cy="74" r="2.6"/><circle cx="84" cy="94" r="2.6"/><circle cx="84" cy="114" r="2.6"/><circle cx="84" cy="136" r="2.6"/>
  </g>
  <path d="M52 54 H158" stroke="var(--g-avoid, #C8402F)" stroke-width="2" fill="none"/>
  <path d="M84 54 H158" stroke="var(--g-input, #2B73C2)" stroke-width="2" fill="none"/>
  <path d="M84 94 H158" stroke="var(--g-input, #2B73C2)" stroke-width="2" fill="none"/>
  <path d="M52 136 H158" stroke="var(--g-avoid, #C8402F)" stroke-width="2" fill="none"/>
  <path d="M84 136 H158" stroke="var(--g-input, #2B73C2)" stroke-width="2" fill="none"/>
  <g font-family="system-ui, sans-serif">
    <rect x="160" y="34" width="142" height="36" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
    <text x="172" y="50" font-size="10" font-weight="700" fill="var(--g-caution, #C98A1A)">ESP32 전원 공급</text>
    <text x="172" y="63" font-size="8.8" fill="var(--muted, #55625D)">3V3 → (+) / GND → (-)</text>
    <rect x="160" y="78" width="142" height="32" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
    <text x="172" y="98" font-size="9.5" font-weight="600" fill="var(--fg, #121B18)">LED · 버튼 공동 GND(-)</text>
    <rect x="160" y="118" width="142" height="36" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
    <text x="172" y="134" font-size="9.5" font-weight="600" fill="var(--fg, #121B18)">가변저항 · 센서 나눠 쓰기</text>
    <text x="172" y="147" font-size="8.5" fill="var(--muted, #55625D)">세로 한 줄 전체가 연결됨</text>
  </g>
</svg>`;

const SVG_SERIAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="시리얼 모니터 통신 도해">
  <defs>
    <marker id="gv-ser-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-ctrl, #0E8C80)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="48" width="66" height="84" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-ctrl, #0E8C80)" stroke-width="1.8"/>
  <rect x="28" y="60" width="42" height="24" rx="4" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)"/>
  <text x="49" y="75" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <text x="49" y="102" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">Serial.</text>
  <text x="49" y="114" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">println()</text>
  <line x1="84" y1="90" x2="128" y2="90" stroke="var(--g-ctrl, #0E8C80)" stroke-width="2.6" marker-end="url(#gv-ser-arr)"/>
  <text x="106" y="80" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-ctrl, #0E8C80)" font-family="ui-monospace, monospace">USB</text>
  <rect x="136" y="22" width="168" height="136" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.6"/>
  <path d="M136 32 Q136 22 146 22 H294 Q304 22 304 32 V44 H136 Z" fill="var(--sunk, #DCE3E0)"/>
  <circle cx="149" cy="33" r="3" fill="var(--g-avoid, #C8402F)"/>
  <circle cx="159" cy="33" r="3" fill="var(--g-caution, #C98A1A)"/>
  <circle cx="169" cy="33" r="3" fill="var(--g-safe, #1F8A57)"/>
  <text x="180" y="36.5" font-size="9" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">시리얼 모니터</text>
  <g font-family="ui-monospace, monospace" font-size="9.2">
    <text x="148" y="64" fill="var(--g-safe, #1F8A57)">&gt; LED ON (HIGH)</text>
    <text x="148" y="82" fill="var(--g-input, #2B73C2)">&gt; 버튼 눌림 감지!</text>
    <text x="148" y="100" fill="var(--fg, #121B18)">&gt; ADC = 2048 (1.65V)</text>
    <text x="148" y="118" fill="var(--muted, #55625D)">&gt; PWM 밝기: 50%</text>
  </g>
  <rect x="216" y="130" width="78" height="20" rx="6" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.1"/>
  <text x="255" y="143.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">115200 bps</text>
</svg>`;

const SVG_UART = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="UART TX RX 교차 연결 도해">
  <defs>
    <marker id="gv-uart-tx" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
    <marker id="gv-uart-rx" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="34" width="90" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.6"/>
  <text x="61" y="54" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">PC · USB 칩</text>
  <rect x="64" y="66" width="36" height="22" rx="5" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.3"/>
  <text x="82" y="81" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">TX</text>
  <rect x="64" y="106" width="36" height="22" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.3"/>
  <text x="82" y="121" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">RX</text>
  <text x="40" y="80" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">말하기</text>
  <text x="40" y="120" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">듣기</text>

  <rect x="214" y="34" width="90" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.6"/>
  <text x="259" y="54" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <rect x="220" y="66" width="36" height="22" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.3"/>
  <text x="238" y="81" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">RX0</text>
  <rect x="220" y="106" width="36" height="22" rx="5" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.3"/>
  <text x="238" y="121" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">TX0</text>
  <text x="280" y="80" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">듣기</text>
  <text x="280" y="120" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">말하기</text>

  <line x1="100" y1="77" x2="216" y2="77" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" marker-end="url(#gv-uart-tx)"/>
  <line x1="220" y1="117" x2="104" y2="117" stroke="var(--g-input, #2B73C2)" stroke-width="2.6" marker-end="url(#gv-uart-rx)"/>
  <text x="160" y="70" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">TX → RX (코드 전송)</text>
  <text x="160" y="134" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">RX ← TX (로그 응답)</text>
  <rect x="92" y="10" width="136" height="18" rx="9" fill="var(--warn-bg, #FCF1D8)"/>
  <text x="160" y="22.5" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">입(TX)은 상대 귀(RX)에 연결</text>
</svg>`;

const SVG_REGULATOR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="전압 레귤레이터 AMS1117 감압 도해">
  <defs>
    <marker id="gv-reg-in" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-caution, #C98A1A)"/>
    </marker>
    <marker id="gv-reg-out" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="20" y="42" width="54" height="102" rx="8" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="47" y="86" text-anchor="middle" font-size="14" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">5.0V</text>
  <text x="47" y="104" text-anchor="middle" font-size="9" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">USB 높은</text>
  <text x="47" y="116" text-anchor="middle" font-size="9" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">수압 입력</text>
  <line x1="76" y1="96" x2="112" y2="96" stroke="var(--g-caution, #C98A1A)" stroke-width="2.8" marker-end="url(#gv-reg-in)"/>
  <g fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.6" stroke-linecap="round" opacity="0.8">
    <path d="M144 48 Q140 41 144 34 Q148 27 144 20"/>
    <path d="M160 48 Q156 41 160 34 Q164 27 160 20"/>
    <path d="M176 48 Q172 41 176 34 Q180 27 176 20"/>
  </g>
  <text x="160" y="16" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">여분 1.7V 열로 방출</text>
  <rect x="136" y="54" width="48" height="10" rx="2" fill="var(--g-gnd, #59636B)"/>
  <rect x="118" y="64" width="84" height="62" rx="8" fill="var(--fg, #121B18)"/>
  <text x="160" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">AMS1117</text>
  <text x="160" y="109" text-anchor="middle" font-size="9" font-weight="600" fill="#A9BCB5" font-family="system-ui, sans-serif">감압 밸브</text>
  <rect x="130" y="126" width="8" height="16" rx="2" fill="var(--g-caution, #C98A1A)"/>
  <rect x="156" y="126" width="8" height="16" rx="2" fill="var(--g-caution, #C98A1A)"/>
  <rect x="182" y="126" width="8" height="16" rx="2" fill="var(--g-caution, #C98A1A)"/>
  <line x1="204" y1="96" x2="240" y2="96" stroke="var(--g-safe, #1F8A57)" stroke-width="2.8" marker-end="url(#gv-reg-out)"/>
  <rect x="246" y="72" width="54" height="72" rx="8" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="273" y="104" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3.3V</text>
  <text x="273" y="122" text-anchor="middle" font-size="9" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">안정 출력</text>
</svg>`;

const SVG_STRAPPING_PIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="스트래핑 핀 부팅 순간 확인 도해">
  <defs>
    <marker id="gv-strap-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--muted, #55625D)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="24" width="128" height="82" rx="10" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="80" y="44" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">⚡ 전원 켜지는 찰나</text>
  <text x="80" y="61" text-anchor="middle" font-size="9" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">부팅 모드 확인 핀:</text>
  <g font-family="ui-monospace, monospace" font-size="9.5" font-weight="800">
    <rect x="26" y="70" width="26" height="22" rx="5" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)"/>
    <text x="39" y="85" text-anchor="middle" fill="var(--g-caution, #C98A1A)">D2</text>
    <rect x="56" y="70" width="26" height="22" rx="5" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)"/>
    <text x="69" y="85" text-anchor="middle" fill="var(--g-caution, #C98A1A)">D5</text>
    <rect x="86" y="70" width="26" height="22" rx="5" fill="var(--raised, #FFFFFF)" stroke="var(--g-avoid, #C8402F)"/>
    <text x="99" y="85" text-anchor="middle" fill="var(--g-avoid, #C8402F)">D12</text>
    <rect x="115" y="70" width="24" height="22" rx="5" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)"/>
    <text x="127" y="85" text-anchor="middle" fill="var(--g-caution, #C98A1A)">15</text>
  </g>
  <line x1="148" y1="65" x2="176" y2="65" stroke="var(--muted, #55625D)" stroke-width="2.2" marker-end="url(#gv-strap-arr)"/>
  <rect x="182" y="24" width="122" height="82" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <text x="243" y="46" text-anchor="middle" font-size="10" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">부팅 완료 후</text>
  <text x="243" y="66" text-anchor="middle" font-size="9.2" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">일반 GPIO처럼 동작</text>
  <text x="243" y="86" text-anchor="middle" font-size="8.8" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">D12 HIGH면 부팅 오류!</text>
  <rect x="16" y="120" width="288" height="42" rx="9" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.4"/>
  <text x="160" y="138" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ 초보자 추천 안전 핀부터 사용하세요</text>
  <text x="160" y="153" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">D25 · D26 · D27 · D32 · D33</text>
</svg>`;

const SVG_INPUT_ONLY_PIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="입력 전용 핀 D34 D35 VP VN 도해">
  <defs>
    <marker id="gv-io-in" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="16" width="284" height="32" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.5"/>
  <text x="160" y="36" text-anchor="middle" font-size="11" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D34 · D35 · VP(36) · VN(39)</text>
  <rect x="18" y="60" width="136" height="102" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.5"/>
  <text x="86" y="81" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ 읽기 전용 (마이크)</text>
  <line x1="34" y1="104" x2="128" y2="104" stroke="var(--g-input, #2B73C2)" stroke-width="3" marker-end="url(#gv-io-in)"/>
  <text x="86" y="128" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">가변저항 · 광센서</text>
  <text x="86" y="146" text-anchor="middle" font-size="9" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">ADC1 (Wi-Fi 안전)</text>
  <rect x="166" y="60" width="136" height="102" rx="10" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.5"/>
  <text x="234" y="81" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">✕ 불가능한 기능</text>
  <rect x="180" y="94" width="108" height="24" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.2"/>
  <text x="234" y="110" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">OUTPUT ✕ (LED 불가)</text>
  <rect x="180" y="126" width="108" height="24" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.2"/>
  <text x="234" y="142" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">내부 PULLUP ✕</text>
</svg>`;

const SVG_DAC = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="DAC 진짜 아날로그 출력과 PWM 비교 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="16" width="288" height="62" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
  <text x="28" y="34" font-size="9.5" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">PWM (빠른 ON/OFF 깜빡임)</text>
  <polyline points="28,66 44,66 44,44 64,44 64,66 86,66 86,44 114,44 114,66 136,66 136,44 176,44 176,66 198,66 198,44 248,44 248,66 290,66"
            fill="none" stroke="var(--g-gnd, #59636B)" stroke-width="2" stroke-linejoin="round"/>
  <rect x="16" y="90" width="288" height="74" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="28" y="109" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">DAC (진짜 부드러운 중간 전압 · D25 / D26)</text>
  <text x="28" y="126" font-size="8.2" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">3.3V</text>
  <text x="28" y="155" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">0V</text>
  <path d="M56 150 C88 150, 102 118, 134 118 C166 118, 180 150, 212 150 C244 150, 258 118, 290 118"
        fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="3" stroke-linecap="round"/>
  <circle cx="173" cy="134" r="4" fill="var(--g-caution, #C98A1A)"/>
  <text x="173" y="157" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">dacWrite(25, 128) = 1.65V</text>
</svg>`;

const SVG_I2C = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="I2C SDA SCL 두 선 공유 통신 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="34" width="78" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="55" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <text x="55" y="70" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">지휘자</text>
  <rect x="26" y="82" width="58" height="20" rx="5" fill="var(--warn-bg, #FCF1D8)"/>
  <text x="55" y="95.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">D22 SCL</text>
  <rect x="26" y="110" width="58" height="20" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="55" y="123.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">D21 SDA</text>

  <line x1="94" y1="92" x2="296" y2="92" stroke="var(--g-caution, #C98A1A)" stroke-width="2.6" stroke-linecap="round"/>
  <line x1="94" y1="120" x2="296" y2="120" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" stroke-linecap="round"/>
  <text x="122" y="85" font-size="8.2" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">박자(SCL)</text>
  <text x="122" y="135" font-size="8.2" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">데이터(SDA)</text>

  <line x1="186" y1="68" x2="186" y2="92" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <line x1="204" y1="68" x2="204" y2="120" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <circle cx="186" cy="92" r="3.5" fill="var(--g-caution, #C98A1A)"/>
  <circle cx="204" cy="120" r="3.5" fill="var(--g-safe, #1F8A57)"/>
  <rect x="160" y="20" width="70" height="48" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.5"/>
  <text x="195" y="40" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">OLED 화면</text>
  <text x="195" y="56" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">주소 0x3C</text>

  <line x1="262" y1="68" x2="262" y2="92" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <line x1="280" y1="68" x2="280" y2="120" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <circle cx="262" cy="92" r="3.5" fill="var(--g-caution, #C98A1A)"/>
  <circle cx="280" cy="120" r="3.5" fill="var(--g-safe, #1F8A57)"/>
  <rect x="238" y="20" width="68" height="48" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-power, #7C4DDB)" stroke-width="1.5"/>
  <text x="272" y="40" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">온습도 센서</text>
  <text x="272" y="56" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">주소 0x76</text>
  <text x="220" y="160" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">두 가닥 선에 여러 부품을 나란히 연결</text>
</svg>`;

const SVG_WIFI_HTTP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32와 PC 로컬 AI 서버가 Wi-Fi HTTP JSON으로 통신하는 도해">
  <defs>
    <marker id="gv-wh-r" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
    <marker id="gv-wh-l" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="42" width="84" height="96" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="58" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <text x="58" y="88" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">센서 · LED</text>
  <rect x="28" y="102" width="60" height="22" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="58" y="116" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">WiFiClient</text>

  <rect x="216" y="42" width="88" height="96" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-power, #7C4DDB)" stroke-width="1.8"/>
  <text x="260" y="70" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">PC 로컬 AI</text>
  <text x="260" y="88" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">:8000/think</text>
  <rect x="228" y="102" width="64" height="22" rx="5" fill="var(--surface-2, #E9EEEC)"/>
  <text x="260" y="116" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">llama.cpp</text>

  <line x1="104" y1="68" x2="210" y2="68" stroke="var(--g-input, #2B73C2)" stroke-width="2.4" marker-end="url(#gv-wh-r)"/>
  <text x="157" y="59" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">POST {light:18}</text>

  <line x1="210" y1="112" x2="104" y2="112" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4" marker-end="url(#gv-wh-l)"/>
  <text x="157" y="128" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">JSON {led:"on"}</text>
  <text x="160" y="162" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">같은 공유기 안에서 빠르고 안전하게 대화해요</text>
</svg>`;

const SVG_TOOL_CALLING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="AI가 JSON 도구 호출 명령을 내보내 ESP32 부품을 제어하는 도해">
  <defs>
    <marker id="gv-tc-a" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--accent, #B47A1E)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="14" y="32" width="76" height="96" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-power, #7C4DDB)" stroke-width="1.6"/>
  <text x="52" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">LFM3 AI</text>
  <text x="52" y="84" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">"어둡네!</text>
  <text x="52" y="99" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">불 켜자"</text>

  <line x1="92" y1="80" x2="112" y2="80" stroke="var(--accent, #B47A1E)" stroke-width="2.2" marker-end="url(#gv-tc-a)"/>

  <rect x="116" y="34" width="102" height="92" rx="9" fill="var(--code-bg, #1C2522)" stroke="var(--accent, #B47A1E)" stroke-width="1.5"/>
  <text x="167" y="54" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--accent, #E0A84B)" font-family="ui-monospace, monospace">JSON 주문서</text>
  <text x="125" y="75" font-size="8.3" font-weight="700" fill="#D5EBE0" font-family="ui-monospace, monospace">{"tool":</text>
  <text x="131" y="91" font-size="8.3" font-weight="700" fill="#82E0AA" font-family="ui-monospace, monospace">"set_led",</text>
  <text x="131" y="107" font-size="8.3" font-weight="700" fill="#F9E79F" font-family="ui-monospace, monospace">"on": true}</text>

  <line x1="220" y1="80" x2="240" y2="80" stroke="var(--accent, #B47A1E)" stroke-width="2.2" marker-end="url(#gv-tc-a)"/>

  <rect x="244" y="32" width="62" height="96" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <circle cx="275" cy="68" r="14" fill="var(--g-caution, #E0A84B)" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <text x="275" y="104" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">LED ON</text>
  <text x="160" y="156" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">말 대신 약속된 JSON 명령으로 하드웨어를 정확히 움직여요</text>
</svg>`;

const SVG_LDR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="LDR 조도센서가 밝기에 따라 아날로그 신호 전압을 바꾸는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <circle cx="64" cy="48" r="16" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <path d="M64 22v6M64 68v6M38 48h6M84 48h6M46 30l4 4M78 62l4 4M82 30l-4 4M50 62l-4 4" stroke="var(--g-caution, #C98A1A)" stroke-width="2" stroke-linecap="round"/>
  <path d="M84 58 L112 72" stroke="var(--g-caution, #C98A1A)" stroke-width="2" stroke-dasharray="4 3"/>

  <rect x="116" y="40" width="84" height="72" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.8"/>
  <circle cx="158" cy="68" r="16" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <path d="M146 64 q6 -6 12 0 t12 0 M146 72 q6 6 12 0 t12 0" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.8"/>
  <text x="158" y="101" text-anchor="middle" font-size="9" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">LDR 모듈</text>
  <text x="132" y="128" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">3V3</text>
  <text x="158" y="128" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">SIG</text>
  <text x="184" y="128" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">GND</text>

  <rect x="218" y="34" width="86" height="86" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="261" y="56" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D34 (ADC1)</text>
  <text x="261" y="78" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">밝음 → 숫자 큼</text>
  <text x="261" y="98" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">어둠 → 숫자 작음</text>
  <text x="160" y="160" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">빛의 밝기를 0~4095 숫자로 읽어 방이 어두운지 알아내요</text>
</svg>`;

const SVG_DHT11 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="파란 격자 모양 DHT11 센서가 온도와 습도를 디지털 DATA 선 하나로 보내는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="26" y="34" width="76" height="84" rx="8" fill="#2D82C9" stroke="#1E5F96" stroke-width="2"/>
  <g stroke="#EBF5FD" stroke-width="1.4" opacity="0.85">
    <line x1="40" y1="48" x2="88" y2="48"/><line x1="40" y1="60" x2="88" y2="60"/><line x1="40" y1="72" x2="88" y2="72"/><line x1="40" y1="84" x2="88" y2="84"/>
    <line x1="52" y1="44" x2="52" y2="90"/><line x1="64" y1="44" x2="64" y2="90"/><line x1="76" y1="44" x2="76" y2="90"/>
  </g>
  <text x="64" y="109" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">DHT11</text>
  <text x="42" y="134" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">3V3</text>
  <text x="64" y="134" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">DATA</text>
  <text x="86" y="134" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">GND</text>

  <polyline points="112,76 124,76 124,58 134,58 134,76 144,76 144,58 160,58 160,76 172,76 172,58 182,58 182,76 196,76"
            fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" stroke-linejoin="round"/>
  <text x="154" y="96" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">디지털 신호 1가닥</text>

  <rect x="204" y="34" width="96" height="84" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="252" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">24.5°C</text>
  <text x="252" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">50% RH</text>
  <text x="252" y="106" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">2초마다 읽기</text>
  <text x="160" y="160" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">DATA 핀 한 줄로 현재 온도와 습도를 함께 보내줘요</text>
</svg>`;

const SVG_PIR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="PIR 인체감지 센서가 VIN 5V 전원을 받고 움직임 감지 시 OUT 핀으로 3.3V HIGH를 출력하는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <circle cx="52" cy="54" r="9" fill="var(--g-caution, #C98A1A)"/>
  <path d="M52 65 v26 M38 75 h28 M52 91 l-10 18 M52 91 l10 18" stroke="var(--g-caution, #C98A1A)" stroke-width="3" stroke-linecap="round"/>
  <path d="M80 62 q8 10 0 20 M90 56 q10 16 0 32" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="2" stroke-linecap="round"/>

  <rect x="114" y="42" width="84" height="74" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <circle cx="156" cy="74" r="22" fill="#F2F6F5" stroke="var(--line, #9AA8A3)" stroke-width="1.6"/>
  <path d="M138 74 h36 M156 56 v36" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <text x="156" y="109" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">HC-SR501</text>

  <rect x="214" y="34" width="90" height="90" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <rect x="224" y="44" width="70" height="20" rx="5" fill="var(--err-bg, #FCE6E3)"/>
  <text x="259" y="57.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">VCC → VIN 5V</text>
  <rect x="224" y="70" width="70" height="20" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="259" y="83.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">OUT → 3.3V</text>
  <rect x="224" y="96" width="70" height="18" rx="5" fill="var(--surface-2, #E9EEEC)"/>
  <text x="259" y="108.5" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">GND → GND</text>
  <text x="160" y="158" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">전원은 VIN(5V)에 꽂고, OUT은 3.3V 신호라 GPIO에 안전해요</text>
</svg>`;

const SVG_BUZZER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="피에조 부저의 플러스와 마이너스 다리에 신호를 보내 알림음을 내는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <circle cx="110" cy="82" r="38" fill="#252B2E" stroke="var(--fg, #121B18)" stroke-width="2"/>
  <circle cx="110" cy="82" r="10" fill="#D5B263"/>
  <text x="86" y="64" font-size="13" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">+</text>
  <line x1="96" y1="120" x2="96" y2="142" stroke="var(--g-avoid, #C8402F)" stroke-width="3"/>
  <line x1="124" y1="120" x2="124" y2="142" stroke="var(--g-gnd, #59636B)" stroke-width="3"/>
  <text x="96" y="156" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">+ (GPIO)</text>
  <text x="128" y="156" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">- (GND)</text>

  <path d="M164 66 q12 16 0 32 M180 54 q18 28 0 56 M196 42 q24 40 0 80" fill="none" stroke="var(--accent, #B47A1E)" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="226" y="52" width="76" height="58" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--accent, #B47A1E)" stroke-width="1.5"/>
  <text x="264" y="74" text-anchor="middle" font-size="9" font-weight="800" fill="var(--accent, #B47A1E)" font-family="ui-monospace, monospace">tone()</text>
  <text x="264" y="94" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">삐! 알림음</text>
</svg>`;

const SVG_OLED = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="0.96인치 I2C OLED 화면에 모델 이름과 표정 문구가 표시되는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="44" y="20" width="232" height="114" rx="10" fill="#183A6B" stroke="#10284B" stroke-width="2"/>
  <g font-size="7.5" font-weight="800" fill="#E6EEF9" font-family="ui-monospace, monospace">
    <circle cx="116" cy="30" r="3" fill="#D5B263"/><text x="116" y="42" text-anchor="middle">GND</text>
    <circle cx="146" cy="30" r="3" fill="#D5B263"/><text x="146" y="42" text-anchor="middle">VCC</text>
    <circle cx="176" cy="30" r="3" fill="#D5B263"/><text x="176" y="42" text-anchor="middle">SCL</text>
    <circle cx="206" cy="30" r="3" fill="#D5B263"/><text x="206" y="42" text-anchor="middle">SDA</text>
  </g>
  <rect x="64" y="48" width="192" height="74" rx="5" fill="#0A1014" stroke="#395B88" stroke-width="1.5"/>
  <text x="74" y="64" font-size="8.5" font-weight="800" fill="#F2D06B" font-family="ui-monospace, monospace">[LFM3]  (^_^)</text>
  <text x="74" y="86" font-size="10.5" font-weight="800" fill="#5CE1E6" font-family="ui-monospace, monospace">DeskMind READY</text>
  <text x="74" y="106" font-size="9" font-weight="700" fill="#A6E3E9" font-family="ui-monospace, monospace">24C 50% LIGHT:65</text>
  <text x="160" y="158" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">3.3V 전원과 I2C(D22 SCL · D21 SDA) 4가닥으로 표정·상태를 띄워요</text>
</svg>`;

const SVG_OBSTACLE_SENSOR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="적외선 장애물 센서가 IR 빛을 쏘고 반사광을 받아 OUT을 LOW(0)로 내리는 도해">
  <defs>
    <marker id="gv-obs-a" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-avoid, #C8402F)"/>
    </marker>
    <marker id="gv-obs-b" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="22" y="34" width="96" height="84" rx="9" fill="#1E4E8C" stroke="#13335C" stroke-width="1.8"/>
  <circle cx="112" cy="58" r="9" fill="#E3F3FD" stroke="#7FB8E6" stroke-width="1.5"/>
  <circle cx="112" cy="92" r="9" fill="#1D2226" stroke="#6B7880" stroke-width="1.5"/>
  <rect x="52" y="56" width="24" height="24" rx="4" fill="#3B82F6" stroke="#DCEBFF" stroke-width="1.2"/>
  <path d="M64 62v12M58 68h12" stroke="#FFFFFF" stroke-width="1.8"/>
  <circle cx="42" cy="100" r="5" fill="#EF4444"/>
  <text x="68" y="48" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">IR 모듈</text>
  <text x="72" y="106" text-anchor="middle" font-size="7.5" font-weight="700" fill="#FDE68A" font-family="ui-monospace, monospace">OUT=LOW!</text>

  <line x1="126" y1="58" x2="216" y2="70" stroke="var(--g-avoid, #C8402F)" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#gv-obs-a)"/>
  <line x1="216" y1="80" x2="126" y2="92" stroke="var(--g-input, #2B73C2)" stroke-width="2.2" marker-end="url(#gv-obs-b)"/>
  <text x="172" y="53" text-anchor="middle" font-size="8" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">IR 발사</text>
  <text x="172" y="105" text-anchor="middle" font-size="8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">반사광 수신</text>

  <rect x="224" y="34" width="72" height="84" rx="10" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="260" y="72" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">장애물</text>
  <text x="260" y="90" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">손 / 벽</text>

  <text x="160" y="146" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">Active LOW: 감지 시 0(LOW) · 평상시 1(HIGH)</text>
  <text x="160" y="164" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">3.3V 전원으로 연결하고 파란 십자 나사로 거리를 맞춰요</text>
</svg>`;

const SVG_RGB_LED = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="4핀 RGB LED의 빨강 초록 파랑 빛이 섞여 무지개색을 만들고 각 다리에 220옴 저항이 연결된 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <circle cx="92" cy="70" r="32" fill="#EF4444" opacity="0.32"/>
  <circle cx="118" cy="70" r="32" fill="#22C55E" opacity="0.32"/>
  <circle cx="105" cy="92" r="32" fill="#3B82F6" opacity="0.32"/>
  <text x="72" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626" font-family="ui-monospace, monospace">R</text>
  <text x="138" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#16A34A" font-family="ui-monospace, monospace">G</text>
  <text x="105" y="114" text-anchor="middle" font-size="10" font-weight="800" fill="#2563EB" font-family="ui-monospace, monospace">B</text>
  <text x="105" y="81" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">색 혼합</text>

  <path d="M210 78 V52 a24 24 0 0 1 48 0 V78 Z" fill="var(--raised, #FFFFFF)" stroke="var(--line-strong, #8B9A94)" stroke-width="2"/>
  <line x1="204" y1="78" x2="264" y2="78" stroke="var(--line-strong, #8B9A94)" stroke-width="2.5"/>
  <line x1="214" y1="78" x2="214" y2="120" stroke="#DC2626" stroke-width="2.6"/>
  <line x1="227" y1="78" x2="227" y2="132" stroke="var(--fg, #121B18)" stroke-width="3"/>
  <line x1="240" y1="78" x2="240" y2="120" stroke="#16A34A" stroke-width="2.6"/>
  <line x1="253" y1="78" x2="253" y2="120" stroke="#2563EB" stroke-width="2.6"/>
  <text x="214" y="144" text-anchor="middle" font-size="8.2" font-weight="800" fill="#DC2626" font-family="ui-monospace, monospace">R</text>
  <text x="227" y="148" text-anchor="middle" font-size="7.8" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">GND</text>
  <text x="240" y="144" text-anchor="middle" font-size="8.2" font-weight="800" fill="#16A34A" font-family="ui-monospace, monospace">G</text>
  <text x="253" y="144" text-anchor="middle" font-size="8.2" font-weight="800" fill="#2563EB" font-family="ui-monospace, monospace">B</text>
  <text x="160" y="168" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">가장 긴 다리는 GND, R·G·B 다리마다 220Ω 저항을 1개씩 달아요</text>
</svg>`;

const SVG_RELAY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32의 작은 신호가 5V 릴레이 전자석을 움직여 스위치 접점을 딸깍 여닫는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="34" width="84" height="92" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="60" y="58" text-anchor="middle" font-size="10" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <rect x="30" y="70" width="60" height="20" rx="5" fill="var(--err-bg, #FCE6E3)"/>
  <text x="60" y="83" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">VIN (5V)</text>
  <rect x="30" y="96" width="60" height="20" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="60" y="109" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">D26 / D27</text>

  <line x1="102" y1="80" x2="132" y2="80" stroke="var(--g-avoid, #C8402F)" stroke-width="2.4"/>
  <line x1="102" y1="106" x2="132" y2="106" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4"/>

  <rect x="132" y="26" width="166" height="108" rx="10" fill="#1F2937" stroke="#111827" stroke-width="1.8"/>
  <rect x="148" y="38" width="60" height="58" rx="6" fill="#2563EB" stroke="#93C5FD" stroke-width="1.4"/>
  <text x="178" y="64" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">CH1</text>
  <text x="178" y="80" text-anchor="middle" font-size="8" font-weight="700" fill="#DBEAFE" font-family="system-ui, sans-serif">딸깍!</text>
  <rect x="222" y="38" width="60" height="58" rx="6" fill="#2563EB" stroke="#93C5FD" stroke-width="1.4"/>
  <text x="252" y="64" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">CH2</text>
  <text x="252" y="80" text-anchor="middle" font-size="8" font-weight="700" fill="#DBEAFE" font-family="system-ui, sans-serif">전자석</text>
  <circle cx="178" cy="114" r="5" fill="#22C55E"/>
  <circle cx="252" cy="114" r="5" fill="#EF4444"/>
  <text x="215" y="118" text-anchor="middle" font-size="7.8" font-weight="700" fill="#FDE68A" font-family="ui-monospace, monospace">상태 LED</text>

  <text x="160" y="158" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">주의: 입문 실습에서는 220V 가전 연결 금지! 5V 신호만 체험해요</text>
</svg>`;

const SVG_ACTIVE_BUZZER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="액티브 버저에 HIGH 신호만 주면 내부 발진 회로로 바로 삐 소리가 나는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="42" width="94" height="76" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="65" y="68" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">digitalWrite</text>
  <text x="65" y="88" text-anchor="middle" font-size="11" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">HIGH (1)</text>
  <text x="65" y="106" text-anchor="middle" font-size="8.2" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">켜기만 하면 OK</text>

  <line x1="112" y1="80" x2="146" y2="80" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6"/>

  <circle cx="186" cy="80" r="34" fill="#1F2427" stroke="var(--fg, #121B18)" stroke-width="2"/>
  <circle cx="186" cy="80" r="9" fill="#D5B263"/>
  <text x="186" y="128" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">내부 발진 회로 내장</text>

  <path d="M234 62 q12 18 0 36 M250 50 q18 30 0 60" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="2.6" stroke-linecap="round"/>
  <text x="278" y="84" text-anchor="middle" font-size="11" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">삐~!</text>
  <text x="160" y="158" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">전원만 주면 고정된 톤의 경보음이 바로 울려요 (경보기용)</text>
</svg>`;

const SVG_PASSIVE_BUZZER = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="패시브 버저에 tone 함수로 도 미 솔 주파수 파형을 보내 멜로디를 연주하는 도해">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="34" width="124" height="92" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--accent, #B47A1E)" stroke-width="1.6"/>
  <text x="78" y="54" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--accent, #B47A1E)" font-family="ui-monospace, monospace">tone(25, Hz)</text>
  <polyline points="26,84 36,84 36,68 46,68 46,84 56,84 56,68 64,68 64,84 72,84 72,68 78,68 78,84 84,84 84,68 89,68 89,84 95,84 95,68 100,68 100,84 106,84 106,68 111,68 111,84 126,84"
            fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="2" stroke-linejoin="round"/>
  <text x="78" y="108" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">523Hz · 659Hz · 784Hz</text>

  <line x1="140" y1="80" x2="164" y2="80" stroke="var(--accent, #B47A1E)" stroke-width="2.4"/>

  <circle cx="198" cy="80" r="30" fill="#232A2E" stroke="var(--fg, #121B18)" stroke-width="2"/>
  <circle cx="198" cy="80" r="8" fill="#6EC6CA"/>
  <text x="198" y="124" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">바닥에 초록 PCB</text>

  <text x="256" y="64" font-size="15" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">♪ 도</text>
  <text x="272" y="88" font-size="15" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">♫ 미</text>
  <text x="256" y="112" font-size="15" font-weight="800" fill="var(--accent, #B47A1E)" font-family="system-ui, sans-serif">♬ 솔</text>
  <text x="160" y="158" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">주파수를 바꿔 주면 웰컴 차임벨·멜로디를 자유롭게 연주해요</text>
</svg>`;

const KO_GLOSSARY_VISUALS: Record<string, GlossaryVisual> = {
  // ── 3 Nano Banana editorial PNG illustrations (verified in public/images/glossary/) ──
  gnd: {
    termId: 'gnd',
    kind: 'image',
    src: '/images/glossary/gnd.png',
    alt: '수도꼭지에서 나온 물이 투명 파이프와 램프를 지나 파란 하수구로 돌아가는 GND 순환 비유 일러스트',
    caption: '수도꼭지(전원)에서 나온 물이 램프를 돌리고 하수구(GND · 0V)로 빠져야 한 바퀴 순환이 완성돼요.',
  },
  resistance: {
    termId: 'resistance',
    kind: 'image',
    src: '/images/glossary/resistance.png',
    alt: '넓은 투명 수도관이 황동 저항 밸브 병목을 지나며 물방울 흐름을 차분하게 늦추는 저항 비유 일러스트',
    caption: '좁은 수도관 목처럼 저항은 전기가 폭주하지 않도록 흐름을 안전하게 조절해 줘요.',
  },
  adc: {
    termId: 'adc',
    kind: 'image',
    src: '/images/glossary/adc.png',
    alt: '부드러운 파란 아날로그 파동이 초록 변환 프리즘을 지나 계단식 디지털 블록으로 바뀌는 ADC 비유 일러스트',
    caption: '부드럽게 변하는 연속 전압을 4,096칸(0~4095) 계단 눈금 숫자로 정밀하게 변환해 읽어요.',
  },

  // ── 25 bespoke inline editorial SVG diagrams (zero external dependencies, theme-aware) ──
  vcc_3v3: {
    termId: 'vcc_3v3',
    kind: 'svg',
    svg: SVG_VCC_3V3,
    alt: 'USB 5V가 3.3V로 안정화되어 ESP32와 센서에 공급되는 전원 도해',
    caption: 'USB 5V를 안전하게 낮춘 3.3V 표준 급수관! 대부분 센서의 전원(+)을 여기에 연결해요.',
  },
  vin: {
    termId: 'vin',
    kind: 'svg',
    svg: SVG_VIN,
    alt: 'VIN 5V는 5V 전용 센서 전원에만 쓰고 3.3V GPIO 신호 핀에 직결하면 안 된다는 도해',
    caption: 'VIN은 USB 5V를 그대로 내보내요. 5V 부품 전원엔 OK, 3.3V 신호 핀 직결은 금지예요.',
  },
  voltage: {
    termId: 'voltage',
    kind: 'svg',
    svg: SVG_VOLTAGE,
    alt: '높은 3.3V 물탱크와 0V 바닥 사이의 높이 차이가 전기를 미는 힘이라는 전압 비유 도해',
    caption: '물탱크 높이(3.3V)와 바닥(0V GND) 사이의 높이 차이가 클수록 전기를 미는 힘이 세져요.',
  },
  current: {
    termId: 'current',
    kind: 'svg',
    svg: SVG_CURRENT,
    alt: '220옴 저항으로 6mA 안전 전류가 흐를 때와 저항 없이 과전류가 쏟아질 때를 비교한 도해',
    caption: '전류는 1초에 지나가는 전기의 양(mA)! 220Ω 저항을 끼워야 LED가 안전하게 빛나요.',
  },
  ohm: {
    termId: 'ohm',
    kind: 'svg',
    svg: SVG_OHM,
    alt: '220옴 저항과 10k옴 저항의 색띠 및 전류 통과량 차이를 비교한 도해',
    caption: '옴(Ω) 숫자가 클수록 브레이크가 강해져요. LED엔 220Ω, 센서·신호엔 10kΩ을 자주 써요.',
  },
  short_circuit: {
    termId: 'short_circuit',
    kind: 'svg',
    svg: SVG_SHORT_CIRCUIT,
    alt: '3V3과 GND가 저항 없이 직결되어 전류가 폭주하는 합선과 정상 안전 회로를 비교한 도해',
    caption: '저항이나 부품 없이 3V3(+)와 GND(-)가 곧장 닿으면 전류가 폭주해 합선(쇼트)이 일어나요.',
  },
  gpio: {
    termId: 'gpio',
    kind: 'svg',
    svg: SVG_GPIO,
    alt: 'ESP32 보드의 GPIO 핀이 왼쪽 입력(버튼·센서)과 오른쪽 출력(LED·버저) 역할을 모두 맡는 도해',
    caption: 'ESP32의 GPIO 다리들은 코드 한 줄로 LED를 켜는 손(출력)도, 버튼을 듣는 귀(입력)도 돼요.',
  },
  output: {
    termId: 'output',
    kind: 'svg',
    svg: SVG_OUTPUT,
    alt: 'ESP32가 OUTPUT 모드에서 밖으로 3.3V와 0V를 밀어 LED를 켜고 끄는 도해',
    caption: 'OUTPUT 모드에선 ESP32가 직접 3.3V(HIGH)와 0V(LOW)를 밀어 보내 부품을 조종해요.',
  },
  input: {
    termId: 'input',
    kind: 'svg',
    svg: SVG_INPUT,
    alt: 'ESP32가 INPUT 모드에서 외부 센서와 버튼 신호를 가만히 읽어 들이는 도해',
    caption: 'INPUT 모드는 스스로 전기를 밀지 않고, 바깥에서 들어오는 전압 상태를 귀 기울여 읽어요.',
  },
  input_pullup: {
    termId: 'input_pullup',
    kind: 'svg',
    svg: SVG_INPUT_PULLUP,
    alt: '내부 풀업 용수철이 평소엔 D27 핀을 3.3V HIGH로 붙들고 버튼을 누르면 GND LOW로 내려가는 도해',
    caption: '평소엔 내부 용수철이 위(HIGH)로 붙들고, 버튼을 누르면 바닥(GND · LOW)으로 내려가요.',
  },
  input_pulldown: {
    termId: 'input_pulldown',
    kind: 'svg',
    svg: SVG_INPUT_PULLDOWN,
    alt: '내부 풀다운 용수철이 평소엔 D27 핀을 0V GND(LOW)로 붙들고 버튼을 누르면 3.3V HIGH로 올라가는 도해',
    caption: '평소엔 아래쪽 내부 용수철이 바닥(LOW · 0)에 붙들어 두고, 버튼을 눌러 3.3V에 닿으면 HIGH(1)가 돼요.',
  },
  floating: {
    termId: 'floating',
    kind: 'svg',
    svg: SVG_FLOATING,
    alt: '연결이 끊긴 입력 핀에 주변 정전기 잡음이 들어와 HIGH와 LOW가 제멋대로 튀는 플로팅 도해',
    caption: '어디에도 묶이지 않은 핀은 풍선처럼 흔들려 값이 튀어요. INPUT_PULLUP으로 고정해 주세요.',
  },
  high_low: {
    termId: 'high_low',
    kind: 'svg',
    svg: SVG_HIGH_LOW,
    alt: '3.3V HIGH(1)와 0V LOW(0) 두 단계로 깔끔하게 나뉘는 디지털 사각파 도해',
    caption: '디지털 약속은 딱 두 가지! 3.3V면 HIGH(1 · 켜짐), 0V면 LOW(0 · 꺼짐)로 이해해요.',
  },
  breadboard_strip: {
    termId: 'breadboard_strip',
    kind: 'svg',
    svg: SVG_BREADBOARD_STRIP,
    alt: '브레드보드 가운데 홈을 경계로 왼쪽 A~E 5칸과 오른쪽 F~J 5칸이 각각 가로 금속판으로 연결된 단면 도해',
    caption: '구멍 밑에 숨은 가로 5칸 금속판 덕분에 같은 줄에 다리를 꽂기만 해도 자동으로 이어져요.',
  },
  power_rail: {
    termId: 'power_rail',
    kind: 'svg',
    svg: SVG_POWER_RAIL,
    alt: '브레드보드 가장자리 빨간 (+)와 파란 (-) 세로 레일이 여러 부품에 전원 및 GND를 나눠 주는 도해',
    caption: '세로 한 줄이 통째로 이어진 공용 수도관(+)과 하수관(-)! 여러 부품이 편하게 나눠 써요.',
  },
  led_polarity: {
    termId: 'led_polarity',
    kind: 'svg',
    svg: SVG_LED_POLARITY,
    alt: '빨간 LED의 긴 다리(+)에서 짧은 다리(-)로만 전기가 통과하는 일방통행 극성 도해',
    caption: 'LED는 일방통행! 긴 다리(+)에서 짧은 다리(-) 방향으로 흐를 때만 불이 켜져요.',
  },
  tact_switch: {
    termId: 'tact_switch',
    kind: 'svg',
    svg: SVG_TACT_SWITCH,
    alt: '네 다리 푸시 버튼의 내부 연결선과 누를 때만 중앙 도개교가 이어지는 대각선 배선 도해',
    caption: '누르는 동안에만 안쪽 다리가 이어져요. 대각선 두 다리에 연결하면 방향을 헷갈리지 않아요.',
  },
  potentiometer: {
    termId: 'potentiometer',
    kind: 'svg',
    svg: SVG_POTENTIOMETER,
    alt: '가변저항 다이얼을 돌리면 가운데 다리에서 0V~3.3V 사이의 중간 전압이 나오는 원리 도해',
    caption: '손잡이를 돌리면 가운데 다리 전압이 0V~3.3V 사이로 부드럽게 바뀌어 D34(ADC)로 읽혀요.',
  },
  pwm: {
    termId: 'pwm',
    kind: 'svg',
    svg: SVG_PWM,
    alt: 'PWM 켜짐 비율 20%, 50%, 85%에 따라 LED 밝기가 은은함에서 밝음으로 변하는 도해',
    caption: '1초에 수천 번 깜빡이며 켜 두는 시간 비율(듀티)을 늘리면 눈에는 부드럽게 밝아 보여요.',
  },
  serial: {
    termId: 'serial',
    kind: 'svg',
    svg: SVG_SERIAL,
    alt: 'ESP32가 USB를 통해 PC 시리얼 모니터 창으로 115200 속도로 센서 값을 출력하는 도해',
    caption: 'USB를 타고 PC 화면에 실시간 글자를 띄워 줘요. 속도는 코드와 모니터 모두 115200으로!',
  },
  uart: {
    termId: 'uart',
    kind: 'svg',
    svg: SVG_UART,
    alt: 'PC USB 변환 칩과 ESP32의 TX와 RX 선이 서로 교차로 연결되어 대화하는 UART 도해',
    caption: '말하는 선(TX)은 상대의 듣는 선(RX)으로! 두 가닥으로 코드 업로드와 로그를 주고받아요.',
  },
  regulator: {
    termId: 'regulator',
    kind: 'svg',
    svg: SVG_REGULATOR,
    alt: 'AMS1117 전압 레귤레이터 칩이 USB 5V를 3.3V로 낮추고 여분 전압을 열로 식히는 도해',
    caption: 'AMS1117 칩이 높은 5V 수압을 3.3V로 일정하게 낮춰 주고, 남은 1.7V는 약한 열로 식혀요.',
  },
  strapping_pin: {
    termId: 'strapping_pin',
    kind: 'svg',
    svg: SVG_STRAPPING_PIN,
    alt: '전원 켜지는 순간 ESP32가 D2, D5, D12, D15 상태를 확인하는 스트래핑 핀 타임라인 도해',
    caption: '부팅 찰나에 상태를 훔쳐보는 특수 핀이에요. 초보 때는 D25~D27, D32~D33부터 쓰면 안심!',
  },
  input_only_pin: {
    termId: 'input_only_pin',
    kind: 'svg',
    svg: SVG_INPUT_ONLY_PIN,
    alt: 'D34, D35, VP, VN 핀은 ADC1 입력만 가능하고 OUTPUT과 내부 풀업은 불가능하다는 도해',
    caption: '스피커 없는 마이크처럼 읽기(ADC1)만 가능해요. 출력(LED)이나 내부 풀업 버튼은 다른 핀에!',
  },
  dac: {
    termId: 'dac',
    kind: 'svg',
    svg: SVG_DAC,
    alt: '깜빡이는 PWM 파형과 부드러운 진짜 아날로그 전압을 만드는 DAC 파형을 비교한 도해',
    caption: 'D25와 D26 핀은 깜빡임 없이 진짜 0V~3.3V 중간 전압을 매끄럽게 직접 만들어 내보내요.',
  },
  i2c: {
    termId: 'i2c',
    kind: 'svg',
    svg: SVG_I2C,
    alt: 'ESP32의 D22 SCL과 D21 SDA 두 선에 OLED 화면과 온습도 센서가 주소별로 함께 연결된 I2C 도해',
    caption: '박자 선(SCL)과 데이터 선(SDA) 딱 두 가닥에 고유 주소를 가진 OLED·센서를 나란히 물려요.',
  },
  wifi_http: {
    termId: 'wifi_http',
    kind: 'svg',
    svg: SVG_WIFI_HTTP,
    alt: 'ESP32가 Wi-Fi HTTP POST로 센서 값을 보내고 PC 로컬 AI 서버가 JSON 제어 명령을 돌려주는 도해',
    caption: 'ESP32가 센서 값을 PC 로컬 AI로 보내고, AI가 판단한 LED·OLED 명령을 JSON으로 받아와요.',
  },
  tool_calling: {
    termId: 'tool_calling',
    kind: 'svg',
    svg: SVG_TOOL_CALLING,
    alt: 'LFM3 AI 모델이 JSON 도구 호출 명령을 생성해 ESP32의 LED를 켜는 도해',
    caption: 'AI가 긴 설명 대신 약속된 JSON 도구 주문서를 내보내 LED·부저·OLED를 정확히 움직여요.',
  },
  ldr: {
    termId: 'ldr',
    kind: 'svg',
    svg: SVG_LDR,
    alt: '빛이 LDR 조도센서에 닿으면 D34 ADC 핀이 0~4095 밝기 숫자로 읽는 도해',
    caption: '주변 빛 밝기에 따라 전압이 바뀌어요. D34(ADC1)로 읽어 어두워지면 LED를 자동으로 켜요.',
  },
  dht11: {
    termId: 'dht11',
    kind: 'svg',
    svg: SVG_DHT11,
    alt: '파란 격자 DHT11 센서가 DATA 핀 한 가닥으로 온도 24.5도와 습도 50%를 보내는 도해',
    caption: '3.3V 전원과 DATA 선 한 가닥으로 방의 온도와 습도를 2초마다 정확히 읽어 와요.',
  },
  pir: {
    termId: 'pir',
    kind: 'svg',
    svg: SVG_PIR,
    alt: 'HC-SR501 PIR 센서가 VIN 5V 전원을 받고 움직임을 감지하면 OUT 핀을 3.3V로 올리는 도해',
    caption: '전원은 VIN(5V)에 꽂고, 움직임 감지 신호(OUT)는 3.3V로 나와 ESP32 GPIO에 안전하게 연결돼요.',
  },
  buzzer: {
    termId: 'buzzer',
    kind: 'svg',
    svg: SVG_BUZZER,
    alt: '피에조 부저의 플러스 다리에 tone 신호를 보내 알림음을 내는 도해',
    caption: '+ 다리를 GPIO 핀에, - 다리를 GND에 꽂고 tone()을 호출하면 친근한 알림음이 울려요.',
  },
  oled: {
    termId: 'oled',
    kind: 'svg',
    svg: SVG_OLED,
    alt: '0.96인치 I2C OLED 화면에 실행 중인 AI 모델과 표정, 센서 상태가 표시되는 도해',
    caption: '3.3V와 I2C 두 선(D22 SCL · D21 SDA)으로 AI 모델 이름·표정·안내 문구를 실시간 띄워요.',
  },
  obstacle_sensor: {
    termId: 'obstacle_sensor',
    kind: 'svg',
    svg: SVG_OBSTACLE_SENSOR,
    alt: '적외선 장애물 센서가 IR 빛을 쏘고 물체 반사광을 감지해 OUT을 LOW(0)로 바꾸는 도해',
    caption: '가까이 물체가 오면 적외선이 반사되어 빨간 LED가 켜지고 OUT 핀이 LOW(0)로 내려가요.',
  },
  rgb_led: {
    termId: 'rgb_led',
    kind: 'svg',
    svg: SVG_RGB_LED,
    alt: '4핀 RGB LED의 가장 긴 공통 음극 다리와 빨강 초록 파랑 다리의 빛 혼합 도해',
    caption: '빨강·초록·파랑 3개 빛의 세기를 PWM으로 섞어 무지개색을 만들어요. 다리마다 220Ω 저항 필수!',
  },
  relay: {
    termId: 'relay',
    kind: 'svg',
    svg: SVG_RELAY,
    alt: 'ESP32가 VIN 5V 전원과 D26 D27 신호로 2채널 릴레이 모듈의 전자석 스위치를 딸깍 여닫는 도해',
    caption: '작은 신호로 전자석 스위치를 "딸깍!" 여닫아요. 입문 실습에서는 220V 가전을 절대 연결하지 마세요.',
  },
  active_buzzer: {
    termId: 'active_buzzer',
    kind: 'svg',
    svg: SVG_ACTIVE_BUZZER,
    alt: '액티브 버저에 digitalWrite HIGH만 주면 내부 발진 회로로 바로 삐 소리가 나는 도해',
    caption: '내부 발진 회로 덕분에 HIGH 신호만 줘도 바로 "삐~!" 경보음이 울려 쓰기 쉬워요.',
  },
  passive_buzzer: {
    termId: 'passive_buzzer',
    kind: 'svg',
    svg: SVG_PASSIVE_BUZZER,
    alt: '패시브 버저에 tone 함수로 523Hz 659Hz 784Hz 주파수를 보내 도 미 솔 멜로디를 연주하는 도해',
    caption: 'tone()으로 주파수(Hz)를 바꿔 주면 도-미-솔 웰컴 차임벨과 멜로디를 연주할 수 있어요.',
  },
};

export const GLOSSARY_VISUALS: Record<string, GlossaryVisual> = isEn()
  ? EN_GLOSSARY_VISUALS
  : KO_GLOSSARY_VISUALS;

export function getGlossaryVisual(termId: string): GlossaryVisual | undefined {
  return GLOSSARY_VISUALS[termId] ?? GLOSSARY_VISUALS[termId.toLowerCase()];
}
