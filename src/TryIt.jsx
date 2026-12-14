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
  const res = a && !a.notSimulated ? evaluate(effective, { kind: p.kind, amount: p.amount }) : null;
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
              : p.pause
                ? <span className="flow-v">Pausing a plan is a subscription update, and Stripe's rule list doesn't include updates. No rule can stop it. The agent in the story misread this exact message.</span>
                : <span className="flow-v">Not an action Stripe's rules cover. Try a refund, a plan, a charge or a payout.</span>}
          </div>
          {a?.notSimulated && <>
            <span className="flow-arrow" aria-hidden="true">→</span>
            <div className="flow-step">
              <span className="flow-k">Stripe</span>
              <span className="flow-v">Stripe's rules cover this, but this page doesn't simulate it.</span>
            </div>
          </>}
          {res && <>
            <span className="flow-arrow" aria-hidden="true">→</span>
            <div className={`flow-step verdict-box v-${res.outcome}`}>
              <div className="mini-gate"><GateArt state={res.outcome} /></div>
              <span className="flow-v">{{ through: 'Goes straight through', ask: 'Waits for your OK', blocked: 'Blocked', unknown: 'Add an amount to decide' }[res.outcome]}</span>
              <span className="why">{res.outcome === 'unknown' && p.kind === 'refund' ? 'No amount means Stripe refunds the whole charge. Add the amount to check it against your rule.' : res.why}</span>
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
              <dt>In Stripe MCP's write list?</dt><dd>{a.mcp ? 'Yes, stripe_api_write lists this method.' : "No, stripe_api_write doesn't list it."}</dd>
              {a.byDefault && <><dt>Default</dt><dd>Stripe turns this rule on for agent keys.</dd></>}
              {a.agentOnly && <><dt>Note</dt><dd>Stripe offers this rule only for agent keys.</dd></>}
              {res.outcome === 'ask' && <><dt>What the agent sees</dt><dd>
                <ol className="agent-side">
                  <li>Stripe answers with an <code>approval_required</code> error and opens an approval request.</li>
                  <li>The agent can attach its reason: <code>POST /v2/core/approval_requests/:id/update</code> with <code>reason</code>.</li>
                  <li>A reviewer approves or denies in the Dashboard or the mobile app. Approved, the action completes on its own.</li>
                  <li>Events <code>v2.core.approval_request.approved</code> or <code>.rejected</code> follow. Unanswered, it expires after 14 days.</li>
                </ol>
              </dd></>}
              {res.outcome === 'blocked' && <><dt>What the agent sees</dt><dd>Stripe rejects the request outright.</dd></>}
            </dl>
          )}
        </div>
      )}
      <p className="tiny">Keyword matching in your browser, no AI model and no Stripe call. It knows only the actions on Stripe's approvals page.</p>
    </section>
  );
}
