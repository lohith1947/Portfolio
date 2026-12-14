import type { CSSProperties, ReactNode } from 'react';
import type { VisualKey } from '../data/content';

const labelStyle: CSSProperties = {
  fontFamily: "'DM Sans', system-ui, sans-serif",
  fontSize: 13.5,
  fontWeight: 500,
  fill: '#a1a39c',
};

const monoStyle: CSSProperties = {
  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
  fontSize: 13,
  fill: '#b5b8af',
};

const valueStyle: CSSProperties = {
  fontFamily: "'Bricolage Grotesque', system-ui, sans-serif",
  fontWeight: 600,
  letterSpacing: '-0.03em',
  fill: '#f3f3ef',
};

function ArtboardSvg({
  viewBox = '0 0 800 520',
  ariaLabel,
  children,
}: {
  viewBox?: string;
  ariaLabel: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
      className="plate-svg"
    >
      {children}
    </svg>
  );
}

/* ---------- PromptShield ---------- */

function PromptShieldPlate() {
  const lines = [
    { text: 'Summarise this ticket and draft a reply.', flag: null },
    { text: 'Customer: Priya S.', flag: null },
    { text: 'Card: 4242 4242 4242 4242', flag: 'Card' },
    { text: 'SSN: 000-00-0000', flag: 'SSN' },
    { text: 'api_key = sk-demo-00000000', flag: 'Key' },
    { text: 'password = "summer-2026"', flag: 'Secret' },
  ];

  return (
    <ArtboardSvg ariaLabel="PromptShield intercepting a card number, SSN, API key, and password locally inside an AI chat composer">
      <defs>
        <linearGradient id="ps-scan" x1="0" x2="1">
          <stop offset="0" stopColor="#8fb857" stopOpacity="0" />
          <stop offset="0.5" stopColor="#8fb857" stopOpacity="0.65" />
          <stop offset="1" stopColor="#8fb857" stopOpacity="0" />
        </linearGradient>
        <clipPath id="ps-clip">
          <rect x="0" y="64" width="516" height="440" rx="12" />
        </clipPath>
      </defs>

      {/* Composer window */}
      <rect x="0" y="8" width="516" height="504" rx="14" fill="#10110e" stroke="rgba(255,255,255,0.08)" />
      <circle cx="24" cy="36" r="4" fill="#32352e" />
      <circle cx="40" cy="36" r="4" fill="#32352e" />
      <circle cx="56" cy="36" r="4" fill="#32352e" />
      <text x="80" y="41" style={{ ...labelStyle, fontSize: 14, fill: '#d6d8d0' }}>
        AI Chat Composer
      </text>
      <line x1="0" y1="64" x2="516" y2="64" stroke="rgba(255,255,255,0.07)" />

      {lines.map((line, index) => {
        const y = 112 + index * 60;
        return (
          <g key={line.text}>
            {line.flag ? (
              <>
                <rect
                  x="20"
                  y={y - 26}
                  width="476"
                  height="40"
                  rx="8"
                  fill="rgba(143, 184, 87, 0.08)"
                  stroke="rgba(143, 184, 87, 0.25)"
                />
                <rect x="20" y={y - 26} width="3" height="40" rx="1.5" fill="#8fb857" />
                <text
                  x="480"
                  y={y - 1}
                  textAnchor="end"
                  style={{ ...labelStyle, fontSize: 13, fill: '#8fb857', fontWeight: 600 }}
                >
                  {line.flag}
                </text>
              </>
            ) : null}
            <text
              x="36"
              y={y}
              style={{
                ...(line.flag ? monoStyle : labelStyle),
                fontSize: line.flag ? 13 : 14,
                fill: index === 0 ? '#f3f3ef' : '#c2c4bc',
              }}
            >
              {line.text}
            </text>
          </g>
        );
      })}

      <g clipPath="url(#ps-clip)">
        <g className="plate-scan">
          <rect x="0" y="68" width="516" height="2" fill="url(#ps-scan)" />
        </g>
      </g>

      {/* Local inspector panel */}
      <rect x="536" y="8" width="264" height="504" rx="14" fill="#10110e" stroke="rgba(255,255,255,0.08)" />
      <text x="560" y="44" style={{ ...labelStyle, fontSize: 14 }}>
        Local detections
      </text>
      <text x="560" y="108" style={{ ...valueStyle, fontSize: 52 }}>
        4
      </text>
      <text x="560" y="136" style={{ ...labelStyle, fontSize: 13.5, fill: '#8b8e86' }}>
        Secrets flagged in browser
      </text>
      <line x1="560" y1="160" x2="776" y2="160" stroke="rgba(255,255,255,0.07)" />

      {[
        ['Card number', '1'],
        ['SSN', '1'],
        ['API key', '1'],
        ['Password', '1'],
      ].map(([label, count], index) => (
        <g key={label}>
          <text x="560" y={200 + index * 38} style={{ ...labelStyle, fontSize: 14, fill: '#d2d4cc' }}>
            {label}
          </text>
          <text
            x="776"
            y={200 + index * 38}
            textAnchor="end"
            style={{ ...monoStyle, fontSize: 14, fill: '#8fb857', fontWeight: 500 }}
          >
            {count}
          </text>
        </g>
      ))}

      <rect x="560" y="392" width="216" height="48" rx="24" fill="#8fb857" />
      <text
        x="668"
        y="421"
        textAnchor="middle"
        style={{
          fontFamily: "'DM Sans', system-ui, sans-serif",
          fontSize: 14.5,
          fontWeight: 600,
          fill: '#121210',
        }}
      >
        Mask &amp; send
      </text>
      <text x="668" y="472" textAnchor="middle" style={{ ...labelStyle, fontSize: 13, fill: '#8b8e86' }}>
        Block · Send anyway
      </text>
    </ArtboardSvg>
  );
}

