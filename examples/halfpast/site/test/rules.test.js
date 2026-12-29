import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY, WEEK, WINDOW, against, clock, dateOf, entries, freeTimes, next, start } from '../rules.js';
import { panel } from '../app.js';
import { freeHalves } from '../strip.js';
import { team } from '../team.js';

const ids = team.people.map((p) => p.id);
const groups = Array.from({ length: 32 }, (_, m) => ids.filter((_, i) => (m >> i) & 1)).filter((g) => g.length > 1);
const by = (who, length) => ({ ...start(team), who, length });

/** Goes down every path of answers, for everybody and every length. `see` gets each step. */
function everywhere(see, ways = { asking: ['yes', 'no'], stuck: ['leave out', 'week after'], found: ['book'], booked: [], ready: [] }) {
  let deepest = 0;
  const walk = (state, before, action, depth) => {
    deepest = Math.max(deepest, depth);
    assert.ok(depth < 40, 'a path has no end');
    see(state, before, action);
    for (const type of ways[state.phase]) {
      const after = next(state, { type });
      if (after !== state) walk(after, state, { type }, depth + 1);
    }
  };
  for (const who of groups) for (const length of [1, 2, 3]) walk(next(by(who, length), { type: 'find' }), by(who, length), { type: 'find' }, 1);
  return deepest;
}

test('a time is only shown when everybody is free and at work', () => {
  everywhere((s) => {
    if (s.phase !== 'found') return;
    for (const t of s.times)
      for (const id of s.who) {
        const p = team.people.find((x) => x.id === id);
        assert.ok(t.at >= p.from && t.at + s.length <= p.to, `${id} is not at work`);
        for (const e of entries(s, id, t.day)) assert.ok(e.at >= t.at + s.length || t.at >= e.at + e.length, `${id} is busy`);
      }
  });
});

test('the times are complete, earliest first, and the first one is chosen', () => {
  everywhere((s) => {
    if (s.phase !== 'found') return;
    const all = [];
    for (let day = s.from; day < s.to; day++) for (let at = 0; at + s.length <= DAY; at++) if (!against(s, day, at).length) all.push({ day, at });
    assert.deepEqual(s.times, all);
    assert.deepEqual(s.pick, all[0]);
  });
});

test('it looks through ten working days, and through five more only when asked to', () => {
  everywhere((s, before, action) => {
    if (action.type === 'week after') assert.deepEqual([s.from, s.to], [WINDOW, WINDOW + WEEK]);
    if (action.type === 'find') assert.deepEqual([s.from, s.to], [0, WINDOW]);
    for (const t of s.times) assert.ok(t.day >= s.from && t.day < s.to);
  });
});

test('nobody is asked while there is a time when everybody is free', () => {
  everywhere((s) => s.phase === 'asking' && assert.equal(freeTimes(s).length, 0));
});

test('only somebody who has to be there is asked, about an entry that can move, and never twice', () => {
  everywhere((s) => {
    if (s.phase !== 'asking') return;
    const entry = team.entries.find((e) => e.id === s.ask.entry);
    assert.ok(entry.canMove);
    assert.equal(entry.who, s.ask.who);
    assert.ok(s.who.includes(entry.who));
    assert.ok(!s.refused.includes(entry.id));
  });
});

test('nothing is moved before a yes, and a yes moves that entry only and opens the time', () => {
  everywhere((s, before, action) => {
    if (action.type !== 'yes') return assert.deepEqual(s.moved, before.moved);
    assert.deepEqual(s.moved, { ...before.moved, [before.ask.entry]: before.ask.to });
    assert.equal(s.phase, 'found');
    assert.ok(s.times.some((t) => t.day === before.ask.opens.day && t.at === before.ask.opens.at));
  });
});

