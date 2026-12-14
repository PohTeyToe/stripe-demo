# Second Look

What can an AI agent do on a Stripe account before anyone looks?

Stripe lets you tag a secret key as an agent key, and agent keys run under
[approval rules](https://docs.stripe.com/account/approvals). Stripe turns six rules on by default:
refunds, subscription cancels, payouts, outbound payments, outbound transfers and currency
conversions. Starting a subscription or creating a payment intent is not on that list, though
Stripe lets you add a rule for both. So by default an agent has to ask before it cancels a
customer's plan, and doesn't have to ask before it starts one. Starting one finalizes the first invoice
in the same request and, with automatic collection, tries the customer's saved card right away.

This page lets you see that on a made-up coffee shop and change it.

- **Hero.** Three customer messages go through the shop's agent and Stripe's check. One is a
  mistake: the agent hears "pause" and starts a $240 yearly plan, which goes straight to the
  customer's card. Flip any rule and the phones change.
- **One day.** Twelve messages, three agent mistakes, three presets. Counts what was charged with
  no one looking and how often the owner's phone buzzed.
- **Give the agent an order.** Type an instruction. A keyword parser in the browser turns it into
  one of the actions Stripe's rules cover and runs it past your rules.
- **When the agent keeps trying.** A timed-out request resent without its first idempotency key, with
  and without a rate limit rule.
- **All rules.** Every action Stripe's approvals page lists, which are on by default, which are
  only for agent keys, and which Stripe MCP can reach.

## What's real and what's mock

Real, from Stripe's public docs, read 14 Dec 2026:

- The list of actions a rule can cover, the six defaults for agent keys, the actions only agent
  keys can be gated on, the conditions (amount, rate limit, actor), the two controls (require
  approval, block) and "only one active rule can apply to a given action":
  https://docs.stripe.com/account/approvals
- Agent keys are subject to approval rules automatically: https://docs.stripe.com/keys#agent-keys
- Which methods Stripe MCP lists for `stripe_api_write` (its separate Treasury tools aren't counted), and that from 11 Jan 2027 Stripe MCP
  takes only OAuth or agent keys: https://docs.stripe.com/mcp
- What an idempotency key does: https://docs.stripe.com/api/idempotent_requests

Re-created, not called: `src/rules.js` re-implements the documented rule behaviour in the
browser. The page never calls Stripe, uses no API key and touches no account. Where the docs
are silent the page picks something and says so: default rules fire on every request (the docs
don't show their conditions); a rate limit counts earlier requests for the same action in a sliding
window, blocked ones included; the retry section's "3 in 10 minutes" is this page's number. It
assumes every customer has a saved card and every payment succeeds. Bank account, admin invite and
rule changes are on Stripe's list but not simulated.

Mock: Two Birds Coffee, its customers, prices, messages and the agent's three mistakes. There's
no AI model behind the "agent"; the parser in "Give the agent an order" is keyword matching
(`src/parse.js`).

## Run it

```
npm install
npm test        # rule engine and parser tests
npm run dev
npm run build
```

Built by Abdallah Safi as a personal project. Stripe didn't ask for it and isn't involved.
