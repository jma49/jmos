// How a look is found on the water, as rules apart from the pond (engine.js feeds them the pointer):
// which stroke or run of taps means which look. Each gesture has to be meant, and no two may be mistaken
// for each other; gestures.test.ts tries every pair.
//
//   look        gesture                              decided   what sets it apart
//   ink         press and hold still, 1.2 s          timer     no movement past 8 px
//   glow        one tap on the light on the water    lift      a tap, at the light
//   ascii       five letters within 3 s              keys      the keyboard
//               or five taps in a row, within 3 s    lift      each a step on from the last, along a level line
//   ukiyo       stir once round                      moving    a full turn, round, back to where it began, smaller than the screen
//   qinghua     once round the rim of the screen     moving    a full turn spanning most of the screen, near its edges (else nothing)
//   dunhuang    rub or brush over a spot             moving    four passes along one line (any slant), in a thin patch, lifted or not
//   blueprint   one long straight line               lift      over 320 px, straight
//   relief      a zigzag of three peaks or more      lift      five sharp corners, travelling one way, wider than a rub
//   stars       three taps far apart, within 2.6 s   lift      each over 130 px from the others
//   monet       four taps side by side, within 2.6 s lift      all within 50 px of their middle, and 16 px or more across
//
// A rub's patch is thin (under 50 px, or under 0.3 of its length) and a stir's is not, so they can't both hold; a rim loop is a stir that
// spans the screen; a zigzag swings at least 50 px and never turns round, and its corners are sharp, so a
// wavy line is not one; a ruled line has no corner; the taps differ by how far apart.

export type Pt = [number, number];
export interface Tap {
  t: number;
  x: number;
  y: number;
}

const ext = (pts: Pt[]) => {
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0 };
};
/** The path's length. */
export const lengthOf = (pts: Pt[]) => pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
/** How far the heading has turned along the path, signed: a circle sums to a full turn. */
export function turnOf(all: Pt[]) {
  // steps under 3 px say nothing of the heading (the pond drops them as they come, too)
  const pts = all.filter((p, i) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) >= 3);
  let turn = 0;
  for (let i = 2; i < pts.length; i++) {
    let da = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) - Math.atan2(pts[i - 1][1] - pts[i - 2][1], pts[i - 1][0] - pts[i - 2][0]);
    da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    turn += da;
  }
  return turn;
}
/** A chord, if the path keeps close to the straight line between its ends. */
export function straight(pts: Pt[], len = lengthOf(pts)) {
  if (pts.length < 2) return null;
  const [ax, ay] = pts[0],
    [bx, by] = pts[pts.length - 1],
    chord = Math.hypot(bx - ax, by - ay);
  if (chord < 60 || len > chord * 1.12) return null;
  let off = 0;
  for (const [x, y] of pts) off = Math.max(off, Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / chord);
  return off < Math.max(12, chord * 0.05) ? { chord } : null;
}
/** Once round: a stir (ukiyo-e), or the rim of the screen (青花) when the loop spans it and keeps to its edges. */
export function loop(pts: Pt[], W: number, H: number, turn = turnOf(pts), len = lengthOf(pts)): 'ukiyo' | 'qinghua' | null {
  if (Math.abs(turn) <= Math.PI * 1.9 || len <= 260) return null;
  const e = ext(pts);
  // (a patch that long and thin, along its own line, is a rub on its way, whatever its turns add up to)
  const own = ext(aligned(pts));
  if (Math.min(e.w, e.h) <= 50 || own.h <= Math.max(50, own.w * THIN)) return null;
  // a loop as large as the screen is a try at the rim, and only ever that: it is the rim if it keeps
  // near the edges, and nothing if it wanders in
  if (e.w > W * 0.6 && e.h > H * 0.6) {
    const m = Math.max(110, Math.min(W, H) * 0.28),
      near = pts.filter(([x, y]) => Math.min(x, W - x, y, H - y) < m).length;
    return near >= pts.length * 0.75 ? 'qinghua' : null;
  }
  // a stir is round and comes back to where it began: not any stroke whose bends happen to add up to a turn
  const [ax, ay] = pts[0],
    [bx, by] = pts[pts.length - 1];
  if (own.h < own.w * 0.5 || Math.hypot(bx - ax, by - ay) > Math.max(e.w, e.h) * 0.45) return null;
  return 'ukiyo';
}
/**
 * The points turned about their middle so that the way they run most lies along x. A hand rubs and
 * draws on a slant as often as not, so a stroke's length and breadth are taken along its own line and
 * not along the screen's.
 */
