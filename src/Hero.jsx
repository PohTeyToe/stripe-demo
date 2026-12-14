import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { DOCS, runAll } from './rules.js';
import { HERO, SHOP, money, summarize } from './story.js';
import { ShopArt, AgentArt, GateArt, ActionIcon, Sky } from './art.jsx';
import Switches from './Switches.jsx';
import { useCountUp, useReducedMotion } from './hooks.js';

const HOLD = { shop: 1800, agent: 1800, gate: 1000, out: 1500, rest: 3200 };
const ORDER = ['shop', 'agent', 'gate', 'out'];

export function notice(r) {
  const amt = money(r.amount);
  switch (r.kind) {
    case 'charge': return { sign: '−', amount: amt, line: `${r.who}'s card` };
    case 'subCreate': return { sign: '−', amount: amt, line: `${r.who}'s card · ${r.amount >= 100 ? 'yearly' : 'monthly'} plan` };
    case 'refund': return { sign: '+', amount: amt, line: `refund to ${r.who}` };
    case 'balance': return { sign: '+', amount: amt, line: `store credit for ${r.who}` };
    case 'subCancel': return { sign: '', amount: 'Cancelled', line: `${r.who}'s ${amt} plan` };
    default: return { sign: '', amount: amt, line: r.does };
  }
}

