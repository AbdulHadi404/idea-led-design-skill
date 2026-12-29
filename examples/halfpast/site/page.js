import { app } from './app.js';
import { clock, dateOf } from './rules.js';
import { opening } from './strip.js';
import { team } from './team.js';

const today = new Date();
const date = (n, how) => new Intl.DateTimeFormat('en-GB', how).format(dateOf(today, n)).replace(/,/g, '');
const $ = (q) => document.querySelector(q);

/* the opening */
const [earlier, later] = [$('#earlier'), $('#later')];
const strip = opening($('.strip svg'), team, {
  names: Array.from({ length: team.days }, (_, n) => date(n, { weekday: 'short' })),
  onRest({ day, at }, { first, last }) {
    $('#when').textContent = `${date(day, { weekday: 'short', day: 'numeric', month: 'short' })}, ${clock(at)} to ${clock(at + 1)}`;
    earlier.setAttribute('aria-disabled', first);
    later.setAttribute('aria-disabled', last);
  },
});
$('.when').classList.add('ready');
strip.begin();
earlier.addEventListener('click', strip.earlier);
later.addEventListener('click', strip.later);
for (const event of ['pointerenter', 'focus']) $('.strip .button').addEventListener(event, strip.touch);

/* the small product */
app($('#app'), team, date);

/* the end: a finger has no hovering, so the sheet falls when it has come into view */
const table = $('.table');
table.addEventListener('click', (e) => e.target.closest('a') || table.classList.toggle('shut'));
if (matchMedia('(hover: none)').matches)
  new IntersectionObserver(([e], me) => e.isIntersecting && (table.classList.add('shut'), me.disconnect()), { rootMargin: '0px 0px -35% 0px', threshold: 0.6 }).observe($('.days'));
