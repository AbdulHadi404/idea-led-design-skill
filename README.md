# idea-led-design — a Claude Code skill

A skill that makes Claude design a website, a landing page or a product page round one idea that already belongs to the company, instead of decorating a template.

Most generated pages could belong to anybody: a glow behind the headline, cards under it, a film of the product, and the same glow again at the bottom. This skill looks for the one thing people will remember in three places the company already has:

| Where on the page | Where it comes from | What it says |
| --- | --- | --- |
| The opening | the **mark**: what in the world leaves this shape? The main button is a part of the picture. | who this is |
| The middle | the **product**: one job, small and working. People use it instead of watching a film. | what it does |
| The end | the **act**: what really happens when the button is pressed? | what comes next |

Everything around those three stays quiet: one background, one typeface, lines instead of cards, plain words, and only what is true today.

It was extracted from the redesign of a real product's website.

## An example

A made-up company for finding meeting times, whose logo is a circle with its right half filled. An agent that had never seen the skill got the logo, one screen of the app and a message from the founders, and delivered this:

![The opening of the page: a row of large circles, each one an hour with two halves. One half is yellow, because everybody is free, and holds the button "Start free".](examples/halfpast/opening.png)

The logo has become the calendar of five people. You pull the row, and it stops where a half hour is open for all of them; the button lies in that half. At the end of the page something else happens: a colleague's week falls shut over yours, and only the hours you both have free stay lit.

![The end of the page: a dark sheet with holes falls over a week, and shared free hours shine through.](examples/halfpast/end.png)

In between, visitors find an hour for five people themselves. The whole page, the message it started from and the direction that was turned down are in [`examples/halfpast`](examples/halfpast).

## What it does

1. **Looks before it draws:** the logo as a file, the colours as values, the names on the product's screens, what was tried before and what exactly people said about it, and which pictures already belong to somebody else.
2. **Finds the idea:** takes the mark apart into shapes and the button into a verb, crosses the two, and puts every idea through nine questions. "Would it be wrong for a competitor?" is one of them.
3. **Shows one screen as a still picture** per direction, before anything is built.
4. **Writes the idea down** in a `DESIGN.md`: one sentence, the rule behind each movement, the numbers, and what was left out on purpose.
5. **Builds from the quiet outwards:** the words and the still pictures first, then movement, then the small product with tested rules.
6. **Proves it:** measures the page, looks at it in full size, uses it, and has it reviewed by somebody who didn't build it.
7. **Reads reactions:** a table from what people say ("it's unique, but it isn't us") to what it usually means and what to change.

## The script

`scripts/check.mjs` opens a page and measures what is easy to believe and often wrong:

- every screen of it comes to rest, and its loops stop
- it is silent until somebody presses something
- it keeps its height and cuts nothing off while somebody uses the small product, press by press
- no picture is on it twice
- a picture answers the keyboard where it answers the pointer, and the focus can be seen
- it stands still for people who want less movement
- the words are there without scripts
- nothing sticks out sideways and no text is cut off, from 320 to 1920 pixels and with text at 200%
- it breaks none of the automatic accessibility rules (axe, WCAG 2.2 AA)

It also says how heavy the page is and how smoothly it scrolls on a slow processor, and saves full-size pictures to look at. It takes a minute or two, never makes a sound, and is tested against pages with sixteen planted faults and one page without any (`npm test`).

```bash
node check.mjs http://localhost:4321 --press "Start"
```

It needs Node 20 or newer, `npm install` in `skills/idea-led-design/scripts/`, and a Chromium (`npx playwright install chromium`, an installed Chrome, or `--chrome <path>`).

`templates/stage.js` is a small helper without dependencies for the pictures: it runs a drawing only while something moves, and stops when it has come to rest, is out of sight, or the device can't keep up.

## Install

**Copy into Claude Code's skills folder** (personal, available in every project):

```bash
git clone https://github.com/AbdulHadi404/idea-led-design-skill.git
mkdir -p ~/.claude/skills
cp -r idea-led-design-skill/skills/idea-led-design ~/.claude/skills/idea-led-design
cd ~/.claude/skills/idea-led-design/scripts && npm install
```

To install for one project only, copy it to `<repo>/.claude/skills/idea-led-design` instead.

**Or as a plugin** (Claude Code plugin marketplace):

```bash
claude plugin marketplace add AbdulHadi404/idea-led-design-skill
claude plugin install idea-led-design@idea-led-design-skill
```

Restart the session, or open a new one, so that the skill is listed.

## Use

Ask in your own words, for example:

- "We need a home page people remember. The logo is in `brand/`, the app in `app/`. Not the usual SaaS look."
- "Our site looks like every other one. Find an idea that is ours."
- "Replace the product video with something people can try."
- "The top is great, but the last section shows the same thing again. Give it an idea of its own."
- "My co-founder and I each like another version. Here are both."

It isn't made for dashboards and work screens that people use all day. There, take only its quiet half: type, colour, icons and words.

## Layout

```
skills/idea-led-design/
  SKILL.md                  what it believes, the way there, what gives a machine away
  references/the-idea.md    mark × act, nine questions, one company worked out in full
  references/movement.md    one rule for each thing, every state, how to build it
  references/try-it.md      a product to try: rules, people, screen, how to break it
  references/quiet-page.md  pages, type, colour, icons, buttons, words
  references/proof.md       measure, look, use, let somebody else look
  references/reactions.md   what people say about a design, and what it means
  scripts/check.mjs         the script above, with its own test
  templates/DESIGN.md       the document it leaves in your project
  templates/stage.js        the helper for the pictures
examples/halfpast/          a page made with it: what was given, the directions, the site
```

## License

MIT. See [LICENSE](LICENSE). The typeface in the example is Inter, under the SIL Open Font License.