/* ---------- OpenVPN (Uncramped, spacious viewBox) ---------- */

function OpenVpnPlate() {
  const opcodes = ['Hard Reset', 'Control', 'Ack', 'Data'];
  const points = [
    [92, 412],
    [126, 396],
    [160, 356],
    [194, 338],
    [228, 316],
    [262, 326],
    [296, 294],
    [330, 304],
    [364, 278],
    [398, 288],
    [432, 268],
    [466, 280],
    [500, 258],
    [534, 274],
    [568, 264],
    [602, 286],
    [636, 270],
    [670, 292],
    [704, 278],
    [744, 268],
  ];
  const line = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const yTicks = [
    { val: '8.0', y: 236 },
    { val: '6.0', y: 304 },
    { val: '4.0', y: 372 },
    { val: '2.0', y: 440 },
  ];

  return (
    <ArtboardSvg
      viewBox="0 0 800 540"
      ariaLabel="OpenVPN control-channel handshake states and payload entropy trace against the 0.86 threshold"
    >
      {/* Handshake states row */}
      {opcodes.map((opcode, index) => {
        const x = index * 204;
        const active = opcode === 'Control';
        return (
          <g key={opcode}>
            <rect
              x={x}
              y="8"
              width="184"
              height="74"
              rx="12"
              fill={active ? 'rgba(143, 184, 87, 0.09)' : '#10110e'}
              stroke={active ? '#8fb857' : 'rgba(255,255,255,0.09)'}
              strokeWidth={active ? 1.5 : 1}
            />
            <text
              x={x + 92}
              y="50"
              textAnchor="middle"
              style={{
                ...labelStyle,
                fontSize: 15,
                fontWeight: 600,
                fill: active ? '#f3f3ef' : '#c8cac2',
              }}
            >
              {opcode}
            </text>
            {index < opcodes.length - 1 ? (
              <g stroke="#555850" strokeWidth="1.5">
                <line x1={x + 188} y1="45" x2={x + 199} y2="45" />
                <path d={`M${x + 195} 40 L${x + 200} 45 L${x + 195} 50`} fill="none" />
              </g>
            ) : null}
          </g>
        );
      })}

      {/* Entropy chart card */}
      <rect x="0" y="114" width="800" height="418" rx="14" fill="#10110e" stroke="rgba(255,255,255,0.08)" />
      <text x="28" y="156" style={{ ...labelStyle, fontSize: 15.5, fontWeight: 600, fill: '#f3f3ef' }}>
        Payload Entropy Trace
      </text>
      <text x="772" y="156" textAnchor="end" style={{ ...labelStyle, fontSize: 13.5, fill: '#8b8e86' }}>
        Bits per byte (0–8)
      </text>

      {/* Grid lines + Y-axis labels */}
      {yTicks.map((tick) => (
        <g key={tick.val}>
          <line x1="80" y1={tick.y} x2="764" y2={tick.y} stroke="rgba(255,255,255,0.06)" />
          <text x="64" y={tick.y + 5} textAnchor="end" style={{ ...monoStyle, fontSize: 13, fill: '#7f827a' }}>
            {tick.val}
          </text>
        </g>
      ))}

      {/* Threshold line */}
      <line x1="80" y1="316" x2="764" y2="316" stroke="#8fb857" strokeOpacity="0.5" strokeDasharray="6 6" />
      <text x="764" y="304" textAnchor="end" style={{ ...labelStyle, fontSize: 13.5, fill: '#8fb857', fontWeight: 600 }}>
        Threshold 0.86
      </text>

      {/* Signal curve */}
      <path d={line} fill="none" stroke="#c2c4bc" strokeWidth="2.2" />
      {points.map(([x, y], index) =>
        y < 316 ? <circle key={index} cx={x} cy={y} r="4.2" fill="#8fb857" /> : null
      )}

      {/* Legend */}
      <line x1="28" y1="494" x2="54" y2="494" stroke="#c2c4bc" strokeWidth="2.2" />
      <text x="64" y="499" style={{ ...labelStyle, fontSize: 13.5 }}>
        Entropy signal
      </text>
      <line x1="200" y1="494" x2="226" y2="494" stroke="#8fb857" strokeOpacity="0.6" strokeDasharray="5 5" />
      <text x="236" y="499" style={{ ...labelStyle, fontSize: 13.5 }}>
        Detection threshold
      </text>
    </ArtboardSvg>
  );
}

