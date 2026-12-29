# A product to try

Read this when a page should show what the product does.

A film shows how well somebody else can use the product. A screenshot shows that it has screens. A small version that works shows the visitor what it does for them, because they did it.

It is worth building when the claim is hard to picture or hard to believe. When the real product can be tried in one click without an account, send people there. When one sentence says it all, write the sentence.

## 1. Choose one job

One job with a beginning and an end that takes a minute at most. Ask what a sentence can't show: that five things happen at once, that it finds the one that doesn't match, that it does what you tell it to. Leave out everything else the product can do.

## 2. Write down the rules

Take them from the real product and note where each one comes from: its names, its states and their order, its limits, its times. What the product can't do, the small one can't either. People buy what they tried. And when the product changes, the small one changes with it, so write down in `DESIGN.md` what it was taken from.

## 3. Make up the people

- Write down first what the first press has to lead to, and which ends there are. Then look for the data that does it. Where many things have to fit together, let a small program throw the dice and check your list of conditions.
- A believable company in an everyday trade, with ten to twenty people or things and different outcomes. Some go wrong: one doesn't answer, one says no, one is a duplicate. A list in which everything succeeds looks like an advertisement.
- Dates are counted from today, so that it isn't stale in March.
- Telephone numbers from the range kept free for this (555-0100 to 555-0199 in North America), addresses at example.com, no real company and no portrait of a real person.

## 4. The rules in code, apart from the screen

Put them into one module that knows nothing of the page and gets the time handed in: state and action in, new state out. A test can then play the whole thing a thousand times in a second.

Write down what always has to be true, and test it over many different runs. For example:

- Nobody who asked to be left alone is contacted again, also after a new start.
- The totals are the sum of the list.
- Every path comes to an end.
- What was deleted never comes back, and nothing refers to it.
- What the visitor added is used, or the screen says why it wasn't.

## 5. The screen

- **It looks like the product,** with the product's colours, type and icons, also where the site around it looks different. This is the moment the visitor sees the real thing.
- **It opens on something that makes sense,** with one obvious button. If the first press needs an explanation, choose another job. No tour, no tips, no stamp that says "demo".
- **Nothing runs before the start, and nothing sounds before "play".**
- **Everything that looks as if it can be pressed can be pressed.** Take out what can't.
- **What the visitor changes comes back,** and the screen says where: "Hannah will ask this next", with a button that opens it. If the effect comes ten seconds later in another corner and nobody points at it, they think nothing happened.
- **It is honest about what it doesn't understand.** It says what would work, beside the field, and keeps what was typed. The message goes when the mistake has gone.
- **What takes time in real life goes faster here,** about four times, and never so fast that you can't follow it. Out of sight or in another tab it waits.
- **Its end says what came of it** and what can be done next: start again, really from the beginning, or take the page's one action.
- **Its frame keeps its height** from the first moment to the last, so that nothing below it moves. So the frame is as high as its fullest state at that width, with the longest name and the longest answer in it. A height that was guessed cuts something off, usually on the phone.
- **On a phone,** think about what the thumb's press shows. If the results lie below the edge, bring them into view, downwards only. One list at a time, and targets of 44 pixels.

## 6. For everybody

- Real buttons, tabs, labels and lists, so that a keyboard and a screen reader work without extra code.
- One place that tells a screen reader what changed, in whole sentences and not at every tick. The end is told as well.
- When something opens, the focus goes into it. When it closes, the focus goes back to where it was. Escape closes it from anywhere.
- States have a word or a shape besides their colour.
- With less movement wanted, things change without sliding.

## 7. Nothing leaves the page

Whatever visitors type stays in their browser and isn't sent anywhere, statistics included. Don't ask for a real name, address or number to let somebody try something.

## 8. Try to break it

Before anybody else sees it: press start twice. Type nonsense, and the same thing twice. Delete what you added and add it again. Press the browser's back button and come back. Change to another tab for a minute. Let it run to its end, then start again, and look for anything left over from the first time. Do all of it with the keyboard only, and on a screen 320 pixels wide. Then read every sentence it has shown you, in order, and look for two that contradict each other.
