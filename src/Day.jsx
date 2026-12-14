import { useEffect, useMemo, useState } from 'react';
import { applyOver, runAll, stripeDefaults } from './rules.js';
import { DAY, SHOP, money, summarize } from './story.js';
import { ActionIcon } from './art.jsx';
import { WORD } from './Switches.jsx';
import { useCountUp, useReducedMotion, useSeen } from './hooks.js';

const PRESETS = [
  { id: 'defaults', label: "Stripe's defaults", rules: () => stripeDefaults(), over: 0 },
  { id: 'charges', label: 'Ask me before any charge', rules: () => ({ ...stripeDefaults(), subCreate: { control: 'ask' }, charge: { control: 'ask' } }), over: 0 },
  { id: 'big', label: 'Ask me only over $50', rules: () => ({ ...stripeDefaults(), subCreate: { control: 'ask' }, charge: { control: 'ask' } }), over: 50 },
];

const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

export default function Day({ effective, rules, setRules, over, setOver }) {
  const reduced = useReducedMotion();
  const [ref, seen] = useSeen(0.25);
  const [shown, setShown] = useState(reduced ? DAY.length : 0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => { if (seen && !reduced) setPlaying(true); }, [seen, reduced]);
  useEffect(() => {
    if (!playing) return;
    if (shown >= DAY.length) { setPlaying(false); return; }
    const t = setTimeout(() => setShown((n) => n + 1), 420);
    return () => clearTimeout(t);
  }, [playing, shown]);

  const results = useMemo(() => runAll(effective, DAY), [effective]);
  const visible = results.slice(0, shown);
  const s = summarize(visible);
  const total = summarize(results);
  const unchecked = useCountUp(s.unchecked, reduced);
  const active = PRESETS.find((p) => p.over === over && same(p.rules(), rules))?.id;
  const presets = useMemo(() => PRESETS.map((p) => ({ ...p, stats: summarize(runAll(applyOver(p.rules(), p.over), DAY)) })), []);

  return (
    <section className="block day" id="day" ref={ref} aria-labelledby="day-h">
      <div className="block-head">
        <h2 id="day-h">One day at {SHOP.name}</h2>
        <p>Twelve made-up messages, one agent, your rules. Three times the agent gets it wrong. More friction catches more mistakes and buzzes the owner more often.</p>
      </div>

      <div className="presets" role="group" aria-label="Rule presets">
        {presets.map((p) => (
          <button key={p.id} type="button" className={`preset ${active === p.id ? 'on' : ''}`} aria-pressed={active === p.id}
            onClick={() => { setRules(p.rules()); setOver(p.over); setShown(DAY.length); setPlaying(false); }}>
            <span>{p.label}</span>
            <small>{p.stats.buzzes} {p.stats.buzzes === 1 ? 'buzz' : 'buzzes'} · {p.stats.mistakesThrough} of {p.stats.mistakes} mistakes through</small>
          </button>
        ))}
        <button type="button" className="ghost" onClick={() => { setShown(0); setPlaying(true); }}>Replay the day</button>
      </div>

      <div className="daystrip">
        <span className="ds-label">8 AM</span>
        <div className="ds-track" aria-hidden="true">
          <span className="ds-sun" style={{ left: `${shown ? (DAY[Math.min(shown, DAY.length) - 1].at / 600) * 100 : 0}%` }} />
          {results.map((r, i) => (
            <i key={i} className={`ds-dot o-${r.outcome} ${r.mistake ? 'm' : ''} ${i < shown ? 'in' : ''}`} style={{ left: `${(r.at / 600) * 100}%` }} />
          ))}
        </div>
        <span className="ds-label">6 PM</span>
      </div>
      <p className="legend tiny"><i className="lg o-through" /> went through <i className="lg o-ask" /> waited for the owner <i className="lg o-blocked" /> blocked <i className="lg m" /> agent mistake</p>

      <div className="day-grid">
        <ol className="timeline">
          {results.map((r, i) => (
            <li key={i} className={`moment ${i < shown ? 'in' : ''} o-${r.outcome}`}>
              <span className="time">{r.time}</span>
              <div className="said"><b>{r.who}{r.owner ? ' (owner)' : ''}</b> {r.says}</div>
              <div className="did">
                <ActionIcon kind={r.kind} size={16} />
                <span className="did-text">{r.does}</span>
                <span className="verdict">{r.outcome === 'ask' ? 'Waits for you' : r.outcome === 'blocked' ? 'Blocked' : 'Went through'}</span>
              </div>
              {r.mistake && <span className="miss">Agent misread. {r.mistake}</span>}
            </li>
          ))}
        </ol>

        <div className="tally">
          <div className="tally-card">
            <span className="big">{money(Math.round(unchecked))}</span>
            <span>charged to customers with no one looking</span>
          </div>
          <div className="tally-card">
            <span className="big violet">{s.buzzes}</span>
            <span>{s.buzzes === 1 ? 'time' : 'times'} the owner's phone buzzed</span>
            <span className="buzzes" aria-hidden="true">{Array.from({ length: s.buzzes }).map((_, i) => <i key={i} />)}</span>
          </div>
          <div className={`tally-card ${s.mistakesThrough ? 'bad' : 'good'}`}>
            <span className="big">{s.mistakesThrough} of {s.mistakes}</span>
            <span>agent mistakes that reached a customer</span>
          </div>
          <p className="tiny">Whole day with these rules: {money(total.unchecked)} unchecked, {total.buzzes} buzzes, {total.mistakesThrough} of {total.mistakes} mistakes through. Made-up shop and day.</p>
        </div>
      </div>
    </section>
  );
}
