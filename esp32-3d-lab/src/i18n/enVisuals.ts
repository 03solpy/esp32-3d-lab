import type { GlossaryVisual } from '../data/glossaryVisuals';

// ── 3 publication-grade English inline SVGs replacing Korean-baked PNGs (gnd, resistance, adc) ──

const SVG_GND_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Closed-loop water analogy showing current leaving 3.3V, lighting an LED, and returning to 0V GND">
  <defs>
    <marker id="gv-gnd-arr-r" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
    <marker id="gv-gnd-arr-b" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Source box (3.3V Faucet) -->
  <rect x="16" y="34" width="76" height="68" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="54" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3.3V (+)</text>
  <text x="54" y="74" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Power Source</text>
  <text x="54" y="89" text-anchor="middle" font-size="8" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">(Faucet)</text>

  <!-- Pipe to LED -->
  <line x1="92" y1="64" x2="124" y2="64" stroke="var(--g-safe, #1F8A57)" stroke-width="3" marker-end="url(#gv-gnd-arr-r)"/>

  <!-- Load (LED Lamp) -->
  <rect x="128" y="34" width="64" height="68" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <circle cx="160" cy="59" r="14" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="160" y="63" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">LED</text>
  <text x="160" y="90" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Lights Up!</text>

  <!-- Pipe to GND -->
  <line x1="192" y1="64" x2="224" y2="64" stroke="var(--g-input, #2B73C2)" stroke-width="3" marker-end="url(#gv-gnd-arr-b)"/>

  <!-- GND Drain box -->
  <rect x="228" y="34" width="76" height="68" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.8"/>
  <text x="266" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">GND (0V)</text>
  <text x="266" y="74" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Return Drain</text>
  <!-- Ground symbol -->
  <line x1="254" y1="84" x2="278" y2="84" stroke="var(--g-input, #2B73C2)" stroke-width="2"/>
  <line x1="258" y1="89" x2="274" y2="89" stroke="var(--g-input, #2B73C2)" stroke-width="1.8"/>
  <line x1="262" y1="94" x2="270" y2="94" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>

  <!-- Closed return loop below -->
  <path d="M266 102 V134 H54 V106" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#gv-gnd-arr-b)"/>
  <rect x="108" y="123" width="104" height="20" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.3"/>
  <text x="160" y="136.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">Complete Loop</text>
  <text x="160" y="164" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Current must return to 0V GND to complete the circuit</text>
</svg>`;

const SVG_RESISTANCE_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Narrow pipe bottleneck analogy showing how a 220-ohm resistor slows current to protect an LED">
  <defs>
    <marker id="gv-res-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Wide incoming pipe -->
  <rect x="18" y="54" width="76" height="40" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.8"/>
  <g fill="var(--g-input, #2B73C2)">
    <circle cx="34" cy="66" r="4"/><circle cx="52" cy="66" r="4"/><circle cx="70" cy="66" r="4"/>
    <circle cx="34" cy="82" r="4"/><circle cx="52" cy="82" r="4"/><circle cx="70" cy="82" r="4"/>
  </g>
  <text x="56" y="42" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">High Pressure</text>
  <text x="56" y="112" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">3.3V Supply</text>

  <!-- Bottleneck / Resistor body -->
  <path d="M94 56 L112 64 H176 L194 56 M94 92 L112 84 H176 L194 92" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <rect x="112" y="61" width="64" height="26" rx="7" fill="#E8D3A2" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <rect x="122" y="62" width="6" height="24" fill="#C8402F"/>
  <rect x="134" y="62" width="6" height="24" fill="#C8402F"/>
  <rect x="146" y="62" width="6" height="24" fill="#7A481E"/>
  <rect x="163" y="62" width="4.5" height="24" fill="#C98A1A"/>
  <rect x="108" y="24" width="72" height="22" rx="11" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.3"/>
  <text x="144" y="38.5" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">220Ω Brake</text>
  <text x="144" y="108" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Narrow Bottleneck</text>

  <!-- Calm regulated pipe to LED -->
  <rect x="194" y="58" width="58" height="32" rx="8" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <g fill="var(--g-safe, #1F8A57)">
    <circle cx="209" cy="74" r="3.4"/><circle cx="226" cy="74" r="3.4"/><circle cx="242" cy="74" r="3.4"/>
  </g>
  <line x1="252" y1="74" x2="266" y2="74" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4" marker-end="url(#gv-res-arr)"/>
  <circle cx="286" cy="74" r="16" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="286" y="78" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">LED</text>
  <text x="223" y="42" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Safe ~6mA</text>
  <text x="286" y="108" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Protected</text>

  <text x="160" y="156" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Like a narrow pipe, a resistor slows current so LEDs don't burn out</text>
</svg>`;

const SVG_ADC_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ADC diagram converting a smooth 0 to 3.3V analog voltage wave into 12-bit digital steps from 0 to 4095">
  <defs>
    <marker id="gv-adc-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left: Smooth Analog Wave -->
  <rect x="14" y="24" width="96" height="108" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="62" y="42" text-anchor="middle" font-size="9.2" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">Smooth Analog</text>
  <text x="22" y="60" font-size="7.5" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">3.3V</text>
  <text x="22" y="114" font-size="7.5" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">0V</text>
  <path d="M24 106 C42 106, 48 58, 66 58 C82 58, 86 92, 102 74" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="2.8" stroke-linecap="round"/>
  <text x="62" y="124" text-anchor="middle" font-size="8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Continuous Volts</text>

  <!-- Center: 12-bit ADC Converter -->
  <line x1="112" y1="78" x2="124" y2="78" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-adc-arr)"/>
  <rect x="128" y="44" width="64" height="68" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <text x="160" y="70" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">ADC1</text>
  <text x="160" y="86" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">12-bit</text>
  <text x="160" y="100" text-anchor="middle" font-size="7.8" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">D32~D39</text>
  <line x1="194" y1="78" x2="206" y2="78" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-adc-arr)"/>

  <!-- Right: Digital Steps -->
  <rect x="210" y="24" width="96" height="108" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.6"/>
  <text x="258" y="42" text-anchor="middle" font-size="9.2" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Digital Steps</text>
  <polyline points="222,106 234,106 234,94 246,94 246,82 258,82 258,70 270,70 270,58 294,58" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.6" stroke-linejoin="round"/>
  <text x="282" y="54" text-anchor="middle" font-size="8" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">4095</text>
  <text x="234" y="118" text-anchor="middle" font-size="8" font-weight="800" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">0</text>
  <text x="268" y="118" text-anchor="middle" font-size="8" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">2048 = 1.65V</text>

  <text x="160" y="158" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Converts smooth 0–3.3V voltage into 4,096 digital steps (0–4095)</text>
</svg>`;

// ── 38 English-translated bespoke inline SVG diagrams ──

const SVG_VOLTAGE_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Water tank height difference analogy for electrical voltage">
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
  <rect x="30" y="68" width="46" height="36" rx="7" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.3"/>
  <text x="53" y="84" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Height Δ</text>
  <text x="53" y="97" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">3.3V</text>

  <!-- Elevated water tank (3.3V) -->
  <rect x="86" y="28" width="76" height="62" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.8"/>
  <rect x="90" y="44" width="68" height="42" rx="6" fill="url(#gv-volt-water)"/>
  <text x="124" y="69" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3.3V</text>
  <text x="124" y="21" text-anchor="middle" font-size="9" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">High Tank (+)</text>
  <!-- Stand legs -->
  <line x1="98" y1="90" x2="98" y2="148" stroke="var(--g-gnd, #59636B)" stroke-width="2.5"/>
  <line x1="150" y1="90" x2="150" y2="148" stroke="var(--g-gnd, #59636B)" stroke-width="2.5"/>

  <!-- Sloped glass pipe carrying pressure -->
  <path d="M162 72 C198 72, 200 132, 236 132" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="11" stroke-linecap="round" opacity="0.22"/>
  <path d="M162 72 C198 72, 200 132, 236 132" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="3" stroke-linecap="round"/>
  <!-- Pressure push arrow -->
  <path d="M180 62 Q204 72 214 96" fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.2" marker-end="url(#gv-volt-arr)"/>
  <text x="234" y="72" text-anchor="middle" font-size="9" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Push (Pressure)</text>

  <!-- Ground basin (0V GND) -->
  <rect x="234" y="114" width="70" height="34" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-gnd, #59636B)" stroke-width="1.8"/>
  <text x="269" y="135" text-anchor="middle" font-size="11" font-weight="800" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">0V GND</text>
  <line x1="84" y1="148" x2="306" y2="148" stroke="var(--line, #C9D2CE)" stroke-width="2"/>
  <text x="160" y="166" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Electricity is pushed from high (3.3V) down to ground (0V)</text>
</svg>`;

