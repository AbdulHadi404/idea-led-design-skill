# Movement

Read this when the pictures stand still on the page and are about to move.

## One rule for each thing

A thing moves the way its material does. Write its rule in one sentence before you write code. After that, how fast it goes, how far, whether it swings past its place and what it does when nobody touches it are no longer matters of taste.

| Rule | How it goes | How it rests |
| --- | --- | --- |
| spring | pushed or pulled, it swings past and comes back, less each time | where it belongs |
| ratchet | with the hand, in clicks | always on a tooth |
| ink | drawn once, from where the pen starts | dry, and never undone |
| paper | folds along its creases, tears along its line | where you left it |
| water | runs to the lowest place, always level | flat |
| weight on a thread | swings, slower and slower | hanging straight |
| wax | soft while it is warm, takes the shape that is pressed into it | hard, with the mark in it |
| hinge | turns round one edge | open or shut |
| magnet | nothing for a long time, then all at once | joined |

These are examples of what a rule sounds like. Take the one the company's own work is made of.

## What may set it going

- The page opens: once, two seconds at most, and what stays behind is the picture at rest.
- The visitor scrolls, points, touches, tabs to it or presses it.
- Something real arrives: a voice, a result, a number that changed.

Nothing else. A loop for atmosphere pulls at the eye while somebody reads, costs battery, and has lost its meaning by the second time it comes round.

- What the pointer does, the keyboard's focus does as well. What hovering shows, a finger gets by scrolling or touching. A thing that is made to be pulled may ignore a pointer that only passes over it: a twitch added so that something happens is an effect.
- What can be dragged can also be done with a press or a key.
- The button works at once. Nobody waits for the picture to finish.
- The page scrolls the way the browser scrolls, and the cursor stays the cursor.
- The words are there from the first moment. They don't fade in, and nothing on the page changes height because something moves.

## Every state is drawn

Fill in the table of states in `DESIGN.md` for each picture before you build it. A row without an answer is a state that somebody will see and nobody has designed. The ones that get forgotten:

- **Before the drawing has loaded,** and without scripts: the picture at rest stands in the page as SVG. When it has already been there for more than a second, the arrival is left out.
- **Less movement wanted:** the end at once. Changes show in colour, or as a cut.
- **A device that can't keep up** gets the same, decided after a few late frames.
- **The phone** has an arrangement of its own: where does the thing go when the words take the whole width?
- **Out of sight, or in another tab,** it stands still.

## Building it

- **Take the lightest tool that does it.** SVG and CSS for a few lines and shapes. Canvas for a rope, a trail, a few hundred parts. WebGL for thousands of parts, or for real light on something round. One thing on one page needs no library.
- **Use [stage.js](../templates/stage.js).** It sizes the canvas, runs the loop only while something moves, stops when it is out of sight or the tab is hidden, and goes to the end when the visitor wants less movement or the device can't keep up.
- **Draw the still picture and the moving one with the same code.** Write the drawing as a function from a state to SVG text, use it in the page, and let a small script run the same function in Node and write the state at rest into the HTML. Then the two can't drift apart. For canvas and WebGL, draw the state at rest as SVG from the same numbers.
- **Calculate in small equal steps** (1/240 of a second, say) and draw once per frame. Then the thing behaves the same at 60 and at 120 frames, and after a hiccup.
- **Say when it has come to rest:** when every part is slower than about a pixel a second and less than half a pixel from its place. Put it exactly there and stop.
- **Measure the page and lay the picture around it.** Ask the browser where the button and the words are, and start the drawing from there. Measure again when the size changes and when the typeface has loaded. Then it is right at every width, in every language and at 200% text.
- **Limit the pixels:** twice the screen's at most, and about six million in all.
- **The button is a real button or link in the page,** in front of the canvas. The canvas has `aria-hidden="true"` and catches the pointer only on the thing itself, so that scrolling with a finger never gets stuck on it.
- **Take the colours from the page's variables,** so the picture follows when the brand's colours change.
- **Sound only after a press,** one at a time, and it stops when the visitor leaves.

## Limits

| | |
| --- | --- |
| frames | 60 a second with the processor slowed down six times |
| the code of one picture | 10 KB packed |
| all code, styles and words of the home page | 100 KB packed |
| time until the words are there | they never wait for the picture |
| jumps in the layout | none |
