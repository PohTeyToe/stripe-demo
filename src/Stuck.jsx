import { useMemo, useState } from 'react';
import { DOCS, runAll } from './rules.js';
import { SHOP, money } from './story.js';
import { useCountUp, useReducedMotion } from './hooks.js';

const PRICE = 240;

export default function Stuck() {
  const reduced = useReducedMotion();
  const [resends, setResends] = useState(4);
  const [ruleOn, setRuleOn] = useState(false);

  const results = useMemo(() => {
    const rules = ruleOn ? { subCreate: { control: 'block', rate: { max: 2, minutes: 10 } } } : {};
    const reqs = Array.from({ length: resends + 1 }, (_, i) => ({ kind: 'subCreate', amount: PRICE, at: i }));
    return runAll(rules, reqs);
  }, [resends, ruleOn]);

  const through = results.filter((r) => r.outcome === 'through').length;
  const blocked = results.length - through;
  const paid = useCountUp(through * PRICE, reduced);

  return (
    <section className="block stuck" id="stuck" aria-labelledby="stuck-h">
      <div className="block-head">
        <h2 id="stuck-h">When the agent keeps trying</h2>
        <p>Stripe answers slowly, the agent's request times out, and it sends "start Maya's yearly plan" again. Each send is a new plan.</p>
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
            <span>Block a 3rd new plan within 10 minutes</span>
          </label>
          <p className="tiny">Stripe's rules take a rate limit condition. The numbers 3 and 10 are this page's pick.</p>
          <div className="stuck-total">
            <span className="big">{money(Math.round(paid))}</span>
            <span>taken from Maya's card{blocked ? `, ${blocked} blocked` : ''}</span>
          </div>
          <p className="tiny">
            An <a href={DOCS.idempotency} target="_blank" rel="noreferrer">idempotency key</a> makes Stripe return the first result for a resend,
            but only when the agent sends the same key again. The rule still holds when it doesn't.
          </p>
        </div>

        <div className="phone big-phone" aria-live="polite">
          <span className="tag">Maya's phone</span>
          <div className="screen tall">
            {results.map((r, i) => (
              <div key={i} className={`bank pop ${r.outcome === 'through' ? '' : 'stopped'}`} style={{ animationDelay: reduced ? '0ms' : `${i * 60}ms` }}>
                <span className="bank-from">{SHOP.name}</span>
                <span className="bank-amt">{r.outcome === 'through' ? `−${money(PRICE)}` : 'Stopped'}</span>
                <span className="bank-line">{r.outcome === 'through' ? `yearly plan · 8:${String(40 + i).padStart(2, '0')}` : 'blocked by your rule'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
