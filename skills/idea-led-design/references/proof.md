# Proof

Read this when you believe the page is finished.

## 1. Measure

```bash
cd scripts && npm install          # once
node check.mjs http://localhost:4321 --press "Start" --press "Yes" --out ../pictures
```

Name the buttons of the small product with `--press`, in the order somebody presses them, and go to its end that way. Run it once for each way it can end. Leave `--press` out if there is no small product. `--for` says how many seconds to watch after the last press (20 if you don't say).

The script never makes a sound, and takes about a minute, or two when the computer is busy. It says:

| Line | Meaning |
| --- | --- |
| `FAULT` | This breaks the page for somebody, or breaks a rule of this skill. Fix it, or show why the script is wrong. |
| `LOOK` | This may be right. Go there and decide. |
| `fine` | Measured, nothing found. |

| It checks | At |
| --- | --- |
| every screen of the page comes to rest, and its loops stop | 1440, 390, 320 |
| nothing sounds before a press | 1440, 390, 320 |
| nothing sticks out sideways, and no text is cut off by its frame | those and 768, 1920, text at 200% |
| the page keeps its height, and nothing is cut off, after each press | 1440, 390 |
| each picture with a button in it answers the keyboard where it answers the pointer, and the focus can be seen | 1440 |
| the same drawing or file isn't on the page twice | 1440 |
| it stands still when less movement is wanted | 1440, 390 |
| no words are missing without scripts | 1440 |
| automatic accessibility rules (axe, WCAG 2.2 AA) | 1440, 390, 320 |
| weight, and frames a second on a processor six times slower | 1440, 390 |

It knows a picture only by `canvas`, `svg`, `img` and `video`. One that is made of HTML and CSS it watches like the rest of the page, but it doesn't test its button. Do that by hand. And it can't tell whether the page is any good.

## 2. Look

Open every picture it has saved, at full size, and ask of each part: would a person have put this here? Then:

- Put the header beside the product's own header: same logo, same colours, same letters?
- Zoom into every control you touched: is the label in the middle, does the icon sit on the line, is anything cut off?
- Look longest at 768 and 1920. Most layouts break between the widths they were made for: a button sticks out of its picture, a picture covers a line, a label is cut in half at the edge.
- Squint. What do you see first, second, third? Is that the order that matters?
- Is the first screen of the phone a composition of its own, or what was left over from the big one?

## 3. Use it

Come in the way a visitor would, by the link, and go to the end. Press everything. Be slow, then impatient. Then work through "Try to break it" in [try-it.md](try-it.md).

## 4. For everybody

- Keyboard only, from the address bar to the footer. You always see where you are, and you never get stuck.
- Read with a screen reader, or at least read the names it would say. Does the small product say what happens?
- Text at 200%, and a window 320 pixels wide. Nothing is cut off and nothing covers anything.
- High contrast mode: every button still has an edge.
- A second browser engine, WebKit or Firefox. A test browser without a graphics card may draw a fold in space flat, so look at that on a real device too.
- A real phone, held in one hand.

## 5. Break it on purpose

Change one rule of the small product, for example "call people again although they said no", and run the tests. If they still pass, they don't test that rule. Do this for every sentence under "what always has to be true". There is nearly always one that nobody tests.

## 6. Let somebody else look

Somebody who didn't build it, or a fresh agent. Give them the address, what the page has to say and to whom, and these questions. Don't tell them how it was made or what the picture is; that is the part they shouldn't know.

> Open the page and look at the first screen for five seconds. Then answer before you go on:
> 1. What does the large picture show? What did you take it for first?
> 2. What do they offer, and what should you do next?
>
> Now use the page for ten minutes as a visitor.
>
> 3. What did you have to read twice? Where does it contradict itself, or show something it doesn't do?
> 4. What is only there because it was easy? What have you seen on another site?
> 5. What moved without a reason? What didn't answer when you expected it to?
> 6. What went wrong on a phone, with the keyboard only, or when you did something twice?
>
> For each point say where it is, what you did, what happened, and how bad that is.

Fix what they find, then check what changed. One such round is usually enough.

## 7. The link you send

Open it once signed out, in a private window, and once on a phone. A preview that asks for a login has not been delivered.
