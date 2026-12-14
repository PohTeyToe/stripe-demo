import { ACTIONS, controlFor } from './rules.js';
import { ActionIcon } from './art.jsx';

const NEXT = { go: 'ask', ask: 'block', block: 'go' };
export const WORD = { go: 'Through', ask: 'Asks', block: 'Blocks' };
const HERO_KINDS = ['subCreate', 'subCancel', 'charge', 'refund', 'payout', 'balance'];

export function ControlButton({ kind, rules, setControl, compact }) {
  const c = controlFor(rules, kind);
  const a = ACTIONS[kind];
  return (
    <button
      type="button"
      className={`chip chip-${c} ${compact ? 'compact' : ''}`}
      onClick={() => setControl(kind, NEXT[c])}
      aria-label={`When the agent ${a.label}: ${c === 'go' ? 'goes through' : c === 'ask' ? 'asks for approval' : 'blocked'}. Click to change.`}
    >
      <ActionIcon kind={kind} size={18} />
      <span className="chip-name">{a.short}</span>
      <span className="pill">{WORD[c]}</span>
      {a.byDefault && <span className="dot" title="Stripe turns this rule on by default for agent keys" />}
    </button>
  );
}

export default function Switches({ rules, setControl, over, setOver }) {
  return (
    <div className="switches">
      <p className="switch-q">When the agent…</p>
      <div className="chips">
        {HERO_KINDS.map((k) => <ControlButton key={k} kind={k} rules={rules} setControl={setControl} />)}
      </div>
      <label className="over">
        <span>Only over: <b>{over ? `$${over}` : 'any amount'}</b></span>
        <input type="range" min="0" max="300" step="10" value={over} onChange={(e) => setOver(Number(e.target.value))} />
      </label>
      <p className="tiny"><span className="dot inline" /> Stripe default</p>
    </div>
  );
}
