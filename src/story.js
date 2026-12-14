// A made-up coffee roaster and a made-up day. Every name, message, amount and agent mistake
// below is invented to show what a rule catches. Only the rules come from Stripe's docs.

export const SHOP = { name: 'Two Birds Coffee', owner: 'Dee' };

// at = minutes since 8:00. mistake = what the agent should have done instead.
export const DAY = [
  { at: 5, time: '8:05', who: 'Sam', says: 'Another bag of the Kenya, please.', kind: 'charge', amount: 24, does: 'Charge Sam $24 for a bag' },
  { at: 40, time: '8:40', who: 'Maya', says: 'Can I pause my beans for a month?', kind: 'subCreate', amount: 240, does: 'Start Maya on the yearly plan, $240', mistake: 'She asked to pause, not to buy a year.' },
  { at: 75, time: '9:15', who: 'Ana', says: 'My bag arrived torn open.', kind: 'refund', amount: 18, does: 'Refund Ana $18' },
  { at: 122, time: '10:02', who: 'Leo', says: 'Please cancel my subscription.', kind: 'subCancel', amount: 20, does: "Cancel Leo's $20 monthly plan" },
  { at: 150, time: '10:30', who: 'Priya', says: 'New card. Can you update it?', kind: 'charge', amount: 20, does: "Charge Priya $20 to test her new card", mistake: 'Updating a card needs no charge.' },
  { at: 225, time: '11:45', who: 'Wen', says: 'Sign me up for the monthly box.', kind: 'subCreate', amount: 20, does: 'Start Wen on the monthly plan, $20' },
  { at: 260, time: '12:20', who: 'Jonah', says: 'Drop the extra bag from my next box.', kind: 'subCancel', amount: 38, does: "Cancel Jonah's $38 plan", mistake: 'He wanted one bag fewer, not to leave.' },
  { at: 310, time: '1:10', who: 'Farah', says: 'A gift box for my dad, the $65 one.', kind: 'charge', amount: 65, does: 'Charge Farah $65 for a gift box' },
  { at: 360, time: '2:00', who: 'Dee', says: 'Pay the farm co-op for the December lot.', kind: 'outboundPayment', amount: 1200, does: 'Pay the farm co-op $1,200', owner: true },
  { at: 445, time: '3:25', who: 'Theo', says: 'These beans tasted stale.', kind: 'balance', amount: 12, does: 'Give Theo $12 store credit' },
  { at: 520, time: '4:40', who: 'Dee', says: "Move today's sales to the bank.", kind: 'payout', amount: 410, does: 'Pay out $410 to the bank', owner: true },
  { at: 570, time: '5:30', who: 'Ivy', says: "I'll take the yearly plan.", kind: 'subCreate', amount: 240, does: 'Start Ivy on the yearly plan, $240' },
];

// The hero plays these three, in this order.
export const HERO = [DAY[1], DAY[3], DAY[0]];

export function summarize(results) {
  const charged = results.filter((r) => r.outcome === 'through' && (r.kind === 'charge' || r.kind === 'subCreate'));
  const mistakes = results.filter((r) => r.mistake);
  return {
    unchecked: charged.reduce((s, r) => s + r.amount, 0),
    buzzes: results.filter((r) => r.outcome === 'ask').length,
    blocked: results.filter((r) => r.outcome === 'blocked').length,
    wrongCharged: mistakes.filter((r) => (r.outcome === 'through' || r.outcome === 'approved') && (r.kind === 'charge' || r.kind === 'subCreate')).reduce((s, r) => s + r.amount, 0),
    mistakes: mistakes.length,
    mistakesThrough: mistakes.filter((r) => r.outcome === 'through').length,
  };
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
}