const SVG_LED_POLARITY_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="LED polarity diagram showing long anode leg, short cathode leg, and one-way current flow">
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
  <text x="42" y="148" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Long leg</text>
  <text x="42" y="160" text-anchor="middle" font-size="7.8" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">(+ Anode)</text>
  <text x="143" y="128" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">Short leg</text>
  <text x="143" y="140" text-anchor="middle" font-size="7.8" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">(- Cathode)</text>

  <!-- Right: One-way turnstile rules -->
  <rect x="174" y="24" width="130" height="58" rx="9" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="239" y="44" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ Forward: Lights up!</text>
  <text x="192" y="66" font-size="10.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">(+)</text>
  <line x1="214" y1="62" x2="262" y2="62" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" marker-end="url(#gv-led-ok)"/>
  <text x="272" y="66" font-size="10.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">(-)</text>

  <rect x="174" y="96" width="130" height="58" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <text x="239" y="116" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">✕ Reversed: Blocked</text>
  <text x="192" y="138" font-size="10.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">(-)</text>
  <line x1="214" y1="134" x2="246" y2="134" stroke="var(--g-avoid, #C8402F)" stroke-width="2.2" stroke-dasharray="3 3"/>
  <line x1="250" y1="125" x2="250" y2="143" stroke="var(--g-avoid, #C8402F)" stroke-width="3" stroke-linecap="round"/>
  <text x="272" y="138" font-size="10.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">(+)</text>
  <text x="239" y="168" text-anchor="middle" font-size="8.2" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Reversing it won't burn it</text>
</svg>`;

const SVG_SHORT_CIRCUIT_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Comparison of a dangerous short circuit and a safe circuit with a load and resistor">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left: Danger short circuit -->
  <rect x="14" y="18" width="144" height="144" rx="10" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.8"/>
  <text x="86" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">⚠ Short (No Load)</text>
  <!-- Direct wire loop -->
  <rect x="36" y="54" width="36" height="24" rx="5" fill="var(--g-avoid, #C8402F)"/>
  <text x="54" y="70" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3V3</text>
  <rect x="36" y="106" width="36" height="24" rx="5" fill="var(--g-input, #2B73C2)"/>
  <text x="54" y="122" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">GND</text>
  <path d="M72 66 H124 V118 H72" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Spark burst -->
  <polygon points="124,74 128,85 140,84 131,92 136,104 124,97 112,104 117,92 108,84 120,85" fill="#F59E0B" stroke="#C8402F" stroke-width="1.3"/>
  <text x="86" y="149" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">Current surge · Overheat!</text>

  <!-- Right: Safe circuit with resistor + LED -->
  <rect x="166" y="18" width="140" height="144" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="236" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ Safe Circuit</text>
  <rect x="180" y="54" width="36" height="24" rx="5" fill="var(--g-safe, #1F8A57)"/>
  <text x="198" y="70" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3V3</text>
  <rect x="180" y="106" width="36" height="24" rx="5" fill="var(--g-input, #2B73C2)"/>
  <text x="198" y="122" text-anchor="middle" font-size="9.5" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">GND</text>
  <path d="M216 66 H274 V118 H216" fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" stroke-linejoin="round"/>
  <!-- Resistor + LED load -->
  <rect x="256" y="75" width="36" height="34" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.6"/>
  <text x="274" y="90" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">220Ω</text>
  <text x="274" y="102" text-anchor="middle" font-size="8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">+ LED</text>
  <text x="236" y="149" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Safe flow via resistor &amp; load</text>
</svg>`;

const SVG_INPUT_PULLUP_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="INPUT_PULLUP internal spring resistor holding pin HIGH when released and pulling LOW when pressed">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left panel: Released (HIGH) -->
  <rect x="14" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="85" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Idle (Released)</text>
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
  <text x="85" y="155" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">Read = HIGH (1)</text>

  <!-- Right panel: Pressed (LOW) -->
  <rect x="164" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="235" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">Pressed! ↓</text>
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
  <text x="235" y="152.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">GND = LOW (0)</text>
</svg>`;

const SVG_INPUT_PULLDOWN_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="INPUT_PULLDOWN internal spring resistor holding pin LOW when released and pulling HIGH when pressed">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Left panel: Released (LOW) -->
  <rect x="14" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="85" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">Idle (Released)</text>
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
  <text x="85" y="150.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">Read = LOW (0)</text>

  <!-- Right panel: Pressed (HIGH) -->
  <rect x="164" y="16" width="142" height="148" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="235" y="34" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Pressed! ↑</text>
  <!-- 3.3V ceiling closed -->
  <rect x="194" y="42" width="82" height="18" rx="5" fill="var(--g-safe, #1F8A57)"/>
  <text x="235" y="54.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">3.3V = HIGH (1)</text>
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

const SVG_BREADBOARD_STRIP_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Cross-section of breadboard internal 5-hole horizontal metal strips separated by the center gap">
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
  <text x="160" y="84" text-anchor="middle" font-size="8" font-weight="800" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif" transform="rotate(-90 160 84)">Center Gap (Split)</text>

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
  <text x="88" y="156" text-anchor="middle" font-size="9.2" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">A–E: 5 holes linked</text>
  <text x="232" y="156" text-anchor="middle" font-size="9.2" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">F–J: 5 holes linked</text>
</svg>`;

const SVG_TACT_SWITCH_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="4-leg tactile push button internal wiring and diagonal connection tip">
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
  <text x="120" y="79" text-anchor="middle" font-size="7.6" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Bridges</text>
  <text x="120" y="106" text-anchor="middle" font-size="7.4" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">on press!</text>

  <!-- Diagonal pin markers -->
  <circle cx="34" cy="58" r="9" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="34" y="61.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">1</text>
  <circle cx="206" cy="122" r="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.5"/>
  <text x="206" y="125.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">2</text>

  <!-- Legend box on right -->
  <rect x="220" y="34" width="86" height="112" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="263" y="54" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Wiring Tip</text>
  <text x="263" y="74" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Use Diagonal</text>
  <text x="263" y="90" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">① → D27 pin</text>
  <text x="263" y="106" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">② → GND</text>
  <text x="263" y="130" text-anchor="middle" font-size="7.8" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">No guesswork!</text>
</svg>`;

const SVG_PWM_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="PWM duty cycle comparison showing 20%, 50%, and 85% LED brightness">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <!-- Row 1: 20% dim -->
  <rect x="16" y="16" width="288" height="44" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <text x="28" y="42" font-size="10" font-weight="800" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">20%</text>
  <polyline points="68,48 76,48 76,26 88,26 88,48 136,48 136,26 148,26 148,48 196,48 196,26 208,26 208,48 242,48"
            fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="276" cy="38" r="11" fill="#F59E0B" opacity="0.25" stroke="var(--g-caution, #C98A1A)" stroke-width="1.4"/>
  <text x="276" y="41" text-anchor="middle" font-size="7.8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Dim</text>

  <!-- Row 2: 50% medium -->
  <rect x="16" y="68" width="288" height="44" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <text x="28" y="94" font-size="10" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">50%</text>
  <polyline points="68,100 76,100 76,78 106,78 106,100 136,100 136,78 166,78 166,100 196,100 196,78 226,78 226,100 242,100"
            fill="none" stroke="var(--g-caution, #C98A1A)" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="276" cy="90" r="12" fill="#F59E0B" opacity="0.55" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="276" y="93" text-anchor="middle" font-size="7.8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Mid</text>

  <!-- Row 3: 85% bright -->
  <rect x="16" y="120" width="288" height="44" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.5"/>
  <text x="28" y="146" font-size="10" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">85%</text>
  <polyline points="68,152 76,152 76,130 126,130 126,152 136,152 136,130 186,130 186,152 196,152 196,130 240,130 240,152"
            fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="276" cy="142" r="15" fill="#F59E0B" opacity="0.3"/>
  <circle cx="276" cy="142" r="11" fill="#F59E0B" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="276" y="144.8" text-anchor="middle" font-size="6.8" font-weight="800" fill="#FFFFFF" font-family="system-ui, sans-serif">Bright</text>
</svg>`;

const SVG_POTENTIOMETER_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Potentiometer rotary dial and 3-pin voltage divider diagram">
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
  <text x="82" y="164" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">3V3</text>
  <text x="114" y="164" text-anchor="middle" font-size="8.6" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">Wiper</text>
  <text x="146" y="164" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">GND</text>

  <!-- Voltage readout card on right -->
  <rect x="184" y="24" width="120" height="132" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <text x="244" y="45" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Wiper Output</text>
  <rect x="198" y="56" width="92" height="32" rx="7" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.3"/>
  <text x="244" y="76" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">1.65 V</text>
  <text x="244" y="106" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D34 (ADC) = 2048</text>
  <text x="244" y="124" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Turn left → 3.3V</text>
  <text x="244" y="139" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Turn right → 0V</text>
</svg>`;

const SVG_GPIO_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32 GPIO general-purpose input and output pins diagram">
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
  <text x="160" y="170" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">USB Power &amp; Code</text>

  <!-- Left branch: Input (Ear) -->
  <rect x="14" y="54" width="76" height="72" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="52" y="75" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">Input (Ear)</text>
  <text x="52" y="94" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Btn · Sensor</text>
  <text x="52" y="112" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D27 / D34</text>
  <line x1="90" y1="96" x2="120" y2="96" stroke="var(--g-input, #2B73C2)" stroke-width="2.4" marker-end="url(#gv-gpio-in)"/>

  <!-- Right branch: Output (Hand) -->
  <rect x="230" y="54" width="76" height="72" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="268" y="75" text-anchor="middle" font-size="9.2" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Output (Hand)</text>
  <text x="268" y="94" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">LED · Buzzer</text>
  <text x="268" y="112" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">D26 / D25</text>
  <line x1="198" y1="96" x2="226" y2="96" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4" marker-end="url(#gv-gpio-out)"/>
</svg>`;

const SVG_VCC_3V3_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="3.3V regulated power distribution diagram from USB 5V">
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
  <text x="44" y="88" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">5V In</text>
  <line x1="72" y1="76" x2="98" y2="76" stroke="var(--g-caution, #C98A1A)" stroke-width="2.4" marker-end="url(#gv-vcc-arr-amber)"/>
  <rect x="102" y="50" width="66" height="52" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <text x="135" y="72" text-anchor="middle" font-size="12" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3V3</text>
  <text x="135" y="88" text-anchor="middle" font-size="9" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Regulated</text>
  <path d="M168 76 H196 M196 44 V108" fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.5" stroke-linecap="round"/>
  <line x1="196" y1="44" x2="218" y2="44" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-vcc-arr)"/>
  <line x1="196" y1="76" x2="218" y2="76" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-vcc-arr)"/>
  <line x1="196" y1="108" x2="218" y2="108" stroke="var(--g-safe, #1F8A57)" stroke-width="2.2" marker-end="url(#gv-vcc-arr)"/>
  <g font-family="system-ui, sans-serif" font-size="9.2" font-weight="600">
    <rect x="223" y="30" width="83" height="26" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
    <circle cx="233" cy="43" r="3.2" fill="var(--g-safe, #1F8A57)"/>
    <text x="241" y="46.5" fill="var(--fg, #121B18)">ESP32 Chip</text>
    <rect x="223" y="63" width="83" height="26" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
    <circle cx="233" cy="76" r="3.2" fill="var(--g-safe, #1F8A57)"/>
    <text x="241" y="79.5" fill="var(--fg, #121B18)">Potentiometer</text>
    <rect x="223" y="96" width="83" height="26" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
    <circle cx="233" cy="109" r="3.2" fill="var(--g-safe, #1F8A57)"/>
    <text x="241" y="112.5" fill="var(--fg, #121B18)">Sensors·OLED</text>
  </g>
  <line x1="20" y1="148" x2="300" y2="148" stroke="var(--g-input, #2B73C2)" stroke-width="2" stroke-dasharray="5 4"/>
  <rect x="108" y="137" width="104" height="22" rx="11" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.4"/>
  <text x="160" y="151" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">GND (0V Floor)</text>
  <rect x="96" y="14" width="128" height="20" rx="10" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="160" y="27.5" text-anchor="middle" font-size="9.2" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Standard Safe 3.3V</text>
