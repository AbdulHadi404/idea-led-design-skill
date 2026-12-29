#!/usr/bin/env node
/**
 * Opens a page and measures what is easy to believe and often wrong: that it comes
 * to rest, is silent until asked, keeps its height, cuts nothing off, shows no
 * picture twice, answers the keyboard where it answers the pointer, and is complete
 * without movement and without scripts. It saves full-size pictures as well. Look at
 * them: this script can't tell whether a page is any good. references/proof.md
 * explains each line.
 *
 *   node check.mjs http://localhost:4321 [--press "Start"] [--press "Yes"] [--for 20] [--rest 5] [--out pictures] [--chrome <path>]
 *
 * It never makes a sound, and ends with 1 when it has found a fault.
 */
import { createRequire } from 'node:module';
import { mkdir, readFile } from 'node:fs/promises';
import { availableParallelism, loadavg } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values: want, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    press: { type: 'string', multiple: true, default: [] }, // the buttons of the small product, in the order somebody presses them
    for: { type: 'string', default: '20' }, // seconds to watch it after the last one
    rest: { type: 'string', default: '5' }, // seconds the page may take to come to rest
    out: { type: 'string', default: 'pictures' },
    chrome: { type: 'string', default: process.env.CHROME_PATH },
  },
});
const url = positionals[0];
if (!url) {
  console.error('Which page? node check.mjs http://localhost:4321 [--press "Start"]');
  process.exit(2);
}
const REST = Number(want.rest) * 1000;
const SCREENS = { 1920: [1920, 1080], 1440: [1440, 900], 768: [768, 1024], 390: [390, 844], 320: [320, 640] };
const PICTURE = [160, 120]; // from this size on, something drawn counts as a picture
const STOPS = 10; // so many screens of a page are watched one by one
const hostOf = (address) => (URL.canParse(address) ? new URL(address).host : '');

const found = [];
const say = (level, where, what) => found.push({ level, where: String(where), what });

/* ---------- the browser ---------- */

const { chromium } = await import('playwright').catch(() => import('playwright-core')).catch(() => {
  console.error('Playwright is missing. Run "npm install" in this folder first.');
  process.exit(2);
});
const args = ['--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])];
const launch = (...more) =>
  chromium
    .launch({ executablePath: want.chrome, args: [...args, ...more] })
    .catch(() => chromium.launch({ channel: 'chrome', args: [...args, ...more] }))
    .catch(() => {
      console.error('No browser found. Run "npx playwright install chromium", or pass --chrome <path>.');
      process.exit(2);
    });
const browser = await launch();

/** Runs in the page before anything else: counts what can't be seen from outside. */
function listen() {
  const seen = (window.__seen = { frames: 0, drawn: 0, sounds: [], shifts: [], heights: [] });
  const ask = window.requestAnimationFrame.bind(window);
  let last = 0;
  window.requestAnimationFrame = (then) =>
    ask((now) => {
      seen.frames++;
      if (now !== last) seen.drawn++; // several loops can share one frame
      last = now;
      then(now);
    });
  const heard = (what) => seen.sounds.push(what);
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...rest) {
    if (!this.muted && this.volume) heard(`${this.localName} ${this.currentSrc.split('/').pop()}`);
    return play.apply(this, rest);
  };
  if (window.AudioScheduledSourceNode)
    for (const kind of [AudioBufferSourceNode, OscillatorNode, ConstantSourceNode]) {
      const own = kind.prototype.start;
      kind.prototype.start = function (...rest) {
        heard('web audio');
        return own.apply(this, rest);
      };
    }
  if (window.speechSynthesis) speechSynthesis.speak = () => heard('a spoken sentence');
  new PerformanceObserver((list) => {
    for (const e of list.getEntries())
      if (!e.hadRecentInput) {
        const node = e.sources?.map((s) => s.node).find((n) => n?.localName);
        seen.shifts.push({ value: e.value, what: node && node.localName + (typeof node.className === 'string' && node.className ? '.' + node.className.split(' ')[0] : '') });
      }
  }).observe({ type: 'layout-shift', buffered: true });
  addEventListener('DOMContentLoaded', () => {
    const note = () => seen.heights.push([performance.now(), document.documentElement.scrollHeight]);
    const sizes = new ResizeObserver(note);
    sizes.observe(document.documentElement);
    sizes.observe(document.body);
  });
}