export function aligned(pts: Pt[]): Pt[] {
  const n = pts.length;
  if (n < 2) return pts;
  let mx = 0,
    my = 0;
  for (const [x, y] of pts) {
    mx += x / n;
    my += y / n;
  }
  let sxx = 0,
    sxy = 0,
    syy = 0;
  for (const [x, y] of pts) {
    sxx += (x - mx) * (x - mx);
    sxy += (x - mx) * (y - my);
    syy += (y - my) * (y - my);
  }
  const th = 0.5 * Math.atan2(2 * sxy, sxx - syy),
    c = Math.cos(th),
    sn = Math.sin(th);
  return pts.map(([x, y]) => [(x - mx) * c + (y - my) * sn, -(x - mx) * sn + (y - my) * c]);
}
// how thin a patch is a rub's and not a stir's: its breadth under this much of its length (or under 50 px)
const THIN = 0.3;
/**
 * Rubbed: back and forth along one line (any line: a hand rubs on a slant), three reversals at least
 * (four passes), each pass 20 px or more, in a thin patch. A hand rubs wider on a large screen and wanders as it goes, so the patch may be
 * long, and as broad as its length allows. Dust is also brushed off a stroke at a time, the hand lifted
 * between them: the pond hands this the strokes of the last moment joined end to end, and the way back
 * to where the next one starts counts as a pass.
 */
export const rub = (pts: Pt[]): boolean => rubRead(pts).ok;
/** What a stroke comes to as a rub: its patch along its own line, how many times it turned back, and whether that is one. */
export function rubRead(all: Pt[]) {
  const pts = aligned(all),
    e = ext(pts),
    k = 0,
    long = e.w,
    PASS = 20;
  if (pts.length < 8) return { long, broad: e.h, turns: 0, ok: false };
  let dir = 0,
    turnAt = pts[0][k],
    far = pts[0][k],
    n = 0;
  for (const p of pts) {
    const v = p[k];
    if (dir === 0) {
      if (Math.abs(v - turnAt) >= PASS) {
        dir = Math.sign(v - turnAt);
        far = v;
      }
    } else if ((v - far) * dir > 0) far = v;
    else if ((far - v) * dir >= PASS) {
      n++;
      dir = -dir;
      turnAt = far;
      far = v;
    }
  }
  return { long, broad: e.h, turns: n, ok: n >= 3 && e.h < Math.max(50, long * THIN) && long >= 44 && long <= 720 };
}
/**
 * A zigzag, as the sign for water is cut: it travels one way, swinging across its way at least five times
 * (three peaks and the two valleys between them, or more), each turn a sharp corner.
 */
export const zigzag = (pts: Pt[]): boolean => zigzagRead(pts).ok;
/** What a stroke comes to as a zigzag: how far it travels and swings along its own line, its sharp corners, and whether that is one. */
export function zigzagRead(all: Pt[]) {
  // (along its own line: a zigzag is drawn on a slant as often as level)
  const pts = aligned(all),
    e = ext(pts),
    k = 0,
    j = 1,
    travel = e.w,
    swing = e.h,
    no = (why: string, sharp = 0) => ({ travel, swing, sharp, ok: false, why });
  if (pts.length < 12) return no('short');
  if (travel < 150 || swing < 40) return no('small');
  // it never doubles back along its way (a hand's peaks lean a little, more on a long stroke)
  const way = Math.sign(pts[pts.length - 1][k] - pts[0][k]),
    back = Math.max(24, travel * 0.1);
  let lead = pts[0][k];
  for (const p of pts) {
    if ((p[k] - lead) * way > 0) lead = p[k];
    else if ((lead - p[k]) * way > back) return no('turns back');
  }
  // where it turns across its way: the furthest point of each swing of 30 px or more
  const corners: number[] = [];
  let dir = 0,
    far = 0;
  pts.forEach((p, i) => {
    const v = p[j];
    if (dir === 0) {
      if (Math.abs(v - pts[0][j]) >= 30) {
        dir = Math.sign(v - pts[0][j]);
        far = i;
      }
    } else if ((v - pts[far][j]) * dir > 0) far = i;
    else if ((pts[far][j] - v) * dir >= 30) {
      corners.push(far);
      dir = -dir;
      far = i;
    }
  });
  // a corner is sharp if the heading turns by more than 46° within a short reach either side of it (16 px,
  // more on a large zigzag, whose corners a hand rounds)
  const span = Math.max(16, Math.min(40, swing * 0.2));
  const reach = (from: number, step: number): Pt => {
    let d = 0,
      i = from;
    while (i + step >= 0 && i + step < pts.length && d < span) {
      d += Math.hypot(pts[i + step][0] - pts[i][0], pts[i + step][1] - pts[i][1]);
      i += step;
    }
    return pts[i];
  };
  const sharp = corners.filter((c) => {
    const a = reach(c, -1),
      b = reach(c, 1),
      p = pts[c],
      u = [p[0] - a[0], p[1] - a[1]],
      w = [b[0] - p[0], b[1] - p[1]],
      turn = Math.abs(Math.atan2(u[0] * w[1] - u[1] * w[0], u[0] * w[0] + u[1] * w[1]));
    return turn > 0.8;
  });
  return sharp.length >= 5 ? { travel, swing, sharp: sharp.length, ok: true, why: '' } : no('corners', sharp.length);
}
/** A stone thrown: which way, how fast, and where it will touch the water. */
export interface Throw {
  speed: number;
  /** each place it skips, in order, with how long after the last (ms); the last is where it sinks */
  skips: { x: number; y: number; wait: number }[];
}
/**
 * A flick: a short straight stroke (70 to 320 px) let go fast (under 0.4 s, over 1000 px/s), read as a
 * flat stone thrown the way it was going from where it was let go. The faster, the more skips (two to
 * nine); each is shorter and a little later than the last; the first is at most a fifth of the pond's
 * short side, so that five fit on a phone; a stone that leaves the pond is gone. Null if the stroke is
 * no flick: a longer line is the blueprint's, a slower one a brush at the wall's dust.
 */