</svg>`;

const SVG_VIN_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="VIN 5V power pin diagram showing safe 5V modules versus forbidden 3.3V GPIO wiring">
  <defs>
    <marker id="gv-vin-arr-safe" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-safe, #1F8A57)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="64" width="60" height="52" rx="9" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <text x="46" y="86" text-anchor="middle" font-size="12" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">VIN</text>
  <text x="46" y="103" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">5V Raw</text>
  <path d="M76 80 H116 V48 H152" fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4" marker-end="url(#gv-vin-arr-safe)"/>
  <rect x="158" y="24" width="146" height="48" rx="9" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="168" y="45" font-size="9.8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ 5V-Only Module VCC</text>
  <text x="168" y="61" font-size="9" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">PIR Motion · Relay Module</text>
  <path d="M76 100 H116 V132 H152" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="2.2" stroke-dasharray="4 3"/>
  <circle cx="136" cy="132" r="10" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.8"/>
  <path d="M132 128 L140 136 M140 128 L132 136" stroke="var(--g-avoid, #C8402F)" stroke-width="2" stroke-linecap="round"/>
  <rect x="158" y="108" width="146" height="48" rx="9" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.6"/>
  <text x="168" y="129" font-size="9.8" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">✕ Never to GPIO Pins</text>
  <text x="168" y="145" font-size="9" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Exceeds 3.3V logic limit!</text>
  <text x="46" y="138" text-anchor="middle" font-size="8.6" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Direct USB 5V</text>
</svg>`;

const SVG_CURRENT_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Comparison of safe 6mA current through a 220-ohm resistor versus dangerous overcurrent without a resistor">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="18" width="288" height="66" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
  <rect x="26" y="28" width="84" height="18" rx="9" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="68" y="40.5" text-anchor="middle" font-size="9.2" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Safe · ~6mA</text>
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
  <rect x="26" y="106" width="128" height="18" rx="9" fill="var(--err-bg, #FCE6E3)"/>
  <text x="90" y="118.5" text-anchor="middle" font-size="9" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">Overcurrent · No R!</text>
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

const SVG_OHM_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Comparison of 220-ohm and 10k-ohm resistor color bands and current flow">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="18" width="136" height="144" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="84" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">220 Ω</text>
  <text x="84" y="53" text-anchor="middle" font-size="9.2" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Light brake</text>
  <line x1="28" y1="78" x2="140" y2="78" stroke="var(--g-gnd, #59636B)" stroke-width="2.4"/>
  <rect x="48" y="66" width="72" height="24" rx="8" fill="#E8D3A2" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <rect x="59" y="66.5" width="7" height="23" fill="#C8402F"/>
  <rect x="72" y="66.5" width="7" height="23" fill="#C8402F"/>
  <rect x="85" y="66.5" width="7" height="23" fill="#7A481E"/>
  <rect x="104" y="66.5" width="5" height="23" fill="#C98A1A"/>
  <rect x="34" y="106" width="100" height="14" rx="7" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <rect x="34" y="106" width="68" height="14" rx="7" fill="var(--g-safe, #1F8A57)" opacity="0.85"/>
  <text x="84" y="138" text-anchor="middle" font-size="9.2" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">LED protection</text>
  <text x="84" y="152" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">~6mA flow</text>

  <rect x="168" y="18" width="136" height="144" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="236" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">10 kΩ</text>
  <text x="236" y="53" text-anchor="middle" font-size="8.8" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">10,000Ω strong brake</text>
  <line x1="180" y1="78" x2="292" y2="78" stroke="var(--g-gnd, #59636B)" stroke-width="2.4"/>
  <rect x="200" y="66" width="72" height="24" rx="8" fill="#E8D3A2" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <rect x="211" y="66.5" width="7" height="23" fill="#7A481E"/>
  <rect x="224" y="66.5" width="7" height="23" fill="#1F2421"/>
  <rect x="237" y="66.5" width="7" height="23" fill="#E07A18"/>
  <rect x="256" y="66.5" width="5" height="23" fill="#C98A1A"/>
  <rect x="186" y="106" width="100" height="14" rx="7" fill="var(--surface, #F6F8F7)" stroke="var(--line, #C9D2CE)" stroke-width="1.2"/>
  <rect x="186" y="106" width="14" height="14" rx="7" fill="var(--g-input, #2B73C2)"/>
  <text x="236" y="138" text-anchor="middle" font-size="9.2" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Buttons &amp; sensors</text>
  <text x="236" y="152" text-anchor="middle" font-size="8.5" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">Tiny current</text>
</svg>`;

const SVG_OUTPUT_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32 OUTPUT mode pushing 3.3V HIGH or 0V LOW to control an LED">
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
  <text x="66" y="118" text-anchor="middle" font-size="8.8" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Pushes voltage out</text>
  <rect x="108" y="76" width="18" height="16" rx="3" fill="var(--g-caution, #C98A1A)"/>
  <line x1="130" y1="84" x2="196" y2="84" stroke="var(--g-safe, #1F8A57)" stroke-width="3.2" marker-end="url(#gv-out-arr)"/>
  <rect x="134" y="54" width="58" height="20" rx="10" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="163" y="67.5" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3.3V / 0V</text>
  <rect x="206" y="34" width="96" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <circle cx="254" cy="70" r="20" fill="var(--err-bg, #FCE6E3)"/>
  <path d="M244 76 V66 A10 10 0 0 1 264 66 V76 Z" fill="var(--g-avoid, #C8402F)"/>
  <line x1="249" y1="76" x2="249" y2="92" stroke="var(--g-gnd, #59636B)" stroke-width="2"/>
  <line x1="259" y1="76" x2="259" y2="88" stroke="var(--g-gnd, #59636B)" stroke-width="2"/>
  <text x="254" y="114" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">HIGH → ON</text>
  <text x="254" y="131" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">LOW  → OFF</text>
</svg>`;

const SVG_INPUT_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32 INPUT mode passively listening to external button and sensor signals">
  <defs>
    <marker id="gv-in-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="34" width="96" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.5"/>
  <text x="66" y="60" text-anchor="middle" font-size="10.2" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Sensor · Btn</text>
  <polyline points="34,94 48,94 48,74 68,74 68,94 82,94 82,74 98,74" fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="2.4" stroke-linejoin="round"/>
  <text x="66" y="122" text-anchor="middle" font-size="8.8" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">External signal</text>
  <line x1="118" y1="88" x2="188" y2="88" stroke="var(--g-input, #2B73C2)" stroke-width="3.2" marker-end="url(#gv-in-arr)"/>
  <rect x="120" y="58" width="66" height="20" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.2"/>
  <text x="153" y="71.5" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">Read Sig</text>
  <rect x="200" y="34" width="102" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="2"/>
  <rect x="192" y="80" width="16" height="16" rx="3" fill="var(--g-caution, #C98A1A)"/>
  <text x="251" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <rect x="216" y="72" width="70" height="24" rx="6" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.4"/>
  <text x="251" y="88" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">INPUT</text>
  <text x="251" y="116" text-anchor="middle" font-size="9" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">digitalRead()</text>
  <text x="251" y="131" text-anchor="middle" font-size="8.6" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Passively listens</text>
