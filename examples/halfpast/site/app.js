/** The small product: draws what rules.js says, and passes on what is pressed. */
import { DAY, clock, entries, next, start } from './rules.js';

const LENGTHS = { 1: '30 min', 2: '60 min', 3: '90 min' };
const PER_DAY = 160; // milliseconds it stays on a day while it looks
const SHOWN = 4; // times to choose from

const list = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
const spell = (n) => ['no', 'one', 'two', 'three', 'four', 'five'][n] ?? n;

/* ---------- words ---------- */

export function sayer(state, date) {
  const name = (id) => state.team.people.find((p) => p.id === id).name;
  const day = (n) => date(n, { weekday: 'short', day: 'numeric', month: 'short' });
  const span = ({ day: d, at }, length = state.length) => `${day(d)}, ${clock(at)} to ${clock(at + length)}`;
  const long = ['', '30 minutes', '60 minutes', '90 minutes'][state.length];
  const all = state.who.length === 2 ? 'both' : `all ${spell(state.who.length)}`;
  return { name, day, span, long, all };
}

/** What has just been answered, in one sentence. */
function answered(before, action, w) {
  if (action?.type === 'yes') return `${w.name(before.ask.who)} said yes, and the entry is at ${clock(before.ask.to.at)} now.`;
  if (action?.type === 'no') return `${w.name(before.ask.who)} said no.`;
  if (action?.type === 'leave out') return `Without ${list(before.closest.busy.map(w.name))}:`;
  return '';
}

/** The lower part: a text, a line that stands out, and what can be pressed. */
export function panel(state, date, before, action) {
  const w = sayer(state, date);
  const first = answered(before, action, w);
  switch (state.phase) {
    case 'found': {
      const others = state.times.slice(0, SHOWN);
      const more = state.times.length - others.length;
      return {
        text: first,
        line: w.span(state.pick),
        note: 'Everybody is free',
        press: [{ label: 'Book it', action: { type: 'book' }, main: true }],
        times: others.length > 1 ? others : [],
        more: more > 0 ? `and ${more} more` : '',
      };
    }
    case 'asking': {
      const { who, to, opens } = state.ask;
      return {
        text: `${first} ${first ? '' : `${state.from ? 'In the week after' : 'In the next ten working days'} there are no ${w.long} when ${w.all} are free. `}${w.name(who)} has an entry that can move, and that would open up ${w.span(opens)}.`.trim(),
        line: `Can you move this to ${date(to.day, { weekday: 'short' })} ${clock(to.at)}?`,
        note: `Halfpast asks ${w.name(who)}`,
        press: [
          { label: 'Yes', action: { type: 'yes' }, main: true },
          { label: 'No', action: { type: 'no' } },
        ],
      };
    }
    case 'stuck': {
      const busy = state.closest.busy.map(w.name);
      const press = [];
      if (state.who.length - busy.length >= 2) press.push({ label: `Leave ${list(busy)} out`, action: { type: 'leave out' }, main: true });
      if (state.to < state.team.days) press.push({ label: 'Look at the week after', action: { type: 'week after' }, main: !press.length });
      if (!press.length) press.push({ label: 'Start again', action: { type: 'again' }, main: true });
      return { text: `${first} No ${state.refused.length ? 'other' : 'single'} entry could open up a time by moving. This is the closest one:`.trim(), line: w.span(state.closest), note: `${list(busy)} ${busy.length > 1 ? 'are' : 'is'} busy`, press };
    }
    case 'booked':
      return {
        text: `It is in the calendars of ${list(state.who.map(w.name))}.`,
        line: w.span(state.pick),
        note: 'Booked',
        press: [{ label: 'Start again', action: { type: 'again' } }],
      };
    default:
      return { text: '', line: `${w.day(state.from)} to ${w.day(state.to - 1)}`, note: 'Next ten working days', press: [] };
  }
}

/* ---------- the day ---------- */

const at = (row, from, length) => `style="grid-area:${row}/${from + 2}/auto/span ${length}"`;