export function thrown(pts: Pt[], dt: number, W: number, H: number): Throw | null {
  const ln = pts.length > 2 ? straight(pts) : null;
  if (!ln || ln.chord < 70 || ln.chord > 320 || dt >= 0.4) return null;
  const speed = ln.chord / Math.max(dt, 0.02);
  if (speed <= 1000) return null;
  const [ax, ay] = pts[0],
    [bx, by] = pts[pts.length - 1],
    ux = (bx - ax) / ln.chord,
    uy = (by - ay) / ln.chord,
    n = Math.max(2, Math.min(9, Math.round(speed / 520))),
    skips: Throw['skips'] = [];
  let x = bx,
    y = by,
    hop = Math.max(50, Math.min(Math.max(60, Math.min(W, H) * 0.2), speed * 0.085)),
    wait = 90;
  for (let i = 0; i < n; i++) {
    x += ux * hop;
    y += uy * hop;
    if (x < 0 || y < 0 || x > W || y > H) break;
    skips.push({ x, y, wait });
    hop *= 0.74;
    wait = Math.max(70, wait * 1.12 + hop * 0.5);
  }
  return { speed, skips };
}
/**
 * An S: the stroke bends one way through a wide arc and then the other way through another, as the line
 * down the middle of a taiji does. In ink it calls the koi's circle. A circle, a single bend, a straight
 * line and a zigzag (which turns sharply, many times) are not one.
 */
