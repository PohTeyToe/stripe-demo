import { useMemo, useState } from 'react';
import { ACTIONS, stripeDefaults } from './rules.js';
import Hero from './Hero.jsx';
import Day from './Day.jsx';
import TryIt from './TryIt.jsx';
import Stuck from './Stuck.jsx';
import Shelf from './Shelf.jsx';
import Footer from './Footer.jsx';
import { Logo } from './art.jsx';

// One rule set for the whole page: the hero switches, the day, "try it" and the shelf all
// read and write it. `over` is the amount condition, applied to every rule on a money action.
export default function App() {
  const [rules, setRules] = useState(stripeDefaults);
  const [over, setOver] = useState(0);

  const effective = useMemo(() => {
    const out = {};
    for (const [kind, rule] of Object.entries(rules)) {
      out[kind] = over > 0 && ACTIONS[kind].money !== 'none' ? { ...rule, over } : rule;
    }
    return out;
  }, [rules, over]);

  const setControl = (kind, control) =>
    setRules((r) => {
      const next = { ...r };
      if (control === 'go') delete next[kind];
      else next[kind] = { ...next[kind], control };
      return next;
    });

  const shared = { rules, effective, setControl, setRules, over, setOver };

  return (
    <>
      <header className="nav">
        <a className="brand" href="#top" aria-label="Second Look, top of page">
          <Logo /> <span>Second Look</span>
        </a>
        <nav aria-label="Sections">
          <a href="#day">A day</a>
          <a href="#try">Try it</a>
          <a href="#stuck">Retries</a>
          <a href="#rules">All rules</a>
        </nav>
      </header>
      <main id="top">
        <Hero {...shared} />
        <Day {...shared} />
        <TryIt {...shared} />
        <Stuck />
        <Shelf {...shared} />
      </main>
      <Footer />
    </>
  );
}
