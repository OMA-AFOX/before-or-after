// The postmaster. She sorts the stamps and has opinions about your placing.
const FUR = '#f4792b', DARK = '#c9531a', CREAM = '#ffeeda', INK = '#2a1a1c', CAP = '#1c5f8a', TRIM = '#f2c14e';
const eyes = {
  calm: `<g class="blink" fill="${INK}"><ellipse cx="46" cy="58" rx="4" ry="5"/><ellipse cx="74" cy="58" rx="4" ry="5"/><circle cx="47.5" cy="56" r="1.4" fill="#fff"/><circle cx="75.5" cy="56" r="1.4" fill="#fff"/></g>`,
  happy: `<g fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"><path d="M40 60q6-8 12 0M68 60q6-8 12 0"/></g>`,
  oops: `<g fill="${INK}"><circle cx="46" cy="58" r="7" fill="#fff"/><circle cx="74" cy="58" r="7" fill="#fff"/><circle cx="46" cy="59" r="3"/><circle cx="74" cy="59" r="3"/></g><path d="M37 46l12-4M83 46l-12-4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  sad: `<g fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"><path d="M40 57q6 7 12 0M68 57q6 7 12 0"/></g>`,
};
const mouth = { calm: 'M54 78q6 5 12 0', happy: 'M52 76q8 12 16 0z', oops: 'M57 80a3 4 0 1 0 6 0a3 4 0 1 0-6 0', sad: 'M54 81q6-6 12 0' };

/** mood: calm, happy, oops or sad */
export function postmaster(mood) {
  const box = document.createElement('div'); box.className = `fox ${mood}`; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 120 128">
    <path class="tail" d="M92 124q30-6 22-44-3-12-10-14 0 14-8 24-8 14-20 18z" fill="${FUR}"/><path class="tail" d="M114 80q-3-12-10-14 0 9-4 17 6 6 14 7 1-5 0-10z" fill="${CREAM}"/>
    <path d="M30 128q-2-32 30-36 32 4 30 36z" fill="${CAP}"/><path d="M50 94l10 14 10-14-10-3z" fill="${CREAM}"/><path d="M60 106v22" stroke="${TRIM}" stroke-width="2"/><g fill="${TRIM}"><circle cx="55" cy="115" r="2"/><circle cx="55" cy="124" r="2"/></g>
    <g class="head"><path d="M24 50L20 14l26 16zM96 50l4-36-26 16z" fill="${FUR}"/><path d="M27 40l-2-18 14 9zM93 40l2-18-14 9z" fill="${INK}"/>
      <path d="M16 56q6-30 44-30t44 30q-4 26-30 36-8 4-14 4t-14-4Q20 82 16 56z" fill="${FUR}"/><path d="M16 56q18 0 30 12 8 8 14 8t14-8q12-12 30-12-4 26-30 36-8 4-14 4t-14-4Q20 82 16 56z" fill="${CREAM}"/>
      ${eyes[mood]}<ellipse cx="60" cy="71" rx="5.5" ry="4" fill="${INK}"/><path d="${mouth[mood]}" fill="${mood === 'happy' ? DARK : 'none'}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M32 32q0-20 28-22 28 2 28 22-28-8-56 0z" fill="${CAP}"/><path d="M29 36q31-12 62 0l-2 6q-29-10-58 0z" fill="${INK}"/><path d="M52 16h16l-2 10H54z" fill="${TRIM}"/><path d="M55 18l5 4 5-4" fill="none" stroke="${CAP}" stroke-width="1.6"/></g>
    <g class="paw"><path d="M22 122q-6-14 4-22 12 0 14 12l-4 12z" fill="${DARK}"/><path d="M8 90h16v8H8z" fill="${INK}"/><path d="M12 76h8v14h-8z" fill="#8a5a34"/><circle cx="16" cy="74" r="6" fill="#8a5a34"/><ellipse cx="24" cy="101" rx="8" ry="7" fill="${FUR}"/></g>
  </svg>`;
  return box;
}
const pickOne = (list, n) => list[n % list.length];
/** What she says when a day is over */
export const verdict = (right, round, alive, n) => right === round ? pickOne(['First class! Not a stamp out of place.', 'Perfect. I’m putting this one in a frame.'], n)
  : !alive ? pickOne(['Oh dear. I’ll sort the rest myself.', 'That’s the sorting office closed for today.'], n) : right === round - 1 ? 'So close. One little stamp.' : pickOne(['All delivered. More or less on time.', 'Not bad at all. The post must get through.'], n);