async function open(width, options = {}, { slowed = 1, from: own = browser } = {}) {
  const [w, h] = SCREENS[width];
  const phone = w < 600;
  const context = await own.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone, ...options });
  if (options.javaScriptEnabled !== false) await context.addInitScript(listen);
  const page = await context.newPage();
  page.problems = [];
  page.weight = { code: 0, rest: 0, others: {} };
  page.on('pageerror', (e) => page.problems.push(String(e).split('\n')[0].slice(0, 160)));
  page.on('response', (r) => r.status() >= 400 && page.problems.push(`${r.status()} ${r.url().slice(0, 120)}`));
  const line = await context.newCDPSession(page);
  if (slowed > 1) await line.send('Emulation.setCPUThrottlingRate', { rate: slowed });
  await line.send('Network.enable');
  const from = new Map();
  line.on('Network.responseReceived', (e) => from.set(e.requestId, [e.type, hostOf(e.response.url)]));
  line.on('Network.loadingFinished', (e) => {
    const [kind, host] = from.get(e.requestId) ?? [];
    if (host && host !== hostOf(url)) page.weight.others[host] = (page.weight.others[host] ?? 0) + e.encodedDataLength;
    else page.weight[/Document|Script|Stylesheet/.test(kind) ? 'code' : 'rest'] += e.encodedDataLength;
  });
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  return page;
}

/* ---------- looking ---------- */

const wait = (page, ms) => page.waitForTimeout(ms);
const shot = (page) => page.screenshot({ scale: 'css', caret: 'hide' });
const go = (page, y) => page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y);

/** Once through the page and back, for what only appears when somebody comes near it. */
async function walk(page) {
  const { high, total } = await page.evaluate(() => ({ high: innerHeight, total: document.documentElement.scrollHeight }));
  for (let y = high; y < total; y += high) {
    await go(page, y);
    await wait(page, 300);
  }
  await go(page, 0);
}
const save = (page, name, more) => page.screenshot({ path: join(want.out, name + '.png'), caret: 'hide', ...more });

/** How many pixels differ between two screenshots, and where. The boxes in `except` don't count. */
const desk = await (await browser.newContext()).newPage();
const differ = (a, b, except = []) =>
  desk.evaluate(
    async ([one, two, skips]) => {
      const read = async (data) => {
        const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob());
        const c = new OffscreenCanvas(img.width, img.height).getContext('2d');
        c.drawImage(img, 0, 0);
        return c.getImageData(0, 0, img.width, img.height);
      };
      const [x, y] = await Promise.all([read(one), read(two)]);
      let [count, left, top, right, bottom] = [0, 1e9, 1e9, 0, 0];
      for (let i = 0; i < x.data.length; i += 4) {
        if (Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2])) < 9) continue;
        const [px, py] = [(i / 4) % x.width, Math.floor(i / 4 / x.width)];
        if (skips.some((s) => px >= s.left && px <= s.right && py >= s.top && py <= s.bottom)) continue;
        count++;
        [left, top, right, bottom] = [Math.min(left, px), Math.min(top, py), Math.max(right, px), Math.max(bottom, py)];
      }
      return { count, left, top, right, bottom };
    },
    [a.toString('base64'), b.toString('base64'), except],
  );
const FEW = 12; // so few pixels are noise

/**
 * May it still move? For so many milliseconds. What is drawn frame by frame gets fewer
 * frames on a busy computer, and every screenshot costs it some more. So it may go on
 * until it has had as many as an idle computer would have given it in that time.
 */
