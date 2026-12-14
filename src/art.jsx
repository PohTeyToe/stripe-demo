// Hand-drawn SVG scenery. Nothing here is Stripe's artwork.

export function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="11" cy="16" r="9" fill="#635BFF" />
      <circle cx="21" cy="16" r="9" fill="#FF7A59" fillOpacity=".85" />
      <circle cx="11" cy="16" r="2.6" fill="#fff" />
      <circle cx="21" cy="16" r="2.6" fill="#fff" />
    </svg>
  );
}

export function ShopArt() {
  const stripes = Array.from({ length: 8 });
  return (
    <svg viewBox="0 0 220 200" className="art" role="img" aria-label="Two Birds Coffee, a small coffee roaster">
      <ellipse cx="110" cy="192" rx="104" ry="6" fill="#E9DFD2" />
      <rect x="18" y="52" width="184" height="140" rx="6" fill="#F6DDBF" />
      <rect x="36" y="22" width="148" height="34" rx="9" fill="#2B2440" />
      <text x="110" y="45" textAnchor="middle" className="sign">TWO BIRDS</text>
      <path d="M160 18 q5 -6 10 0 q-5 -2 -10 0z M174 14 q5 -6 10 0 q-5 -2 -10 0z" fill="#2B2440" />
      <circle cx="166" cy="17" r="3.6" fill="#FF7A59" />
      <circle cx="180" cy="13" r="3.6" fill="#635BFF" />
      {stripes.map((_, i) => (
        <g key={i}>
          <rect x={18 + i * 23} y="60" width="23" height="24" fill={i % 2 ? '#FFF4E6' : '#FF7A59'} />
          <circle cx={29.5 + i * 23} cy="84" r="11.5" fill={i % 2 ? '#FFF4E6' : '#FF7A59'} />
        </g>
      ))}
      <rect x="32" y="104" width="98" height="70" rx="5" fill="#CFE8FF" />
      <path d="M40 112 l18 0 l-24 30z" fill="#fff" opacity=".55" />
      <rect x="38" y="150" width="86" height="4" rx="2" fill="#8C6A52" />
      {[['#7A4E35', 44], ['#C98B52', 60], ['#635BFF', 76], ['#2E8C67', 92], ['#7A4E35', 108]].map(([c, x], i) => (
        <g key={i}>
          <path d={`M${x} 150 l2 -20 l10 0 l2 20z`} fill={c} />
          <rect x={x + 3} y="136" width="8" height="5" rx="1" fill="#FFF4E6" />
        </g>
      ))}
      <rect x="144" y="104" width="44" height="88" rx="6" fill="#635BFF" />
      <rect x="151" y="112" width="30" height="30" rx="4" fill="#8E88FF" />
      <circle cx="180" cy="152" r="2.8" fill="#FFF4E6" />
      <rect x="151" y="118" width="30" height="12" rx="3" fill="#fff" />
      <text x="166" y="127" textAnchor="middle" className="open">OPEN</text>
      <path d="M8 192 q-2 -18 8 -22 l8 0 q10 4 8 22z" fill="#C98B52" />
      <path d="M20 172 q-14 -22 -2 -34 q4 16 2 34z M20 172 q12 -26 22 -26 q-6 18 -22 26z" fill="#2E8C67" />
    </svg>
  );
}

export function AgentArt({ thinking }) {
  return (
    <svg viewBox="0 0 200 200" className={`art agent ${thinking ? 'thinking' : ''}`} role="img" aria-label="The shop's AI agent at a laptop">
      <ellipse cx="100" cy="192" rx="86" ry="6" fill="#E9DFD2" />
      <line x1="100" y1="30" x2="100" y2="48" stroke="#2B2440" strokeWidth="3" />
      <circle className="antenna" cx="100" cy="26" r="7" fill="#FF7A59" />
      <rect x="58" y="46" width="84" height="66" rx="22" fill="#fff" stroke="#2B2440" strokeWidth="3" />
      <rect x="70" y="60" width="60" height="34" rx="14" fill="#2B2440" />
      <g className="eyes">
        <circle cx="88" cy="77" r="5.5" fill="#9BF0C9" />
        <circle cx="112" cy="77" r="5.5" fill="#9BF0C9" />
      </g>
      <path d="M54 80 q0 -44 46 -44 q46 0 46 44" fill="none" stroke="#635BFF" strokeWidth="5" />
      <rect x="44" y="72" width="14" height="22" rx="6" fill="#635BFF" />
      <rect x="142" y="72" width="14" height="22" rx="6" fill="#635BFF" />
      <path d="M150 94 q0 18 -22 18" fill="none" stroke="#635BFF" strokeWidth="3" />
      <circle cx="126" cy="112" r="4" fill="#635BFF" />
      <rect x="66" y="114" width="68" height="46" rx="16" fill="#E9E6FF" stroke="#2B2440" strokeWidth="3" />
      <rect x="22" y="158" width="156" height="10" rx="5" fill="#8C6A52" />
      <path d="M62 158 l10 -34 l58 0 l-6 34z" fill="#2B2440" />
      <circle cx="98" cy="140" r="5" fill="#9BF0C9" />
      <rect x="40" y="168" width="8" height="24" fill="#8C6A52" />
      <rect x="152" y="168" width="8" height="24" fill="#8C6A52" />
    </svg>
  );
}

