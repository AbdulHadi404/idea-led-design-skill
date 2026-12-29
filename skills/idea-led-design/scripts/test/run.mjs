/**
 * Does the check notice what is wrong, and leave alone what is right?
 * bad.html has one fault of every kind, restless.html only the one that hides behind
 * a pause, and good.html has none. good.html runs on stage.js.
 *
 *   node test/run.mjs [--chrome <path>]
 */
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const skill = fileURLToPath(new URL('../../', import.meta.url));
const kinds = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer(async (ask, answer) => {
  const file = join(skill, normalize(new URL(ask.url, 'http://x').pathname));
  const text = file.startsWith(skill) && (await readFile(file).catch(() => null));
  answer.writeHead(text ? 200 : ask.url === '/favicon.ico' ? 204 : 404, { 'content-type': kinds[extname(file)] ?? 'text/plain' }).end(text || '');
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const pictures = await mkdtemp(join(tmpdir(), 'idea-led-design-'));
const check = (page, ...press) =>
  new Promise((done) =>
    execFile(
      process.execPath,
      [join(skill, 'scripts/check.mjs'), `http://127.0.0.1:${server.address().port}/scripts/test/${page}.html`, ...press.flatMap((name) => ['--press', name]), '--for', '4', '--rest', '4', '--out', join(pictures, page), ...process.argv.slice(2)],
      { timeout: 170000 },
      (error, out, err) => done({ code: error?.code ?? 0, out: out + err }),
    ),
  );
const bad = await check('bad', 'Start', 'More');
const [good, restless] = await Promise.all([check('good', 'Start', 'Say thank you'), check('restless')]);
server.close();

const expected = {
  'a thing that floats for ever': /FAULT +1440 +still moving .*float on div/,
  'a loop that draws nothing': /FAULT +1440 +still moving .*loop is still running/,
  'a sound nobody asked for': /FAULT +1440 +makes a sound/,
  'a page that can be scrolled sideways': /FAULT +390 +can be scrolled sideways.*wide/,
  'the same picture twice': /FAULT +1440 +the same picture twice/,
  'a picture that forgets the keyboard': /FAULT +1440 +the picture round "Press" answers the pointer, but not the keyboard/,
  'a focus nobody can see': /FAULT +1440 +nobody can see that the keyboard is on "Press"/,
  'movement although less is wanted': /FAULT +1440 +moves although less movement is wanted/,
  'a page that grows while the product runs': /FAULT +390 +the page changes its height/,
  'text that is cut off after a press': /LOOK +1440 +text is cut off by div.frame .*after "Start": "Four lines/,
  'a second picture that forgets the keyboard, and only appears when somebody comes near': /FAULT +1440 +the picture round "Again" answers the pointer, but not the keyboard/,
  'a fault only between two widths': /FAULT +768 +can be scrolled sideways: .*middle/,
  'text that stays small': /LOOK +1440 +text stays at 17 px/,
  'a heading that waits for a script': /FAULT +1440 +without scripts a heading is missing: "Words that wait/,
  'text too pale to read': /FAULT +1440 +accessibility: .*contrast/,
};
let wrong = 0;
for (const [what, line] of Object.entries(expected)) {
  const seen = line.test(bad.out);
  if (!seen) wrong++;
  console.log(`${seen ? 'noticed' : 'MISSED '}  ${what}`);
}
const hidden = /(FAULT|LOOK) +1440 +(still moving|at 0 it had come to rest)/.test(restless.out);
if (!hidden) wrong++;
console.log(`${hidden ? 'noticed' : 'MISSED '}  quotes that change by themselves every two seconds`);
const complaints = good.out.split('\n').filter((l) => /^(FAULT|LOOK)/.test(l));
if (complaints.length || good.code) wrong++;
console.log(complaints.length ? `WRONG    it complains about the good page:\n${complaints.join('\n')}` : 'fine     nothing to say about the good page');
if (wrong) console.log(`\n--- bad.html\n${bad.out}\n--- restless.html\n${restless.out}\n--- good.html\n${good.out}`);
process.exitCode = wrong ? 1 : 0;