</svg>`;

const SVG_FLOATING_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Floating input pin picking up static noise and toggling randomly between HIGH and LOW">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="20" width="112" height="140" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
  <text x="72" y="40" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Unconnected Pin</text>
  <ellipse cx="72" cy="76" rx="15" ry="18" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="72" y="81" text-anchor="middle" font-size="12" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">?</text>
  <path d="M72 94 Q64 106 74 116 Q82 126 70 136" fill="none" stroke="var(--g-gnd, #59636B)" stroke-width="1.8" stroke-dasharray="3 3"/>
  <path d="M40 66 L47 62 L44 70 L50 68" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.5"/>
  <path d="M98 70 L105 65 L102 73 L108 71" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.5"/>
  <text x="72" y="150" text-anchor="middle" font-size="8.2" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Picks up static noise</text>

  <rect x="140" y="20" width="164" height="140" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="222" y="40" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Reads random values!</text>
  <line x1="154" y1="60" x2="290" y2="60" stroke="var(--g-safe, #1F8A57)" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
  <line x1="154" y1="110" x2="290" y2="110" stroke="var(--g-input, #2B73C2)" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
  <text x="155" y="56" font-size="8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">HIGH</text>
  <text x="155" y="121" font-size="8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">LOW</text>
  <polyline points="154,88 164,62 170,108 178,70 185,105 193,61 202,94 210,111 218,63 226,104 234,72 242,109 250,60 258,95 266,64 274,108 286,78"
            fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="2" stroke-linejoin="round"/>
  <rect x="152" y="130" width="140" height="20" rx="10" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="222" y="143.5" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Fix: Use INPUT_PULLUP</text>
</svg>`;

const SVG_HIGH_LOW_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Digital HIGH 3.3V and LOW 0V square wave logic levels">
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
  <text x="99" y="94" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">ON</text>
  <text x="169" y="94" text-anchor="middle" font-size="10" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">OFF</text>
  <text x="239" y="94" text-anchor="middle" font-size="10" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">ON</text>
</svg>`;

const SVG_POWER_RAIL_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Breadboard vertical power rails sharing 3.3V and GND across multiple components">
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
    <rect x="160" y="34" width="144" height="36" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.5"/>
    <text x="170" y="50" font-size="9.5" font-weight="700" fill="var(--g-caution, #C98A1A)">ESP32 Power Supply</text>
    <text x="170" y="63" font-size="8.6" fill="var(--muted, #55625D)">3V3 → (+) / GND → (-)</text>
    <rect x="160" y="78" width="144" height="32" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
    <text x="170" y="98" font-size="9" font-weight="600" fill="var(--fg, #121B18)">Shared GND(-) for LED/Btn</text>
    <rect x="160" y="118" width="144" height="36" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
    <text x="170" y="134" font-size="9" font-weight="600" fill="var(--fg, #121B18)">Shared by Pot &amp; Sensors</text>
    <text x="170" y="147" font-size="8.2" fill="var(--muted, #55625D)">Whole vertical rail linked</text>
  </g>
</svg>`;

const SVG_SERIAL_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Serial Monitor communication over USB at 115200 bps">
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
  <text x="180" y="36.5" font-size="9" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Serial Monitor</text>
  <g font-family="ui-monospace, monospace" font-size="9">
    <text x="146" y="64" fill="var(--g-safe, #1F8A57)">&gt; LED ON (HIGH)</text>
    <text x="146" y="82" fill="var(--g-input, #2B73C2)">&gt; Button pressed!</text>
    <text x="146" y="100" fill="var(--fg, #121B18)">&gt; ADC = 2048 (1.65V)</text>
    <text x="146" y="118" fill="var(--muted, #55625D)">&gt; PWM Duty: 50%</text>
  </g>
  <rect x="216" y="130" width="78" height="20" rx="6" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.1"/>
  <text x="255" y="143.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">115200 bps</text>
</svg>`;

const SVG_UART_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="UART TX to RX crossover communication between PC USB chip and ESP32">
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
  <text x="61" y="54" text-anchor="middle" font-size="9.8" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">PC · USB Chip</text>
  <rect x="64" y="66" width="36" height="22" rx="5" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.3"/>
  <text x="82" y="81" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">TX</text>
  <rect x="64" y="106" width="36" height="22" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.3"/>
  <text x="82" y="121" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">RX</text>
  <text x="40" y="80" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Send</text>
  <text x="40" y="120" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Recv</text>

  <rect x="214" y="34" width="90" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.6"/>
  <text x="259" y="54" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <rect x="220" y="66" width="36" height="22" rx="5" fill="var(--surface, #F6F8F7)" stroke="var(--g-input, #2B73C2)" stroke-width="1.3"/>
  <text x="238" y="81" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">RX0</text>
  <rect x="220" y="106" width="36" height="22" rx="5" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.3"/>
  <text x="238" y="121" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">TX0</text>
  <text x="280" y="80" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Recv</text>
  <text x="280" y="120" text-anchor="middle" font-size="8.4" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Send</text>

  <line x1="100" y1="77" x2="216" y2="77" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" marker-end="url(#gv-uart-tx)"/>
  <line x1="220" y1="117" x2="104" y2="117" stroke="var(--g-input, #2B73C2)" stroke-width="2.6" marker-end="url(#gv-uart-rx)"/>
  <text x="160" y="70" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">TX → RX (Upload)</text>
  <text x="160" y="134" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">RX ← TX (Logs)</text>
  <rect x="80" y="10" width="160" height="18" rx="9" fill="var(--warn-bg, #FCF1D8)"/>
  <text x="160" y="22.5" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Wire Mouth (TX) to Ear (RX)</text>
</svg>`;

const SVG_REGULATOR_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="AMS1117 voltage regulator stepping USB 5V down to steady 3.3V">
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
  <text x="47" y="104" text-anchor="middle" font-size="8.5" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">USB High</text>
  <text x="47" y="116" text-anchor="middle" font-size="8.5" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Input</text>
  <line x1="76" y1="96" x2="112" y2="96" stroke="var(--g-caution, #C98A1A)" stroke-width="2.8" marker-end="url(#gv-reg-in)"/>
  <g fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.6" stroke-linecap="round" opacity="0.8">
    <path d="M144 48 Q140 41 144 34 Q148 27 144 20"/>
    <path d="M160 48 Q156 41 160 34 Q164 27 160 20"/>
    <path d="M176 48 Q172 41 176 34 Q180 27 176 20"/>
  </g>
  <text x="160" y="16" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">Extra 1.7V shed as heat</text>
  <rect x="136" y="54" width="48" height="10" rx="2" fill="var(--g-gnd, #59636B)"/>
  <rect x="118" y="64" width="84" height="62" rx="8" fill="var(--fg, #121B18)"/>
  <text x="160" y="92" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">AMS1117</text>
  <text x="160" y="109" text-anchor="middle" font-size="8.8" font-weight="600" fill="#A9BCB5" font-family="system-ui, sans-serif">Step-Down</text>
  <rect x="130" y="126" width="8" height="16" rx="2" fill="var(--g-caution, #C98A1A)"/>
  <rect x="156" y="126" width="8" height="16" rx="2" fill="var(--g-caution, #C98A1A)"/>
  <rect x="182" y="126" width="8" height="16" rx="2" fill="var(--g-caution, #C98A1A)"/>
  <line x1="204" y1="96" x2="240" y2="96" stroke="var(--g-safe, #1F8A57)" stroke-width="2.8" marker-end="url(#gv-reg-out)"/>
  <rect x="246" y="72" width="54" height="72" rx="8" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="273" y="104" text-anchor="middle" font-size="13.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">3.3V</text>
  <text x="273" y="122" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Steady Out</text>
</svg>`;

const SVG_STRAPPING_PIN_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32 strapping pins checked at power-on boot versus safe beginner GPIO pins">
  <defs>
    <marker id="gv-strap-arr" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--muted, #55625D)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="24" width="128" height="82" rx="10" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="80" y="44" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">⚡ At Power-On</text>
  <text x="80" y="61" text-anchor="middle" font-size="8.6" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Boot-mode check pins:</text>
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
  <text x="243" y="46" text-anchor="middle" font-size="9.8" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">After Boot</text>
  <text x="243" y="66" text-anchor="middle" font-size="8.6" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Works as normal GPIO</text>
  <text x="243" y="86" text-anchor="middle" font-size="8.4" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">D12 HIGH = boot fail!</text>
  <rect x="16" y="120" width="288" height="42" rx="9" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.4"/>
  <text x="160" y="138" text-anchor="middle" font-size="9.2" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ Start with beginner-safe GPIO pins</text>
  <text x="160" y="153" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">D25 · D26 · D27 · D32 · D33</text>
</svg>`;