/** One day of everybody who has to be there. `lit` shows a time, `ask` what would move where. */
export function day(state, n, { lit, ask } = {}) {
  let html = '';
  for (let hour = 0; hour < DAY / 2; hour++) html += `<span class="t" ${at(1, hour * 2, 2)}>${9 + hour}:00</span>`;
  state.who.forEach((id, i) => {
    const row = i + 2;
    const person = state.team.people.find((p) => p.id === id);
    html += `<span class="n" style="grid-area:${row}/1">${person.name}</span>`;
    for (let c = 0; c < DAY; c++) html += `<i ${at(row, c, 1)}></i>`;
    if (person.from) html += `<b class="b" ${at(row, 0, person.from)}></b>`;
    if (person.to < DAY) html += `<b class="b" ${at(row, person.to, DAY - person.to)}></b>`;
    for (const e of entries(state, id, n)) html += `<b class="${e.booked ? 'k' : e.canMove ? 'm' : 'b'}${ask?.entry === e.id ? ' this' : ''}" ${e.id ? `data-id="${e.id}"` : ''} ${at(row, e.at, e.length)}></b>`;
    if (ask?.who === id) html += `<b class="to" ${at(row, ask.to.at, state.team.entries.find((e) => e.id === ask.entry).length)}></b>`;
    if (lit) html += `<b class="f" ${at(row, lit.at, state.length)}></b>`;
  });
  return html;
}

/** The same day for somebody who can't see it. */
function read(state, n, name) {
  return state.who.map((id) => {
    const mine = entries(state, id, n).map((e) => `${clock(e.at)} to ${clock(e.at + e.length)}${e.canMove ? ', can move' : ''}`);
    return `${name(id)}: ${mine.length ? 'busy ' + mine.join('; ') : 'nothing'}`;
  });
}

export const key = '<ul class="key"><li><b class="b"></b>Busy</li><li><b class="m"></b>Can move</li><li><b class="f"></b>Everybody is free</li></ul>';

/* ---------- the screen ---------- */

