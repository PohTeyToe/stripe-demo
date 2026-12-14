import { ACTIONS, DOCS, controlFor } from './rules.js';
import { ActionIcon } from './art.jsx';
import { ControlButton } from './Switches.jsx';

export default function Shelf({ rules, setControl }) {
  const kinds = Object.keys(ACTIONS);
  const onByDefault = kinds.filter((k) => ACTIONS[k].byDefault).length;
  const onNow = kinds.filter((k) => !ACTIONS[k].notSimulated && controlFor(rules, k) !== 'go').length;
  return (
    <section className="block shelf" id="rules" aria-labelledby="rules-h">
      <div className="block-head">
        <h2 id="rules-h">Everything Stripe lets you put a rule on</h2>
        <p>
          Stripe turns on {onByDefault} of these for agent keys. You have {onNow} on. Each card changes the whole page.{' '}
          <a href={DOCS.approvals} target="_blank" rel="noreferrer">Stripe's list</a>
        </p>
      </div>
      <ul className="tiles">
        {kinds.map((k) => {
          const a = ACTIONS[k];
          const c = controlFor(rules, k);
          return (
            <li key={k} className={`tile t-${c}`}>
              <span className="tile-icon"><ActionIcon kind={k} size={22} /></span>
              <span className="tile-label">{a.notSimulated ? 'Someone' : 'The agent'} {a.label}</span>
              <span className="tile-docs">Stripe: "{a.docs}"</span>
              <span className="badges">
                {a.byDefault && <span className="badge violet">On by default</span>}
                {a.agentOnly && <span className="badge">Agent keys only</span>}
                {a.mcp && <span className="badge teal">In MCP write list</span>}
                {a.notSimulated && <span className="badge">Not simulated here</span>}
              </span>
              {!a.notSimulated && <ControlButton kind={k} rules={rules} setControl={setControl} compact />}
            </li>
          );
        })}
      </ul>
      <p className="tiny">
        Stripe lists subscription create and cancel as one action; they are two cards here because the default covers only cancel.
        "In MCP write list" means <a href={DOCS.mcp} target="_blank" rel="noreferrer">Stripe MCP</a> lists the method for stripe_api_write; MCP's separate Treasury tools aren't counted.
        From 11 Jan 2027, Stripe MCP takes only OAuth or agent keys.
      </p>
    </section>
  );
}
