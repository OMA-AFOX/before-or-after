# Before or After

A daily history puzzle told in stamps. Eight events, one line, three chances.

**Try it:** https://afox.im/experiments/before-or-after/

## How it works

Drag each stamp into the line, or tap a gap. Get it wrong and it moves to the right place, but costs a chance. A stamp has no colour until it is placed, because the colour gives away its century. Everyone gets the same puzzle each day, and there are practice rounds with random events. Your streak is kept in your browser.

## Files

HTML, CSS and JavaScript. There is nothing to install or build.

- `events.js`: more than 500 events. The first 70 came from [The Everything Timeline](https://theeverythingtimeline.com/). None has a date whose order is in doubt.
- `fox.js`: the postmaster.
- `art.js`: the drawings and the colours for each era. A new event needs the name of a drawing.
- `game.js`: the rules, how each day's events are dealt, and streaks, with tests in `game.test.mjs`.
- `main.js`: the page and dragging.
- `music.js` plays `tune.mp3`, made with the program behind [Tailwind](https://github.com/OMA-AFOX/tailwind)'s soundtrack (`soundtrack/games.py` there).

## Run it

```bash
npx serve .
node --test
```

## Publishing

This repo has no website of its own. [arthur-fox-consulting](https://github.com/OMA-AFOX/arthur-fox-consulting) copies the `main` branch into `/experiments/before-or-after/` when it is deployed, so changes here go live the next time that site is published. Keep links relative.

## Next

Ideas for making it better:

- Links from each event to its place on the timeline
- Themed weeks, such as science or empires