export function sCurve(all: Pt[]): boolean {
  const len = lengthOf(all);
  if (len < 200) return false;
  // read at steps of a thirtieth of its length or so: a hand's tremor says nothing of the heading
  const gap = Math.max(6, len / 32),
    pts: Pt[] = [];
  for (const p of all) if (!pts.length || Math.hypot(p[0] - pts[pts.length - 1][0], p[1] - pts[pts.length - 1][1]) >= gap) pts.push(p);
  if (pts.length < 8) return false;
  // how far the heading has turned by each point, and how far along the stroke that point is
  const turn = [0, 0],
    far = [0, Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1])];
  let sharp = 0;
  for (let i = 2; i < pts.length; i++) {
    let da = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) - Math.atan2(pts[i - 1][1] - pts[i - 2][1], pts[i - 1][0] - pts[i - 2][0]);
    da = ((da + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    if (Math.abs(da) > 1.3) sharp++;
    turn.push(turn[i - 1] + da);
    far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  // (a corner is a zigzag's, not a curve's)
  if (sharp > 1) return false;
  let at = 0;
  for (let i = 1; i < turn.length; i++) if (Math.abs(turn[i]) > Math.abs(turn[at])) at = i;
  const way = Math.sign(turn[at]),
    first = Math.abs(turn[at]),
    second = Math.abs(turn[at] - turn[turn.length - 1]),
    where = far[at] / far[far.length - 1];
  // each bend between a little over a quarter turn and three quarters of one, the first ending near the middle
  if (first < 1.75 || first > 4.6 || second < 1.75 || second > 4.6 || where < 0.25 || where > 0.75) return false;
  // and nothing but those two: no bend the other way before the first, none back again after the second
  const before = Math.min(...turn.slice(0, at + 1).map((t) => t * way)),
    after = Math.min(...turn.slice(at).map((t) => t * way));
  return before > -0.6 && turn[turn.length - 1] * way - after < 0.6;
}
/** What a stroke means while it is still being drawn. */
export const strokeMoving = (pts: Pt[], W: number, H: number): 'dunhuang' | 'ukiyo' | 'qinghua' | null => (rub(pts) ? 'dunhuang' : loop(pts, W, H));
/** What a stroke means once the finger lifts. */
export const strokeLifted = (pts: Pt[]): 'blueprint' | 'relief' | null => {
  const ln = straight(pts);
  return ln && ln.chord > 320 ? 'blueprint' : zigzag(pts) ? 'relief' : null;
};
/** A stroke as the rules read it, in a line: for the readout shown with ?gest in the address. */
export function describe(pts: Pt[], W: number, H: number): string {
  const e = ext(pts),
    r = rubRead(pts),
    z = zigzagRead(pts),
    ln = straight(pts),
    n = (v: number) => Math.round(v);
  return [
    `${pts.length} pts, ${n(lengthOf(pts))} px, box ${n(e.w)}×${n(e.h)}, turn ${(turnOf(pts) / Math.PI).toFixed(1)}π`,
    `rub ${r.ok ? 'YES' : 'no'}: ${n(r.long)}×${n(r.broad)} along its line, ${r.turns} turns back (3 needed)`,
    `zigzag ${z.ok ? 'YES' : `no (${z.why})`}: travel ${n(z.travel)}, swing ${n(z.swing)}, ${z.sharp} sharp corners (5 needed)`,
    `line ${ln && ln.chord > 320 ? 'YES' : 'no'}${ln ? `: ${n(ln.chord)} px (320 needed)` : ''}; loop ${loop(pts, W, H) || 'no'}`
  ].join('\n');
}
/** What the taps so far mean, the newest last: three far apart (a triangle of stars), four side by side in one place (dabs of paint), or five in a row (letters, without keys). */
export function tapsLook(taps: Tap[]): 'stars' | 'monet' | 'ascii' | null {
  const now = taps.length ? taps[taps.length - 1].t : 0,
    three = taps.slice(-3),
    four = taps.slice(-4),
    five = taps.slice(-5);
  // five in a row, each a step on from the last along a level line: five letters typed with a finger, for
  // where there are no keys. The steps are closer than stars are far, and further than dabs are near.
  if (five.length === 5 && now - five[0].t <= 3) {
    const way = Math.sign(five[4].x - five[0].x),
      level = Math.max(...five.map((q) => q.y)) - Math.min(...five.map((q) => q.y));
    if (way && level <= 70 && five.every((q, i) => i === 0 || ((q.x - five[i - 1].x) * way >= 36 && (q.x - five[i - 1].x) * way <= 125))) return 'ascii';
  }
  if (three.length === 3 && now - three[0].t <= 2.6 && three.every((a, i) => three.every((b, j) => i === j || Math.hypot(a.x - b.x, a.y - b.y) > 130)))
    return 'stars';
  if (four.length === 4 && now - four[0].t <= 2.6) {
    const cx = four.reduce((s, q) => s + q.x, 0) / 4,
      cy = four.reduce((s, q) => s + q.y, 0) / 4;
    // (laid side by side, as dabs are: four presses on one spot are food thrown there, not paint)
    const span = Math.max(...four.flatMap((a) => four.map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
    if (span >= 16 && four.every((q) => Math.hypot(q.x - cx, q.y - cy) <= 50)) return 'monet';
  }
  return null;
}

/** Single-key pond shortcuts that can also appear inside typed words ("hello", "good", "fish", "morning"). */
export const SHORTCUT_KEYS = /^[iglfm]$/i;
export const KEYS_TO_TYPE = 5;
/** Seconds within which typed letters count together toward ASCII. */
export const KEYS_WITHIN = 3;
/** Seconds a standalone shortcut key waits in case another letter follows as part of a word. */
export const SHORTCUT_DELAY = 0.28;

export interface KeyInput {
  key: string;
  code?: string;
  isComposing?: boolean;
  repeat?: boolean;
  metaKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
}
export interface KeyStroke {
  ch: string;
  at: number;
}
export interface KeyState {
  keys: KeyStroke[];
  pending: KeyStroke | null;
}
export interface KeyResult {
  state: KeyState;
  /** Letters to drop onto the water as visual/audio cues. */
  emit: KeyStroke[];
  /** True when the burst reached KEYS_TO_TYPE and should open ASCII. */
  trigger: boolean;
  /** True when a standalone shortcut key was held back to wait SHORTCUT_DELAY. */
  delay: boolean;
}

export const emptyKeyState = (): KeyState => ({ keys: [], pending: null });

const SINGLE_LETTER = /^\p{L}$/u;

/**
 * Extracts a letter from a keydown event, supporting CJK IMEs where `e.key` is `'Process'` or
 * `e.isComposing` is true (mapped from `KeyA`..`KeyZ`) as well as direct Latin and Unicode letters.
 */
export function typedLetter(e: KeyInput): { ch: string; composing: boolean } | null {
  if (e.metaKey || e.ctrlKey || e.altKey) return null;
  const composing = Boolean(e.isComposing) || e.key === 'Process';
  if (composing && e.code && /^Key[A-Z]$/.test(e.code)) return { ch: e.code.slice(3).toLowerCase(), composing: true };
  if (typeof e.key === 'string' && SINGLE_LETTER.test(e.key)) return { ch: e.key, composing };
  return null;
}

/**
 * Advances the typed-letter buffer for ASCII while disambiguating standalone single-key shortcuts
 * (`i`, `l`, `g`, `f`, `m`). A shortcut key pressed while already typing a word counts as a letter
 * immediately; pressed alone, it waits `SHORTCUT_DELAY` and turns into a letter if another arrives.
 */
export function stepKey(prev: KeyState, input: KeyInput, now: number): KeyResult {
  const fresh = prev.keys.filter((q) => now - q.at < KEYS_WITHIN);
  if (input.repeat) return { state: { keys: fresh, pending: prev.pending }, emit: [], trigger: false, delay: false };
  const letter = typedLetter(input);
  if (!letter) return { state: { keys: fresh, pending: prev.pending }, emit: [], trigger: false, delay: false };

  const emit: KeyStroke[] = [];
  const next = [...fresh];
  if (prev.pending) {
    // Another letter arrived before the shortcut delay elapsed: treat both as part of a word.
    next.push(prev.pending);
    emit.push(prev.pending);
  } else if (!letter.composing && next.length === 0 && SHORTCUT_KEYS.test(letter.ch)) {
    return { state: { keys: [], pending: { ch: letter.ch, at: now } }, emit: [], trigger: false, delay: true };
  }

  const stroke: KeyStroke = { ch: letter.ch, at: now };
  next.push(stroke);
  emit.push(stroke);
  if (next.length >= KEYS_TO_TYPE) return { state: { keys: [], pending: null }, emit, trigger: true, delay: false };
  return { state: { keys: next, pending: null }, emit, trigger: false, delay: false };
}

/** Fires the pending standalone shortcut once `SHORTCUT_DELAY` has passed with no follow-up letter. */
export function flushShortcut(prev: KeyState, now: number): { state: KeyState; shortcut: string | null } {
  if (!prev.pending || now - prev.pending.at < SHORTCUT_DELAY - 0.001) return { state: prev, shortcut: null };
  return { state: { keys: prev.keys.filter((q) => now - q.at < KEYS_WITHIN), pending: null }, shortcut: prev.pending.ch.toLowerCase() };
}

/** Feeds composed text from `compositionend` (for IMEs that commit characters without KeyA..KeyZ keydowns). */
export function stepComposed(prev: KeyState, text: string, now: number): KeyResult {
  let state: KeyState = { keys: prev.keys.filter((q) => now - q.at < KEYS_WITHIN), pending: null };
  const emit: KeyStroke[] = [];
  let trigger = false;
  if (prev.pending) {
    state.keys.push(prev.pending);
    emit.push(prev.pending);
  }
  for (const ch of [...text]) {
    if (!SINGLE_LETTER.test(ch)) continue;
    const stroke: KeyStroke = { ch, at: now };
    state.keys.push(stroke);
    emit.push(stroke);
    if (state.keys.length >= KEYS_TO_TYPE) {
      state = { keys: [], pending: null };
      trigger = true;
      break;
    }
  }
  return { state, emit, trigger, delay: false };
}
