import type { CSSProperties, ReactNode } from 'react';
import type { VisualKey } from '../data/content';

const labelStyle: CSSProperties = {
  fontFamily: "'DM Sans', system-ui, sans-serif",
  fontSize: 13.5,
  fontWeight: 500,
  fill: 'var(--plate-muted)',
};

const monoStyle: CSSProperties = {
  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
  fontSize: 13,
  fill: 'var(--plate-muted)',
};

const valueStyle: CSSProperties = {
  fontFamily: "'Bricolage Grotesque', system-ui, sans-serif",
  fontWeight: 700,
  letterSpacing: '-0.028em',
  fill: 'var(--plate-ink)',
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

/* ---------- 01 · PromptShield (Architectural DOM Interceptor Schematic) ---------- */

function PromptShieldPlate() {
  const lines = [
    { text: 'Summarise this ticket and draft a reply.', flag: null },
    { text: 'Customer: Priya S.', flag: null },
    { text: 'Card: 4242 4242 4242 4242', flag: 'CARD · LUHN' },
    { text: 'SSN: 000-00-0000', flag: 'SSN' },
    { text: 'api_key = sk-demo-00000000', flag: 'API KEY' },
    { text: 'password = "summer-2026"', flag: 'SECRET' },
  ];

  return (
    <ArtboardSvg ariaLabel="PromptShield intercepting a card number, SSN, API key, and password locally inside an AI chat composer">
      <defs>
        <linearGradient id="ps-scan" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: 'var(--plate-accent)', stopOpacity: 0 }} />
          <stop offset="50%" style={{ stopColor: 'var(--plate-accent)', stopOpacity: 0.68 }} />
          <stop offset="100%" style={{ stopColor: 'var(--plate-accent)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>

      {/* Left panel: Active DOM input node */}
      <rect x="0" y="8" width="516" height="504" rx="12" fill="var(--plate-panel)" />
      <text x="24" y="40" style={{ ...monoStyle, fontSize: 12.5, fontWeight: 500, fill: 'var(--plate-ink)' }}>
        ACTIVE COMPOSER NODE · LOCAL SCAN
      </text>
      <text x="492" y="40" textAnchor="end" style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-subtle)' }}>
        MV3
      </text>
      <line x1="20" y1="60" x2="496" y2="60" stroke="var(--plate-rule)" />

      {lines.map((line, index) => {
        const y = 110 + index * 62;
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
                  fill="var(--plate-accent-fill)"
                />
                <rect x="20" y={y - 26} width="3" height="40" rx="1.5" fill="var(--plate-accent)" />
                <text
                  x="480"
                  y={y - 1}
                  textAnchor="end"
                  style={{ ...monoStyle, fontSize: 11.5, fill: 'var(--plate-accent-text)', fontWeight: 500 }}
                >
                  {line.flag}
                </text>
              </>
            ) : null}
            <text
              x="34"
              y={y}
              style={{
                ...(line.flag ? monoStyle : labelStyle),
                fontSize: line.flag ? 13 : 14,
                fill:
                  index === 0
                    ? 'var(--plate-ink)'
                    : line.flag
                    ? 'var(--plate-ink-soft)'
                    : 'var(--plate-muted)',
              }}
            >
              {line.text}
            </text>
          </g>
        );
      })}

      {/* Hover scanline sweep */}
      <rect className="plate-scan" x="20" y="250" width="476" height="2" fill="url(#ps-scan)" opacity="0.6" />

      {/* Right panel: Local inspector readout */}
      <rect x="536" y="8" width="264" height="504" rx="12" fill="var(--plate-panel)" />
      <text x="560" y="40" style={{ ...monoStyle, fontSize: 12.5, fill: 'var(--plate-subtle)' }}>
        LOCAL DETECTIONS
      </text>
      <line x1="556" y1="60" x2="780" y2="60" stroke="var(--plate-rule)" />

      <text x="560" y="124" style={{ ...valueStyle, fontSize: 52, fill: 'var(--plate-ink)' }}>
        04
      </text>
      <text x="560" y="152" style={{ ...labelStyle, fontSize: 13.5, fill: 'var(--plate-muted)' }}>
        Strings intercepted in browser
      </text>
      <line x1="560" y1="176" x2="776" y2="176" stroke="var(--plate-rule)" />

      {[
        ['Card number', '01'],
        ['SSN', '01'],
        ['API key', '01'],
        ['Password', '01'],
      ].map(([label, count], index) => (
        <g key={label}>
          <text x="560" y={214 + index * 38} style={{ ...labelStyle, fontSize: 14, fill: 'var(--plate-ink-soft)' }}>
            {label}
          </text>
          <text
            x="776"
            y={214 + index * 38}
            textAnchor="end"
            style={{ ...monoStyle, fontSize: 13.5, fill: 'var(--plate-accent-text)', fontWeight: 500 }}
          >
            {count}
          </text>
        </g>
      ))}

      <rect x="560" y="400" width="216" height="44" rx="10" fill="var(--plate-accent)" />
      <text
        x="668"
        y="427"
        textAnchor="middle"
        style={{
          fontFamily: "'DM Sans', system-ui, sans-serif",
          fontSize: 14,
          fontWeight: 600,
          fill: '#FAFBFE',
        }}
      >
        Mask &amp; send
      </text>
      <text x="668" y="474" textAnchor="middle" style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-subtle)' }}>
        Block · Send anyway
      </text>
    </ArtboardSvg>
  );
}

