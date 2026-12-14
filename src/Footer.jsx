import { DOCS } from './rules.js';

export default function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
      <div className="foot-grid">
        <div>
          <h3>What's real</h3>
          <p>
            The rule actions, the six defaults, the conditions (amount, rate limit, who acted) and the two controls
            (require approval, block) come from Stripe's docs, read {DOCS.checked}. The page re-creates that behaviour in
            your browser. It never calls Stripe and never touches an account.
          </p>
        </div>
        <div>
          <h3>What's made up</h3>
          <p>
            Two Birds Coffee, its customers, the prices and the agent's three mistakes. The page assumes saved cards and
            payments that succeed. Where the docs are silent it picks: default rules fire on every request, and a rate limit
            counts earlier requests for the same action, blocked ones included.
          </p>
        </div>
        <div>
          <h3>Sources</h3>
          <ul>
            <li><a href={DOCS.approvals} target="_blank" rel="noreferrer">Set up two-party approvals</a></li>
            <li><a href={DOCS.agentKeys} target="_blank" rel="noreferrer">API keys for autonomous agents</a></li>
            <li><a href={DOCS.mcp} target="_blank" rel="noreferrer">Stripe MCP</a></li>
            <li><a href={DOCS.idempotency} target="_blank" rel="noreferrer">Idempotent requests</a></li>
          </ul>
        </div>
      </div>
      <p className="credit">
        Built by Abdallah Safi as a personal project. Stripe didn't ask for it and isn't involved.{' '}
        <a href="https://github.com/PohTeyToe/stripe-demo" target="_blank" rel="noreferrer">Code on GitHub</a>
      </p>
      </div>
    </footer>
  );
}
