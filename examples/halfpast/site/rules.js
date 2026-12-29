/**
 * How Halfpast finds a time. Knows nothing of the page.
 *
 * A day has 16 half hours, 0 is 9:00 and 15 is 16:30. Days are counted from the
 * next working day. Every rule here is from the help pages; DESIGN.md says which.
 */
export const DAY = 16;
export const WINDOW = 10; // working days it looks through
export const WEEK = 5;

export const start = (team) => ({
  team,
  who: team.people.map((p) => p.id),
  length: 2, // in half hours: 1, 2 or 3
  phase: 'ready', // ready, found, asking, stuck, booked
  from: 0,
  to: WINDOW,
  moved: {}, // entry id: { day, at }, only after a yes
  refused: [], // entry ids
  booked: [], // { who, day, at, length }
  times: [],
  pick: null,
  ask: null,
  closest: null,
});

/** What is in somebody's calendar on a day, with everything moved and booked so far. */
export function entries(state, id, day) {
  const own = state.team.entries
    .filter((e) => e.who === id)
    .map((e) => ({ ...e, ...state.moved[e.id] }))
    .filter((e) => e.day === day);
  const booked = state.booked.filter((b) => b.day === day && b.who.includes(id)).map((b) => ({ ...b, who: id, booked: true, canMove: false }));
  return [...own, ...booked].sort((a, b) => a.at - b.at);
}

const person = (state, id) => state.team.people.find((p) => p.id === id);
const inHours = (state, id, at, length) => at >= person(state, id).from && at + length <= person(state, id).to;
const overlaps = (e, at, length) => e.at < at + length && at < e.at + e.length;

/** Everybody who can't make it, and what is in the way. */
export function against(state, day, at, length = state.length, who = state.who) {
  return who
    .map((id) => ({ id, away: !inHours(state, id, at, length), entries: entries(state, id, day).filter((e) => overlaps(e, at, length)) }))
    .filter((x) => x.away || x.entries.length);
}

function* slots(state, length = state.length) {
  for (let day = state.from; day < state.to; day++) for (let at = 0; at + length <= DAY; at++) yield { day, at };
}

export const freeTimes = (state) => [...slots(state)].filter((s) => !against(state, s.day, s.at).length);

/** Where an entry could go instead: the same day, as near as possible, never into the time it opens up. */
function otherPlace(state, entry, opens) {
  const places = [];
  for (let at = 0; at + entry.length <= DAY; at++) {
    if (at === entry.at || !inHours(state, entry.who, at, entry.length)) continue;
    if (overlaps({ at, length: entry.length }, opens.at, state.length)) continue;
    if (entries(state, entry.who, entry.day).some((e) => e.id !== entry.id && overlaps(e, at, entry.length))) continue;
    places.push(at);
  }
  places.sort((a, b) => Math.abs(a - entry.at) - Math.abs(b - entry.at) || a - b);
  return places.length ? { day: entry.day, at: places[0] } : null;
}

/** The first time that a single entry keeps closed, if that entry can move and nobody has said no to it. */
function nextQuestion(state) {
  for (const slot of slots(state)) {
    const [one, second] = against(state, slot.day, slot.at);
    if (!one || second || one.away || one.entries.length !== 1) continue;
    const [entry] = one.entries;
    if (!entry.canMove || state.refused.includes(entry.id)) continue;
    const to = otherPlace(state, entry, slot);
    if (to) return { who: one.id, entry: entry.id, to, opens: slot };
  }
  return null;
}

/** The time with the fewest people missing, the earliest of those. */
function closestTime(state) {
  let best = null;
  for (const slot of slots(state)) {
    const busy = against(state, slot.day, slot.at).map((x) => x.id);
    if (!best || busy.length < best.busy.length) best = { ...slot, busy };
  }
  return best;
}

function look(state) {
  const clean = { ...state, times: [], pick: null, ask: null, closest: null };
  const times = freeTimes(clean);
  if (times.length) return { ...clean, phase: 'found', times, pick: times[0] };
  const ask = nextQuestion(clean);
  if (ask) return { ...clean, phase: 'asking', ask };
  return { ...clean, phase: 'stuck', closest: closestTime(clean) };
}

const ready = (state) => ({ ...state, phase: 'ready', from: 0, to: WINDOW, times: [], pick: null, ask: null, closest: null });

export function next(state, action) {
  const is = (phase) => state.phase === phase;
  switch (action.type) {
    case 'who': {
      const has = state.who.includes(action.id);
      if (has && state.who.length <= 2) return state; // a time for one person needs no looking
      const who = state.team.people.map((p) => p.id).filter((id) => (id === action.id ? !has : state.who.includes(id)));
      return ready({ ...state, who });
    }
    case 'length':
      return [1, 2, 3].includes(action.length) && action.length !== state.length ? ready({ ...state, length: action.length }) : state;
    case 'find':
      return look({ ...state, from: 0, to: WINDOW });
    case 'yes':
      return is('asking') ? look({ ...state, moved: { ...state.moved, [state.ask.entry]: state.ask.to } }) : state;
    case 'no':
      return is('asking') ? look({ ...state, refused: [...state.refused, state.ask.entry] }) : state;
    case 'leave out': {
      if (!is('stuck')) return state;
      const who = state.who.filter((id) => !state.closest.busy.includes(id));
      return who.length < 2 ? state : look({ ...state, who });
    }
    case 'week after':
      return is('stuck') && state.to < state.team.days ? look({ ...state, from: state.to, to: state.to + WEEK }) : state;
    case 'pick': {
      const pick = state.times.find((t) => t.day === action.day && t.at === action.at);
      return is('found') && pick ? { ...state, pick } : state;
    }
    case 'book':
      return is('found') ? { ...state, phase: 'booked', booked: [...state.booked, { who: state.who, ...state.pick, length: state.length }] } : state;
    case 'again':
      return start(state.team);
    default:
      return state;
  }
}

/* ---------- dates and times ---------- */

export const clock = (at) => `${9 + (at >> 1)}:${at % 2 ? '30' : '00'}`;

/** The working day that is `n` working days after the next one. */
export function dateOf(today, n) {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  for (let left = n + 1; left; ) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() % 6) left--;
  }
  return date;
}