/* ---------- 02 · OpenVPN Fingerprinting (Handshake + Entropy Trace) ---------- */

function OpenVpnPlate() {
  const opcodes = ['01 Hard Reset', '02 Control', '03 Ack', '04 Data'];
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
      {opcodes.map((opcode, index) => {
        const x = index * 204;
        const active = index === 1;
        return (
          <g key={opcode}>
            <rect
              x={x}
              y="8"
              width="184"
              height="68"
              rx="10"
              fill={active ? 'var(--plate-accent-fill)' : 'var(--plate-panel)'}
            />
            {active ? (
              <rect x={x} y="8" width="184" height="2.5" rx="1.25" fill="var(--plate-accent)" />
            ) : null}
            <text
              x={x + 92}
              y="47"
              textAnchor="middle"
              style={{
                ...monoStyle,
                fontSize: 13.5,
                fontWeight: 500,
                fill: active ? 'var(--plate-accent-text)' : 'var(--plate-ink-soft)',
              }}
            >
              {opcode}
            </text>
            {index < opcodes.length - 1 ? (
              <g stroke="var(--plate-subtle)" strokeWidth="1.25">
                <line x1={x + 188} y1="42" x2={x + 199} y2="42" />
                <path d={`M${x + 195} 38 L${x + 200} 42 L${x + 195} 46`} fill="none" />
              </g>
            ) : null}
          </g>
        );
      })}

      {/* Entropy chart */}
      <rect x="0" y="108" width="800" height="424" rx="12" fill="var(--plate-panel)" />
      <text x="28" y="150" style={{ ...monoStyle, fontSize: 13.5, fontWeight: 500, fill: 'var(--plate-ink)' }}>
        PAYLOAD ENTROPY TRACE
      </text>
      <text x="772" y="150" textAnchor="end" style={{ ...monoStyle, fontSize: 12.5, fill: 'var(--plate-subtle)' }}>
        BITS / BYTE (0–8)
      </text>
      <line x1="24" y1="172" x2="776" y2="172" stroke="var(--plate-rule)" />

      {yTicks.map((tick) => (
        <g key={tick.val}>
          <line x1="80" y1={tick.y} x2="764" y2={tick.y} stroke="var(--plate-rule-soft)" />
          <text x="64" y={tick.y + 4} textAnchor="end" style={{ ...monoStyle, fontSize: 12.5, fill: 'var(--plate-subtle)' }}>
            {tick.val}
          </text>
        </g>
      ))}

      {/* Threshold line */}
      <line x1="80" y1="316" x2="764" y2="316" stroke="var(--plate-accent)" strokeOpacity="0.82" strokeDasharray="5 5" />
      <text x="764" y="304" textAnchor="end" style={{ ...monoStyle, fontSize: 12.5, fontWeight: 500, fill: 'var(--plate-accent-text)' }}>
        THRESHOLD 0.86
      </text>

      {/* Signal curve */}
      <path d={line} fill="none" stroke="var(--plate-ink-soft)" strokeWidth="2" />
      {points.map(([x, y], index) =>
        y < 316 ? <circle key={index} cx={x} cy={y} r="3.4" fill="var(--plate-accent)" /> : null
      )}

      {/* Legend */}
      <line x1="28" y1="494" x2="54" y2="494" stroke="var(--plate-ink-soft)" strokeWidth="2" />
      <text x="64" y="498" style={{ ...monoStyle, fontSize: 12.5, fill: 'var(--plate-muted)' }}>
        Entropy signal
      </text>
      <line x1="210" y1="494" x2="236" y2="494" stroke="var(--plate-accent)" strokeOpacity="0.82" strokeDasharray="5 5" />
      <text x="246" y="498" style={{ ...monoStyle, fontSize: 12.5, fill: 'var(--plate-muted)' }}>
        Detection threshold
      </text>
    </ArtboardSvg>
  );
}

