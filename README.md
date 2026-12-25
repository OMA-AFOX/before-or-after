# Before or After

A history puzzle told in stamps. Eight events a round, three chances, and as many rounds as you can manage.

**Try it:** https://afox.im/experiments/before-or-after/

## How it works

Drag each stamp into the line, or tap a gap. Get it wrong and it moves to the right place, but costs a chance. A stamp has no colour until it is placed, because the colour gives away its century. Finish a round and the next one starts when you're ready. The first three rounds each give a chance back, and after that only a perfect round does. When the chances run out you can play again straight away. Your best score is kept in your browser.

## Files

HTML, CSS and JavaScript. There is nothing to install or build.

- `events.js`: more than 500 events. The first 70 came from [The Everything Timeline](https://theeverythingtimeline.com/). None has a date whose order is in doubt.
- `fox.js`: the postmaster.
- `art.js`: the drawings and the colours for each era. A new event needs the name of a drawing.
- `game.js`: the rules and how each game is dealt, with tests in `game.test.mjs`. The scoreboard keeps a copy, so change both together.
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
