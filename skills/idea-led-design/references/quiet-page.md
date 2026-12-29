# The quiet around it

Read this before you build the pages. They have to be good before the first picture is on them: whoever comes with a slow phone or a screen reader gets exactly this page.

## Pages and sections

- Separate pages, few sections, one message each. The home page has five or six sections. A section earns its place by saying something no other section says.
- A page opens with what it does for the visitor, and ends with the one thing they can do next.
- A thing is shown once, on the page it belongs to. The others link to it.
- One example colours the whole company. A page, a picture or a recording from one trade tells everybody else that this isn't for them. When the product is for any business, take examples from several, or an everyday one that nobody mistakes for the subject.
- One ground colour from top to bottom. A thin line across the whole window or plain space divides the sections. Stripes of changing colour cut a page into adverts.
- Words on one side and the thing on the other. On a phone everything stands in one column, in the same order.
- A list is a list: a line for each point, divided by thin lines, with an icon beside the words where it says something faster than they do. Three icons in a row with three lines of text is what every software site has. A point that needs a paragraph is a section.
- The first screen holds the headline, a paragraph and the main button without scrolling, on a laptop and on a phone. Where that doesn't fit, shorten the paragraph.

## Type

The brand's own typeface. One weight for headings and one for text; the size does the work. These numbers are a start for a sans serif. They are in px because that is easier to compare; write sizes, heights of controls and breakpoints in rem, or the page breaks for everybody who has set a larger text in the browser.

| Use | Size | Line | Letter spacing |
| --- | --- | --- | --- |
| headline | 46 to 88 px | 1.0 | -0.035em |
| section | 36 to 62 px | 1.05 | -0.03em |
| group | 28 to 36 px | 1.1 | -0.03em |
| first paragraph | 18 to 21 px | 1.55 | 0 |
| text | 17 px | 1.6 | 0 |
| small notes | 14 px or more | 1.5 | 0 |

A serif needs less negative spacing, and a light one more weight at small sizes. Between phone and computer the sizes grow evenly with `clamp()`. No second colour inside a headline, no capitals for decoration.

## Colour

- The brand's ground, its colour for headings, one for paragraphs, one for small notes, one for lines, and its signal colour.
- **Decide what the signal colour means,** in a few words: "this is us", "this is on", "this is free". Then use it for that and nothing else. A visitor learns it within one page, and from then on it speaks.
- Text has a contrast of 4.5:1 on what really lies behind it, large text and the edges of controls 3:1. If the signal colour doesn't reach that, it is a dot, a line or a light, and never a word.

## Icons

Take the product's icons. If there are none, draw them from the mark: one grid, one line as thick as the strokes of the text, ends round or square like the mark's, and in each icon one piece of the mark, placed where the meaning is. An icon stands beside words, on the page itself and not in a tile.

## Buttons and links

- Filled for the one thing to do, outlined for the other one.
- The label says what happens: "Book a demo", "Download the price list (PDF)".
- What opens a new tab, downloads, copies or shares has its icon before the words.
- Nothing that can't be pressed looks as if it could.

## Words

- The way you would say it to somebody on the telephone: short sentences with verbs, their words for things and not the company's.
- A stranger understands the headline without the picture.
- Everything is said once. A paragraph doesn't repeat its heading, and the end doesn't sum up the page.
- The words never mention the picture. No "like clockwork", no "just as a chain".
- No slogans, and none of the words under "What gives a machine away" in `SKILL.md`.
- Only what the product does today. A date for the rest belongs under "Coming soon", or nowhere.
- A figure from outside has its source beside it, and its conditions: of whom, when. One of the company's own says from when it is.
- Without customers or quotes that you were given, let people try the product: that is proof.
- Another company is described from its own public pages, with the link and the day they were read. When visitors ask "is it like …?", the name may stand in the question, and the answer describes that kind of product and what is different here. Don't name the owner's suppliers or customers unless they do so themselves.