test('nobody ever has two entries at once, and an entry stays inside working hours', () => {
  everywhere((s) => {
    for (const p of team.people)
      for (let day = 0; day < team.days; day++) {
        let end = p.from;
        for (const e of entries(s, p.id, day)) {
          assert.ok(e.at >= end, `${p.id} has two entries at once on day ${day}`);
          end = e.at + e.length;
        }
        assert.ok(end <= p.to);
      }
  });
});

test('an entry is not moved to where its owner is no longer at work', () => {
  // Ben is busy at 10:00 and could only make room after 11:00, when he has gone home
  const small = (to) => ({
    days: 15,
    people: [{ id: 'ann', name: 'Ann', from: 2, to: 4 }, { id: 'ben', name: 'Ben', from: 2, to }],
    entries: [{ id: 'x', who: 'ben', day: 0, at: 2, length: 2, canMove: true }, ...Array.from({ length: 9 }, (_, i) => ({ id: `y${i}`, who: 'ann', day: i + 1, at: 2, length: 2, canMove: false }))],
  });
  assert.equal(next(start(small(4)), { type: 'find' }).phase, 'stuck');
  assert.deepEqual(next(start(small(6)), { type: 'find' }).ask.to, { day: 0, at: 4 });
});

test('when nobody can move anything, it names who is busy at the closest time', () => {
  everywhere((s) => {
    if (s.phase !== 'stuck') return;
    assert.deepEqual(s.closest.busy, against(s, s.closest.day, s.closest.at).map((x) => x.id));
    for (let day = s.from; day < s.to; day++) for (let at = 0; at + s.length <= DAY; at++) assert.ok(against(s, day, at).length >= s.closest.busy.length);
  });
});

test('leaving somebody out opens the closest time', () => {
  everywhere((s, before, action) => action.type === 'leave out' && assert.ok(s.times.some((t) => t.day === before.closest.day && t.at === before.closest.at)));
});

test('every path comes to an end, and the screen always has something to press', () => {
  const deepest = everywhere((s, before, action) => {
    const p = panel(s, () => 'Thu', before, action);
    assert.ok(p.press.length > 0);
    assert.ok(!/undefined|null|NaN/.test(JSON.stringify(p)));
  });
  assert.ok(deepest > 2);
});

test('what is booked is in the calendar of everybody who has to be there, and is not offered again', () => {
  everywhere((s) => {
    if (s.phase !== 'booked') return;
    for (const id of s.who) assert.ok(entries(s, id, s.pick.day).some((e) => e.booked && e.at === s.pick.at));
    const again = next(s, { type: 'find' });
    assert.ok(!again.times.some((t) => t.day === s.pick.day && t.at === s.pick.at));
  });
});

test('there are always at least two people', () => {
  const two = by(['ines', 'tom'], 2);
  assert.equal(next(two, { type: 'who', id: 'tom' }), two);
  assert.deepEqual(next(two, { type: 'who', id: 'noor' }).who, ['ines', 'tom', 'noor']);
});

test('answers count only when somebody was asked', () => {
  for (const type of ['yes', 'no', 'book', 'leave out', 'week after']) assert.equal(next(start(team), { type }).phase, 'ready');
});

test('starting again leaves nothing over', () => {
  everywhere((s) => assert.deepEqual(next(s, { type: 'again' }), start(team)));
});

test('the opening shows the same free half hours as the small product', () => {
  assert.deepEqual(freeHalves(team), next(by(ids, 1), { type: 'find' }).times);
});

test('days are working days, counted from the next one', () => {
  const iso = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  assert.equal(iso(dateOf(new Date(2027, 0, 8), 0)), '2027-1-11'); // Friday
  assert.equal(iso(dateOf(new Date(2027, 0, 9), 0)), '2027-1-11'); // Saturday
  assert.equal(iso(dateOf(new Date(2027, 0, 11), 4)), '2027-1-18');
  assert.deepEqual([clock(0), clock(9), clock(16)], ['9:00', '13:30', '17:00']);
});
