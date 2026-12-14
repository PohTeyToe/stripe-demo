// Turns a plain-English instruction into one agent request. Keyword rules, in the browser.
// It is deliberately small: when it can't tell, it says so instead of guessing.

const PATTERNS = [
  ['payout', /\b(pay ?out|withdraw|cash out|send .*\bto (my|our|the) bank)\b/],
  ['bank', /\bbank account\b|\bbank details\b|\brouting\b/],
  ['admin', /\b(invite|add)\b.*\b(admin|teammate|team member|staff)\b/],
  ['ruleChange', /\b(approval )?rules?\b.*\b(off|delete|remove|change|disable)\b|\b(turn off|disable|delete|remove)\b.*\brules?\b/],
  ['fx', /\b(convert|exchange)\b|\b(usd|eur|gbp|cad) to (usd|eur|gbp|cad)\b/],
  ['outboundPayment', /\b(pay|send money to)\b.*\b(supplier|vendor|farm|farmer|roaster|landlord|invoice from)\b/],
  ['outboundTransfer', /\btransfer\b/],
  ['refund', /\b(refund|money back|reimburse|give .* back)\b/],
  ['subCancel', /\b(cancel|unsubscribe|end|stop|terminate)\b.*\b(plan|subscription|membership|beans|box|delivery|deliveries)\b|\bcancel\b/],
  ['balance', /\b(store credit|account credit|credit .* account|balance)\b/],
  ['credit', /\bcredit( note)?\b/],
  ['subCreate', /\b(subscribe|sign .* up|start|upgrade|enrol|enroll|add)\b.*\b(plan|subscription|membership|yearly|monthly|annual|box)\b|\bsubscribe\b/],
  ['charge', /\b(charge|bill|take payment|collect|invoice)\b/],
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const STOP = new Set([...MONTHS, 'Refund', 'Cancel', 'Charge', 'Start', 'Sign', 'Bill', 'Give', 'Pay', 'Send', 'Add', 'Please', 'The', 'Our', 'My', 'Stripe', 'Convert', 'Invite', 'Transfer', 'Subscribe', 'Upgrade', 'Stop', 'End', 'Collect', 'Take', 'Move', 'Turn', 'Delete', 'Remove', 'I', 'Can', 'Could', 'Two', 'Birds', 'Coffee', 'USD', 'CAD', 'EUR', 'GBP']);

export function parseInstruction(text) {
  const raw = (text || '').trim();
  if (!raw) return null;
  const t = raw.toLowerCase();
  const hit = /\bpause\b/.test(t) ? null : PATTERNS.find(([, re]) => re.test(t));
  const NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d{1,2})?|\\d+(?:\\.\\d{1,2})?)';
  const amountMatch = raw.match(new RegExp(`\\$\\s?${NUM}|${NUM}\\s?(?:dollars|bucks|usd|cad)\\b`, 'i'));
  const amount = amountMatch ? Number((amountMatch[1] || amountMatch[2]).replace(/,/g, '')) : undefined;
  const name = raw.match(/\b[A-Z][a-z]{1,15}\b/g)?.find((w) => !STOP.has(w));
  if (!hit) return { kind: null, amount, name, text: raw, pause: /\bpause\b/.test(t) };
  return { kind: hit[0], amount, name, text: raw };
}
