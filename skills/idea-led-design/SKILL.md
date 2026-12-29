---
name: idea-led-design
description: Design a website, landing page or product page around one idea that already belongs to the company. The logo becomes a picture with the main button inside it, visitors try a small working version of the product instead of watching a film, the last section shows what pressing the button does, and everything around it stays quiet. Use it whenever somebody wants a site, hero, launch page, closing section or product demo that is original, beautiful, memorable or "not AI slop"; says a design looks generic, templated, boring, copied or "not us"; sees the same picture twice on a page; wants a video or screenshots replaced by something interactive; wants a site to match its logo or its app; or needs one version that two people who disagree can both like. Use it also for the visual idea inside a larger redesign. Not for dashboards and work screens people use all day, and not for a small fix or a colour change.
---

# Idea-led design

People remember one thing about a page. This skill finds that thing in the company itself, turns it into something a visitor can touch, and keeps the rest quiet enough for the message to be read.

Most pages fail in the same way, and it isn't ugliness. They could belong to anybody: a glow behind the headline, cards under it, a film of the product, and the same glow again at the bottom. Every part is done well, and nobody can say why it is there.

## What it believes

1. **The company already has the idea.** It is in the mark, in what the product does, and in what happens when somebody presses the button. An idea that comes from you can be original and still not be theirs, and the people who own the company feel that before they can explain it.
2. **A picture says what its section is for, and it is seen once.** The drawing is the fun. A second time it is decoration, also in another colour, another size or another crop.
3. **The button is part of the picture.** Next to it, the picture illustrates a button. Inside it, pressing is how the picture works.
4. **Make things, not effects.** A thing has a material and a rule: ink dries, a spring swings back, a ratchet clicks. The rule decides how it moves, how it rests and what it does when you touch it. A glow has no rule, so all it can do is be there.
5. **It answers, and then it stands still.** Movement nobody caused takes the reader away from the sentence.
6. **Let people use the product.** Thirty seconds of trying it convince more than two minutes of watching it.
7. **Say it once, in the visitor's words, and only what is true today.**
8. **Everybody gets the idea.** With a keyboard, with a screen reader, on a small phone, on a slow one, with less movement, without scripts: for each of them somebody designed what there is to see.
9. **It is finished when you have looked at it and used it.** Code that is right says nothing about a page that is good.

## The shape of a home page

At most three things worth looking at, each of another kind:

| Where | Comes from | Says |
| --- | --- | --- |
| The opening | the **mark**: what in the world leaves this shape? | who this is; the main button is a part of it |
| The middle | the **product**: one job, small and working | what it does |
| The end | the **act**: what happens when the button is pressed? | what comes next |

The opening and the end differ in everything they can: one far away and the other near, one made of light and the other of matter, one in hairlines and the other thick enough to grab. Between them there are words, lists and lines.

Any other page has one picture at most, or two when its end has one as well: the same thing in a pose that says what this page says. Where the content is the picture (a price, a table, a list of what it works with), give it the room a picture would have had and leave it at that.

Few companies need all three. One good thing on a quiet page beats three forced ones.

## The way there

### 1. Look before you draw

Collect these as files, values and quotes, never from memory:

- **What the brand owns.** The logo as a file, the colours as values, the typeface, the icons, the names on the product's screens. Use them as they are. People who see their logo every day notice at once when it was redrawn or its colour improved, and then they doubt everything else.
- **What the product does today.** Open it and use it, or read its documentation and code. What it will do one day stays off the page.
- **One sentence the visitor has to understand, and one thing they can do next.**
- **What was tried before**, with the exact words people used about it, separately for everybody who decides. Somebody's own draft shows what they are proud of. Keep some of it where they will see it.
- **What is taken.** For the best-known sites in the field, and for the owner's other brands: which picture would you recognise with the logo covered? That one is theirs.

No mark yet? Start from the act, and let the mark come out of the idea.

### 2. Find the idea

Read [references/the-idea.md](references/the-idea.md) before you draw anything. In short: describe the mark's shapes as if over the phone, and list what leaves such shapes in the world. Find the real verb under the button. An idea is a thing from the first list doing the second, with the visitor's hand on it. Then put it through the nine questions there. The first three ideas are the ones everybody has.

### 3. Show one screen as a picture

Draw the top of one page for each direction: the real logo, the real words, full size, for a computer and for a phone. Two or three directions that differ in their idea; one idea in three colours is one direction. Let the people who decide choose. This takes an hour. A whole site built on a guess takes days, and then has to be defended.

The picture is also the first test. An idea that only works once it moves is an effect.

Then show the picture, without a word about it, to somebody who doesn't know the idea, or to a fresh agent: what is this, and what did you take it for first? If they see something else, no text will repair that.

If nobody is there to choose, choose yourself, write down why, and go on.

### 4. Write it down

Fill in [templates/DESIGN.md](templates/DESIGN.md) and put it into the project: the idea in one sentence, what every page has to say and which picture says it, the rule behind each movement, the numbers for type and colour, and what was left out on purpose. It keeps the next page in the same hand, whoever builds it.

### 5. Build from the quiet outwards

1. **Every page with words, links and buttons,** and the still picture from step 3 where it belongs. Cover the picture with your hand: the page should already be good. Read [references/quiet-page.md](references/quiet-page.md).
2. **Then the pictures move.** Read [references/movement.md](references/movement.md). [templates/stage.js](templates/stage.js) runs a drawing only while it has something to do; use it so that standing still is the normal case.
3. **The small product: its rules first, apart from the page and tested, then its screen.** Read [references/try-it.md](references/try-it.md).

### 6. Look at it and use it

Read [references/proof.md](references/proof.md). [scripts/check.mjs](scripts/check.mjs) opens the page and measures what is easy to believe and often wrong: whether it comes to rest, stays silent until asked, keeps its height and cuts nothing off while somebody uses the small product, is complete without scripts, and answers the keyboard where it answers the pointer. It also saves full-size pictures. Look at every one of them, and take out what a person wouldn't have put there. Then use the page from the first press to the end. Then let somebody review it who didn't build it; a fresh agent will do.

### 7. When somebody reacts

People describe the effect a page has on them; finding the cause is your part. Before you change anything, read [references/reactions.md](references/reactions.md): it says what the usual sentences mean ("I see no difference", "it's unique, but it isn't us", "the same thing again at the bottom") and what to change. Keep what they liked, and leave the rest alone.

## What gives a machine away

These are common because they are easy. Each one tells the visitor that nobody decided anything. Leave them out unless the brand already has them:

- a small label above a heading; numbers on things that have no order; a pill that announces something
- cards in a grid, icons in tinted tiles, boxes inside boxes, large coloured text boxes
- gradient text, glows, grain, blurred blobs, grid paper, floating shapes
- parts that fade or slide in while you scroll, numbers that count up, endless marquees, a cursor of its own, scrolling that is taken over
- groups of three adjectives, "X, not Y", "unlock", "seamless", "supercharge", a line that repeats the heading, a sentence that explains the picture
- figures, quotes, customers or logos nobody gave you
- tips, notes and disclaimers nobody asked for, and a stamp that says "demo"
- the first picture again at the end
- dashboards nobody can use, stock photographs, emoji

## Inside a larger redesign

Where another process leads (an audit, a design system, a migration), this skill gives it the direction and the pictures, steps 1 to 4, and the other process does the rest. On screens people work with all day, take only the quiet half: type, colour, icons and words. There the task is the idea.

## When you report

Say first where it can be seen and whether it is live, then what is on the page and what to press. Name what wasn't checked. If something is theirs to decide, ask that one thing.