const SVG_INPUT_ONLY_PIN_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Input-only pins D34, D35, VP, and VN supporting ADC1 reading but not OUTPUT or internal pull-up">
  <defs>
    <marker id="gv-io-in" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--g-input, #2B73C2)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="16" width="284" height="32" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.5"/>
  <text x="160" y="36" text-anchor="middle" font-size="11" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D34 · D35 · VP(36) · VN(39)</text>
  <rect x="18" y="60" width="136" height="102" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.5"/>
  <text x="86" y="81" text-anchor="middle" font-size="9.8" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">✓ Read-Only (Mic)</text>
  <line x1="34" y1="104" x2="128" y2="104" stroke="var(--g-input, #2B73C2)" stroke-width="3" marker-end="url(#gv-io-in)"/>
  <text x="86" y="128" text-anchor="middle" font-size="9" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Potentiometer · LDR</text>
  <text x="86" y="146" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">ADC1 (Wi-Fi safe)</text>
  <rect x="166" y="60" width="136" height="102" rx="10" fill="var(--err-bg, #FCE6E3)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.5"/>
  <text x="234" y="81" text-anchor="middle" font-size="9.8" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">✕ Not Supported</text>
  <rect x="178" y="94" width="112" height="24" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.2"/>
  <text x="234" y="110" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">OUTPUT ✕ (No LED)</text>
  <rect x="178" y="126" width="112" height="24" rx="6" fill="var(--raised, #FFFFFF)" stroke="var(--g-avoid, #C8402F)" stroke-width="1.2"/>
  <text x="234" y="142" text-anchor="middle" font-size="8.8" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">Internal PULLUP ✕</text>
</svg>`;

const SVG_DAC_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Comparison of pulsed PWM output and smooth true analog DAC output on D25 and D26">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="16" width="288" height="62" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.3"/>
  <text x="28" y="34" font-size="9.2" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">PWM (Fast ON/OFF pulsing)</text>
  <polyline points="28,66 44,66 44,44 64,44 64,66 86,66 86,44 114,44 114,66 136,66 136,44 176,44 176,66 198,66 198,44 248,44 248,66 290,66"
            fill="none" stroke="var(--g-gnd, #59636B)" stroke-width="2" stroke-linejoin="round"/>
  <rect x="16" y="90" width="288" height="74" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="28" y="109" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">DAC (True smooth analog voltage · D25 / D26)</text>
  <text x="28" y="126" font-size="8.2" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">3.3V</text>
  <text x="28" y="155" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">0V</text>
  <path d="M56 150 C88 150, 102 118, 134 118 C166 118, 180 150, 212 150 C244 150, 258 118, 290 118"
        fill="none" stroke="var(--g-safe, #1F8A57)" stroke-width="3" stroke-linecap="round"/>
  <circle cx="173" cy="134" r="4" fill="var(--g-caution, #C98A1A)"/>
  <text x="173" y="157" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">dacWrite(25, 128) = 1.65V</text>
</svg>`;

const SVG_I2C_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="I2C shared 2-wire bus using D22 SCL and D21 SDA for addressed OLED and sensors">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="34" width="78" height="112" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.8"/>
  <text x="55" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">ESP32</text>
  <text x="55" y="70" text-anchor="middle" font-size="8.2" font-weight="600" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Controller</text>
  <rect x="26" y="82" width="58" height="20" rx="5" fill="var(--warn-bg, #FCF1D8)"/>
  <text x="55" y="95.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-caution, #C98A1A)" font-family="ui-monospace, monospace">D22 SCL</text>
  <rect x="26" y="110" width="58" height="20" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="55" y="123.5" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">D21 SDA</text>

  <line x1="94" y1="92" x2="296" y2="92" stroke="var(--g-caution, #C98A1A)" stroke-width="2.6" stroke-linecap="round"/>
  <line x1="94" y1="120" x2="296" y2="120" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6" stroke-linecap="round"/>
  <text x="108" y="85" font-size="8" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Clock (SCL)</text>
  <text x="108" y="135" font-size="8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">Data (SDA)</text>

  <line x1="186" y1="68" x2="186" y2="92" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <line x1="204" y1="68" x2="204" y2="120" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <circle cx="186" cy="92" r="3.5" fill="var(--g-caution, #C98A1A)"/>
  <circle cx="204" cy="120" r="3.5" fill="var(--g-safe, #1F8A57)"/>
  <rect x="160" y="20" width="70" height="48" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.5"/>
  <text x="195" y="40" text-anchor="middle" font-size="9" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">OLED Screen</text>
  <text x="195" y="56" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">Addr 0x3C</text>

  <line x1="262" y1="68" x2="262" y2="92" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <line x1="280" y1="68" x2="280" y2="120" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <circle cx="262" cy="92" r="3.5" fill="var(--g-caution, #C98A1A)"/>
  <circle cx="280" cy="120" r="3.5" fill="var(--g-safe, #1F8A57)"/>
  <rect x="236" y="20" width="70" height="48" rx="8" fill="var(--raised, #FFFFFF)" stroke="var(--g-power, #7C4DDB)" stroke-width="1.5"/>
  <text x="271" y="40" text-anchor="middle" font-size="9" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Temp Sensor</text>
  <text x="271" y="56" text-anchor="middle" font-size="8.4" font-weight="700" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">Addr 0x76</text>
  <text x="160" y="160" text-anchor="middle" font-size="8.6" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Share 2 wires across multiple addressed devices</text>
</svg>`;

const SVG_WIFI_HTTP_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ESP32 exchanging HTTP JSON requests and responses with a local PC AI server over Wi-Fi">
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
  <text x="58" y="88" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Sensor · LED</text>
  <rect x="28" y="102" width="60" height="22" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="58" y="116" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">WiFiClient</text>

  <rect x="216" y="42" width="88" height="96" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-power, #7C4DDB)" stroke-width="1.8"/>
  <text x="260" y="70" text-anchor="middle" font-size="10" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Local PC AI</text>
  <text x="260" y="88" text-anchor="middle" font-size="8.5" font-weight="700" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">:8000/think</text>
  <rect x="228" y="102" width="64" height="22" rx="5" fill="var(--surface-2, #E9EEEC)"/>
  <text x="260" y="116" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">llama.cpp</text>

  <line x1="104" y1="68" x2="210" y2="68" stroke="var(--g-input, #2B73C2)" stroke-width="2.4" marker-end="url(#gv-wh-r)"/>
  <text x="157" y="59" text-anchor="middle" font-size="8.4" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">POST {light:18}</text>

  <line x1="210" y1="112" x2="104" y2="112" stroke="var(--g-safe, #1F8A57)" stroke-width="2.4" marker-end="url(#gv-wh-l)"/>
  <text x="157" y="128" text-anchor="middle" font-size="8.4" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">JSON {led:"on"}</text>
  <text x="160" y="162" text-anchor="middle" font-size="8.8" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Fast, private communication on your local Wi-Fi</text>
</svg>`;