/* ---------- Sentinel ---------- */

function SentinelPlate() {
  const stages = [
    ['Capture', 'Packets'],
    ['Flow', '18 features'],
    ['Detect', 'Rules + ML'],
    ['Correlate', 'Risk score'],
    ['SOC', 'Streamlit'],
  ];
  const rows = [
    ['FLW-091', '10.0.0.9:443 → .2', 'Benign', '#9a9d96'],
    ['FLW-092', '10.0.0.9 → 38 ports', 'Scan', '#8fb857'],
    ['FLW-093', '10.0.0.14:22 · auth', 'Benign', '#9a9d96'],
    ['FLW-094', '10.0.0.22:80 · SYN', 'DoS', '#e5ad5e'],
  ];

  return (
    <ArtboardSvg
      viewBox="0 0 800 560"
      ariaLabel="Sentinel five-stage intrusion detection pipeline with bidirectional flow table and live port scan verdict"
    >
      {/* Five stages */}
      {stages.map(([stage, sub], index) => {
        const x = index * 162;
        const active = stage === 'Detect';
        return (
          <g key={stage}>
            <rect
              x={x}
              y="8"
              width="148"
              height="82"
              rx="12"
              fill={active ? 'rgba(143, 184, 87, 0.09)' : '#10110e'}
              stroke={active ? '#8fb857' : 'rgba(255,255,255,0.09)'}
              strokeWidth={active ? 1.5 : 1}
            />
            <text
              x={x + 16}
              y="42"
              style={{ ...labelStyle, fontSize: 14.5, fontWeight: 600, fill: active ? '#f3f3ef' : '#d2d4cc' }}
            >
              {stage}
            </text>
            <text
              x={x + 16}
              y="68"
              style={{ ...labelStyle, fontSize: 13, fill: active ? '#8fb857' : '#858880' }}
            >
              {sub}
            </text>
          </g>
        );
      })}

      {/* Flow table */}
      <rect x="0" y="122" width="496" height="430" rx="14" fill="#10110e" stroke="rgba(255,255,255,0.08)" />
      <text x="24" y="162" style={{ ...labelStyle, fontSize: 13.5, fill: '#8b8e86' }}>
        Flow
      </text>
      <text x="132" y="162" style={{ ...labelStyle, fontSize: 13.5, fill: '#8b8e86' }}>
        Signal
      </text>
      <text x="472" y="162" textAnchor="end" style={{ ...labelStyle, fontSize: 13.5, fill: '#8b8e86' }}>
        Verdict
      </text>
      <line x1="0" y1="184" x2="496" y2="184" stroke="rgba(255,255,255,0.07)" />

      {rows.map(([id, signal, verdict, color], index) => {
        const y = 240 + index * 80;
        const highlight = index === 1;
        return (
          <g key={id}>
            {highlight ? (
              <rect x="14" y={y - 32} width="468" height="52" rx="8" fill="rgba(143, 184, 87, 0.08)" />
            ) : null}
            <text x="24" y={y} style={{ ...monoStyle, fontSize: 13, fill: '#8b8e86' }}>
              {id}
            </text>
            <text x="132" y={y} style={{ ...monoStyle, fontSize: 13.5, fill: highlight ? '#f3f3ef' : '#c2c4bc' }}>
              {signal}
            </text>
            <text
              x="472"
              y={y}
              textAnchor="end"
              style={{ ...labelStyle, fontSize: 14, fontWeight: 600, fill: color }}
            >
              {verdict}
            </text>
            {index < 3 ? (
              <line x1="18" y1={y + 34} x2="478" y2={y + 34} stroke="rgba(255,255,255,0.06)" />
            ) : null}
          </g>
        );
      })}

      {/* Verdict card */}
      <rect x="518" y="122" width="282" height="430" rx="14" fill="#10110e" stroke="rgba(255,255,255,0.08)" />
      <text x="544" y="164" style={{ ...labelStyle, fontSize: 14, fill: '#8b8e86' }}>
        Active verdict
      </text>
      <text x="544" y="232" style={{ ...valueStyle, fontSize: 40 }}>
        Port Scan
      </text>
      <text x="544" y="266" style={{ ...labelStyle, fontSize: 14.5, fontWeight: 600, fill: '#8fb857' }}>
        Risk 72 · Medium
      </text>
      <line x1="544" y1="300" x2="774" y2="300" stroke="rgba(255,255,255,0.07)" />

      {[
        ['Rules engine', 'Authoritative'],
        ['ML model', 'Advisory'],
      ].map(([label, value], index) => (
        <g key={label}>
          <text x="544" y={346 + index * 46} style={{ ...labelStyle, fontSize: 14, fill: '#8b8e86' }}>
            {label}
          </text>
          <text x="774" y={346 + index * 46} textAnchor="end" style={{ ...labelStyle, fontSize: 14, fill: '#e5e7df' }}>
            {value}
          </text>
        </g>
      ))}

      <rect x="544" y="458" width="230" height="6" rx="3" fill="#262822" />
      <rect x="544" y="458" width="164" height="6" rx="3" fill="#8fb857" />
      <text x="544" y="496" style={{ ...labelStyle, fontSize: 13.5, fill: '#8b8e86' }}>
        30s deduplication window
      </text>
    </ArtboardSvg>
  );
}