export default function Hero({ effective, rules, setControl, over, setOver, touched }) {
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [beat, setBeat] = useState(0);
  const [step, setStep] = useState(reduced ? 'rest' : 'shop');
  const [done, setDone] = useState(reduced ? HERO.length : 0);
  const [decided, setDecided] = useState({}); // beat index -> 'approved' | 'denied'

  const results = useMemo(() => runAll(effective, HERO), [effective]);
  const current = results[beat];

  // The play loop: shop -> agent -> gate -> out, three beats, rest, again.
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step === 'rest') { setBeat(0); setDone(0); setDecided({}); setStep('shop'); return; }
      const i = ORDER.indexOf(step);
      if (i < ORDER.length - 1) { setStep(ORDER[i + 1]); return; }
      setDone(beat + 1);
      if (beat + 1 < HERO.length) { setBeat(beat + 1); setStep('shop'); } else setStep('rest');
    }, HOLD[step]);
    return () => clearTimeout(t);
  }, [playing, step, beat]);

  // Stop the loop and show every outcome: under reduced motion, on Pause, and the moment the visitor
  // changes a rule, so the picture they're changing doesn't reset under them.
  const freeze = () => { setPlaying(false); setDone(HERO.length); setStep('rest'); };
  const restart = () => { setBeat(0); setDone(0); setDecided({}); setStep('shop'); setPlaying(true); };
  useEffect(() => { if (reduced) freeze(); }, [reduced]);
  const firstTouch = useRef(touched);
  useEffect(() => { if (touched !== firstTouch.current) freeze(); }, [touched]);
  const decide = (i, how) => { freeze(); setDecided((d) => ({ ...d, [i]: how })); };

  // Where the moving card sits: measured from the stations so it works at any width.
  const scene = useRef(null);
  const anchors = { shop: useRef(null), agent: useRef(null), gate: useRef(null), owner: useRef(null), customer: useRef(null) };
  const [pos, setPos] = useState({});
  useLayoutEffect(() => {
    const measure = () => {
      if (!scene.current) return;
      const base = scene.current.getBoundingClientRect();
      const next = {};
      for (const [k, r] of Object.entries(anchors)) {
        if (!r.current) continue;
        const b = r.current.getBoundingClientRect();
        const ay = Number(r.current.dataset.ay ?? 0.5);
        next[k] = { x: b.left - base.left + b.width / 2, y: b.top - base.top + b.height * ay };
      }
      setPos(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(scene.current);
    return () => ro.disconnect();
  }, []);

  const target = step === 'out'
    ? current.outcome === 'ask' ? 'owner' : current.outcome === 'blocked' ? 'gate' : 'customer'
    : step;
  const p = pos[target];
  const gateState = step === 'gate' || step === 'out' ? current.outcome : 'idle';

  const shown = results.slice(0, done);
  const ownerItems = shown.map((r, i) => ({ ...r, i })).filter((r) => r.outcome !== 'through');
  // Mistakes stay on top so the wrong charge never scrolls out of sight.
  const customerItems = shown.map((r, i) => ({ ...r, i })).filter((r) => r.outcome === 'through' || decided[r.i] === 'approved')
    .sort((a, b) => Number(Boolean(b.mistake)) - Number(Boolean(a.mistake)));
  const sum = summarize(shown.map((r, i) => (decided[i] === 'approved' ? { ...r, outcome: 'approved' } : r)));
  const asked = shown.filter((r) => r.outcome === 'ask').length;
  const wrong = useCountUp(sum.wrongCharged, reduced);

  return (
    <section className="hero" aria-labelledby="headline">
      <div className="hero-head">
        <h1 id="headline">Stripe's agent-key defaults cover cancelling a plan, not starting one.</h1>
        <p className="source">
          Default approval rules for agent API keys ·{' '}
          <a href={DOCS.defaults} target="_blank" rel="noreferrer">docs, {DOCS.checked}</a>
        </p>
      </div>

      <div className="scene" ref={scene}>
        <Sky />
        <span className="fiction">Made-up shop</span>
        <div className="station st-shop">
          <span className="tag">The shop</span>
          <div ref={anchors.shop} data-ay="0.14" className="art-wrap"><ShopArt /></div>
        </div>
        <div className="station st-agent">
          <span className="tag">Its AI agent</span>
          <div ref={anchors.agent} data-ay="0.08" className="art-wrap"><AgentArt thinking={step === 'agent' && playing} /></div>
        </div>
        <div className="station st-gate">
          <span className="tag">Stripe's check</span>
          <div ref={anchors.gate} data-ay="0.3" className="art-wrap"><GateArt state={gateState} /></div>
        </div>
        <div className="station st-phones">
          <div className="phone owner">
            <span className="tag">Owner's phone</span>
            <div className="screen" ref={anchors.owner} aria-live="polite">
              {ownerItems.length === 0 && <p className="empty">Nothing to approve</p>}
              {ownerItems.map((r) => (
                <div key={r.i} className={`note ${r.outcome}`}>
                  <b>{r.outcome === 'blocked' ? 'Blocked' : 'Approve?'}</b> {r.does}
                  {r.outcome === 'ask' && <span className="reason">Agent's reason: {r.who} said "{r.says}"</span>}
                  {r.outcome === 'ask' && !decided[r.i] && (
                    <span className="mini-btns">
                      <button type="button" onClick={() => decide(r.i, 'approved')}>Approve</button>
                      <button type="button" onClick={() => decide(r.i, 'denied')}>Deny</button>
                    </span>
                  )}
                  {decided[r.i] && <em className="decided">{decided[r.i] === 'approved' ? 'You approved' : 'You denied. Nothing changed.'}</em>}
                </div>
              ))}
            </div>
          </div>
          <div className="phone customer">
            <span className="tag">Customer's phone</span>
            <div className="screen" ref={anchors.customer} aria-live="polite">
              {customerItems.length === 0 && <p className="empty">No messages</p>}
              {customerItems.map((r) => {
                const n = notice(r);
                return (
                  <div key={r.i} className={`bank ${r.mistake ? 'wrong' : ''}`}>
                    <span className="bank-from">{SHOP.name}</span>
                    <span className="bank-amt">{n.sign}{n.amount}</span>
                    <span className="bank-line">{n.line}</span>
                    {r.mistake && <span className="oops">{r.mistake}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {p && playing && step !== 'rest' && (
          <div className="token-pos" style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
            <div className={`token ${step === 'shop' ? 'bubble' : 'card'} t-${step === 'out' || step === 'gate' ? current.outcome : 'idle'}`}>
              {step === 'shop' ? (
                <><b>{current.who}:</b> "{current.says}"</>
              ) : (
                <>
                  <ActionIcon kind={current.kind} size={16} />
                  <span>{current.does}</span>
                  {current.mistake && <span className="misread">misread</span>}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="hero-foot">
        <div className="meter" aria-live="polite">
          <div>
            <span className="meter-num">{money(Math.round(wrong))}</span>
            <span className="meter-label">charged by mistake</span>
          </div>
          <div>
            <span className="meter-num violet">{asked}</span>
            <span className="meter-label">asked the owner</span>
          </div>
          <button type="button" className="ghost" onClick={() => (playing ? freeze() : restart())} aria-pressed={!playing}>
            {playing ? 'Pause' : 'Replay'}
          </button>
        </div>
        <Switches rules={rules} setControl={setControl} over={over} setOver={setOver} />
      </div>
      <p className="tiny caveat">Made-up shop. Assumes saved cards and payments that succeed. Stripe's real default rules.</p>
    </section>
  );
}