async function patience(page, ms) {
  const drawn = () => page.evaluate(() => window.__seen.drawn);
  const [begun, before] = [Date.now(), await drawn()];
  return async () => {
    const took = Date.now() - begun;
    if (took < ms || took > ms * 4) return took < ms;
    const frames = (await drawn()) - before;
    return frames > 0 && frames < ms * 0.06;
  };
}
const spot = (d) => `${d.right - d.left + 1}×${d.bottom - d.top + 1} px at ${d.left},${d.top} of the window`;

/** Watches one screen that nobody touches, until it has been quiet for a second: is something still moving, or moving again? */
async function watch(page, least, most) {
  const may = await patience(page, most);
  const begun = Date.now();
  let quiet = begun;
  let looks = 0; // how often nothing had changed since the last time
  let moved = null;
  const again = [];
  let before = await shot(page);
  while ((Date.now() - begun < least || Date.now() - quiet < 1000) && (await may())) {
    await wait(page, 300);
    const now = await shot(page);
    const change = await differ(before, now);
    before = now;
    if (change.count <= FEW) {
      looks++;
      continue;
    }
    if (looks >= 3) again.push(change);
    moved = change;
    looks = 0;
    quiet = Date.now();
  }
  if (again.length > 1) return { still: `${spot(again[0])}, which comes to rest and changes again` };
  if (moved && Date.now() - quiet < 1000) {
    const endless = await page.evaluate(() => {
      const one = document.getAnimations().find((x) => x.playState === 'running' && x.effect?.target?.checkVisibility?.());
      return one && ` (${one.animationName || one.transitionProperty || 'an animation'} on ${one.effect.target.localName})`;
    });
    return { still: spot(moved) + (endless ?? '') };
  }
  let frames;
  do {
    const from = await page.evaluate(() => window.__seen.frames);
    await wait(page, 500);
    frames = (await page.evaluate(() => window.__seen.frames)) - from;
  } while (frames > 8 && (await may()));
  if (frames > 8) return { still: `nothing to see, but a loop is still running (${frames} frames in half a second)` };
  return again.length ? { again: spot(again[0]) } : {};
}

/** Waits until everything stands still, but no longer than it may take to come to rest. */
async function settled(page, except) {
  const may = await patience(page, REST);
  let before = await shot(page);
  while (await may()) {
    await wait(page, 250);
    const now = await shot(page);
    if ((await differ(before, now, except)).count <= FEW) return;
    before = now;
  }
}