const LAMP = { idle: '#C9C3D6', through: '#1E9E6A', ask: '#F2A93B', blocked: '#E5484D' };

export function GateArt({ state = 'idle' }) {
  return (
    <svg viewBox="0 0 220 200" className={`art gate gate-${state}`} role="img" aria-label={`Stripe's approval check: ${state}`}>
      <ellipse cx="110" cy="192" rx="100" ry="6" fill="#E9DFD2" />
      <rect x="30" y="70" width="80" height="122" rx="6" fill="#fff" stroke="#2B2440" strokeWidth="3" />
      <path d="M22 74 l48 -34 l48 34z" fill="#635BFF" stroke="#2B2440" strokeWidth="3" strokeLinejoin="round" />
      <rect x="42" y="86" width="56" height="40" rx="6" fill="#E9E6FF" />
      <text x="70" y="102" textAnchor="middle" className="booth">APPROVAL</text>
      <text x="70" y="116" textAnchor="middle" className="booth">RULES</text>
      <circle className="lamp" cx="70" cy="150" r="12" fill={LAMP[state]} stroke="#2B2440" strokeWidth="3" />
      {state === 'blocked' && <path d="M64 144 l12 12 M76 144 l-12 12" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />}
      {state === 'through' && <path d="M64 150 l5 5 l8 -10" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      <rect x="128" y="112" width="14" height="80" rx="4" fill="#2B2440" />
      <g className="arm">
        <rect x="134" y="116" width="78" height="12" rx="6" fill="#fff" stroke="#2B2440" strokeWidth="3" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={146 + i * 17} y="118" width="8" height="8" fill={state === 'blocked' ? '#E5484D' : '#FF7A59'} />)}
      </g>
      <circle cx="135" cy="122" r="8" fill="#FF7A59" stroke="#2B2440" strokeWidth="3" />
    </svg>
  );
}

const ICONS = {
  refund: <path d="M5 12a7 7 0 1 0 2-5M5 4v4h4" />,
  subCancel: <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9.5 13.5l5 5m0-5l-5 5" /></>,
  subCreate: <><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M12 13v5m-2.5-2.5h5" /></>,
  charge: <><rect x="3" y="6" width="18" height="12" rx="3" /><path d="M3 10h18M7 15h4" /></>,
  credit: <><path d="M7 3h7l4 4v14H7z" /><path d="M10 12h5M10 16h5" /></>,
  balance: <><rect x="3" y="7" width="18" height="12" rx="3" /><path d="M16 13h2M3 10l13-5v2" /></>,
  payout: <><path d="M4 10l8-5 8 5M5 10v8m4.7-8v8m4.6-8v8M19 10v8M3 20h18" /></>,
  outboundPayment: <path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />,
  outboundTransfer: <path d="M4 8h14l-3-3M20 16H6l3 3" />,
  fx: <><circle cx="9" cy="9" r="5" /><circle cx="15" cy="15" r="5" /></>,
  bank: <><path d="M3 10l9-6 9 6z" /><path d="M5 10v8M19 10v8M3 20h18M12 13v3" /></>,
  admin: <><circle cx="10" cy="8" r="4" /><path d="M3 20c0-4 3-6 7-6s7 2 7 6M19 8v6m-3-3h6" /></>,
  ruleChange: <path d="M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4" />,
};

export function ActionIcon({ kind, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[kind]}
    </svg>
  );
}

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <span className="sun" />
      <svg className="cloud c1" viewBox="0 0 120 40"><path d="M10 36 q-10 0 -8 -10 q2 -10 14 -8 q4 -14 22 -12 q14 -10 30 2 q16 -4 22 10 q14 0 14 10 q0 8 -10 8z" fill="#fff" /></svg>
      <svg className="cloud c2" viewBox="0 0 120 40"><path d="M10 36 q-10 0 -8 -10 q2 -10 14 -8 q4 -14 22 -12 q14 -10 30 2 q16 -4 22 10 q14 0 14 10 q0 8 -10 8z" fill="#fff" /></svg>
      <svg className="cloud c3" viewBox="0 0 120 40"><path d="M10 36 q-10 0 -8 -10 q2 -10 14 -8 q4 -14 22 -12 q14 -10 30 2 q16 -4 22 10 q14 0 14 10 q0 8 -10 8z" fill="#fff" /></svg>
    </div>
  );
}