/* ---------- 03 · Sentinel (5-Stage Pipeline & Flow Ledger) ---------- */

function SentinelPlate() {
  const stages = [
    ['01 Capture', 'Packets'],
    ['02 Flow', '18 features'],
    ['03 Detect', 'Rules + ML'],
    ['04 Correlate', 'Risk score'],
    ['05 SOC', 'Streamlit'],
  ];
  const rows = [
    ['FLW-091', '10.0.0.9:443 → .2', 'Benign', 'var(--plate-muted)'],
    ['FLW-092', '10.0.0.9 → 38 ports', 'Port Scan', 'var(--plate-accent-text)'],
    ['FLW-093', '10.0.0.14:22 · auth', 'Benign', 'var(--plate-muted)'],
    ['FLW-094', '10.0.0.22:80 · SYN', 'SYN Flood', 'var(--plate-ink)'],
  ];

  return (
    <ArtboardSvg
      viewBox="0 0 800 560"
      ariaLabel="Sentinel five-stage intrusion detection pipeline with bidirectional flow table and live port scan verdict"
    >
      {stages.map(([stage, sub], index) => {
        const x = index * 162;
        const active = index === 2;
        return (
          <g key={stage}>
            <rect
              x={x}
              y="8"
              width="150"
              height="78"
              rx="10"
              fill={active ? 'var(--plate-accent-fill)' : 'var(--plate-panel)'}
            />
            {active ? (
              <rect x={x} y="8" width="150" height="2.5" rx="1.25" fill="var(--plate-accent)" />
            ) : null}
            <text
              x={x + 14}
              y="38"
              style={{ ...monoStyle, fontSize: 13, fontWeight: 500, fill: 'var(--plate-ink)' }}
            >
              {stage}
            </text>
            <text
              x={x + 14}
              y="64"
              style={{ ...labelStyle, fontSize: 13, fill: active ? 'var(--plate-accent-text)' : 'var(--plate-muted)' }}
            >
              {sub}
            </text>
          </g>
        );
      })}

      {/* Flow table */}
      <rect x="0" y="116" width="496" height="436" rx="12" fill="var(--plate-panel)" />
      <text x="24" y="152" style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-subtle)' }}>
        FLOW ID
      </text>
      <text x="132" y="152" style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-subtle)' }}>
        SIGNAL
      </text>
      <text x="472" y="152" textAnchor="end" style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-subtle)' }}>
        VERDICT
      </text>
      <line x1="20" y1="172" x2="476" y2="172" stroke="var(--plate-rule)" />

      {rows.map(([id, signal, verdict, color], index) => {
        const y = 232 + index * 84;
        const highlight = index === 1;
        return (
          <g key={id}>
            {highlight ? (
              <>
                <rect
                  x="14"
                  y={y - 32}
                  width="468"
                  height="52"
                  rx="8"
                  fill="var(--plate-accent-fill)"
                />
                <rect x="14" y={y - 32} width="3" height="52" rx="1.5" fill="var(--plate-accent)" />
              </>
            ) : null}
            <text x="24" y={y} style={{ ...monoStyle, fontSize: 12.5, fill: 'var(--plate-subtle)' }}>
              {id}
            </text>
            <text x="132" y={y} style={{ ...monoStyle, fontSize: 13, fill: highlight ? 'var(--plate-ink)' : 'var(--plate-ink-soft)' }}>
              {signal}
            </text>
            <text
              x="472"
              y={y}
              textAnchor="end"
              style={{ ...monoStyle, fontSize: 12.5, fontWeight: 500, fill: color }}
            >
              {verdict}
            </text>
            {index < 3 ? (
              <line x1="18" y1={y + 36} x2="478" y2={y + 36} stroke="var(--plate-rule-soft)" />
            ) : null}
          </g>
        );
      })}

      {/* Verdict panel */}
      <rect x="518" y="116" width="282" height="436" rx="12" fill="var(--plate-panel)" />
      <text x="544" y="152" style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-subtle)' }}>
        ACTIVE VERDICT
      </text>
      <line x1="538" y1="172" x2="780" y2="172" stroke="var(--plate-rule)" />

      <text x="544" y="232" style={{ ...valueStyle, fontSize: 34, fill: 'var(--plate-ink)' }}>
        Port Scan
      </text>
      <text x="544" y="264" style={{ ...monoStyle, fontSize: 13.5, fontWeight: 500, fill: 'var(--plate-accent-text)' }}>
        RISK 72 · MEDIUM
      </text>
      <line x1="544" y1="296" x2="774" y2="296" stroke="var(--plate-rule)" />

      {[
        ['Rules engine', 'Authoritative'],
        ['ML model', 'Advisory'],
        ['Window', '30s dedup'],
      ].map(([label, value], index) => (
        <g key={label}>
          <text x="544" y={342 + index * 46} style={{ ...labelStyle, fontSize: 13.5, fill: 'var(--plate-muted)' }}>
            {label}
          </text>
          <text x="774" y={342 + index * 46} textAnchor="end" style={{ ...monoStyle, fontSize: 13, fill: 'var(--plate-ink)' }}>
            {value}
          </text>
        </g>
      ))}

      <rect x="544" y="482" width="230" height="4" rx="2" fill="var(--plate-track)" />
      <rect x="544" y="482" width="164" height="4" rx="2" fill="var(--plate-accent)" />
      <text x="544" y="514" style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-subtle)' }}>
        18-feature shared contract
      </text>
    </ArtboardSvg>
  );
}