const SVG_TOOL_CALLING_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="AI outputting a structured JSON tool call to turn on an ESP32 LED">
  <defs>
    <marker id="gv-tc-a" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
      <path d="M1 1.5L6.5 4L1 6.5Z" fill="var(--accent, #B47A1E)"/>
    </marker>
  </defs>
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="14" y="32" width="76" height="96" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-power, #7C4DDB)" stroke-width="1.6"/>
  <text x="52" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">LFM3 AI</text>
  <text x="52" y="84" text-anchor="middle" font-size="8.4" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">"Too dark!</text>
  <text x="52" y="99" text-anchor="middle" font-size="8.4" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Turn ON!"</text>

  <line x1="92" y1="80" x2="112" y2="80" stroke="var(--accent, #B47A1E)" stroke-width="2.2" marker-end="url(#gv-tc-a)"/>

  <rect x="116" y="34" width="102" height="92" rx="9" fill="var(--code-bg, #1C2522)" stroke="var(--accent, #B47A1E)" stroke-width="1.5"/>
  <text x="167" y="54" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--accent, #E0A84B)" font-family="ui-monospace, monospace">JSON Order</text>
  <text x="125" y="75" font-size="8.3" font-weight="700" fill="#D5EBE0" font-family="ui-monospace, monospace">{"tool":</text>
  <text x="131" y="91" font-size="8.3" font-weight="700" fill="#82E0AA" font-family="ui-monospace, monospace">"set_led",</text>
  <text x="131" y="107" font-size="8.3" font-weight="700" fill="#F9E79F" font-family="ui-monospace, monospace">"on": true}</text>

  <line x1="220" y1="80" x2="240" y2="80" stroke="var(--accent, #B47A1E)" stroke-width="2.2" marker-end="url(#gv-tc-a)"/>

  <rect x="244" y="32" width="62" height="96" rx="10" fill="var(--ok-bg, #E3F3EA)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <circle cx="275" cy="68" r="14" fill="var(--g-caution, #E0A84B)" stroke="var(--g-safe, #1F8A57)" stroke-width="2"/>
  <text x="275" y="104" text-anchor="middle" font-size="9" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">LED ON</text>
  <text x="160" y="156" text-anchor="middle" font-size="8.6" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Uses structured JSON tool calls to control hardware reliably</text>
</svg>`;

const SVG_LDR_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="LDR light sensor varying analog voltage on D34 ADC1 with room brightness">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <circle cx="64" cy="48" r="16" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="2"/>
  <path d="M64 22v6M64 68v6M38 48h6M84 48h6M46 30l4 4M78 62l4 4M82 30l-4 4M50 62l-4 4" stroke="var(--g-caution, #C98A1A)" stroke-width="2" stroke-linecap="round"/>
  <path d="M84 58 L112 72" stroke="var(--g-caution, #C98A1A)" stroke-width="2" stroke-dasharray="4 3"/>

  <rect x="116" y="40" width="84" height="72" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.8"/>
  <circle cx="158" cy="68" r="16" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <path d="M146 64 q6 -6 12 0 t12 0 M146 72 q6 6 12 0 t12 0" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="1.8"/>
  <text x="158" y="101" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">LDR Module</text>
  <text x="132" y="128" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-power, #7C4DDB)" font-family="ui-monospace, monospace">3V3</text>
  <text x="158" y="128" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">SIG</text>
  <text x="184" y="128" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">GND</text>

  <rect x="216" y="34" width="88" height="86" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--line, #C9D2CE)" stroke-width="1.4"/>
  <text x="260" y="56" text-anchor="middle" font-size="8.8" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">D34 (ADC1)</text>
  <text x="260" y="78" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Bright → Higher</text>
  <text x="260" y="98" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Dark → Lower</text>
  <text x="160" y="160" text-anchor="middle" font-size="8.6" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Reads room light as 0–4095 to detect darkness</text>
</svg>`;

const SVG_DHT11_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Blue DHT11 sensor sending digital temperature and humidity over a single DATA line">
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
  <text x="154" y="96" text-anchor="middle" font-size="8" font-weight="700" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">1-Wire Digital</text>

  <rect x="204" y="34" width="96" height="84" rx="10" fill="var(--raised, #FFFFFF)" stroke="var(--g-input, #2B73C2)" stroke-width="1.6"/>
  <text x="252" y="62" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">24.5°C</text>
  <text x="252" y="88" text-anchor="middle" font-size="13" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="ui-monospace, monospace">50% RH</text>
  <text x="252" y="106" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Reads every 2s</text>
  <text x="160" y="160" text-anchor="middle" font-size="8.6" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Sends both temperature &amp; humidity over one DATA pin</text>
</svg>`;

const SVG_PIR_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="HC-SR501 PIR motion sensor powered by VIN 5V and outputting 3.3V HIGH on motion">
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
  <text x="259" y="57.5" text-anchor="middle" font-size="8.4" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">VCC → VIN 5V</text>
  <rect x="224" y="70" width="70" height="20" rx="5" fill="var(--ok-bg, #E3F3EA)"/>
  <text x="259" y="83.5" text-anchor="middle" font-size="8.4" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">OUT → 3.3V</text>
  <rect x="224" y="96" width="70" height="18" rx="5" fill="var(--surface-2, #E9EEEC)"/>
  <text x="259" y="108.5" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">GND → GND</text>
  <text x="160" y="158" text-anchor="middle" font-size="8.4" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Power from VIN (5V); OUT is 3.3V logic, safe for ESP32 GPIO</text>
</svg>`;

const SVG_BUZZER_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Piezo buzzer driven by a GPIO tone signal and connected to GND">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <circle cx="110" cy="82" r="38" fill="#252B2E" stroke="var(--fg, #121B18)" stroke-width="2"/>
  <circle cx="110" cy="82" r="10" fill="#D5B263"/>
  <text x="86" y="64" font-size="13" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">+</text>
  <line x1="96" y1="120" x2="96" y2="142" stroke="var(--g-avoid, #C8402F)" stroke-width="3"/>
  <line x1="124" y1="120" x2="124" y2="142" stroke="var(--g-gnd, #59636B)" stroke-width="3"/>
  <text x="92" y="156" text-anchor="middle" font-size="8.4" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">+ (GPIO)</text>
  <text x="132" y="156" text-anchor="middle" font-size="8.4" font-weight="800" fill="var(--g-gnd, #59636B)" font-family="ui-monospace, monospace">- (GND)</text>

  <path d="M164 66 q12 16 0 32 M180 54 q18 28 0 56 M196 42 q24 40 0 80" fill="none" stroke="var(--accent, #B47A1E)" stroke-width="2.6" stroke-linecap="round"/>
  <rect x="224" y="52" width="78" height="58" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--accent, #B47A1E)" stroke-width="1.5"/>
  <text x="263" y="74" text-anchor="middle" font-size="9" font-weight="800" fill="var(--accent, #B47A1E)" font-family="ui-monospace, monospace">tone()</text>
  <text x="263" y="94" text-anchor="middle" font-size="8.6" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Beep Alert</text>
</svg>`;

const SVG_OLED_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="0.96-inch I2C OLED display showing AI model name, face, and sensor status">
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
  <text x="160" y="158" text-anchor="middle" font-size="8.4" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Shows AI face &amp; status over 3.3V + I2C (D22 SCL · D21 SDA)</text>
</svg>`;

const SVG_OBSTACLE_SENSOR_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Infrared obstacle sensor emitting IR light, receiving reflection, and pulling OUT to LOW">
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
  <text x="68" y="48" text-anchor="middle" font-size="8.2" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">IR Module</text>
  <text x="72" y="106" text-anchor="middle" font-size="7.5" font-weight="700" fill="#FDE68A" font-family="ui-monospace, monospace">OUT=LOW!</text>

  <line x1="126" y1="58" x2="216" y2="70" stroke="var(--g-avoid, #C8402F)" stroke-width="2.2" stroke-dasharray="5 3" marker-end="url(#gv-obs-a)"/>
  <line x1="216" y1="80" x2="126" y2="92" stroke="var(--g-input, #2B73C2)" stroke-width="2.2" marker-end="url(#gv-obs-b)"/>
  <text x="172" y="53" text-anchor="middle" font-size="8" font-weight="700" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">IR Emit</text>
  <text x="172" y="105" text-anchor="middle" font-size="8" font-weight="700" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">Reflected IR</text>

  <rect x="224" y="34" width="72" height="84" rx="10" fill="var(--warn-bg, #FCF1D8)" stroke="var(--g-caution, #C98A1A)" stroke-width="1.8"/>
  <text x="260" y="72" text-anchor="middle" font-size="10" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Obstacle</text>
  <text x="260" y="90" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--g-caution, #C98A1A)" font-family="system-ui, sans-serif">Hand / Wall</text>

  <text x="160" y="146" text-anchor="middle" font-size="8.6" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="ui-monospace, monospace">Active LOW: 0 (LOW) on detect · 1 (HIGH) clear</text>
  <text x="160" y="164" text-anchor="middle" font-size="8.4" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Power with 3.3V; turn blue screw to tune range</text>
</svg>`;

const SVG_RGB_LED_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="4-pin common-cathode RGB LED color mixing and pinout diagram">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <circle cx="92" cy="70" r="32" fill="#EF4444" opacity="0.32"/>
  <circle cx="118" cy="70" r="32" fill="#22C55E" opacity="0.32"/>
  <circle cx="105" cy="92" r="32" fill="#3B82F6" opacity="0.32"/>
  <text x="72" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#DC2626" font-family="ui-monospace, monospace">R</text>
  <text x="138" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#16A34A" font-family="ui-monospace, monospace">G</text>
  <text x="105" y="114" text-anchor="middle" font-size="10" font-weight="800" fill="#2563EB" font-family="ui-monospace, monospace">B</text>
  <text x="105" y="81" text-anchor="middle" font-size="8.5" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Mix</text>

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
  <text x="160" y="168" text-anchor="middle" font-size="8.4" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Longest leg = GND; add one 220Ω resistor per R, G, B leg</text>
</svg>`;

const SVG_RELAY_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="5V 2-channel relay module switched by ESP32 GPIO signals">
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
  <text x="178" y="80" text-anchor="middle" font-size="8" font-weight="700" fill="#DBEAFE" font-family="system-ui, sans-serif">Click!</text>
  <rect x="222" y="38" width="60" height="58" rx="6" fill="#2563EB" stroke="#93C5FD" stroke-width="1.4"/>
  <text x="252" y="64" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF" font-family="ui-monospace, monospace">CH2</text>
  <text x="252" y="80" text-anchor="middle" font-size="8" font-weight="700" fill="#DBEAFE" font-family="system-ui, sans-serif">Coil</text>
  <circle cx="178" cy="114" r="5" fill="#22C55E"/>
  <circle cx="252" cy="114" r="5" fill="#EF4444"/>
  <text x="215" y="118" text-anchor="middle" font-size="7.6" font-weight="700" fill="#FDE68A" font-family="ui-monospace, monospace">Status LED</text>

  <text x="160" y="158" text-anchor="middle" font-size="8.2" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">Warning: Never wire 220V mains in beginner labs! 5V signal only</text>
</svg>`;

const SVG_ACTIVE_BUZZER_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Active buzzer sounding a fixed beep immediately when given a HIGH signal">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="18" y="42" width="94" height="76" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--g-safe, #1F8A57)" stroke-width="1.6"/>
  <text x="65" y="68" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="ui-monospace, monospace">digitalWrite</text>
  <text x="65" y="88" text-anchor="middle" font-size="11" font-weight="800" fill="var(--fg, #121B18)" font-family="ui-monospace, monospace">HIGH (1)</text>
  <text x="65" y="106" text-anchor="middle" font-size="8.2" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Just turn ON</text>

  <line x1="112" y1="80" x2="146" y2="80" stroke="var(--g-safe, #1F8A57)" stroke-width="2.6"/>

  <circle cx="186" cy="80" r="34" fill="#1F2427" stroke="var(--fg, #121B18)" stroke-width="2"/>
  <circle cx="186" cy="80" r="9" fill="#D5B263"/>
  <text x="186" y="128" text-anchor="middle" font-size="8.4" font-weight="800" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Built-in oscillator</text>

  <path d="M234 62 q12 18 0 36 M250 50 q18 30 0 60" fill="none" stroke="var(--g-avoid, #C8402F)" stroke-width="2.6" stroke-linecap="round"/>
  <text x="282" y="84" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--g-avoid, #C8402F)" font-family="system-ui, sans-serif">Beep!</text>
  <text x="160" y="158" text-anchor="middle" font-size="8.4" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Produces a fixed alarm tone as soon as HIGH is applied</text>
</svg>`;

const SVG_PASSIVE_BUZZER_EN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Passive buzzer playing C5, E5, and G5 melody notes via tone() frequency pulses">
  <rect x="0" y="0" width="320" height="180" rx="12" fill="var(--surface, #F6F8F7)"/>
  <rect x="16" y="34" width="124" height="92" rx="9" fill="var(--raised, #FFFFFF)" stroke="var(--accent, #B47A1E)" stroke-width="1.6"/>
  <text x="78" y="54" text-anchor="middle" font-size="9.5" font-weight="800" fill="var(--accent, #B47A1E)" font-family="ui-monospace, monospace">tone(25, Hz)</text>
  <polyline points="26,84 36,84 36,68 46,68 46,84 56,84 56,68 64,68 64,84 72,84 72,68 78,68 78,84 84,84 84,68 89,68 89,84 95,84 95,68 100,68 100,84 106,84 106,68 111,68 111,84 126,84"
            fill="none" stroke="var(--g-input, #2B73C2)" stroke-width="2" stroke-linejoin="round"/>
  <text x="78" y="108" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--muted, #55625D)" font-family="ui-monospace, monospace">523Hz · 659Hz · 784Hz</text>

  <line x1="140" y1="80" x2="164" y2="80" stroke="var(--accent, #B47A1E)" stroke-width="2.4"/>

  <circle cx="198" cy="80" r="30" fill="#232A2E" stroke="var(--fg, #121B18)" stroke-width="2"/>
  <circle cx="198" cy="80" r="8" fill="#6EC6CA"/>
  <text x="198" y="124" text-anchor="middle" font-size="8.2" font-weight="700" fill="var(--fg, #121B18)" font-family="system-ui, sans-serif">Green PCB base</text>

  <text x="252" y="64" font-size="14" font-weight="800" fill="var(--g-safe, #1F8A57)" font-family="system-ui, sans-serif">♪ C5</text>
  <text x="266" y="88" font-size="14" font-weight="800" fill="var(--g-input, #2B73C2)" font-family="system-ui, sans-serif">♫ E5</text>
  <text x="252" y="112" font-size="14" font-weight="800" fill="var(--accent, #B47A1E)" font-family="system-ui, sans-serif">♬ G5</text>
  <text x="160" y="158" text-anchor="middle" font-size="8.6" font-weight="600" fill="var(--muted, #55625D)" font-family="system-ui, sans-serif">Change frequency (Hz) to play chimes and melodies</text>
</svg>`;

export const EN_GLOSSARY_VISUALS: Record<string, GlossaryVisual> = {
  gnd: {
    termId: 'gnd',
    kind: 'svg',
    svg: SVG_GND_EN,
    alt: 'Closed-loop diagram showing current flowing from 3.3V through an LED and returning to 0V GND',
    caption: 'Just like water from a faucet must reach a drain, current must return to 0V GND to complete the circuit.',
  },
  resistance: {
    termId: 'resistance',
    kind: 'svg',
    svg: SVG_RESISTANCE_EN,
    alt: 'Bottleneck pipe diagram showing a 220-ohm resistor slowing current to a safe 6mA to protect an LED',
    caption: 'Like a narrow pipe bottleneck, a resistor limits current so sensitive parts like LEDs do not burn out.',
  },
  adc: {
    termId: 'adc',
    kind: 'svg',
    svg: SVG_ADC_EN,
    alt: 'Diagram of 12-bit ADC1 converting a smooth 0 to 3.3V analog voltage wave into 0 to 4095 digital steps',
    caption: 'Converts a smooth analog voltage (0–3.3V) into 4,096 discrete digital steps (0–4095) your code can read.',
  },
  vcc_3v3: {
    termId: 'vcc_3v3',
    kind: 'svg',
    svg: SVG_VCC_3V3_EN,
    alt: 'Diagram showing USB 5V regulated down to 3.3V to power the ESP32, potentiometer, sensors, and OLED',
    caption: 'Safe 3.3V power stepped down from USB 5V—connect the (+) power pin of most sensors here.',
  },
  vin: {
    termId: 'vin',
    kind: 'svg',
    svg: SVG_VIN_EN,
    alt: 'Diagram showing VIN 5V powering 5V-only modules like PIR and relay while never wiring directly to 3.3V GPIO pins',
    caption: 'VIN outputs raw USB 5V. Great for 5V modules (PIR, relay), but never connect it directly to 3.3V GPIO pins.',
  },
  voltage: {
    termId: 'voltage',
    kind: 'svg',
    svg: SVG_VOLTAGE_EN,
    alt: 'Water tank height difference analogy illustrating 3.3V electrical pressure pushing current down to 0V GND',
    caption: 'The greater the height difference between 3.3V and 0V GND, the stronger the push driving electricity.',
  },
  current: {
    termId: 'current',
    kind: 'svg',
    svg: SVG_CURRENT_EN,
    alt: 'Comparison of safe 6mA current through a 220-ohm resistor versus dangerous overcurrent without a resistor',
    caption: 'Current (mA) is how much electricity flows per second. A 220Ω resistor keeps an LED glowing safely.',
  },
  ohm: {
    termId: 'ohm',
    kind: 'svg',
    svg: SVG_OHM_EN,
    alt: 'Comparison of 220-ohm and 10k-ohm resistor color bands and their allowed current flow',
    caption: 'Higher ohms (Ω) mean a stronger brake: 220Ω is common for LEDs, while 10kΩ is used for buttons and sensors.',
  },
  short_circuit: {
    termId: 'short_circuit',
    kind: 'svg',
    svg: SVG_SHORT_CIRCUIT_EN,
    alt: 'Comparison of a dangerous 3V3-to-GND short circuit with sparks versus a safe circuit with a 220-ohm resistor and LED',
    caption: 'Connecting 3V3 (+) straight to GND (-) with no load causes a current surge and overheating (short circuit).',
  },
  gpio: {
    termId: 'gpio',
    kind: 'svg',
    svg: SVG_GPIO_EN,
    alt: 'Diagram of ESP32 GPIO pins acting as inputs for buttons and sensors on the left and outputs for LEDs and buzzers on the right',
    caption: 'With one line of code, each ESP32 GPIO pin can act as an output hand (LED/buzzer) or an input ear (button/sensor).',
  },
  output: {
    termId: 'output',
    kind: 'svg',
    svg: SVG_OUTPUT_EN,
    alt: 'Diagram of ESP32 in OUTPUT mode driving 3.3V HIGH and 0V LOW to turn an LED on and off',
    caption: 'In OUTPUT mode, the ESP32 actively pushes 3.3V (HIGH) or 0V (LOW) out to control parts like LEDs.',
  },
  input: {
    termId: 'input',
    kind: 'svg',
    svg: SVG_INPUT_EN,
    alt: 'Diagram of ESP32 in INPUT mode passively reading external button and sensor signals with digitalRead()',
    caption: 'In INPUT mode, the pin does not push power—it quietly listens to the voltage coming from outside.',
  },
  input_pullup: {
    termId: 'input_pullup',
    kind: 'svg',
    svg: SVG_INPUT_PULLUP_EN,
    alt: 'Diagram of INPUT_PULLUP internal resistor pulling D27 to 3.3V HIGH at rest and dropping to GND LOW when pressed',
    caption: 'An internal pull-up spring holds the pin HIGH (1) at rest; pressing the button connects it to GND so it reads LOW (0).',
  },
  input_pulldown: {
    termId: 'input_pulldown',
    kind: 'svg',
    svg: SVG_INPUT_PULLDOWN_EN,
    alt: 'Diagram of INPUT_PULLDOWN internal resistor pulling D27 to 0V LOW at rest and rising to 3.3V HIGH when pressed',
    caption: 'An internal pull-down spring holds the pin LOW (0) at rest; pressing the button connects it to 3.3V so it reads HIGH (1).',
  },
  floating: {
    termId: 'floating',
    kind: 'svg',
    svg: SVG_FLOATING_EN,
    alt: 'Diagram of an unconnected input pin picking up static noise and flipping unpredictably between HIGH and LOW',
    caption: 'An untied input pin floats like a loose balloon and reads random noise. Anchor it with INPUT_PULLUP.',
  },
  high_low: {
    termId: 'high_low',
    kind: 'svg',
    svg: SVG_HIGH_LOW_EN,
    alt: 'Digital square wave clearly divided into two logic levels: 3.3V HIGH (1) and 0V LOW (0)',
    caption: 'Digital logic uses just two states: 3.3V means HIGH (1 / ON) and 0V means LOW (0 / OFF).',
  },
  breadboard_strip: {
    termId: 'breadboard_strip',
    kind: 'svg',
    svg: SVG_BREADBOARD_STRIP_EN,
    alt: 'Cross-section of breadboard showing left A–E and right F–J 5-hole horizontal metal strips split by the center gap',
    caption: 'Hidden 5-hole metal clips link A–E and F–J horizontally, so plugging legs into the same row connects them automatically.',
  },
  power_rail: {
    termId: 'power_rail',
    kind: 'svg',
    svg: SVG_POWER_RAIL_EN,
    alt: 'Breadboard vertical red (+) and blue (-) power rails distributing 3.3V and GND to multiple components',
    caption: 'Vertical (+) and (-) strips run down the entire side rail so many components can share 3.3V and GND easily.',
  },
  led_polarity: {
    termId: 'led_polarity',
    kind: 'svg',
    svg: SVG_LED_POLARITY_EN,
    alt: 'Diagram of an LED showing current passing only from the long anode (+) leg to the short cathode (-) leg',
    caption: 'LEDs are one-way streets: they light up only when current enters the long (+) leg and exits the short (-) leg.',
  },
  tact_switch: {
    termId: 'tact_switch',
    kind: 'svg',
    svg: SVG_TACT_SWITCH_EN,
    alt: 'Internal diagram of a 4-leg tactile push button showing paired rails bridged when pressed and the diagonal wiring tip',
    caption: 'The internal bridge closes only while pressed. Wire two diagonal legs and you never have to worry about orientation.',
  },
  potentiometer: {
    termId: 'potentiometer',
    kind: 'svg',
    svg: SVG_POTENTIOMETER_EN,
    alt: 'Diagram of a potentiometer dial adjusting the middle wiper pin smoothly between 0V and 3.3V for D34 ADC reading',
    caption: 'Turning the knob smoothly varies the middle wiper voltage from 0V to 3.3V, which D34 (ADC) reads as 0–4095.',
  },
  pwm: {
    termId: 'pwm',
    kind: 'svg',
    svg: SVG_PWM_EN,
    alt: 'Diagram comparing 20%, 50%, and 85% PWM duty cycles and the resulting dim, medium, and bright LED glow',
    caption: 'Switching ON/OFF thousands of times per second and adjusting the ON-time ratio (duty cycle) smoothly dims or brightens an LED.',
  },
  serial: {
    termId: 'serial',
    kind: 'svg',
    svg: SVG_SERIAL_EN,
    alt: 'Diagram of ESP32 sending live text logs over USB to the PC Serial Monitor at 115200 bps',
    caption: 'Prints live text from your ESP32 to your PC over USB. Match the baud rate (115200) in both code and monitor.',
  },
  uart: {
    termId: 'uart',
    kind: 'svg',
    svg: SVG_UART_EN,
    alt: 'Diagram of UART TX and RX lines crossing over between the PC USB chip and ESP32',
    caption: 'Connect Transmit (TX) to Receive (RX) on the other side—two wires carry both code uploads and serial logs.',
  },
  regulator: {
    termId: 'regulator',
    kind: 'svg',
    svg: SVG_REGULATOR_EN,
    alt: 'Diagram of the AMS1117 regulator stepping USB 5V down to steady 3.3V and releasing the extra 1.7V as mild heat',
    caption: 'The onboard AMS1117 chip steps USB 5V down to a steady 3.3V, releasing the extra 1.7V as gentle warmth.',
  },
  strapping_pin: {
    termId: 'strapping_pin',
    kind: 'svg',
    svg: SVG_STRAPPING_PIN_EN,
    alt: 'Timeline showing ESP32 checking strapping pins D2, D5, D12, and D15 at boot, with beginner-safe GPIO pins listed below',
    caption: 'Special pins sampled at the instant of power-on to pick the boot mode. Beginners should start with D25–D27 and D32–D33.',
  },
  input_only_pin: {
    termId: 'input_only_pin',
    kind: 'svg',
    svg: SVG_INPUT_ONLY_PIN_EN,
    alt: 'Diagram showing D34, D35, VP, and VN support ADC1 input only, with no OUTPUT or internal pull-up',
    caption: 'Like a microphone without a speaker, these pins only read (great for ADC1). Use other pins for LEDs or pull-up buttons.',
  },
  dac: {
    termId: 'dac',
    kind: 'svg',
    svg: SVG_DAC_EN,
    alt: 'Comparison between square-wave PWM pulsing and true smooth analog voltage from the ESP32 DAC on D25 and D26',
    caption: 'Pins D25 and D26 can output a genuine smooth analog voltage between 0V and 3.3V without PWM pulsing.',
  },
  i2c: {
    termId: 'i2c',
    kind: 'svg',
    svg: SVG_I2C_EN,
    alt: 'Diagram of ESP32 D22 SCL and D21 SDA wires shared by an OLED screen at 0x3C and a sensor at 0x76',
    caption: 'Just two shared wires—Clock (SCL) and Data (SDA)—let you connect multiple addressed OLEDs and sensors in parallel.',
  },
  wifi_http: {
    termId: 'wifi_http',
    kind: 'svg',
    svg: SVG_WIFI_HTTP_EN,
    alt: 'Diagram of ESP32 sending HTTP POST sensor data over Wi-Fi to a local PC AI server and receiving JSON commands',
    caption: 'The ESP32 posts sensor readings to your local PC AI over Wi-Fi and receives JSON commands for LEDs and OLED.',
  },
  tool_calling: {
    termId: 'tool_calling',
    kind: 'svg',
    svg: SVG_TOOL_CALLING_EN,
    alt: 'Diagram of LFM3 AI emitting a JSON set_led tool call to turn on an ESP32 LED reliably',
    caption: 'Instead of free-form text, the AI emits a structured JSON tool order to control LEDs, buzzers, and OLEDs reliably.',
  },
  ldr: {
    termId: 'ldr',
    kind: 'svg',
    svg: SVG_LDR_EN,
    alt: 'Diagram of an LDR light sensor module outputting brightness voltage to D34 ADC1 as a 0–4095 number',
    caption: 'Its output voltage changes with ambient light—read it on D34 (ADC1) to turn on a lamp automatically in the dark.',
  },
  dht11: {
    termId: 'dht11',
    kind: 'svg',
    svg: SVG_DHT11_EN,
    alt: 'Diagram of the blue DHT11 sensor sending temperature 24.5°C and humidity 50% RH over a single DATA wire',
    caption: 'Uses 3.3V power and one digital DATA pin to report room temperature and humidity every 2 seconds.',
  },
  pir: {
    termId: 'pir',
    kind: 'svg',
    svg: SVG_PIR_EN,
    alt: 'Diagram of the HC-SR501 PIR motion sensor powered from VIN 5V and sending a 3.3V motion signal on OUT',
    caption: 'Power VCC from VIN (5V); its OUT pin outputs safe 3.3V logic when human motion is detected.',
  },
  buzzer: {
    termId: 'buzzer',
    kind: 'svg',
    svg: SVG_BUZZER_EN,
    alt: 'Diagram of a piezo buzzer connected to a GPIO pin (+) and GND (-) playing a beep via tone()',
    caption: 'Wire the (+) leg to a GPIO pin and (-) to GND, then call tone() to play crisp alert sounds.',
  },
  oled: {
    termId: 'oled',
    kind: 'svg',
    svg: SVG_OLED_EN,
    alt: 'Diagram of a 0.96-inch I2C OLED display showing the active AI model, face, and sensor values',
    caption: 'Uses 3.3V and two I2C lines (D22 SCL, D21 SDA) to display AI faces, model names, and live sensor readings.',
  },
  obstacle_sensor: {
    termId: 'obstacle_sensor',
    kind: 'svg',
    svg: SVG_OBSTACLE_SENSOR_EN,
    alt: 'Diagram of an IR obstacle sensor reflecting infrared light off a hand or wall and pulling OUT to LOW (0)',
    caption: 'When an object reflects IR light back, the red indicator lights up and OUT drops to LOW (0) (Active LOW).',
  },
  rgb_led: {
    termId: 'rgb_led',
    kind: 'svg',
    svg: SVG_RGB_LED_EN,
    alt: 'Diagram of a 4-pin common-cathode RGB LED mixing red, green, and blue light with its longest leg as GND',
    caption: 'Mix red, green, and blue brightness with PWM to create any rainbow color—put a 220Ω resistor on each R, G, and B leg.',
  },
  relay: {
    termId: 'relay',
    kind: 'svg',
    svg: SVG_RELAY_EN,
    alt: 'Diagram of an ESP32 driving a 5V 2-channel relay module from VIN 5V and D26/D27',
    caption: 'A small GPIO signal flips an electromagnetic switch with a crisp click. Never connect 220V mains in beginner labs.',
  },
  active_buzzer: {
    termId: 'active_buzzer',
    kind: 'svg',
    svg: SVG_ACTIVE_BUZZER_EN,
    alt: 'Diagram of an active buzzer with a built-in oscillator sounding a fixed beep on digitalWrite HIGH',
    caption: 'Its built-in oscillator sounds a fixed alarm beep as soon as you set the pin HIGH—super easy for alarms.',
  },
  passive_buzzer: {
    termId: 'passive_buzzer',
    kind: 'svg',
    svg: SVG_PASSIVE_BUZZER_EN,
    alt: 'Diagram of a passive buzzer playing 523Hz, 659Hz, and 784Hz notes via tone() for a C5-E5-G5 melody',
    caption: 'Feed different frequencies (Hz) with tone() to play welcome chimes and melodies freely.',
  },
};
