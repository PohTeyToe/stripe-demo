# Second Look: product notes

## Outcome

Someone who builds agent tooling at Stripe opens the link and, within ten seconds, sees a wrong
$240 charge land on a customer's phone while a harmless cancel waits for the owner. They flip
"Start plan" to "Asks" and watch the charge reroute to the owner's phone. They come away with
one question worth answering: should starting a subscription be a default rule for agent keys?

## Wow moments

1. On load, the agent misreads "can I pause?" and the $240 yearly plan sails through Stripe's
   check to the customer's phone. The next message, a real cancel request, stops and buzzes the
   owner.
2. One click on a chip changes where the cards go, the phones and the counter, at once.
3. The day strip: twelve dots across a day, recoloured by every preset.
4. The retry slider fills Maya's phone with $240 charges until the rate limit rule catches it.

## Anti-references (his words)

"visual, interactive, fun", never "a useless bunch of nothing and text". No dark developer
dashboard, no scoreboard first screen, no "real vs mock" box above the fold.

## Concepts considered

1. Retry shield: real duplicate charges in Stripe test mode with and without idempotency keys.
   Dropped: needs a Stripe account this project doesn't have, and idempotency is well known.
2. Agent key scoper: build the least-permission agent key for a task before MCP's 11 Jan 2027
   switch. Dropped: a developer form with no customer in the picture.
3. Second Look (built): Stripe's own default approval rules seen from a shop's customer. True,
   sourced, surprising, and it puts a person on screen.
