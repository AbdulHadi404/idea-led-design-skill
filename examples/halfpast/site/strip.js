/**
 * The opening: the team's next ten working days as a row of hours.
 *
 * Every hour is the mark: its right half is the first half hour, its left half the
 * second, and a half is filled when somebody is busy in it. Each person has a strip
 * of their own. The strips follow the hand one behind the other, and come to rest
 * on top of each other at a half hour when everybody is free.
 *
 * Units: an hour has a radius of 100. Hour 0 of day 0 lies at x = 0.
 */
import { DAY, WINDOW, against, clock, start } from './rules.js';
import { stage } from './stage.js';

const HOURS = DAY / 2;
const PITCH = 212;
const NIGHT = 90; // the space between two days
const BUTTON = 50; // how far the button's middle lies from the middle of its hour

const middle = (day, hour) => day * (HOURS * PITCH + NIGHT) + hour * PITCH;
const half = (x, right) => `M${x} -100a100 100 0 0 ${right ? 1 : 0} 0 200z`;
const whole = (x) => `M${x} -100a100 100 0 0 1 0 200a100 100 0 0 1 0-200z`;

/** Where the row has to stand so that this half hour lies under the button. */
export const placeOf = ({ day, at }) => middle(day, at >> 1) + (at % 2 ? 0 : 2 * BUTTON);

export function freeHalves(team, days = WINDOW) {
  const state = start(team);
  const all = [];
  for (let day = 0; day < days; day++) for (let at = 0; at < DAY; at++) if (!against(state, day, at, 1).length) all.push({ day, at });
  return all;
}

/** The whole row as SVG. `names` gives the weekday of each day, once the page knows the date. */
export function row(team, days = WINDOW, names = []) {
  const state = start(team);
  const strip = ({ id }) => {
    let d = '';
    for (let day = 0; day < days; day++)
      for (let hour = 0; hour < HOURS; hour++) {
        const [first, second] = [0, 1].map((n) => against(state, day, hour * 2 + n, 1, [id]).length);
        const x = middle(day, hour);
        d += first && second ? whole(x) : first ? half(x, true) : second ? half(x, false) : '';
      }
    return `<path class="one" d="${d}"/>`;
  };
  const halves = (list) => list.map(({ day, at }) => half(middle(day, at >> 1), at % 2 === 0)).join('');
  const taken = [];
  for (let day = 0; day < days; day++) for (let at = 0; at < DAY; at++) if (against(state, day, at, 1).length === team.people.length) taken.push({ day, at });
  let hours = '';
  for (let day = 0; day < days; day++)
    for (let hour = 0; hour < HOURS; hour++)
      hours += `<text x="${middle(day, hour)}" y="-113">${hour === 0 && names[day] ? names[day] + ' ' : ''}${clock(hour * 2)}</text>`;
  return `<path class="free" d="${halves(freeHalves(team, days))}"/>${team.people.map(strip).join('')}<path class="all" d="${halves(taken)}"/><g class="hours">${hours}</g>`;
}

export function opening(svg, team, { names, onRest }) {
  const stops = freeHalves(team);
  const places = stops.map(placeOf);
  let now = 0; // which of the stops

  svg.querySelector('g').innerHTML = row(team, WINDOW, names);
  const free = svg.querySelector('.free');
  const all = svg.querySelector('.all'); // where everybody is busy
  const hours = svg.querySelector('.hours');
  const strips = [...svg.querySelectorAll('.one')].map((el, i) => ({ el, x: places[0], v: 0, pull: 190 - i * 26 }));

  let hand = null; // where the hand holds the row, or null
  const goal = () => hand ?? places[now];

  const settle = () => {
    for (const s of strips) [s.x, s.v] = [goal(), 0];
  };

  const show = stage(svg, {
    arrive() {
      if (performance.now() > 1000) return; // it has been lying still for a while already
      strips.forEach((s, i) => (s.x = places[0] - (i + 0.5) * 95));
    },
    step(seconds) {
      const to = goal();
      let moving = hand !== null;
      for (let t = 0; t < seconds; t += 1 / 240)
        for (const s of strips) {
          s.v += ((to - s.x) * s.pull - s.v * 2 * 0.86 * Math.sqrt(s.pull)) / 240;
          s.x += s.v / 240;
        }
      for (const s of strips) if (Math.abs(s.v) > 1 || Math.abs(to - s.x) > 0.4) moving = true;
      if (!moving) settle();
      return moving;
    },
    settle,
    draw() {
      const [one, last] = [strips[0].x, strips.at(-1).x];
      for (const s of strips) s.el.setAttribute('transform', `translate(${(-s.x).toFixed(2)})`);
      for (const el of [free, all, hours]) el.setAttribute('transform', `translate(${(-(one + last) / 2).toFixed(2)})`);
      // only strips that lie on top of each other show what is true for everybody
      free.style.opacity = all.style.opacity = Math.max(0, 1 - Math.abs(one - last) / 50).toFixed(3);
    },
  });

  const go = (to) => {
    now = Math.min(places.length - 1, Math.max(0, to));
    onRest(stops[now], { first: now === 0, last: now === places.length - 1 });
    show.wake();
  };

  /* the hand */
  let from = null;
  const units = () => 200 / svg.clientWidth;
  svg.parentElement.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('a')) return;
    from = { x: e.clientX, at: places[now], id: e.pointerId };
  });
  addEventListener('pointermove', (e) => {
    if (!from || e.pointerId !== from.id) return;
    const pulled = (from.x - e.clientX) * units();
    if (hand === null && Math.abs(pulled) < 8) return;
    const [low, high] = [places[0], places.at(-1)];
    const to = from.at + pulled * 1.6;
    hand = to < low ? low - (low - to) / 4 : to > high ? high + (to - high) / 4 : to;
    svg.parentElement.classList.add('held');
    show.wake();
  });
  const drop = (e) => {
    if (!from || e.pointerId !== from.id) return;
    const pulled = hand === null ? 0 : hand - from.at;
    const at = hand;
    from = hand = null;
    svg.parentElement.classList.remove('held');
    if (!pulled) return;
    // it always goes on in the direction of the pull, at least to the next free half hour
    let to = places.reduce((best, p, i) => (Math.abs(p - at) < Math.abs(places[best] - at) ? i : best), 0);
    if (to === now && Math.abs(pulled) > 40) to += Math.sign(pulled);
    go(to);
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  return {
    earlier: () => go(now - 1),
    later: () => go(now + 1),
    /** A hand on the button: the strips give a little and come back. */
    touch() {
      strips.forEach((s, i) => (s.v += (i - 2) * 420));
      show.wake();
    },
    begin: () => go(0),
  };
}
