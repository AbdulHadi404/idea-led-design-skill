# Halfpast: how the site looks and talks

**The opening:** five people's days, drawn as one row of marks, are pulled along and stop where a half hour is open for everybody.
**The end:** a colleague's week falls shut over yours, and only the hours you both have free stay lit.

Where they come from: the mark is a circle with its right half filled, and that is an hour that is taken until half past · the act is connecting your calendar and inviting somebody, so a second week is laid on the first. Offices once found common entries in card files the same way, by holding punched cards on top of each other against a light.

## The page

| Section | What it has to say | What there is to see |
| --- | --- | --- |
| Opening | Halfpast finds the half hour when everybody is free | the row of hours, the button in the free half |
| Five people, one hour | It asks somebody to move one thing when there is no time | the small product |
| So is it like a booking page? | It is for people who work together | none: the list is the picture |
| Price | Free up to 3, then 6 euros | none: the price is the picture |
| Two calendars are enough to start | What pressing the button leads to | the two sheets, the button in a shared hour |

No picture is on the page twice.

## The pictures

### The row of hours (`strip.js`)

Its rule: there is one strip for each person; they follow the hand one behind the other, and come to rest only on top of each other, at a half hour when everybody is free.

The grey says how many of the five are busy. Ink means all of them. Ink and yellow are true only for all strips together, so both fade while the strips are apart. The row is drawn from `team.js`, the same calendars as in the small product.

| State | What there is to see |
| --- | --- |
| before it has loaded, or no scripts | the row at rest, as SVG in `index.html` (written by `node still.mjs`) |
| arriving | the strips run together; left out when the page has been open for more than a second |
| at rest | nothing moves, no loop runs |
| pointer or keyboard on the button | the strips give a little and come back |
| pulled, or "Earlier" and "Later" | the strips run apart and meet at the next free half hour; the line below names it |
| at either end | the pull gets heavy and it comes back; the button is switched off |
| less movement wanted, or a slow device | it stands at the next place at once |
| high contrast mode | the picture keeps its colours on white |
| phone | one hour fills the width, under the words |

### The two sheets (CSS only, `.table` in `style.css`)

Its rule: a sheet on a hinge. It turns round its upper edge, falls shut, and gives once before it lies flat.

| State | What there is to see |
| --- | --- |
| at rest | your week lies there, its free hours lit; the other sheet stands open behind it |
| pointer or keyboard on the button | the other sheet falls shut; three places stay lit, and the button is in one of them |
| the hand goes away | it opens again |
| a click or tap on the sheets | open or shut, and it stays |
| a finger | it falls shut once, when it has come into view |
| less movement wanted | open or shut, without the way between |
| no scripts | the same, except for the tap |
| phone | the sheets run off the right edge; the button stays in view |

## The small product

One job: find 60 minutes for five people, from "Find a time" to "Book it". You answer for the person who is asked to move something.

Its rules, all from the help pages (`app/product.md`):

- 30, 60 or 90 minutes, on the hour or at half past · *Finding a time*
- it looks through the next ten working days, earliest first · *Finding a time*
- never outside somebody's working hours · *Working hours*
- entries are fixed unless they are set to "Can move" · *Fixed and can move*
- one entry is asked about at a time, its owner answers, nothing moves before a yes · *When nobody is free*
- after a no it looks for the next one; if there is none it names who is busy at the closest time, and you leave them out or look at the week after · *When nobody is free*
- others see "Busy" or "Can move", never a title · *What others see*

Decided here, because the help pages don't say (Jon and Mira should check):

- an entry moves within the same day, to the nearest free place
- somebody who said no isn't asked about that entry again until "Start again"
- hours outside somebody's working time look like "Busy"
- the four earliest times are shown, with the number of the others
- a booked time is drawn in ink, since yellow is only for free time

What always has to be true: `test/rules.test.js`, run with `node --test`. It goes down every path of answers for all 26 groups of two to five people and all three lengths.

The calendars in `team.js` were chosen so that five people have half hours in common but no full hour. So the first press leads to the question, which is what sets Halfpast apart.

## Taken from the brand

- Logo: `pictures/mark.svg`, never redrawn. The wordmark is 21 px beside a 26 px mark, the proportion of the app
- Typeface: Inter; 650 for headings, 600 for buttons and labels, 400 for text
- Colours: ground `#FFFFFF`, ink `#14213D` (16:1), text `#3D4963` (9:1), notes `#5C6880` (5.6:1), lines `#DCE1EA`, busy `#E6EAF1`
- Yellow `#FFC43D` means "free for everybody" (on the lower sheet: free for you), and is used for nothing else
- Icons: only the two arrows

## Type

| Use | Size | Line | Letter spacing |
| --- | --- | --- | --- |
| headline | 38 to 88 px | 1.0 | -0.035em |
| section | 34 to 60 px | 1.05 | -0.03em |
| price | 40 to 80 px | 1.1 | -0.035em |
| first paragraph | 17 to 21 px | 1.5 | 0 |
| text | 17 px | 1.6 | 0 |
| in the small product | 15 px, times 12 px, as in the app | 1.5 | 0 |

## Words

- Not said, because it isn't so today: Apple Calendar in spring, a phone app, booking pages, polls.
- Figures: "around 40 teams" from Jon's message, December 2026. Prices from the help pages.
- "Is it like a booking page?" is the question people really ask. The answer says what those are for, and names no other company.

## Kept from earlier versions

- Mira: the page shows a calendar. It is now the opening itself, and once more in the small product.
- Jon: the big headline and the space round it.

## Left out on purpose

- The video. The small product does its work.
- Cards, gradients, floating calendars: both of them couldn't stand them.
- A second "Start free" in the header. The one in the picture is on the first screen.
- An explanation of the circles.
- Quotes and logos: there are none yet.

## Missing

- Imprint, privacy, sign-in and contact links in the footer: no addresses were given.
- "After that 6 euros per person": from the fourth person on, or for all four? The page repeats the words of the help pages.