/** Every large picture of the page, and where it is. */
const pictures = (page) =>
  page.evaluate(([least, low]) => {
    const all = [];
    for (const el of document.querySelectorAll('canvas, svg, img, video, [style*="url("]')) {
      if (el.parentElement?.closest('svg')) continue;
      const box = el.getBoundingClientRect();
      if (box.width < least || box.height < low || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const name = el.localName + (el.id ? '#' + el.id : typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : '');
      const same = { img: el.currentSrc, video: el.currentSrc, svg: el.localName === 'svg' && el.innerHTML.replace(/\b(id|class)="[^"]*"/g, '') }[el.localName] || el.style?.backgroundImage;
      all.push({ name, top: Math.round(box.top + scrollY), same });
    }
    return all;
  }, PICTURE);

/** Text that is cut off, or runs over the edge of the frame it stands in. */
const cut = (page) =>
  page.evaluate(() => {
    const out = new Map();
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const el = walk.currentNode.parentElement;
      if (!walk.currentNode.data.trim() || el.closest('svg, script, style, noscript') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(walk.currentNode);
      const r = range.getBoundingClientRect();
      const air = parseFloat(getComputedStyle(el).fontSize) * 0.2; // a line of text is taller than its letters
      if (r.width < 2) continue;
      for (let a = el; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        const b = a.getBoundingClientRect();
        if (s.position === 'fixed' || b.width <= 2 || b.height <= 2 || /auto|scroll/.test(s.overflow) || s.textOverflow === 'ellipsis') break;
        const clips = /hidden|clip/.test(s.overflow);
        const framed = clips || !/^(rgba\(0, 0, 0, 0\)|transparent)$/.test(s.backgroundColor) || ['Top', 'Right', 'Bottom', 'Left'].every((side) => parseFloat(s[`border${side}Width`]) > 0);
        const over = Math.max(b.top - r.top - air, r.bottom - air - b.bottom, b.left - r.left, r.right - b.right);
        if (!framed || over <= 2) continue;
        const who = a.localName + (typeof a.className === 'string' && a.className ? '.' + a.className.split(' ')[0] : '');
        const old = out.get(a);
        if (!old || over > old.over) out.set(a, { over: Math.round(over), who, clips, text: walk.currentNode.data.trim().replace(/\s+/g, ' ').slice(0, 40) });
        break;
      }
    }
    return [...out.values()].slice(0, 3);
  });
async function frames(page, width, when = '') {
  page.told ??= new Set();
  for (const c of await cut(page))
    if (!page.told.has(c.who + c.text) && page.told.add(c.who + c.text)) say('LOOK', width, `text ${c.clips ? 'is cut off by' : 'runs over the edge of'} ${c.who} by ${c.over} px${when}: "${c.text}"`);
}

const tooWide = new Set();
async function sideways(page, width, when = '') {
  const wide = await page.evaluate(() => {
    const over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    if (over <= 1) return null;
    const who = [...document.body.querySelectorAll('*')].filter((el) => !el.parentElement.closest('svg') && el.getBoundingClientRect().right > document.documentElement.clientWidth + 1).at(-1);
    return `${over} px, ${who ? who.localName + (typeof who.className === 'string' && who.className ? '.' + who.className.split(' ')[0] : '') : 'unknown'}`;
  });
  if (wide && !tooWide.has(width)) say('FAULT', width, `can be scrolled sideways${when}: ${wide}`);
  if (wide) tooWide.add(width);
}

/** Every piece of text. What stands in the same section as the small product's button is marked: it may need scripts. */
const words = (page) =>
  page.evaluate((name) => {
    const button = name && [...document.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.innerText).trim() === name);
    const product = button?.closest('section, article, form, main > *');
    return [...document.querySelectorAll('h1, h2, h3, p, li, dt, dd, a, button')]
      .filter((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 1)
      .map((el) => ({ tag: el.localName, text: el.innerText.replace(/\s+/g, ' ').trim(), product: !!product?.contains(el) }))
      .filter(({ text }) => text);
  }, want.press[0]);
const nameOf = (el) => el.evaluate((b) => (b.getAttribute('aria-label') || b.innerText || b.localName).trim().replace(/\s+/g, ' ').slice(0, 40));

/* ---------- the visits ---------- */

const normal = { words: [], size: 0 };
const sizeOfText = (page) => page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main p, p') ?? document.body).fontSize));

/** An ordinary visitor who touches nothing, and goes through the page screen by screen. */
async function visit(width) {
  const page = await open(width);
  const { high, total } = await page.evaluate(() => ({ high: innerHeight, total: document.documentElement.scrollHeight }));
  const stops = [];
  for (let y = 0; y < total - high * 0.2 && (y === 0 || y < total - high); y += Math.round(high * 0.8)) stops.push(y);
  if (total > high + 1) stops.push(total - high);
  const far = stops.length > STOPS ? [...stops.slice(0, STOPS - 1), stops.at(-1)] : stops;
  if (far.length < stops.length) say('LOOK', width, `the page is ${stops.length} screens long; only the first ${far.length - 1} and the last were watched`);
  let busy = 0;
  let changed = 0;
  for (const [i, y] of far.entries()) {
    await go(page, y);
    const { still, again } = await watch(page, i ? 1500 : REST, REST);
    await save(page, `${width}-${i + 1}`);
    if (still && ++busy < 4) say('FAULT', width, `still moving ${want.rest} s after ${i ? `scrolling to ${y}` : 'opening'}: ${still}`);
    if (again && ++changed < 3) say('LOOK', width, `at ${y} it had come to rest, and then something changed by itself: ${again}`);
  }
  if (!busy) say('fine', width, `comes to rest on ${far.length > 1 ? `each of its ${far.length} screens` : 'its one screen'}`);

  const { sounds, shifts } = await page.evaluate(() => window.__seen);
  // an element that is told to play but has nothing to play is silent
  const loud = await page.evaluate(() => [...document.querySelectorAll('video[autoplay], audio[autoplay]')].filter((m) => !m.muted && (m.currentSrc || m.srcObject)).length);
  if (sounds.length || loud) say('FAULT', width, `makes a sound nobody asked for: ${sounds[0] ?? 'autoplay'}`);
  else say('fine', width, 'silent until somebody presses something');
  const jump = shifts.reduce((sum, s) => sum + s.value, 0);
  if (jump > 0.02) say(jump > 0.1 ? 'FAULT' : 'LOOK', width, `the page jumps while it loads or scrolls (${[jump.toFixed(2), shifts.find((s) => s.what)?.what].filter(Boolean).join(', ')})`);
  await sideways(page, width);
  await frames(page, width);
  await go(page, 0);
  await save(page, `${width}-whole`, { fullPage: true });
  await rules(page, width);
  for (const p of new Set(page.problems)) say('FAULT', width, p);

  if (width === 1440) {
    normal.words = await words(page);
    normal.size = await sizeOfText(page);
    const all = await pictures(page);
    const twice = all.filter((p, i) => p.same && p.same.length > 40 && all.findIndex((q) => q.same === p.same) < i);
    for (const p of twice) say('FAULT', width, `the same picture twice: ${p.name} at ${p.top}, and further up at ${all.find((q) => q.same === p.same).top}`);
    say(all.length > 4 ? 'LOOK' : 'fine', width, `pictures on the page: ${all.map((p) => `${p.name} at ${p.top}`).join(', ') || 'none'}`);
    const kb = (bytes) => Math.round(bytes / 1024) + ' KB';
    const others = Object.entries(page.weight.others).map(([host, bytes]) => `, ${kb(bytes)} from ${host}`).join('');
    say('fine', width, `weight, as this server sends it: ${kb(page.weight.code)} of words, styles and code, ${kb(page.weight.rest)} of pictures, type and the rest${others}`);
  }
  await page.context().close();
}

async function rules(page, width) {
  const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8').catch(() => null);
  if (!axe) return say('LOOK', width, 'axe-core is missing, so the accessibility rules were not checked');
  await page.evaluate(axe);
  const broken = await page.evaluate(async () =>
    (await window.axe.run(document, { resultTypes: ['violations'], runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map((v) => `${v.help} (${v.nodes.length}×, first: ${v.nodes[0].target.join(' ').slice(0, 80)})`),
  );
  for (const b of broken) say('FAULT', width, `accessibility: ${b}`);
  if (!broken.length) say('fine', width, 'no automatic accessibility rule is broken');
}

/** The widths between and beyond, where most layouts break. */
async function glance(width) {
  const page = await open(width);
  await settled(page);
  await save(page, `${width}-1`);
  await sideways(page, width);
  await frames(page, width);
  await save(page, `${width}-whole`, { fullPage: true });
  await page.context().close();
}

/** Somebody who has set the browser's text to twice the size. */
async function large() {
  const own = await launch('--blink-settings=defaultFontSize=32,defaultFixedFontSize=26');
  const page = await open(1440, {}, { from: own });
  await settled(page);
  await save(page, '1440-large-text', { fullPage: true });
  await sideways(page, 1440, ' with text at 200%');
  await frames(page, 1440, ' with text at 200%');
  const size = await sizeOfText(page);
  await own.close();
  return () => {
    if (size < normal.size * 1.5) say('LOOK', 1440, `text stays at ${Math.round(size)} px when the browser's text size is doubled: are the sizes in px?`);
    else say('fine', 1440, `text grows from ${Math.round(normal.size)} to ${Math.round(size)} px when the browser's text size is doubled`);
  };
}

/** Which pictures have a button in them, and do they answer the pointer and the keyboard? */
async function touch() {
  const page = await open(1440);
  await walk(page);
  await settled(page);
  const groups = await page.evaluateHandle(([least, low]) => {
    const drawn = [...document.querySelectorAll('canvas, svg, img, video')].filter((el) => !el.parentElement?.closest('svg') && el.checkVisibility({ visibilityProperty: true })).map((el) => el.getBoundingClientRect());
    const free = new Set([...document.querySelectorAll('main a[href], main button, main [role="slider"], main [tabindex="0"]')].filter((el) => el.checkVisibility({ visibilityProperty: true }) && !el.disabled));
    const all = [];
    for (const b of drawn.filter((b) => b.width >= least && b.height >= low).sort((one, two) => one.top - two.top || two.width - one.width)) {
      const within = [...free].filter((el) => {
        const r = el.getBoundingClientRect();
        const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
        return r.width && x > b.left && x < b.right && y > b.top && y < b.bottom;
      });
      for (const el of within) free.delete(el);
      if (within.length) all.push(within.slice(0, 5));
    }
    return all.slice(0, 4);
  }, PICTURE);
  const list = async (handle) => [...(await handle.getProperties()).values()];
  const drawings = await list(groups);
  if (!drawings.length) say('LOOK', 1440, 'no button is part of a picture (canvas, svg, img or video)');
  for (const one of drawings) await answers(page, (await list(one)).map((h) => h.asElement()).filter(Boolean));
  await page.context().close();
}

async function answers(page, controls) {
  // what moves on its own is no answer
  const restless = [];
  await controls[0].scrollIntoViewIfNeeded();
  await settled(page);
  const idle = await shot(page);
  for (let i = 0; i < 4; i++) {
    await wait(page, 350);
    const { count, left, top, right, bottom } = await differ(idle, await shot(page), restless);
    if (count) restless.push({ left: left - 40, top: top - 40, right: right + 40, bottom: bottom + 40 });
  }
  const answer = async (skip, act) => {
    const before = await shot(page);
    await act();
    let around = 0;
    let own = 0;
    for (let i = 0; i < 4; i++) {
      await wait(page, 130);
      const now = await shot(page);
      around = Math.max(around, (await differ(before, now, [...restless, skip])).count);
      own = Math.max(own, (await differ(before, now, restless)).count);
    }
    return { around, own };
  };

  const tried = [];
  for (const el of controls) {
    const name = await nameOf(el);
    await el.scrollIntoViewIfNeeded();
    await settled(page, restless);
    const box = await el.boundingBox();
    if (!box) {
      say('LOOK', 1440, `"${name}" stands in a picture, but it can't be seen, so it was not tried`);
      continue;
    }
    const skip = { left: box.x - 14, top: box.y - 14, right: box.x + box.width + 14, bottom: box.y + box.height + 14 };
    if (restless.some((r) => r.left < skip.left && r.right > skip.right && r.top < skip.top && r.bottom > skip.bottom)) {
      say('LOOK', 1440, `the picture round "${name}" never stands still, so whether it answers can't be measured`);
      continue;
    }
    const { around } = await answer(skip, () => page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 }));
    await page.mouse.move(2, 2);
    tried.push({ el, name, skip, around });
  }
  if (!tried.length) return;
  const { el, name, skip, around } = tried.reduce((a, b) => (b.around > a.around ? b : a));
  if (around <= 60) return say('LOOK', 1440, `a picture doesn't answer when somebody points at ${tried.map((t) => `"${t.name}"`).join(', ')}: does it answer something better?`);

  // come to it with the Tab key, the way somebody without a mouse does
  await el.evaluate((b) => {
    const all = [...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex="0"]')].filter((x) => x.checkVisibility({ visibilityProperty: true }) && !x.disabled && x.tabIndex >= 0);
    all[all.indexOf(b) - 1]?.focus({ preventScroll: true });
  });
  await settled(page, restless);
  const keyboard = await answer(skip, () => page.keyboard.press('Tab'));
  if (!(await el.evaluate((b) => document.activeElement === b))) return say('LOOK', 1440, `the picture answers the pointer on "${name}", but the Tab key didn't get there`);
  if (!keyboard.own) say('FAULT', 1440, `nobody can see that the keyboard is on "${name}"`);
  if (keyboard.around <= 60) say('FAULT', 1440, `the picture round "${name}" answers the pointer, but not the keyboard`);
  else say('fine', 1440, `the picture round "${name}" answers the pointer and the keyboard`);
}

/** Somebody who wants less movement. */
async function calm(width) {
  const page = await open(width, { reducedMotion: 'reduce' });
  const { high, total } = await page.evaluate(() => ({ high: innerHeight, total: document.documentElement.scrollHeight }));
  let busy = 0;
  for (let y = 0, i = 0; i < STOPS && (y === 0 || y < total - high * 0.4); y += Math.round(high * 0.8), i++) {
    await go(page, y);
    await wait(page, 500);
    const { still } = await watch(page, 600, 1500);
    if (still && ++busy < 3) say('FAULT', width, `moves although less movement is wanted, at ${y}: ${still}`);
  }
  await go(page, 0);
  await save(page, `${width}-less-movement`, { fullPage: true });
  if (!busy) say('fine', width, 'stands still when less movement is wanted');
  await page.context().close();
}

/** Somebody whose scripts never arrive, and somebody in high contrast mode. */
async function bare() {
  const page = await open(1440, { javaScriptEnabled: false });
  await wait(page, 500);
  await save(page, '1440-no-scripts', { fullPage: true });
  const without = new Set((await words(page)).map(({ text }) => text));
  await page.context().close();
  const contrast = await open(1440, { forcedColors: 'active' });
  await settled(contrast);
  await save(contrast, '1440-high-contrast', { fullPage: true });
  await contrast.context().close();
  return () => {
    const all = normal.words.filter((w) => !w.product); // the small product may need scripts
    const missing = all.filter((w) => !without.has(w.text));
    const grave = missing.find((w) => /^h[12]$/.test(w.tag));
    if (grave) say('FAULT', 1440, `without scripts a heading is missing: "${grave.text.slice(0, 60)}"`);
    else if (missing.length > all.length * 0.15) say('LOOK', 1440, `without scripts ${missing.length} of ${all.length} texts are missing, first "${missing[0].text.slice(0, 60)}"`);
    else say('fine', 1440, 'the words are there without scripts');
  };
}

/** A phone that is six times slower. */
async function slow() {
  const page = await open(390, {}, { slowed: 6 });
  await wait(page, 2500);
  const { times, painter } = await page.evaluate(async () => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const times = [];
    let last = performance.now();
    const end = document.documentElement.scrollHeight - innerHeight;
    const begun = last;
    while (last - begun < 5000) {
      window.scrollTo({ top: end * Math.min(1, (last - begun) / 4500), behavior: 'instant' });
      const now = await new Promise(requestAnimationFrame);
      times.push(now - last);
      last = now;
    }
    return { times: times.slice(2), painter: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '' };
  });
  times.sort((a, b) => a - b);
  const [middle, bad] = [times[times.length >> 1], times[Math.floor(times.length * 0.95)]];
  const soft = /swiftshader|llvmpipe|software/i.test(painter) ? ' (this browser draws without a graphics card, so a real phone is faster)' : '';
  say(middle > 20 || bad > 50 ? 'LOOK' : 'fine', 390, `scrolling on a processor six times slower: ${Math.round(1000 / middle)} frames a second, the slowest twentieth takes ${Math.round(bad)} ms${soft}`);
  await page.context().close();
}

/** Somebody who presses the buttons of the small product one after the other, and watches what comes of it. */
async function use(width) {
  const page = await open(width);
  const chain = want.press.map((name) => `"${name}"`).join(', ');
  const button = async (name) => {
    for (const how of [{ exact: true }, {}])
      for (const b of await page.getByRole('button', { name, ...how }).all()) if ((await b.isVisible()) && (await b.isEnabled())) return b;
  };
  let heard = 0;
  let begun = 0;
  let high = 0;
  for (const [i, name] of want.press.entries()) {
    let b = await button(name);
    for (let t = 0; !b && t < 60; t++) {
      await wait(page, 250);
      b = await button(name);
    }
    if (!b) {
      say('FAULT', width, `there is no button called "${name}"${i ? ` within 15 s after "${want.press[i - 1]}"` : ''}`);
      break;
    }
    if (!i) {
      await b.scrollIntoViewIfNeeded();
      await settled(page);
      [heard, begun, high] = await page.evaluate(() => [window.__seen.sounds.length, performance.now(), document.documentElement.scrollHeight]);
    }
    await b.click();
    await settled(page);
    await frames(page, width, ` after "${name}"`);
    await save(page, `${width}-press-${i + 1}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`);
  }
  if (begun) {
    await wait(page, Number(want.for) * 1000);
    await frames(page, width, ' at the end');
    await save(page, `${width}-press-end`);
    const { heights, sounds } = await page.evaluate(() => window.__seen);
    const after = heights.filter(([at]) => at > begun);
    const [least, most] = [Math.min(high, ...after.map((h) => h[1])), Math.max(high, ...after.map((h) => h[1]))];
    if (most - least > 2) say('FAULT', width, `the page changes its height by ${most - least} px while somebody uses ${chain}, first after ${Math.round((after.find((h) => Math.abs(h[1] - high) > 2)[0] - begun) / 1000)} s`);
    else say('fine', width, `keeps its height while somebody uses ${chain}`);
    if (sounds.length > heard) say('LOOK', width, `a sound came after ${chain}: ${sounds[heard]}. Does the button say so?`);
  }
  for (const p of new Set(page.problems)) say('FAULT', width, p);
  await page.context().close();
}

/* ---------- all of them, a few at a time ---------- */

const begun = Date.now();
await mkdir(want.out, { recursive: true });
try {
  const later = [];
  const jobs = [
    ...(want.press.length ? [() => use(1440), () => use(390)] : []),
    ...[320, 390, 1440].map((w) => () => visit(w)),
    touch,
    () => calm(390),
    () => calm(1440),
    async () => later.push(await bare()),
    async () => later.push(await large()),
    () => glance(768),
    () => glance(1920),
  ];
  const worker = async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job();
  };
  // on a busy computer fewer at a time: that takes longer, but what is measured stays true
  const free = availableParallelism() - loadavg()[0];
  await Promise.all(Array.from({ length: Math.max(2, Math.min(6, Math.floor(free / 1.5))) }, worker));
  for (const compare of later) compare();
  await slow(); // alone, so the others don't take its processor
} catch (e) {
  say('FAULT', '', `the check itself stopped: ${String(e.message ?? e).split('\n')[0]}`);
} finally {
  await browser.close();
}
const order = ['FAULT', 'LOOK', 'fine'];
found.sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level) || Number(b.where) - Number(a.where));
const busy = loadavg()[0] > availableParallelism() ? '   (this computer is busy, so what moves may look slower than it is)' : '';
console.log(`${url}   ${Math.round((Date.now() - begun) / 1000)} s${busy}\n`);
for (const f of found) console.log(`${f.level.padEnd(6)} ${f.where.padEnd(5)} ${f.what}`);
console.log(`\nFull-size pictures are in ${want.out}/. Look at every one.`);
process.exitCode = found.some((f) => f.level === 'FAULT') ? 1 : 0;
