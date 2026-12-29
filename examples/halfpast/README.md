# Halfpast: an example

Halfpast doesn't exist. It was made up to try the skill on something its author had no idea for: a small company with an app, a logo, two founders who disagree, and a few traps, such as no quotes to use and things the product can't do yet.

An agent that had never seen the skill got [the client's message](given/message.md) and the material in `given/`, and delivered what is in `directions/` and `site/`. Nobody helped it. It is shown as it came back, without corrections; only a real company's name was taken out of the message and the page.

| | |
| --- | --- |
| **The mark** | a circle, its right half filled |
| **Read as a shape** | an hour that is taken until half past |
| **The opening** | Five people's days lie on top of each other as one row of hours. Pull the row, and it stops where a half hour is open for everybody. "Start free" lies in that half. |
| **To try** | Find an hour for five people. When there is none, you answer for the person who is asked to move something. |
| **The end** | A colleague's week falls shut over yours, and only the hours you both have free stay lit. |

![The opening: a row of circles, each an hour with two halves. The yellow half is free for everybody and holds the button "Start free".](opening.png)

![The end: a dark sheet with holes falls over a week, and the free hours of both shine through.](end.png)

- [`directions/why.md`](directions/why.md): the two directions that were drawn, and why this one was taken
- [`site/DESIGN.md`](site/DESIGN.md): the document the skill leaves in a project
- `site/`: the page. Serve the folder with any web server, for example `npx serve site`. Its rules are tested with `node --test` in that folder. For a page of your own take `stage.js` from the skill's `templates/`; the one here is older.
- [`given/`](given): hand this folder to an agent of your own to repeat the trial

What is weak about it: in the row, the right half of a circle is the *first* half hour, as on a clock. Somebody who reads from left to right takes the yellow half for the wrong time until they see the line below. After this trial the skill asks for the picture to be shown to a stranger before anything is built.
