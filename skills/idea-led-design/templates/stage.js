/**
 * Runs a drawing only while it has something to do.
 *
 * It sizes the canvas, starts the loop when you wake it, and stops it as soon as
 * the thing has come to rest, is out of sight, or the tab is hidden. When the
 * visitor wants less movement, or the device can't keep up, it goes to the end at
 * once and stands still.
 *
 *   const rope = stage(canvas, {
 *     measure(size) {},   // new size, in CSS pixels: find the button, lay the thing round it
 *     arrive() {},        // seen for the first time: its first push
 *     step(seconds) {},   // one moment further; return true while it still moves
 *     settle() {},        // put everything where it ends up
 *     draw(size) {},      // draw what is; size.scale is canvas pixels per CSS pixel
 *   });
 *   for (const event of ['pointerenter', 'focus']) button.addEventListener(event, () => { push(); rope.wake(); });
 *
 * The element can be a canvas or anything else you draw into, such as an SVG.
 * Only draw() is required. arrive() is left out when nothing may move, and when the
 * still picture has already been looked at for more than a second.
 */
const LATE = 50; // milliseconds between two frames that somebody notices
const OFTEN = 6; // so many late ones in a row, and the device can't keep up
const PIXELS = 6e6; // the largest canvas
const LOOKED_AT = 1000; // milliseconds after which the still picture doesn't start over

export function stage(canvas, thing) {
  const less = matchMedia('(prefers-reduced-motion: reduce)');
  const leaving = new AbortController();
  const size = { width: 0, height: 0, scale: 1 };
  const painted = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? performance.now();
  const place = canvas.getBoundingClientRect();
  let arrived = place.top < innerHeight && place.bottom > 0 && performance.now() - painted > LOOKED_AT;
  let slow = false;
  let seen = false;
  let frame = 0;
  let last = 0;
  let late = 0;

  const still = () => slow || less.matches;
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const end = () => {
    stop();
    thing.settle?.();
    thing.draw(size);
  };
  const run = (now) => {
    const gap = Math.max(0, now - last);
    last = now;
    late = gap > LATE ? late + 1 : 0;
    if (late >= OFTEN) {
      slow = true;
      end();
      return;
    }
    const moving = thing.step?.(Math.min(gap, LATE) / 1000);
    thing.draw(size);
    frame = moving ? requestAnimationFrame(run) : 0;
  };
  const wake = () => {
    if (!size.width) return; // not measured yet; fit() wakes it
    if (still()) end();
    else if (!frame && seen && !document.hidden) {
      last = performance.now();
      late = 0;
      frame = requestAnimationFrame(run);
    }
  };
  const fit = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    size.width = width;
    size.height = height;
    size.scale = Math.min(2, devicePixelRatio || 1, Math.sqrt(PIXELS / (width * height)));
    if (canvas instanceof HTMLCanvasElement) {
      const [w, h] = [Math.round(width * size.scale), Math.round(height * size.scale)];
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
    }
    thing.measure?.(size);
    if (!still()) thing.draw(size); // a canvas is empty once it has a new size
    wake();
  };

  const sizes = new ResizeObserver(fit);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(
    (entries) => {
      const now = entries[entries.length - 1];
      seen = now.isIntersecting;
      if (!seen) {
        stop();
        return;
      }
      // it arrives when there is something to see: a good part of it, or half of the window
      if (!arrived && (now.intersectionRatio >= 0.4 || now.intersectionRect.height >= innerHeight / 2)) {
        arrived = true;
        if (!still()) thing.arrive?.();
      }
      wake();
    },
    { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.6, 0.8, 1] },
  );
  sight.observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : wake()), { signal: leaving.signal });
  less.addEventListener('change', wake, { signal: leaving.signal });
  document.fonts?.ready.then(() => !leaving.signal.aborted && fit());

  return {
    /** Something happened: let it move until it has come to rest. */
    wake,
    /** It doesn't move: the visitor wants less movement, or the device can't keep up. */
    get still() {
      return still();
    },
    /** The page is leaving it behind (frameworks that take elements out again). */
    leave() {
      stop();
      sizes.disconnect();
      sight.disconnect();
      leaving.abort();
    },
  };
}