/* ---------- 04 · Creovo (6-Table Normalized Relational Schema) ---------- */

function CreovoPlate() {
  const boxes: { x: number; y: number; w: number; title: string; sub: string; active?: boolean }[] = [
    { x: 16, y: 20, w: 224, title: 'users', sub: 'id · role · email' },
    { x: 312, y: 20, w: 224, title: 'products', sub: 'id · price · artisan_id' },
    { x: 608, y: 20, w: 224, title: 'reviews', sub: 'product_id · rating' },
    { x: 16, y: 184, w: 224, title: 'artisan_profiles', sub: 'user_id · studio' },
    { x: 312, y: 184, w: 224, title: 'orders', sub: 'user_id · total' },
    { x: 608, y: 184, w: 224, title: 'order_items', sub: 'order_id · unit_price', active: true },
  ];

  return (
    <ArtboardSvg
      viewBox="0 0 848 352"
      ariaLabel="Creovo six-table relational schema connecting users, artisans, products, orders, order items, and reviews"
    >
      <g fill="none" stroke="var(--plate-wire)" strokeWidth="1.35">
        <path d="M240 64 H276 V228 H312" />
        <path d="M240 228 H288 V96 H312" />
        <path d="M536 64 H608" />
        <path d="M424 108 V146 H572 V228 H608" />
        <path d="M536 228 H608" />
      </g>

      {boxes.map((box) => (
        <g key={box.title}>
          <rect
            x={box.x}
            y={box.y}
            width={box.w}
            height="88"
            rx="10"
            fill={box.active ? 'var(--plate-accent-fill)' : 'var(--plate-panel)'}
          />
          {box.active ? (
            <rect x={box.x} y={box.y} width={box.w} height="2.5" rx="1.25" fill="var(--plate-accent)" />
          ) : null}
          <text
            x={box.x + 18}
            y={box.y + 38}
            style={{
              ...monoStyle,
              fontSize: 14.5,
              fontWeight: 500,
              fill: box.active ? 'var(--plate-accent-text)' : 'var(--plate-ink)',
            }}
          >
            {box.title}
          </text>
          <text x={box.x + 18} y={box.y + 64} style={{ ...monoStyle, fontSize: 12, fill: 'var(--plate-muted)' }}>
            {box.sub}
          </text>
        </g>
      ))}

      <path d="M720 272 V308" stroke="var(--plate-accent)" strokeWidth="1.4" />
      <circle cx="720" cy="272" r="3.5" fill="var(--plate-accent)" />
      <text x="720" y="334" textAnchor="middle" style={{ ...monoStyle, fontSize: 12.5, fontWeight: 500, fill: 'var(--plate-accent-text)' }}>
        Immutable unit_price snapshot at checkout
      </text>

      <text x="16" y="334" style={{ ...monoStyle, fontSize: 12.5, fill: 'var(--plate-muted)' }}>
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