/* ---------- Creovo (Wide architectural schema) ---------- */

function CreovoPlate() {
  const boxes: { x: number; y: number; w: number; title: string; sub: string; active?: boolean }[] = [
    { x: 16, y: 24, w: 224, title: 'users', sub: 'id · role · email' },
    { x: 312, y: 24, w: 224, title: 'products', sub: 'id · price · artisan_id' },
    { x: 608, y: 24, w: 224, title: 'reviews', sub: 'product_id · rating' },
    { x: 16, y: 192, w: 224, title: 'artisan_profiles', sub: 'user_id · studio' },
    { x: 312, y: 192, w: 224, title: 'orders', sub: 'user_id · total' },
    { x: 608, y: 192, w: 224, title: 'order_items', sub: 'order_id · unit_price', active: true },
  ];

  return (
    <ArtboardSvg
      viewBox="0 0 848 360"
      ariaLabel="Creovo six-table relational schema connecting users, artisans, products, orders, order items, and reviews"
    >
      <g fill="none" stroke="#464940" strokeWidth="1.6">
        <path d="M240 68 H276 V236 H312" />
        <path d="M240 236 H288 V100 H312" />
        <path d="M536 68 H608" />
        <path d="M424 114 V152 H572 V236 H608" />
        <path d="M536 236 H608" />
      </g>

      {boxes.map((box) => (
        <g key={box.title}>
          <rect
            x={box.x}
            y={box.y}
            width={box.w}
            height="90"
            rx="12"
            fill={box.active ? 'rgba(143, 184, 87, 0.09)' : '#10110e'}
            stroke={box.active ? '#8fb857' : 'rgba(255,255,255,0.09)'}
            strokeWidth={box.active ? 1.5 : 1}
          />
          <text
            x={box.x + 20}
            y={box.y + 40}
            style={{ ...monoStyle, fontSize: 15, fontWeight: 500, fill: box.active ? '#f3f3ef' : '#e4e6de' }}
          >
            {box.title}
          </text>
          <text x={box.x + 20} y={box.y + 68} style={{ ...labelStyle, fontSize: 13.5, fill: '#8e9189' }}>
            {box.sub}
          </text>
        </g>
      ))}

      <path d="M720 282 V318" stroke="#8fb857" strokeWidth="1.6" />
      <circle cx="720" cy="282" r="4" fill="#8fb857" />
      <text x="720" y="346" textAnchor="middle" style={{ ...labelStyle, fontSize: 14, fontWeight: 600, fill: '#8fb857' }}>
        Unit price snapshot at checkout
      </text>

      <text x="16" y="342" style={{ ...labelStyle, fontSize: 14, fill: '#b8bab2' }}>
        Prepared SQL queries · Role-scoped sessions · Enforced foreign keys
      </text>
    </ArtboardSvg>
  );
}

export function ProjectVisual({ visual }: { visual: VisualKey }) {
  switch (visual) {
    case 'promptshield':
      return <PromptShieldPlate />;
    case 'openvpn':
      return <OpenVpnPlate />;
    case 'sentinel':
      return <SentinelPlate />;
    case 'creovo':
      return <CreovoPlate />;
  }
}