export function app(box, team, date) {
  let state = start(team);
  let looking = 0; // timer
  let shown = 0; // the day on the screen
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  box.innerHTML = `
    <form class="set">
      <fieldset><legend>Who has to be there?</legend><div class="who">
        ${team.people.map((p) => `<label><input type="checkbox" value="${p.id}">${p.name}</label>`).join('')}
      </div><p class="least" role="alert"></p></fieldset>
      <fieldset><legend>How long?</legend><div class="long">
        ${Object.entries(LENGTHS).map(([n, label]) => `<label><input type="radio" name="length" value="${n}"><span>${label}</span></label>`).join('')}
      </div></fieldset>
      <button class="button">Find a time</button>
      <button type="button" class="plain anew">Start again</button>
    </form>
    <div class="seen">
      <h3></h3>
      <div class="grid" aria-hidden="true"></div>
      <ul class="hidden read"></ul>
      ${key}
      <div class="panel" tabindex="-1"></div>
      <p class="hidden" role="status"></p>
    </div>`;
  const $ = (q) => box.querySelector(q);
  const [grid, below, status, least] = [$('.grid'), $('.panel'), $('[role=status]'), $('.least')];

  function showDay(n, marks) {
    shown = n;
    $('h3').textContent = date(n, { weekday: 'long', day: 'numeric', month: 'long' });
    const was = new Map([...grid.querySelectorAll('[data-id]')].map((el) => [el.dataset.id, el.getBoundingClientRect().left]));
    grid.innerHTML = day(state, n, marks);
    $('.read').innerHTML = read(state, n, sayer(state, date).name).map((line) => `<li>${line}</li>`).join('');
    if (still.matches) return;
    for (const [id, left] of was) {
      const el = grid.querySelector(`[data-id="${id}"]`);
      const by = el && left - el.getBoundingClientRect().left;
      if (by) el.animate([{ transform: `translateX(${by}px)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3,.8,.3,1)' });
    }
  }

  function showPanel(p) {
    below.innerHTML = `
      <p class="text">${p.text}</p>
      <div class="result"><p><strong>${p.line}</strong> <span>${p.note}</span></p>
        <div class="press">${p.press.map((b, i) => `<button type="button" class="${b.main ? 'button' : 'button outlined'}" data-press="${i}">${b.label}</button>`).join('')}${state.phase === 'booked' ? '<a class="button" href="https://app.halfpast.example/start">Start free</a>' : ''}</div></div>
      ${p.times?.length ? `<div class="times" role="group" aria-label="Times when everybody is free">${p.times.map((t) => `<button type="button" aria-pressed="${t === state.pick}" data-day="${t.day}" data-at="${t.at}">${date(t.day, { weekday: 'short', day: 'numeric' })}, ${clock(t.at)}</button>`).join('')}<span>${p.more}</span></div>` : ''}`;
    below.press = p.press;
  }

  function show(before, action) {
    for (const el of box.querySelectorAll('.who input')) el.checked = state.who.includes(el.value);
    for (const el of box.querySelectorAll('.long input')) el.checked = Number(el.value) === state.length;
    const p = panel(state, date, before, action);
    // answers are kept until somebody wants to begin anew
    const kept = state.refused.length + Object.keys(state.moved).length + state.booked.length;
    $('.anew').classList.toggle('there', kept > 0 && state.phase !== 'booked');
    const place = { found: state.pick, booked: state.pick, asking: state.ask?.opens, stuck: state.closest }[state.phase];
    showDay(place ? place.day : shown, { lit: state.phase === 'found' && state.pick, ask: state.ask });
    showPanel(p);
    return [p.text, p.line, p.note].filter(Boolean).join('. ').replace(/([.?:])\. /g, '$1 ');
  }

  /** On a phone the answer lies below the edge: bring it into view, downwards only. */
  function follow() {
    const over = $('.seen').getBoundingClientRect().bottom - innerHeight + 12;
    const room = $('.seen').getBoundingClientRect().top - 12;
    const by = Math.min(over, room);
    if (by > 0) scrollBy({ top: by, behavior: still.matches ? 'instant' : 'smooth' });
  }

  function act(action, from) {
    clearTimeout(looking);
    looking = 0;
    box.classList.remove('looking');
    const before = state;
    state = next(state, action);
    const refused = action.type === 'who' && state === before;
    least.textContent = refused ? 'Finding a time takes at least two people.' : '';

    const looks = ['find', 'no', 'leave out', 'week after'].includes(action.type) && state !== before;
    const inPanel = below.contains(document.activeElement);
    const tell = () => {
      const words = show(before, action);
      if (inPanel) below.focus({ preventScroll: true });
      if (action.type !== 'who' && action.type !== 'length') status.textContent = inPanel ? '' : words;
      // the pressed button is still there: keep the hand on it
      if (action.type === 'pick') below.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
    };
    if (from === 'panel' && inPanel) below.focus({ preventScroll: true });
    if (looks) follow();
    if (!looks || still.matches) return tell();

    // it goes through the days, one after the other, as far as the one it stops at
    const place = state.pick ?? state.ask?.opens ?? state.closest;
    const last = state.phase === 'found' ? place.day : state.to - 1;
    let n = state.from;
    box.classList.add('looking');
    showPanel({ text: '', line: 'Looking', note: `${sayer(state, date).day(state.from)} to ${sayer(state, date).day(state.to - 1)}`, press: [] });
    const turn = () => {
      showDay(n);
      looking = setTimeout(n++ < last ? turn : () => (box.classList.remove('looking'), (looking = 0), tell()), PER_DAY);
    };
    turn();
  }

  box.addEventListener('change', ({ target }) => {
    if (target.type === 'checkbox') {
      act({ type: 'who', id: target.value });
      target.checked = state.who.includes(target.value);
    } else if (target.type === 'radio') act({ type: 'length', length: Number(target.value) });
  });
  box.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!looking) act({ type: 'find' });
  });
  $('.anew').addEventListener('click', () => {
    act({ type: 'again' });
    $('.set .button').focus({ preventScroll: true });
  });
  below.addEventListener('click', ({ target }) => {
    const b = target.closest('button');
    if (!b) return;
    if (b.dataset.press) act(below.press[b.dataset.press].action, 'panel');
    else act({ type: 'pick', day: Number(b.dataset.day), at: Number(b.dataset.at) });
  });
  show();
}
