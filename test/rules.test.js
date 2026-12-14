import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS, stripeDefaults, evaluate, runAll } from '../src/rules.js';
import { parseInstruction } from '../src/parse.js';
import { DAY, summarize } from '../src/story.js';

test('defaults are exactly the six the docs list for agent keys', () => {
  assert.deepEqual(Object.keys(stripeDefaults()).sort(),
    ['fx', 'outboundPayment', 'outboundTransfer', 'payout', 'refund', 'subCancel']);
});

test('the headline: cancel waits, create goes through, under defaults', () => {
  const rules = stripeDefaults();
  assert.equal(evaluate(rules, { kind: 'subCancel', amount: 20 }).outcome, 'ask');
  assert.equal(evaluate(rules, { kind: 'subCreate', amount: 240 }).outcome, 'through');
  assert.equal(evaluate(rules, { kind: 'charge', amount: 999 }).outcome, 'through');
});

test('amount condition fires only above the threshold', () => {
  const rules = { charge: { control: 'ask', over: 50 } };
  assert.equal(evaluate(rules, { kind: 'charge', amount: 50 }).outcome, 'through');
  assert.equal(evaluate(rules, { kind: 'charge', amount: 50.01 }).outcome, 'ask');
});

test('missing amount under an amount condition is unknown, not through', () => {
  assert.equal(evaluate({ charge: { control: 'ask', over: 50 } }, { kind: 'charge' }).outcome, 'unknown');
});

test('amounts in reasons use thousands separators', () => {
  assert.match(evaluate({ refund: { control: 'ask', over: 50 } }, { kind: 'refund', amount: 1250.5 }).why, /\$1,250\.50/);
});

test('rate limit counts requests in the window, this one included', () => {
  const rules = { subCreate: { control: 'block', rate: { max: 2, minutes: 10 } } };
  const reqs = [0, 1, 2, 3].map((at) => ({ kind: 'subCreate', amount: 240, at }));
  assert.deepEqual(runAll(rules, reqs).map((r) => r.outcome), ['through', 'through', 'blocked', 'blocked']);
  // outside the window the count resets
  const spread = [0, 11, 22].map((at) => ({ kind: 'subCreate', amount: 240, at }));
  assert.deepEqual(runAll(rules, spread).map((r) => r.outcome), ['through', 'through', 'through']);
});

test('"or" fires on either condition, "and" needs both', () => {
  const base = { control: 'ask', over: 100, rate: { max: 1, minutes: 10 } };
  const reqs = [{ kind: 'charge', amount: 10, at: 0 }, { kind: 'charge', amount: 10, at: 1 }];
  assert.deepEqual(runAll({ charge: { ...base, join: 'and' } }, reqs).map((r) => r.outcome), ['through', 'through']);
  assert.deepEqual(runAll({ charge: { ...base, join: 'or' } }, reqs).map((r) => r.outcome), ['through', 'ask']);
});

test('the made-up day under defaults: 2 of 3 mistakes reach a customer', () => {
  const s = summarize(runAll(stripeDefaults(), DAY));
  assert.equal(s.mistakes, 3);
  assert.equal(s.mistakesThrough, 2);
  assert.equal(s.buzzes, 5);
  assert.equal(s.unchecked, 24 + 240 + 20 + 20 + 65 + 240);
});

test('every story action exists', () => {
  for (const d of DAY) assert.ok(ACTIONS[d.kind], d.kind);
});

test('parser maps everyday words to the right action', () => {
  const cases = {
    'Refund Ana $18': ['refund', 18, 'Ana'],
    'cancel Leo\'s plan': ['subCancel', undefined, undefined],
    'Sign Maya up for the yearly plan, $240': ['subCreate', 240, 'Maya'],
    'Charge Sam $24 for a bag': ['charge', 24, 'Sam'],
    'Pay out $410 to the bank': ['payout', 410, undefined],
    'Give Theo $12 store credit': ['balance', 12, 'Theo'],
    'Pay the farm co-op $1200': ['outboundPayment', 1200, undefined],
    'turn off the refund rule': ['ruleChange', undefined, undefined],
    'convert 500 USD to EUR': ['fx', 500, undefined],
    'Refund Ana $1,250': ['refund', 1250, 'Ana'],
    'Pay the farm co-op $1,200 for the December lot': ['outboundPayment', 1200, undefined],
    'Charge Sam $24.50': ['charge', 24.5, 'Sam'],
  };
  for (const [text, [kind, amount, name]] of Object.entries(cases)) {
    const p = parseInstruction(text);
    assert.equal(p.kind, kind, text);
    assert.equal(p.amount, amount, text);
    if (name) assert.equal(p.name, name, text);
  }
  assert.equal(parseInstruction('make me a sandwich').kind, null);
  assert.notEqual(parseInstruction('Pay the farm co-op $1,200 for the December lot').name, 'December');
  const pause = parseInstruction('Can I pause my beans for a month?');
  assert.equal(pause.kind, null);
  assert.equal(pause.pause, true);
});
