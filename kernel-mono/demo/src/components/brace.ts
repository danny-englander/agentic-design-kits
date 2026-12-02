// The home page hero's art: a curly brace laid on its side, a block of code opened wide, drawn as
// engraved line work the way the landing site's infinity sign is (site/src/components/infinity.ts).
// The brace is two strokes, each from a hooked end along the top and up to the point in the middle,
// the right one the left one's mirror. Each is traced by bands of wavy strands, each strand the
// same wave shifted along it, so they cross into a guilloché lattice. The bands round off at both
// ends of a stroke, so the two meet in a sharp point, as a brace does. Every curve turns wider than
// the bands reach, so no strand folds back on itself. HeroArt.astro draws it at build time and
// animates it. Units are the view box's, which is fitted to the drawing.
type Pt = [number, number];

const REACH = 8; // the wide band's reach either side of a stroke

// A cubic Bézier curve from a to d, sampled.
const cubic = (a: Pt, b: Pt, c: Pt, d: Pt, n = 120): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
    ] as Pt;
  });

// The left stroke: down at its hooked end, round up onto the top, along it, and up to the point.
const MID = 200; // the point's x: the brace is mirrored about it
const left: Pt[] = [
  ...cubic([24, 150], [24, 100], [44, 80], [80, 80]),
  ...cubic([150, 80], [182, 80], [MID, 56], [MID, 8]),
];
const right: Pt[] = left.map(([x, y]) => [2 * MID - x, y]);

// A curve resampled evenly by length, so the waves keep one length all the way along.
function resample(pts: Pt[], n: number): Pt[] {
  const len = [0];
  for (let i = 1; i < pts.length; i += 1) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[len.length - 1];
  const out: Pt[] = [];
  let j = 0;
  for (let i = 0; i <= n; i += 1) {
    const u = (total * i) / n;
    while (j < len.length - 2 && len[j + 1] < u) j += 1;
    const f = (u - len[j]) / (len[j + 1] - len[j] || 1);
    out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f]);
  }
  return out;
}
const length = (pts: Pt[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

// One band along a stroke: `strands` strands, each the stroke pushed out along its normal by a
// sine wave of about `wavelength` units, each strand's wave shifted by an equal step. The reach
// rounds off toward each end. The points, their normals and the caps are worked out once; `at(s)`
// draws the band with every wave slid along the stroke by `s` units, from the hooked end toward
// the point: the stroke stays put while the lattice inside it flows. HeroArt.astro moves `s`.
function band(stroke: Pt[], strands: number, width: number, wavelength: number) {
  const total = length(stroke);
  const waves = Math.round(total / wavelength);
  const pts = resample(stroke, Math.round(total * 3));
  const last = pts.length - 1;
  const base = pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(last, i + 1)];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const f = i / last;
    const cap = Math.min(1, Math.sin(Math.PI * f) * 4) ** 0.6;
    return { x, y, nx: (by - ay) / l, ny: -(bx - ax) / l, f, reach: width * cap };
  });
  return (s = 0) => {
    const shift = s / total;
    let d = '';
    for (let k = 0; k < strands; k += 1) {
      const phase = (2 * Math.PI * k) / strands;
      d += 'M';
      base.forEach(({ x, y, nx, ny, f, reach }, i) => {
        const r = reach * Math.sin(waves * 2 * Math.PI * (f - shift) + phase);
        d += `${i ? 'L' : ''}${(x + r * nx).toFixed(1)} ${(y + r * ny).toFixed(1)}`;
      });
    }
    return d;
  };
}

/** Each stroke's two bands, drawn at a shift `s` (in units) along it: a wide band of long waves,
    and a narrow one of short waves along its middle. Both strokes run from their ends to the
    point, so with one `s` the lattice flows in from both ends and meets there. */
export const braceBands = [left, right].flatMap((s) => [band(s, 10, REACH, 22), band(s, 5, REACH / 3, 11)]);

/** Path data, at rest: what the page draws at first. */
export const bracePaths = braceBands.map((b) => b());

// The strands' bounds, with the same margin on every side.
const MARGIN = 6;
const nums = bracePaths.join(' ').match(/-?\d+(\.\d+)?/g)!.map(Number);
const xs = nums.filter((_, i) => i % 2 === 0);
const ys = nums.filter((_, i) => i % 2 === 1);
const [x0, y0] = [Math.min(...xs) - MARGIN, Math.min(...ys) - MARGIN];
const [w, h] = [Math.max(...xs) + MARGIN - x0, Math.max(...ys) + MARGIN - y0];

// The art is a pair of braces facing each other: one as drawn, point up, and its mirror, point
// down. Beside the hero's text the pair stands up, turned a quarter left, as { }. Under it, on a
// narrower screen, the two lie one above the lead and one below it, framing it: each its own
// drawing, so the text between them can be any height. Each drawing is a view box and a transform
// per brace that places the same paths.
const GAP = 44;
const flip = (top: number) => `matrix(1 0 0 -1 0 ${(2 * top + h).toFixed(1)})`; // a brace turned point down, in place
const stand = `matrix(0 -1 1 0 ${(-y0).toFixed(1)} ${(x0 + w).toFixed(1)})`; // a quarter turn left
const box = (...v: number[]) => v.map((n) => n.toFixed(1)).join(' ');

/** Stood up, { }: for beside the text. */
export const braceStanding = { viewBox: box(0, 0, 2 * h + GAP, w), braces: [stand, `${stand} ${flip(y0 + (h + GAP) / 2)}`] };
/** One brace, point up: above the lead. */
export const braceAbove = { viewBox: box(x0, y0, w, h), braces: [''] };
/** Its mirror, point down: below the lead. */
export const braceBelow = { viewBox: box(x0, y0, w, h), braces: [flip(y0)] };
/** How far each brace's hooks reach past its bar toward the lead, as a share of its width: the
    lead tucks between them by that much. The bar runs along y = 80. */
export const braceHook = (y0 + h - (80 + REACH)) / w;
