import { useMemo, useState } from 'react';
import { DOCS, runAll } from './rules.js';
import { SHOP, money } from './story.js';
import { useCountUp, useReducedMotion } from './hooks.js';

const PRICE = 240;

export default function Stuck() {
  const reduced = useReducedMotion();
  const [resends, setResends] = useState(4);
  const [ruleOn, setRuleOn] = useState(false);
  const [sameKey, setSameKey] = useState(false);

  const results = useMemo(() => {
    const rules = ruleOn ? { subCreate: { control: 'block', rate: { max: 1, minutes: 10 } } } : {};
    const reqs = Array.from({ length: resends + 1 }, (_, i) => ({ kind: 'subCreate', amount: PRICE, at: i }));
    const out = runAll(rules, reqs);
    // Same idempotency key: Stripe returns the first request's saved result, so resends change nothing.
    return sameKey ? out.map((r, i) => (i === 0 ? r : { ...r, outcome: 'replayed' })) : out;
  }, [resends, ruleOn, sameKey]);

  const through = results.filter((r) => r.outcome === 'through').length;
  const blocked = results.filter((r) => r.outcome === 'blocked').length;
  const replayed = results.filter((r) => r.outcome === 'replayed').length;
  const paid = useCountUp(through * PRICE, reduced);

  return (
    <section className="block stuck" id="stuck" aria-labelledby="stuck-h">
      <div className="block-head">
        <h2 id="stuck-h">When the agent keeps trying</h2>
        <p>The agent's request times out and it sends "start Maya's yearly plan" again. Without the first request's idempotency key, each send that isn't stopped starts a new plan.</p>
      </div>

      <div className="stuck-grid">
        <div className="stuck-controls">
          <label className="over">
            <span>The agent resends <b>{resends}</b> {resends === 1 ? 'time' : 'times'}, once a minute</span>
            <input type="range" min="0" max="9" value={resends} onChange={(e) => setResends(Number(e.target.value))} />
          </label>
          <label className="switch">
            <input type="checkbox" checked={ruleOn} onChange={(e) => setRuleOn(e.target.checked)} />
            <span className="track" aria-hidden="true"><span /></span>
            <span>Rule: block a 2nd new plan within 10 minutes</span>
          </label>
          <label className="switch">
            <input type="checkbox" checked={sameKey} onChange={(e) => setSameKey(e.target.checked)} />
            <span className="track" aria-hidden="true"><span /></span>
            <span>The agent reuses its first idempotency key</span>
          </label>
          <p className="tiny">Stripe's rules take a rate limit condition; "2nd within 10 minutes" is this page's pick, and it would also stop a real second sign-up.</p>
          <div className="stuck-total">
            <span className="big">{money(Math.round(paid))}</span>
            <span>taken from Maya's card{blocked ? `, ${blocked} blocked` : ''}{replayed ? `, ${replayed} sent back the first plan` : ''}</span>
          </div>
          <p className="tiny">
            With the same <a href={DOCS.idempotency} target="_blank" rel="noreferrer">idempotency key</a> and the same request, Stripe returns the
            first result. The rule is the net for an agent that doesn't keep its key.
          </p>
        </div>

        <div className="phone big-phone" aria-live="polite">
          <span className="tag">Maya's phone</span>
          <div className="screen tall">
            {results.map((r, i) => (
              <div key={i} className={`bank pop ${r.outcome === 'through' ? '' : 'stopped'}`} style={{ animationDelay: reduced ? '0ms' : `${i * 60}ms` }}>
                <span className="bank-from">{SHOP.name}</span>
                <span className="bank-amt">{r.outcome === 'through' ? `−${money(PRICE)}` : r.outcome === 'replayed' ? 'Same plan' : 'Stopped'}</span>
                <span className="bank-line">{r.outcome === 'through' ? `yearly plan · 8:${String(40 + i).padStart(2, '0')}` : r.outcome === 'replayed' ? 'no new charge' : 'blocked by your rule'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
