# Before or After

A daily history puzzle. Eight events, one line, three chances.

**Try it:** https://oma-afox.github.io/arthur-fox-consulting/experiments/before-or-after/

## How it works

Each event goes into a gap in the line. Get it wrong and it moves to the right place, but costs a chance. Everyone gets the same puzzle each day, and there are practice rounds with random events.

## Files

Plain HTML, CSS and JavaScript. There is nothing to install or build.

- `events.js`: the events. They were picked by hand from [The Everything Timeline](https://theeverythingtimeline.com/), leaving out any whose order is in doubt.
- `game.js`: the rules, with tests in `game.test.mjs`.
- `main.js`: the page.

## Run it

```bash
npx serve .
node --test
```

## Publishing

This repo has no website of its own. [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/before-or-after/` when it is deployed, so changes here go live the next time that site is published. Keep links relative.

## Next

This is a first version. Ideas for making it better:

- More events, so days repeat less
- Links from each event to its place on the timeline
- Streaks
