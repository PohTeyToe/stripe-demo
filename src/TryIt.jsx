import { useState } from 'react';
import { ACTIONS, evaluate } from './rules.js';
import { parseInstruction } from './parse.js';
import { ActionIcon, GateArt } from './art.jsx';
import { ControlButton } from './Switches.jsx';
import { money } from './story.js';

const EXAMPLES = [
  'Refund Ana $18 for the torn bag',
  'Sign Maya up for the yearly plan, $240',
  "Cancel Leo's subscription",
  'Charge Farah $65 for a gift box',
  'Pay out $410 to the bank',
  'Give Theo $12 store credit',
];

export default function TryIt({ effective, rules, setControl }) {
  const [text, setText] = useState(EXAMPLES[1]);
  const [open, setOpen] = useState(false);
  const p = parseInstruction(text);
  const a = p?.kind ? ACTIONS[p.kind] : null;
  const res = a && !a.people ? evaluate(effective, { kind: p.kind, amount: p.amount ?? 0 }) : null;
  const what = a ? `${p.name ? p.name + ': ' : ''}${a.short}${p.amount != null ? ' · ' + money(p.amount) : ''}` : '';

  return (
    <section className="block try" id="try" aria-labelledby="try-h">
      <div className="block-head">
        <h2 id="try-h">Give the agent an order</h2>
        <p>Type it the way you'd say it. The page works out which Stripe action that is and runs it past your rules.</p>
      </div>

      <div className="try-box">
        <label htmlFor="order" className="sr-only">Your instruction to the agent</label>
        <input id="order" value={text} onChange={(e) => setText(e.target.value)} placeholder="Refund Ana $18" autoComplete="off" />
        <div className="examples">
          {EXAMPLES.map((e) => <button key={e} type="button" onClick={() => setText(e)}>{e}</button>)}
        </div>
      </div>

      {p && (
        <div className="flow" key={`${p.kind}-${res?.outcome}`}>
          <div className="flow-step">
            <span className="flow-k">You said</span>
            <span className="flow-v">"{p.text}"</span>
          </div>
          <span className="flow-arrow" aria-hidden="true">→</span>
          <div className="flow-step">
            <span className="flow-k">The agent sends</span>
            {a ? <span className="flow-v act"><ActionIcon kind={p.kind} size={18} /> {what}</span>
              : <span className="flow-v">Not an action Stripe's rules cover. Try a refund, a plan, a charge or a payout.</span>}
          </div>
          {a?.people && <>
            <span className="flow-arrow" aria-hidden="true">→</span>
            <div className="flow-step">
              <span className="flow-k">Stripe</span>
              <span className="flow-v">A person does this in the Dashboard. Stripe's docs don't show an agent key doing it.</span>
            </div>
          </>}
          {res && <>
            <span className="flow-arrow" aria-hidden="true">→</span>
            <div className={`flow-step verdict-box v-${res.outcome}`}>
              <div className="mini-gate"><GateArt state={res.outcome} /></div>
              <span className="flow-v">{res.outcome === 'through' ? 'Goes straight through' : res.outcome === 'ask' ? 'Waits for your OK' : 'Blocked'}</span>
              <ControlButton kind={p.kind} rules={rules} setControl={setControl} compact />
            </div>
          </>}
        </div>
      )}

      {res && (
        <div className="details">
          <button type="button" className="link" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            {open ? 'Hide' : 'Show'} the request
          </button>
          {open && (
            <dl>
              <dt>Request</dt><dd><code>{a.request}</code></dd>
              <dt>Stripe's rule action</dt><dd>"{a.docs}"</dd>
              <dt>Rule</dt><dd>{res.why}</dd>
              <dt>Through Stripe MCP?</dt><dd>{a.mcp ? 'Yes, stripe_api_write lists this method.' : "No, it isn't in MCP's write list."}</dd>
              {a.byDefault && <><dt>Default</dt><dd>Stripe turns this rule on for agent keys.</dd></>}
              {a.agentOnly && <><dt>Note</dt><dd>Stripe offers this rule only for agent keys.</dd></>}
            </dl>
          )}
        </div>
      )}
      <p className="tiny">Keyword matching in your browser, no AI model and no Stripe call. It knows only the actions on Stripe's approvals page.</p>
    </section>
  );
}
