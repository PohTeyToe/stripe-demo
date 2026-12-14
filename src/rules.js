// Stripe approval rules, as documented at https://docs.stripe.com/account/approvals (read 2026-12-14).
// This file re-implements the documented behaviour in the browser. It never calls Stripe.

export const DOCS = {
  approvals: 'https://docs.stripe.com/account/approvals',
  defaults: 'https://docs.stripe.com/account/approvals#default-rules-for-agent-tagged-api-keys',
  agentKeys: 'https://docs.stripe.com/keys#agent-keys',
  mcp: 'https://docs.stripe.com/mcp',
  idempotency: 'https://docs.stripe.com/api/idempotent_requests',
  checked: '14 Dec 2026',
};

// Every action Stripe lists under "Supported actions". The docs put subscription create and
// cancel in one bullet; they are two separate choices here because the default rule covers
// only cancel. `agentOnly` = the docs' "Actions only supported for agent-tagged API keys".
// `byDefault` = the docs' "Default rules for agent-tagged API keys".
// `notSimulated` = on Stripe's list, but this page doesn't simulate an agent doing it.
// `mcp` = listed in Stripe MCP's supported methods for stripe_api_write (docs.stripe.com/mcp). MCP also has
// separate Treasury tools (convert_currency, send_money, transfer_money); those aren't counted here.
export const ACTIONS = {
  refund: {
    label: 'refunds a customer', short: 'Refund', docs: 'Refund is created',
    request: 'POST /v1/refunds', money: 'out', byDefault: true, mcp: true,
  },
  subCancel: {
    label: 'cancels a plan', short: 'Cancel plan', docs: 'A subscription is ... canceled',
    request: 'DELETE /v1/subscriptions/:id', money: 'none', byDefault: true, mcp: true,
  },
  subCreate: {
    label: 'starts a plan', short: 'Start plan', docs: 'A subscription is created',
    request: 'POST /v1/subscriptions', money: 'charge', byDefault: false, mcp: true,
  },
  charge: {
    label: 'takes a payment', short: 'Charge', docs: 'Payment intent is created',
    request: 'POST /v1/payment_intents', money: 'charge', byDefault: false, mcp: false,
  },
  credit: {
    label: 'writes a credit note', short: 'Credit note', docs: 'Credit note is created',
    request: 'POST /v1/credit_notes', money: 'out', byDefault: false, mcp: false,
  },
  balance: {
    label: 'adds store credit', short: 'Store credit', docs: 'Customer balance transaction is created',
    request: 'POST /v1/customers/:id/balance_transactions', money: 'out', byDefault: false, mcp: false,
  },
  payout: {
    label: 'pays out to the bank', short: 'Payout', docs: 'Payout is created',
    request: 'POST /v1/payouts', money: 'out', byDefault: true, agentOnly: true, mcp: false,
  },
  outboundPayment: {
    label: 'pays a supplier', short: 'Pay supplier', docs: 'Outbound payment is created',
    request: 'Outbound payment (v2 money management)', money: 'out', byDefault: true, agentOnly: true, mcp: false,
  },
  outboundTransfer: {
    label: 'moves money out', short: 'Transfer', docs: 'Outbound transfer is created',
    request: 'Outbound transfer (v2 money management)', money: 'out', byDefault: true, agentOnly: true, mcp: false,
  },
  fx: {
    label: 'converts currency', short: 'Convert', docs: 'Currency conversion is created',
    request: 'Currency conversion (v2 money management)', money: 'none', byDefault: true, agentOnly: true, mcp: false,
  },
  bank: {
    label: 'changes the bank account', short: 'Bank account', docs: 'Bank account is added, updated or deleted',
    request: 'not simulated', money: 'none', byDefault: false, mcp: false, notSimulated: true,
  },
  admin: {
    label: 'invites an admin', short: 'Invite admin', docs: 'Admin is invited to account',
    request: 'not simulated', money: 'none', byDefault: false, mcp: false, notSimulated: true,
  },
  ruleChange: {
    label: 'changes an approval rule', short: 'Rule change', docs: 'Approval rule is created, updated, or deleted',
    request: 'not simulated', money: 'none', byDefault: false, mcp: false, notSimulated: true,
  },
};

export const CONTROLS = ['go', 'ask', 'block']; // no rule, "Require approval", "Block"

// A rule set maps an action kind to one rule. The docs: "Only one active rule can apply to a
// given action", so a plain object keyed by action is the honest shape.
// rule = { control: 'ask'|'block', over?: number (amount condition, dollars),
//          rate?: { max: number, minutes: number } (rate limit condition), join?: 'and'|'or' }
// Every rule here has the actor condition "agent-tagged API keys": on a one-person account the
// docs allow only that actor, and the default rules apply only to agent keys anyway.
export function stripeDefaults() {
  const rules = {};
  for (const [kind, a] of Object.entries(ACTIONS)) if (a.byDefault) rules[kind] = { control: 'ask' };
  return rules;
}

// The page's one amount slider becomes an amount condition on every rule for an action that moves money.
export function applyOver(rules, over) {
  const out = {};
  for (const [kind, rule] of Object.entries(rules)) {
    out[kind] = over > 0 && ACTIONS[kind].money !== 'none' ? { ...rule, over } : rule;
  }
  return out;
}

export function controlFor(rules, kind) {
  return rules[kind]?.control ?? 'go';
}

// Decide what Stripe does with one agent request.
// history: earlier requests [{ kind, at }] (at = minutes), used by the rate limit condition.
// Returns { outcome: 'through'|'ask'|'blocked'|'unknown', why }.
// Where the docs are silent this page chooses: a rate limit counts earlier requests for the same action
// in a sliding window, including ones that were blocked or are waiting.
export function evaluate(rules, request, history = []) {
  const rule = rules[request.kind];
  if (!rule || rule.control === 'go') return { outcome: 'through', why: 'No rule covers this action.' };

  const checks = [];
  if (typeof rule.over === 'number') {
    if (request.amount == null) return { outcome: 'unknown', why: 'No amount given, so the amount condition can\'t be checked.' };
    const amount = request.amount;
    checks.push({ hit: amount > rule.over, text: `amount $${fmt(amount)} ${amount > rule.over ? 'is over' : 'is not over'} $${fmt(rule.over)}` });
  }
  if (rule.rate) {
    const since = (request.at ?? 0) - rule.rate.minutes;
    const n = history.filter((h) => h.kind === request.kind && h.at > since).length + 1;
    checks.push({ hit: n > rule.rate.max, text: `${n} of these in ${rule.rate.minutes} min (limit ${rule.rate.max})` });
  }

  let fires = true;
  if (checks.length) fires = rule.join === 'or' ? checks.some((c) => c.hit) : checks.every((c) => c.hit);
  const detail = checks.length ? checks.map((c) => c.text).join(rule.join === 'or' ? ' or ' : ' and ') : 'the rule has no conditions';
  if (!fires) return { outcome: 'through', why: `Rule did not fire: ${detail}.` };
  return {
    outcome: rule.control === 'block' ? 'blocked' : 'ask',
    why: rule.control === 'block'
      ? `Blocked: ${detail}.`
      : `Paused for a reviewer: ${detail}. Stripe answers approval_required.`,
  };
}

// Run a list of requests in order, each seeing the ones before it.
export function runAll(rules, requests) {
  const history = [];
  return requests.map((r) => {
    const result = evaluate(rules, r, history);
    history.push({ kind: r.kind, at: r.at ?? 0 });
    return { ...r, ...result };
  });
}

export function fmt(n) {
  return n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}
