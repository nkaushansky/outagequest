// Everybody else at headquarters. They're all waiting for somebody.
// Busts sit with the collar at (0, 0). Anybody in a line has their feet at y 0.
import { INK, type XY, at, circ, path, rect, text } from "./kit";

// ---- Parts everybody's made of ---------------------------------------------------

/** Skin, its shade, and the line for a nose. */
type Tone = readonly [string, string, string];
const PALE: Tone = ["#f4d0b8", "#d9a58c", "#b06f58"], PEACH: Tone = ["#eeb48c", "#d18f6a", "#a8633f"], OLIVE: Tone = ["#dfa277", "#b97b52", "#8f5a39"];
const TAN: Tone = ["#c98a5c", "#a1683f", "#7a482a"], DARK: Tone = ["#8f5839", "#6b3d26", "#4a2616"], DEEP: Tone = ["#6f4433", "#502d22", "#341a13"];
/** Cloth and its shade. */
type Cloth = readonly [string, string];

const n = (v: number) => +v.toFixed(1);
const flat = (d: string, fill: string, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
const lines = (d: string, s = 2, sc = INK) => path(d, "none", { s, sc });
const toward = (a: XY, b: XY, k: number): XY => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] + ((b[0] - a[0]) * k) / l, a[1] + ((b[1] - a[1]) * k) / l]; };
const stroke = (d: string, w: number, c: string) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;

/** A sleeve: shoulder, elbow, wrist. It starts out along the shoulder and then
 *  turns down, so it grows out of the shirt. `bare` leaves the far end open,
 *  for an arm that turns into a hand. */
function arm(a: XY, e: XY, b: XY, w: number, fill: string, bare = false): string {
  const root: XY = [a[0] - Math.sign(a[0]) * 8, a[1] - 2], half = (p: XY, q: XY) => Math.hypot(q[0] - p[0], q[1] - p[1]) / 2;
  const s = Math.min(5, half(a, e)), r = Math.min(9, half(a, e), half(e, b)), at2 = (p: XY) => p.map(n).join();
  const run = (p: XY, q: XY) => `M${at2(p)} L${at2(toward(a, root, s))} Q${at2(a)} ${at2(toward(a, e, s))} L${at2(toward(e, a, r))} Q${at2(e)} ${at2(toward(e, b, r))} L${at2(q)}`;
  return stroke(run(root, bare ? b : toward(b, e, -2.2)), w + 5, INK) + stroke(run(toward(root, a, -2), bare ? toward(b, e, -2) : b), w, fill);
}
/** A hand, closed round something. Fingers point along `r`. */
const fist = (x: number, y: number, r: number, c: string) =>
  at(x, y, path("M-6,-5 Q0,-8.4 6,-5 Q9,0 6,5 Q0,8.4 -6,5 Q-8.4,0 -6,-5", c, { s: 2.2 }) + lines("M2,-3.2 h4.6 M2.4,0 h5 M2,3.2 h4.6", 1.3), 1, r);

type Gaze = "open" | "lid" | "low" | "glad" | "squint" | "shut" | "wide";
interface Face {
  c: Tone; w?: number; jaw?: number;
  /** How far round the face has turned. 0 is at us. */
  dx?: number;
  /** Behind the head, and on it. */
  back?: string; hair: string;
  eyes?: Gaze; look?: XY;
  /** Glasses. The lens is the eye, same as Mel's. */
  specs?: boolean;
  brow: string; brows?: string;
  nose?: "big" | "small";
  /** What the mouth does shut. "": it comes with the moustache. */
  mouth: string;
  /** Teeth. */
  grin?: boolean;
  /** Talking, but not enjoying it. */
  glum?: boolean;
  /** Over everything: beards, sunglasses, opinions. */
  over?: string;
  noEar?: boolean;
  /** Going to be drawn backwards, so the shade has to start on the other side. */
  mir?: boolean;
  talk?: boolean; blink?: boolean;
}

const gaze = (kind: Gaze, x: number, y: number, c: Tone, look: XY): string =>
  kind === "shut" ? lines(`M${x - 5},${y} h10`, 2.6)
  : kind === "glad" ? lines(`M${x - 5},${y + 2} q5,-7 10,0`, 2.6)
  : kind === "squint" ? lines(`M${x - 5},${y - 1.6} q5,2.4 10,.6 M${x - 4},${y + 2.4} q4,-2 8,-.4`, 2.2)
  : circ(x, y, kind === "wide" ? 6.2 : 5.4, "#fff6ea", { s: 2 }) + `<circle cx="${n(x + look[0])}" cy="${n(y + look[1])}" r="2.3" fill="${INK}"/>` +
    (kind === "low" ? `<path d="M${n(x - 6)},${n(y + 1.6)} a6,7.4 0 0 1 12,0z" fill="${c[0]}" stroke="${INK}" stroke-width="1.8"/>` : kind === "lid" ? `<path d="M${n(x - 6)},${n(y - 1)} a6,5 0 0 1 12,0z" fill="${c[0]}" stroke="${INK}" stroke-width="1.8"/>` : "");

/** A head, chin just above (0, -7), looking right by `dx`. Same bones as Brayden. */
function head(f: Face): string {
  const { c, w = 20, jaw = 11, dx = 0 } = f, look = f.look ?? [1.4, 0.6], eyes = f.blink ? "shut" : (f.eyes ?? "open"), a = -8 + dx, b = w / 2 + dx - (dx ? 0.6 : 0);
  let t = (f.back ?? "") + path(`M-${w},-44 Q-${w},-64 0,-64 Q${w},-64 ${w},-44 Q${w + 1},-24 ${jaw},-13 Q0,-4 -${jaw},-13 Q-${w + 1},-24 -${w},-44`, c[0], { s: 2.8 });
  t += `<g transform="scale(${((f.mir ? -1 : 1) * w) / 20},1)">` + flat("M11,-62 Q21,-56 19,-42 Q20,-24 10,-13 Q5,-9 2,-8 Q15,-26 11,-62", c[1], 0.5) + "</g>";
  if (!f.noEar) t += circ(-w - 1 + dx * 0.4, -39, 4.4, f.mir ? c[1] : c[0], { s: 2.2, ry: 6 }) + (dx < 4 ? circ(w + 1, -39, 4.2, f.mir ? c[0] : c[1], { s: 2.2, ry: 5.8 }) : "");
  t += f.hair;
  if (f.specs) t += circ(a, -40.5, 8, "#fff6ea", { s: 2.4 }) + circ(b, -40.5, 8, "#fff6ea", { s: 2.4 }) + lines(`M${a + 7.4},-41.6 q1.6,-1.4 3.2,0 M${a - 8},-42 L${-w + 1},-43`, 2.2) +
    (eyes === "open" || eyes === "wide" || eyes === "lid" ? [a, b].map((x) => `<circle cx="${x + look[0] + 0.8}" cy="${-40.5 + look[1]}" r="2.6" fill="${INK}"/>`).join("") : gaze(eyes, a, -40.5, c, look) + gaze(eyes, b, -40.5, c, look));
  else t += gaze(eyes, a, -41, c, look) + gaze(eyes, b, -41, c, look);
  const brows = lines(f.brows ?? "M-15,-51 q7,-4 13,-1 M4,-52 q7,-3 13,1", 3, f.brow);
  t += (dx ? `<g transform="translate(${dx - 1.6},0) scale(.88,1)">${brows}</g>` : brows) + at(dx, 0, lines(f.nose === "big" ? "M2,-40 q8,10 0,12 q-3,.6 -5,-1" : f.nose === "small" ? "M2,-35 q4,4 -.6,5.4" : "M1,-38 q5,7 -1,9", 2, c[2]) +
    (!f.mouth ? "" : f.talk && f.glum ? path("M-6,-14.6 Q-3,-22 3,-21.4 Q10,-21 10,-13.6 Q2,-16.4 -6,-14.6", "#5a1a22", { s: 2.2 }) : f.talk ? path("M-6,-22 Q2,-24 10,-22.6 Q10,-12.6 2,-12.6 Q-5,-13 -6,-22", "#5a1a22", { s: 2.2 }) + flat("M-4,-21.2 Q2,-22.8 8.4,-21.6 L8,-19 Q2,-18.6 -3.4,-18.8Z", "#fff") : f.grin ? path("M-8,-22.4 Q2,-19 12,-23 Q10,-12.4 2,-12.4 Q-6,-12.8 -8,-22.4", "#fff", { s: 2.2 }) : lines(f.mouth, 2.4)));
  return t + (f.over ?? "");
}
const MOUTH = { smile: "M-7,-21 Q2,-13.5 11,-21.5", hm: "M-5,-18 q4,-3 7,-1 t6,-1" };

const neck = (c: Tone) => path("M-8.4,-16 V4 Q0,13 8.4,4 V-16", c[1], { s: 2.2 });

/** Full height. Everything from the waist up is drawn from the collar, like a bust. */
interface Who {
  /** Floor to belt, belt to collar, and half the width. Three numbers is a build. */
  leg: number; body: number; w: number;
  c: Tone; top: Cloth; pants: Cloth; shoe: Cloth;
  /** How far down a skirt comes. The legs are `pants`. */
  skirt?: [number, Cloth];
  /** On the shirt, under the head. Then the head. Then arms, and what's in them. */
  front: string; head: string; arms: string;
  /** Behind all of it. */
  back?: string;
  /** Round one ankle. */
  ankle?: string;
  lean?: number; mir?: boolean;
}

/** Same size as Mel is on the floor, so the lines are as thick as his. */
const K = 0.92;
/** How far apart people stand when they're being good about it. */
export const LINE_PITCH = 40;

/** Where it is, how high, and its tilt. */
type Foot = [number, number, number];

function person(p: Who, step = 0): string {
  // A shuffle isn't a walk. One foot goes, the other one hears about it.
  const ne: Foot = step === 1 ? [-3, 2.4, -7] : step === 2 ? [-14, 0, 9] : [-10, 0, 0], fa: Foot = step === 1 ? [5, 0, 8] : step === 2 ? [17, 2.4, -7] : [11, 0, 0];
  const dip = step ? 1.8 : 0, top = -p.leg + dip, wide = p.skirt ? 5.6 : Math.min(11, p.w * 0.42);
  const leg = (hip: number, f: Foot, far: boolean) => {
    const k = far ? 1 : 0;
    return at(f[0], n(-f[1]), path("M-9,1 Q-11,-7 -8,-11 L6,-11 Q7,-6 13,-4.6 Q18,-3 17,1Z", p.shoe[k], { s: 2.4 }) + lines("M-8,-1.4 H16", 1.6), 1, f[2]) +
      path(`M${hip - wide},${top} L${f[0] - wide * 0.86},${n(-8 - f[1])} Q${f[0]},${n(-5 - f[1])} ${f[0] + wide * 0.86},${n(-8.6 - f[1])} L${hip + wide},${top}Z`, p.pants[k], { s: 2.6 }) + (p.ankle && !far ? at(f[0], n(-15 - f[1]), p.ankle) : "");
  };
  let t = "";
  if (!p.skirt) t += path(`M-${p.w * 0.72},${top - 8} V${top + 10} Q0,${top + 18} ${p.w * 0.72},${top + 10} V${top - 8}Z`, p.pants[1], { s: 2.6 });
  t += leg(p.w * 0.36, fa, true) + leg(-p.w * 0.36, ne, false);
  if (p.skirt) {
    const [h, [a, b]] = p.skirt, m = p.mir ? -1 : 1;
    t += at(0, top, path(`M-${p.w * 0.76},-6 L-${p.w * 0.92},${h} Q0,${h + 6} ${p.w * 0.92},${h} L${p.w * 0.76},-6Z`, a, { s: 2.6 }) + flat(`M${m * 4},-5 Q${m * 14},${h / 2} ${m * 8},${h + 2} L${m * (p.w * 0.92 - 1.4)},${h - 1} L${m * (p.w * 0.76 - 1)},-5Z`, b));
  }
  const { w, body: h } = p, m = p.mir ? -1 : 1;
  return t + at(0, n(top - h), (p.back ?? "") + path(`M-15,3 Q-${w + 1},7 -${w - 1},${h} Q0,${h + 7} ${w - 1},${h} Q${w + 1},7 15,3 Q0,-3 -15,3`, p.top[0], { s: 2.6 }) +
    flat(`M${m * 9},2 Q${m * (w - 0.6)},7 ${m * (w - 2.2)},${h - 0.8} Q${m * w * 0.6},${h + 2.6} ${m * 6},${h + 2.6} Q${m * 15},${h * 0.55} ${m * 9},2`, p.top[1]) + p.front + p.head + p.arms, 1, p.lean ?? 0);
}
/** Put somebody in a line at x, the right size. `mir`: facing left. */
const stand = (x: number, p: Who, step = 0) => `<g transform="translate(${n(x)},0) scale(${p.mir ? -K : K},${K})">${person(p, step)}</g>`;

/** One shadow between them. They've been standing close for a while. */
const shadows = (xs: number[]) => `<g opacity=".4">${xs.map((x) => circ(n(x), 1, 29, INK, { ry: 6, s: 0 })).join("")}</g>`;

/** Everybody's got one of these. None of them beep. The strap runs to (x, y). */
const badge = (x = 4, y = 30, c = "#5fb3e8") =>
  stroke(`M-10,2 L${x},${y} L11,2`, 4.6, INK) + stroke(`M-10,2 L${x},${y} L11,2`, 2.2, c) + at(x, y, rect(-6.5, -1, 13, 15.5, "#fff6e6", { s: 1.8, x: 'rx="1.6"' }) + rect(-3.8, 2, 7.6, 6, "#7fc4d8", { s: 0 }) + lines("M-3.4,11 h6.8", 1.5));
const collar = (a = "#fff", b = "#d7deee") => path("M-9,-4 L0,8 L-8,14 L-14,2Z", a, { s: 1.9 }) + path("M9,-4 L0,8 L8,14 L14,2Z", b, { s: 1.9 });
/** Jacket lapels over whatever's in the V. */
const lapels = (a: string, b: string, v: string, w = 12) => path(`M-${w},-3 L0,35 L${w},-3 Q0,9 -${w},-3`, v, { s: 2 }) + path(`M${w},-5 L0,36 L10,25 L18,23 L15,18 L21,13 Q20,1 ${w},-5Z`, b, { s: 2 }) + path(`M-${w},-5 L.6,36 L-10,25 L-18,23 L-15,18 L-21,13 Q-20,1 -${w},-5Z`, a, { s: 2 }) + lines("M0,36 V55", 2);
const tie = (c: string, d: string, y = 8) => path(`M-2.6,${y + 6} L3.6,${y + 6} L7,38 L.6,46 L-6,38Z`, c, { s: 1.9 }) + path(`M-3.8,${y - 1} Q.6,${y - 3} 5,${y - 1} L3.2,${y + 7} H-2Z`, d, { s: 1.9 });
/** Cardboard. Used as a lampshade, a visor and a shield, in that order. */
const folder = (x: number, y: number, r: number, c = "#e8c27a", d = "#c99a4e") => at(x, y, path("M-15,-19 h11 l3,4 h16 v34 h-30z", d, { s: 2.2 }) + path("M-12,-13 H13 V17 H-12Z", "#fff6e6", { s: 1.4 }) + path("M-15,-10 H15 V19 H-15Z", c, { s: 2.2 }), 1, r);
/** Sunglasses, indoors. (x, y) is the bridge. */
const shades = (x: number, y: number, r = 0) => at(x, y, path("M-18,-5 H18 L17,2 Q15,8 8.4,8 Q3,8 1.6,0 H-1.6 Q-3,8 -8.4,8 Q-15,8 -17,2Z", "#1d1530", { s: 2 }) + flat("M-14,-3 h5 l-4,8 q-3,-2 -3,-5z M4,-3 h5 l-4,8 q-2,-2 -2.4,-5z", "#8d82a8", 0.8), 1, r);

// ---- Loretta. Front desk. Thirty-one years. ----------------------------------------

export function loretta(o: { talk?: boolean; blink?: boolean; up?: boolean; done?: boolean } = {}): string {
  const C = DARK, silver = "#d9d6e4", dim = "#aaa5c0", wool = "#dba233", woolDk = "#a97322", navy = "#2f3f74";
  let t = path("M-42,44 Q-43,3 -15,-7 L15,-7 Q43,3 42,44Z", wool, { s: 2.6 }) + flat("M22,-3 Q41,5 40.6,42.6 H27 Q33,16 22,-3Z", woolDk);
  t += lines("M-31,44 Q-32,30 -28,22 M31,44 Q32,30 28,22", 2.2);
  t += path("M-14,-9 L14,-9 L21,8 L16,44 H-16 L-21,8Z", navy, { s: 2.2 }) + lines("M0,8 V44", 1.6, "#1d2850") + circ(-3, 22, 1.2, "#8d9bd0", { s: 0 }) + circ(-3, 35, 1.2, "#8d9bd0", { s: 0 });
  // The cardigan's own edge, buttoned to nothing.
  t += path("M-14,-9 L-21,8 L-16,44 H-21.6 L-27,9 L-19,-6Z", "#f0bd52", { s: 2 }) + path("M14,-9 L21,8 L16,44 H21.6 L27,9 L19,-6Z", "#c48a28", { s: 2 });
  t += [14, 25, 36].map((y) => circ(-23 + (y - 14) * 0.16, y, 1.7, "#7a4636", { s: 1 })).join("");
  t += path("M-8,-17 V-2 Q0,8 8,-2 V-17", C[1], { s: 2.2 }) + path("M-9,-12 L0,4 L-9,12 L-17,-5Z", "#42549a", { s: 2 }) + path("M9,-12 L0,4 L9,12 L17,-5Z", "#24315c", { s: 2 });
  // The badge. Brass. It's never once needed to beep.
  t += at(9.6, 23, path("M0,-9.4 L3.4,-6.8 L7.6,-7.2 L7.2,1 Q6,7 0,9.6 Q-6,7 -7.2,1 L-7.6,-7.2 L-3.4,-6.8Z", "#ffc94f", { s: 2 }) + flat("M1,-8 L3.2,-5.6 L6.4,-6 L6,1 Q5,5.6 1,8Z", "#c98a2a") + circ(0, -0.6, 2.6, "#fff0c0", { s: 1.2 }));
  const crop = "M-19,-40 q-5,-4 -2.6,-9 q-3.4,-5 .6,-9 q0,-7 6.4,-8 q2.6,-5.6 8.6,-4 q5.6,-4.4 11,-.6 q6.6,-1 8.6,4.8 q6.2,1.6 6,8 q4,4.4 .4,9 q2.2,5.6 -3,8.8 Q17,-51 11,-55 Q0,-58.6 -11,-55 Q-17,-51 -19,-40";
  // The chain goes all the way round. So does the story about the chain.
  const chain = (c: string, y: number) => lines(`M-18,-33 Q-25,-20 -20,${-9 - y} Q-17,${-4 - y} -14,${2 - y} M18,-33 Q25,-20 20,${-9 - y} Q17,${-4 - y} 14,${2 - y}`, c === INK ? 3.6 : 1.5, c);
  const lens = (x: number) => path(`M${x - 7},-32.6 h14 q-.2,8.8 -7,8.8 q-6.8,0 -7,-8.8z`, "#e4f4f6", { s: 2, x: 'fill-opacity=".4"' }) + lines(`M${x - 3.4},-30 l-1.6,3`, 1.4, "#fff");
  t += at(0, o.up ? -1.4 : 2.6, head({ c: C, w: 18, jaw: 10, eyes: o.up ? "lid" : "low", look: o.up ? [0.4, 1] : [-1.4, 3.2], blink: o.blink, talk: o.talk, brow: dim, nose: "small", mouth: "M-5,-17.6 Q3,-16 9,-19.6",
    hair: path(crop, silver, { s: 2.6 }) + lines("M-15,-57 q2,-5 7,-5 M-2,-66 q5,-3 9,.6 M11,-60 q5,1 5,6", 2.2, dim),
    brows: o.up ? "M-15,-50.6 q6,-4 12,-1.4 M4,-53 q6,-5 12,-.6" : "M-14,-47.6 q6,-2.6 11,.2 M4,-47.4 q6,-2.8 11,.2",
    over: lines("M-13,-21 q-2,3 -.4,5 M15,-22 q1.6,3 .2,5", 1.5, C[2]) + chain(INK, o.up ? -1.4 : 2.6) + chain("#ffc94f", o.up ? -1.4 : 2.6) + lens(-8.6) + lens(9.8) + lines("M-1.6,-31.4 q2.2,-2 4.4,0", 2) + circ(-19.4, -30, 2.4, "#ffc94f", { s: 1.3 }) + circ(19.4, -30, 2.4, "#c98a2a", { s: 1.3 }) }), 1, o.up ? 0 : -3);
  // Seven across.
  const pen = (x: number, y: number, r: number) => o.done ? "" : at(x, y, path("M-1.8,-17 H1.8 V11 L0,15 L-1.8,11Z", "#b3202c", { s: 1.6 }) + lines("M2.6,-14 v8", 1.6, "#ffc94f"), 1, r);
  t += o.up ? pen(-19, 24, 6) + fist(-18, 35, -22, C[0]) : pen(-10, 30, 42) + fist(-17, 36.6, 8, C[0]);
  return t + path("M-41.6,27 Q-44,44 -35,44 L-23,42.6 L-24,30.6 L-33,30", wool, { s: 2.4 });
}

// ---- Noreen. The help desk. All of it. ---------------------------------------------

export function noreen(o: { talk?: boolean; blink?: boolean; phone?: boolean; up?: boolean; turn?: boolean; oneCoat?: boolean } = {}): string {
  const C = PALE, hair = "#8f7a6c", hairDk = "#6b584e", moss = "#6f8f62", mossDk = "#4c6a48", plum = "#86538a", plumDk = "#5f3868", scarf = "#ee8a5f", scarfDk = "#c75f3c", glove = "#7f8bb0", m = !!o.turn;
  const r = o.up ? 5 : 0, out = !o.oneCoat;
  // She's drawn facing left. Lit from the same side either way round.
  const shade = (d: string, e: string, c: string) => flat(m ? e : d, c);
  let t = "";
  if (out) t += path(`M2,-6 Q4,${-20 - r} 24,${-18 - r} Q42,${-13 - r} 38,6Z`, mossDk, { s: 2.6 });
  // Coat one.
  t += path(`M-39,44 Q-41,${5 - r} -15,${-6 - r} L17,${-6 - r} Q43,${4 - r} 41,44Z`, plum, { s: 2.6 }) + shade(`M24,${-2 - r} Q41,6 39.6,42.6 H26 Q33,16 24,${-2 - r}Z`, `M-24,${-1 - r} Q-39,6 -37.6,42.6 H-26 Q-32,16 -24,${-1 - r}Z`, plumDk);
  t += lines("M-8,8 Q-12,24 -12,44", 2.2) + [17, 28].map((y) => circ(-5, y, 2.8, "#f0c987", { s: 1.6 })).join("");
  if (!out) t += path(`M4,${2 - r} L24,${-5 - r} L27,9 L10,18Z`, plumDk, { s: 2 });
  // Coat two, over it, with the toggles, which she can do up in gloves.
  if (out) {
    t += path(`M-18,${-4 - r} Q-47,${3 - r} -46,44 H-25 Q-26,18 -18,${-4 - r}Z`, moss, { s: 2.6 }) + path(`M12,${-6 - r} Q52,${-2 - r} 49,44 H5 Q12,20 12,${-6 - r}Z`, moss, { s: 2.6 }) + shade(`M32,${1 - r} Q49,6 47.6,42.6 H34 Q41,18 32,${1 - r}Z`, `M-31,${1 - r} Q-45.6,8 -44.6,42.6 H-36 Q-38,18 -31,${1 - r}Z`, mossDk);
    t += lines("M14,24 h12", 4.4) + lines("M14,24 h12", 2, "#f3dfb8") + at(12, 24, path("M-6,-2.6 h12 q2,2.6 0,5.2 h-12 q-2,-2.6 0,-5.2", "#f3dfb8", { s: 1.7 }), 1, -10);
  }
  // The scarf. She'll say it's decorative.
  let s = lines("M-34,29 l-1,4.4 M-29,30.4 l-.8,4 M-24,31.6 l-.6,4 M-19.6,32.6 l-.4,4", 2, scarf) + path("M-22,0 L-36,27 L-19,32 L-7,6Z", scarfDk, { s: 2.2 }) + lines("M-29.4,17.6 l14.6,5.2", 4, "#fff1d8") +
    path("M-17,-15 Q0,-4 20,-15 Q30,-5 24,6 Q2,17 -21,6 Q-27,-5 -17,-15", scarf, { s: 2.4 }) + lines("M-9,-10 q-3,9 -1,19 M10,-10 q4,9 2,18.6", 4, "#fff1d8") + lines("M-22,-3 Q0,9 26,-3", 1.8);
  const eyes: Gaze = o.up ? "wide" : "open", look: XY = o.up ? [-0.6, 0.2] : [-1.4, 2], pencil = at(22, -70, path("M-20,-2 H15 V3 H-20Z", "#ffc94f", { s: 1.8 }) + path("M15,-2 L21,.5 L15,3Z", "#f4d9b0", { s: 1.6 }) + path("M-20,-2 h-4 v5 h4z", "#ff8fa3", { s: 1.6 }), 1, -52);
  const a = -12, b = 6, y = -40.5, lens = o.up ? 9.2 : 8.6;
  let h = pencil + circ(21, -69, 10.6, hair, { s: 2.6, ry: 9.6 }) + lines("M14,-71 q6,-6 13,0 M17,-65 q5,3 9,-1", 2, hairDk);
  h += path("M-18,-44 Q-19,-64 1,-64 Q20,-64 20,-44 Q20,-26 12,-14 Q1,-4 -9,-12 Q-19,-22 -18,-44", C[0], { s: 2.8 }) + (m ? flat("M-15,-58 Q-19,-40 -15,-25 Q-11,-13 -2,-9 Q-12,-30 -15,-58", C[1], 0.5) : flat("M14,-60 Q20,-54 18.6,-43 Q19,-27 11,-15 Q6,-9 1,-8.6 Q15,-26 14,-60", C[1], 0.5));
  h += path("M-19,-49 Q-21,-73 3,-73 Q28,-72 25,-44 Q24,-32 17,-28 Q18,-44 11,-53 Q-2,-52 -9,-59 Q-13,-55 -19,-49", hair, { s: 2.6 }) + lines("M-9,-64 Q8,-64 16,-50 M-2,-69 Q14,-69 20,-56", 2, hairDk) + lines("M-17,-50 q-5,4 -4,10", 1.8, hairDk);
  h += circ(17, -38, 4.4, C[0], { s: 2.2, ry: 6 });
  // It's cold in here. She won't report it.
  h += circ(-8, -29, 4, "#f0705f", { s: 0, ry: 3, x: 'opacity=".55"' }) + circ(8, -27, 4.4, "#f0705f", { s: 0, ry: 2.6, x: 'opacity=".3"' });
  h += circ(a, y, lens, "#fff6ea", { s: 2.6 }) + circ(b, y, lens, "#fff6ea", { s: 2.6 }) + lines(`M${a + lens},${y - 1} h${b - a - 2 * lens + 0.6} M${b + lens},${y - 1} L16,-42`, 2.4);
  h += o.blink ? lines(`M${a - 5},${y} h10 M${b - 5},${y} h10`, 2.4) : [a, b].map((x) => `<circle cx="${x - 1 + look[0]}" cy="${y + look[1]}" r="${eyes === "wide" ? 2.4 : 2.9}" fill="${INK}"/><circle cx="${x - 0.2 + look[0]}" cy="${y - 1 + look[1]}" r="1" fill="#fff"/>`).join("");
  h += lines(o.up ? "M-19,-56 q5,-4.6 10,-2.6 M2,-58 q6,-3.4 10,1" : "M-19,-50.6 q4,-4.6 9,-5 M3,-55 q6,0 10,4.4", 2.8, hairDk) + lines("M-6,-37 q-6,7 0,8.6", 2, C[2]);
  h += o.talk ? path("M-12,-21 Q-5,-23.6 2,-21.4 Q1,-13 -5,-13 Q-11,-13.4 -12,-21", "#5a1a22", { s: 2.2 }) + flat("M-10.4,-20.6 Q-5,-22.2 .4,-20.6 L0,-18.4 H-9.8Z", "#fff") : o.up ? circ(-4, -18, 2.8, "#5a1a22", { s: 2, ry: 2.4 }) : lines("M-11,-18 q3.6,-3 6.6,-.6 t6.6,-.8", 2.3);
  t += at(0, -r * 0.6, s) + at(0, -r, h);
  // Fingerless gloves. The fingers are for typing. The gloves are for Facilities.
  const hand = (x: number, yy: number, rr: number) => at(x, yy, path("M3,-6 h6 q3,0 3,2 q2,.6 1.4,2.4 q1.6,1.4 0,3 q.4,2.4 -2,2.6 q-.4,2 -3,2 h-5.4z", C[0], { s: 2 }) + lines("M7,-2.2 h5.6 M7,1.2 h5.6", 1.2) + path("M-6,-6.4 Q0,-8.4 5,-6.4 V6.4 Q0,8.4 -6,6.4 Q-8,0 -6,-6.4", glove, { s: 2 }) + lines("M2.4,-6.6 v13.2", 1.4, "#5f6a94"), 1, rr);
  const S = out ? moss : plum;
  if (o.phone) {
    const cord = "M8,-13 q-9,5 -1,8 q9,1 2,6 q-8,3 0,7 q9,1 3,6 q-6,4 2,7 q9,1 6,6 q-2,6 6,6 q7,-3 9,2 q2,5 8,5 V43";
    t += hand(-13, 36, 184) + at(0, -r, at(17, -33, path("M-5,-17 q-1,-5 4,-5 h5 q5,0 5,5 V15 q0,5 -5,5 h-5 q-5,0 -4,-5 l2,-5 V-12Z", "#ecdcb6", { s: 2.4 }) + path("M-6,-18 h5 v9 h-5 q-2,-4 0,-9 M-6,16 h5 v-9 h-5 q-2,4 0,9", "#c9b288", { s: 2 }), 1, 16) + hand(23, -25, 190)) +
      path(`M48.6,30 Q50,44 38,43.4 Q29,42 27,30 L17.6,${-13 - r} Q23,${-19 - r} 31.6,${-17 - r} L44,12 Q48.6,22 48.6,30Z`, S, { s: 2.6 }) + lines(cord, 4.6) + lines(cord, 2, "#f3dfb8");
  } else t += hand(-14, 34, 180) + hand(-7, 36, 176) + path(`M${out ? 48.8 : 40.6},21 Q${out ? "51,44 40,44" : "43,44 33,44"} H1 V29 H27 Q32,27 32.6,17`, S, { s: 2.4 });
  return m ? `<g transform="scale(-1,1)">${t}</g>` : t;
}

// ---- Dennis. Accounts. He's fine, actually. ----------------------------------------

export function dennis(o: { talk?: boolean; blink?: boolean } = {}): string {
  const C: Tone = ["#e9a981", "#bf7c5c", "#9a5a40"], brow = "#5a3320";
  let t = rect(-26, -74, 52, 88, "#0e0719", { s: 0 });
  t += at(0, 6, path("M-30,-44 Q-28,-70 0,-70 Q28,-70 30,-44 Q30,-18 14,-5 Q0,4 -14,-5 Q-30,-18 -30,-44", C[0], { s: 2.8 }) + flat("M10,-69 Q30,-60 28,-40 Q28,-18 12,-4 Q6,0 0,0 Q18,-26 10,-69", C[1], 0.6) +
    path("M-32,-44 Q-34,-80 0,-80 Q34,-80 32,-44 Q24,-62 12,-62 Q4,-70 -6,-61 Q-22,-62 -32,-44", brow, { s: 2.6 }));
  t += flat("M-17,-72 h6 v84 h-6z M11,-72 h6 v84 h-6z", "#1a0d2e", 0.28);
  t += o.blink ? lines("M-17,-34 h12 M5,-34 h12", 2.8) : [-9.6, 9.6].map((x) => circ(x, -34, 6.6, "#fff6ea", { s: 2.2 }) + `<circle cx="${x * 0.94 + 0.6}" cy="-33" r="3.1" fill="${INK}"/><circle cx="${x * 0.94 + 1.8}" cy="-34.4" r="1.1" fill="#fff"/>`).join("");
  t += lines(o.talk ? "M-18,-50 q8,-6 13,-2 M5,-52 q7,-4 13,2" : "M-18,-45 q7,-4 13,-1 M5,-46 q7,-3 13,1", 3.6, brow) + path("M-3,-31 q-6,11 1,14 q5,1.6 7,-2 q1,-4 -2,-9", C[0], { s: 2 });
  t += o.talk ? path("M-10,-9 Q0,-12 11,-9.6 Q10,2 1,2 Q-9,2 -10,-9", "#5a1a22", { s: 2.2 }) + flat("M-8,-8.4 Q0,-10.6 9,-8.8 L8.6,-6 H-7.6Z", "#fff") : lines("M-13,-10 Q0,0 13,-11 M-15,-11.6 q1.6,-.4 2.6,1.8", 2.6);
  // Doors. They nearly made it.
  const door = (x: number, c: string, d: string, e: string) => rect(x, -74, 28, 88, c, { s: 2.8 }) + flat(x < 0 ? "M-40,-72 h5 v84 h-5z" : "M30,-72 h5 v84 h-5z", d) + rect(x < 0 ? -22 : 16, -74, 6, 88, e, { s: 2.2 });
  t += door(-44, "#b7c0d6", "#d5dcec", "#5b5577") + door(16, "#97a2c2", "#8590b3", "#443e63");
  // Holding it. Not necessarily open.
  t += [0, 1, 2, 3].map((i) => path(`M14,${-25 + i * 8.8} H${[30, 33, 32, 28][i]} q6,0 6,4.2 q0,4.2 -6,4.2 H14Z`, i > 1 ? "#dc9a72" : C[0], { s: 2.2 }) + path(`M${[31, 34, 33, 29][i]},${-23.4 + i * 8.8} q3.4,0 3.4,2.6 q0,2.6 -3.4,2.6 h-3 v-5.2z`, "#ffdcc4", { s: 1.2 })).join("");
  return t + rect(-44, -74, 88, 88, "none", { s: 2.8 });
}

// ---- The second in line. The first is a coat rack. ----------------------------------

const TASH = "#5d4334";
const secondHead = (o: { talk?: boolean; blink?: boolean; dx?: number }) => {
  const dx = o.dx ?? 0, top = "M-21.6,-51 Q-18,-71 9,-66.4";
  return head({ c: OLIVE, w: 20, jaw: 13, dx, eyes: "lid", look: [1.8, 0.8], blink: o.blink, brow: TASH, brows: "M-16,-47.6 q7,-4 13,.6 M4,-47 q6,-4.6 13,-.4", nose: "big", mouth: "",
    // Three hairs. Each of them has been briefed.
    hair: path("M-19,-35 Q-26,-40 -24,-50 Q-23,-56 -19,-57 Q-17,-48 -19,-35", TASH, { s: 2.4 }) + path("M19,-38 Q25,-41 24,-50 Q23,-56 19,-57 Q18,-48 19,-38", TASH, { s: 2.4 }) + lines("M-20,-50 Q-12,-63 14,-62 M-19.6,-48 Q-9,-57 13,-57.4", 2.1, TASH) + lines(top, 5.6) + lines(top, 2.8, TASH),
    over: at(dx, 0, (o.talk ? path("M-5,-17 h14 q-1,7 -7,7 q-6,0 -7,-7z", "#5a1a22", { s: 2.2 }) : "") + at(0, o.talk ? -2 : 0, path("M-13,-17 Q-11,-28 1,-27 Q4,-28 7,-27 Q17,-27 18,-16.6 Q10,-13 2.6,-17 Q-5,-13 -13,-17", TASH, { s: 2.3 }) + lines("M-7,-21 l-2,4 M0,-23 l-1,4 M8,-23 l1,4 M13,-20 l1.6,3", 1.3, "#8a6a55"))) });
};
/** It's egg salad. It's always egg salad. */
const lunch = (x: number, y: number) => at(x, y, path("M-12,-8 L-13,24 H13 L12,-8Z", "#c99a62", { s: 2.4 }) + flat("M3,-7 L5,23 H12 L11,-7Z", "#a0764a") + lines("M-6,0 l2,9 l-3,9 M-11,22 l4,-5", 1.5, "#a0764a") + path("M-13,-14 H13 V-6 H-13Z", "#dfb47e", { s: 2.2 }));

export function second(o: { talk?: boolean; blink?: boolean } = {}): string {
  let t = path("M-46,44 Q-48,0 -16,-8 L16,-8 Q48,0 46,44Z", "#f6e7b4", { s: 2.6 }) + flat("M24,-4 Q46,4 44.6,42.6 H28 Q35,16 24,-4Z", "#d6bd82");
  t += path("M-9,-17 h18 v12 q-9,9 -18,0z", OLIVE[1], { s: 2.2 }) + path("M-4.6,3 L5.4,3 L10,44 H-9Z", "#a3453f", { s: 2 }) + lines("M-6,18 l13,7 M-7,28 l15,8 M-5,8 l10,6", 2.6, "#f0a860") + path("M-5.4,-5 Q.4,-8 6,-5 L4,5 H-3.4Z", "#8a3530", { s: 2 });
  t += path("M-9,-15 L0,-3 L-11,9 L-19,-7Z", "#fff6d8", { s: 2.2 }) + path("M9,-15 L0,-3 L11,9 L19,-7Z", "#e6d097", { s: 2.2 });
  t += secondHead(o) + lines("M-29,30 Q-27,22 -30,15 M29,30 Q27,22 30,15", 2.2) + path("M-13,14 H13 L14,44 H-14Z", "#c99a62", { s: 2.4 }) + flat("M4,15 L5.6,42.8 H12.8 L12,15Z", "#a0764a") + lines("M-6,22 l2,9 l-3,9", 1.5, "#a0764a") + path("M-14,7 H14 V16 H-14Z", "#dfb47e", { s: 2.2 });
  // Both hands. It's that kind of morning.
  const hold = (k: number, c: string, cloth: string) => `<g transform="scale(${k},1)">` + fist(15, 25, 196, c) + path("M28,44 L18,30.6 L25,21.6 L43,44", c, { s: 2.4 }) + path("M30,32 L46.2,28.6 L46,44 H40Z", cloth, { s: 2.2 }) + "</g>";
  return t + hold(1, OLIVE[1], "#d6bd82") + hold(-1, OLIVE[0], "#f6e7b4");
}

// ---- The line. Since 6:47. It hasn't moved, and they're fine. ------------------------------------------

/** Two ends of a short sleeve, with an arm coming out of it. */
const shortArm = (a: XY, e: XY, b: XY, skin: string, cloth: string, w = 10) => arm(a, e, b, w, skin, true) + arm(a, toward(a, e, 8), toward(a, e, Math.hypot(e[0] - a[0], e[1] - a[1]) * 0.6), w + 3.4, cloth);
const pens = (x: number, y: number) => lines(`M${x - 2},${y} v-5 M${x + 2},${y} v-6`, 2.6) + lines(`M${x - 2},${y} v-4 M${x + 2},${y} v-5`, 1.2, "#7fc4d8") + path(`M${x - 5},${y - 2} h10 v8 q-5,3 -10,0z`, "#fff6d8", { s: 1.5 });
const shoes = { brown: ["#a5673f", "#7a4636"], black: ["#3a3152", "#241c38"], plum: ["#8a3f5c", "#642a42"], yellow: ["#ffd166", "#d99a2b"], white: ["#f4f8fc", "#c3cde0"], coral: ["#ee6a55", "#b8483a"], teal: ["#37a597", "#23776d"] } as const;

/** What the face is up to. */
interface Mood { talk?: boolean; blink?: boolean }
const LINE = (o: Mood = {}): Who[] => [
  // The second. He was here first.
  { leg: 59, body: 55, w: 26, c: OLIVE, top: ["#f6e7b4", "#d6bd82"], pants: ["#6d6490", "#4f4770"], shoe: shoes.brown,
    front: neck(OLIVE) + tie("#a3453f", "#8a3530") + collar("#fff6d8", "#e6d097") + pens(15, 25), head: secondHead({ dx: 4, ...o }),
    arms: shortArm([20, 11], [31, 40], [22, 32], OLIVE[1], "#d6bd82") + lunch(7, 22) + fist(19, 32, 190, OLIVE[1]) + fist(-4, 33, -8, OLIVE[0]) + shortArm([-20, 11], [-28, 38], [-9, 34], OLIVE[0], "#f6e7b4") },
  // Cycled in. Kept the helmet on, because it shouldn't be long.
  { leg: 67, body: 57, w: 24, c: DEEP, top: ["#37a597", "#23776d"], pants: ["#4a4570", "#332e54"], shoe: shoes.yellow, ankle: path("M-10,-3 h20 v5 h-20z", "#ffd166", { s: 1.8 }),
    back: path("M-20,4 Q-42,4 -40,28 V46 Q-39,54 -20,52Z", "#f08a3a", { s: 2.6 }),
    front: neck(DEEP) + path("M-10,-3 Q0,12 10,-3 L12,4 Q0,18 -12,4Z", "#2f8f83", { s: 2 }) + lines("M0,12 V60", 2) + badge(5, 34) + lines("M-14,3 L-13,30 M15,3 L15,30", 8) + lines("M-14,4 L-13,30 M15,4 L15,30", 3.6, "#f08a3a"),
    head: head({ blink: o.blink, c: DEEP, w: 19, jaw: 10, dx: 4, brow: "#1d1218", mouth: MOUTH.smile, look: [1.8, 0.4],
      hair: lines("M-18,-50 L-10,-13 Q-4,-7 3,-8", 4.4) + lines("M-18,-50 L-10,-13 Q-4,-7 3,-8", 1.8, "#8590b3") + path("M-25,-49 Q-30,-74 -4,-79 Q27,-82 30,-55 Q4,-63 -25,-49", "#ffd166", { s: 2.6 }) + flat("M14,-77 Q28,-73 28.4,-57 Q22,-59 14,-59.4 Q20,-68 14,-77", "#d99a2b") + path("M-15,-64 q5,-8 13,-9 q-5,5 -6,10z M2,-65 q3,-7 11,-8 q-4,4 -3,9z", "#3a3152", { s: 1.6 }) }),
    arms: fist(27, 56, 84, DEEP[1]) + arm([18, 11], [28, 34], [26.4, 51], 11.6, "#23776d") + fist(-11, 22, -10, DEEP[0]) + arm([-18, 11], [-28, 36], [-16, 25], 11.6, "#37a597") },
  // Brought it in from her desk, so it wouldn't be lonely. She hasn't got a desk.
  { leg: 55, body: 53, w: 25, c: PALE, top: ["#a58ad6", "#7c62b3"], pants: ["#c98f86", "#a36c66"], shoe: shoes.plum, skirt: [31, ["#4f5f96", "#3a4777"]],
    front: neck(PALE) + path("M-11,-2 L0,52 L11,-2 Q0,8 -11,-2", "#fff6e6", { s: 2 }) + collar("#fff", "#e3d9ee") + badge(0, 30),
    head: head({ blink: o.blink, c: PALE, w: 19, jaw: 12, dx: 4, specs: true, brow: "#b9b2c8", mouth: MOUTH.smile, nose: "small", look: [0.8, 0.6],
      back: path("M-18,-24 Q-31,-22 -29,-44 Q-34,-72 0,-74 Q27,-73 24,-44 L10,-30Z", "#efeaf6", { s: 2.6 }),
      hair: path("M-20,-33 Q-27,-72 1,-73 Q25,-73 23,-50 Q14,-53 10,-62 Q-3,-52 -13,-53 Q-14,-40 -20,-33", "#efeaf6", { s: 2.4 }) + lines("M-19,-54 q1,-11 11,-13 M-24,-40 q-2,6 1,10", 2.2, "#bdb4d0") }),
    arms: fist(30, 40, 120, PALE[1]) + arm([19, 11], [33, 28], [31, 35], 11, "#7c62b3") +
      at(18, 28, lines("M-4,0 Q-8,-22 -12,-30 M0,0 Q2,-30 0,-44 M4,0 Q12,-20 22,-32 M2,0 Q12,-8 20,-10 M-3,0 Q-12,-8 -15,-12", 5) + lines("M-4,0 Q-8,-22 -12,-30 M0,0 Q2,-30 0,-44 M4,0 Q12,-20 22,-32 M2,0 Q12,-8 20,-10 M-3,0 Q-12,-8 -15,-12", 2, "#3f7f4a") +
        ([[-12, -30, -22], [0, -44, 6], [22, -32, 44], [20, -10, 80], [-15, -12, -66]] as const).map(([x, y, r], i) => at(x, y, path("M0,5 Q-9,0 -7,-8 Q-5,-15 0,-18 Q5,-15 7,-8 Q9,0 0,5", i % 2 ? "#58a85a" : "#3f8f55", { s: 2 }) + lines("M0,3 V-12", 1.3, "#2c6a3c"), 1, r)).join("") +
        path("M-12,0 H12 L9,19 H-9Z", "#d9764a", { s: 2.2 }) + flat("M3,1 H11 L8,18 H4Z", "#a9532f") + path("M-13.6,-3 H13.6 V3 H-13.6Z", "#ee8f62", { s: 2 })) +
      fist(10, 45, 6, PALE[0]) + arm([-19, 11], [-28, 43], [5, 46], 11, "#a58ad6") },
  // He's done lines before. There's soup in that.
  { leg: 60, body: 57, w: 31, c: TAN, top: ["#3f5aa6", "#2b3f7a"], pants: ["#7d5f55", "#5c433e"], shoe: shoes.black,
    front: neck(TAN) + path("M-13,-2 L0,24 L13,-2 Q0,8 -13,-2", "#e9f1fb", { s: 2.2 }) + collar("#fff", "#d3def0") + lines("M-28,47 Q0,55 28,47", 1.8, "#1d2850") + badge(4, 28),
    head: head({ blink: o.blink, c: TAN, w: 21, jaw: 14, dx: 4, brow: "#3a2a30", brows: "M-15,-49.4 q7,-5 13,-.6 M4,-50 q7,-4 13,1.4", nose: "big", mouth: "", eyes: "lid", look: [1.6, 0.8],
      hair: path("M-7,-56 L2,-67 L12,-56Z", "#ee6a5c", { s: 2 }) + path("M-23,-45 Q-35,-66 -18,-76 Q0,-88 19,-77 Q36,-67 26,-45 Q21,-57 2.6,-65 Q-15,-57 -23,-45", "#e8a23a", { s: 2.6 }) + flat("M16,-77 Q34,-67 26,-48 Q22,-56 13,-60 Q22,-68 16,-77", "#b9761f") + lines("M2,-65 Q-12,-65 -26,-54 M0,-66.4 Q-13,-72 -25,-66 M4,-66 Q16,-72 28,-65 M2.6,-65 Q16,-64 27.6,-54 M-1,-67 Q4,-77 13,-80", 1.9),
      over: path("M-21,-36 Q-24,-14 -12,-2 Q2,12 14,-1 Q25,-12 22,-35 Q17,-22 13,-25 Q4,-30 -4,-25 Q-14,-20 -21,-36", "#3f343f", { s: 2.5 }) + lines("M-9,-8 q3,6 8,8 M-14,-16 q2,6 5,9 M8,-4 q4,-3 5,-8", 1.8, "#6b5c6c") + path("M-8,-20 Q-4,-28 5,-26.6 Q14,-28 18,-20 Q10,-19 5,-22 Q0,-19 -8,-20", "#3f343f", { s: 1.8 }) + lines("M1,-17 q5,3 9,0", 2.2, "#d98a78") }),
    arms: fist(22, 42, 150, TAN[1]) + arm([24, 12], [37, 36], [27, 44], 13, "#cdd9ee") + at(13, 37, path("M-6.6,-16 H6.6 V12 H-6.6Z", "#b7c0d6", { s: 2.2 }) + flat("M1.6,-15 H5.6 V11 H1.6Z", "#8590b3") + path("M-5.4,-25 H5.4 L6.6,-16 H-6.6Z", "#c9493f", { s: 2 })) + fist(8, 44, 0, TAN[0]) + arm([-24, 12], [-35, 43], [2, 45], 13, "#e9f1fb") },
  // It's her lamp. She isn't leaving it with the sort of people who'd take a lamp.
  { leg: 61, body: 53, w: 22, c: ["#f2c9a0", "#d6a177", "#a86f48"], top: ["#ee6a5c", "#b8453f"], pants: ["#2f4a78", "#213557"], shoe: shoes.white,
    front: neck(["#f2c9a0", "#d6a177", "#a86f48"]) + path("M-10,-3 Q0,14 10,-3 L12,3 Q0,21 -12,3Z", "#f58f80", { s: 2 }) + badge(0, 27),
    head: head({ blink: o.blink, c: ["#f2c9a0", "#d6a177", "#a86f48"], w: 18, jaw: 10, dx: 4, brow: "#241a2a", brows: "M-14,-49.6 q6,-3 11,-.6 M5,-50.4 q6,-3 11,.6", mouth: MOUTH.hm, nose: "small", look: [1.8, 0.6],
      back: path("M-20,-17 Q-30,-18 -28,-40 Q-31,-75 0,-75 Q27,-74 25,-42 Q26,-24 22,-18 L8,-24Z", "#2d2236", { s: 2.6 }),
      hair: path("M-15,-19 Q-28,-16 -27,-40 Q-30,-74 1,-74 Q25,-74 24,-47 Q18,-53 14,-53.6 Q2,-55 -10,-52 Q-15,-40 -15,-19", "#2d2236", { s: 2.4 }) + lines("M-21,-42 Q-21,-62 -6,-67", 2.6, "#5d4c72"), noEar: true }),
    arms: fist(27, 54, 84, "#d6a177") + arm([16, 11], [26, 32], [26, 49], 10.6, "#b8453f") + lines("M26,60 Q36,70 27,82", 4.4) + lines("M26,60 Q36,70 27,82", 1.8, "#fff6e6") + at(26, 84, path("M-4,-4 h8 v7 h-8z", "#fff6e6", { s: 1.8 }) + lines("M-2,3 v5 M2,3 v5", 1.8), 1, 14) +
      path("M-9,51 Q-8,43 3,43 Q14,43 15,51Z", "#ffd166", { s: 2.2 }) + lines("M3,43 L-7,20 L19,3", 7) + lines("M3,43 L-7,20 L19,3", 2.8, "#d5dcec") + circ(-7, 20, 3.4, "#d99a2b", { s: 1.8 }) +
      at(22, 2, circ(0, 14, 7.6, "#fff6e6", { s: 2, ry: 6 }) + path("M-5,-5 Q0,-9 5,-5 L14,13 Q0,18 -14,13Z", "#ffd166", { s: 2.4 }) + flat("M1.6,-6 L4.4,-4.4 L12.6,12.4 Q8,14.4 4,14.6Z", "#d99a2b"), 1, -24) + fist(2, 34, -30, "#f2c9a0") + arm([-16, 11], [-25, 42], [-4, 37], 11, "#ee6a5c") },
  // First day. This is the induction.
  { leg: 62, body: 52, w: 21, c: PALE, top: ["#5aa05c", "#3c7846"], pants: ["#e0a33a", "#b3781f"], shoe: shoes.brown, skirt: [33, ["#5aa05c", "#3c7846"]], lean: 4,
    back: path("M-40,20 h26 v34 q-13,5 -26,0z", "#fff1d8", { s: 2.4 }) + path("M-33,40 a4,4 0 0 1 1,-8 a5.4,5.4 0 0 1 10,-1 a4.6,4.6 0 0 1 2,9z", "#7fb4d8", { s: 1.8 }),
    front: neck(PALE) + path("M-11,-3 Q0,5 11,-3 L14,5 Q8,12 1,6 Q-6,12 -14,5Z", "#fff6e6", { s: 2 }) + lines("M-19,52 Q0,59 19,52", 4.6, INK) + lines("M-19,52 Q0,59 19,52", 2, "#2c5c36") + badge(4, 27),
    head: head({ blink: o.blink, c: PALE, w: 19, jaw: 10, dx: 4, brow: "#8f3f1c", brows: "M-14,-52 q6,-5 12,-2 M5,-54 q6,-4 12,1", mouth: "x", grin: true, nose: "small", look: [2, 0],
      back: path("M-18,-18 q-10,5 -13,-4 q-10,-1 -7,-11 q-8,-5 -3,-12 q-7,-7 0,-13 q-3,-10 7,-12 q2,-10 12,-8 q6,-8 15,-3 q9,-5 14,3 q10,0 10,10 q8,4 4,12 q4,8 -3,11 q3,9 -5,12 q-2,7 -9,4z", "#d9713a", { s: 2.6 }),
      hair: path("M-19,-38 Q-25,-66 0,-68 Q24,-67 21,-46 Q11,-50 7,-59 Q-4,-48 -15,-51 Q-16,-43 -19,-38", "#d9713a", { s: 2.4 }) + lines("M-29,-30 q-5,-4 -2,-9 M-30,-52 q0,-7 6,-8 M-14,-71 q5,-5 11,-1", 2.2, "#f5a366"), noEar: true,
      over: flat("M-9,-30 h2 v2 h-2z M-5,-27.6 h2 v2 h-2z M13,-29 h2 v2 h-2z", "#c97a52") }),
    arms: arm([15, 11], [25, 32], [23, 52], 10.6, "#3c7846") + fist(23, 56, 84, PALE[1]) + lines("M-14,-1 Q-19,10 -20,22", 6.4) + lines("M-14,-1 Q-19,10 -20,22", 2.8, "#fff1d8") + arm([-15, 11], [-29, 37], [-15, 24], 10.6, "#5aa05c") + fist(-12, 20, -44, PALE[0]) },
];

/** Six of them, facing right. The front one's at x 0. */
export const queue = (o: { step?: 0 | 1 | 2 } = {}): string =>
  shadows(LINE().map((_, i) => -i * LINE_PITCH)) + LINE().map((p, i) => stand(-i * LINE_PITCH, p, o.step ? (i % 2 ? 3 - o.step : o.step) : 0)).join("");

// ---- The people from the meeting. It's over. They checked. ----------------------------

/** The one who talks for the room. In there it's dark, red and bright, all at once. */
function spokes(o: { talk?: boolean; blink?: boolean; out?: boolean; dx?: number }): string {
  const c: Tone = o.out ? PEACH : ["#d98d78", "#a4565a", "#7a3440"], gold = o.out ? "#eec25f" : "#cf8a4e", goldDk = o.out ? "#bd8a35" : "#93503a", dx = o.dx ?? 0;
  return head({ c, w: 19, jaw: 10, dx, eyes: "squint", blink: o.blink, talk: o.talk, brow: goldDk, brows: o.out ? "M-14,-52 q6,-4 12,-1 M4,-52.6 q6,-4 12,1" : "M-15,-52 q7,0 12,4 M4,-48 q6,-4 12,-4", mouth: o.out ? MOUTH.smile : "M-6,-17.6 q4,-3.6 8,-1 t8,-1", nose: "small", noEar: true, glum: !o.out,
    back: path("M-20,-6 Q-33,-12 -28,-44 Q-31,-75 1,-76 Q29,-75 27,-44 Q32,-12 21,-6 L8,-22 H-8Z", gold, { s: 2.6 }) + (o.out ? "" : lines("M-25.4,-12 Q-29,-22 -25.6,-44 Q-27,-72 1,-73.4 Q27,-72 24.6,-44 Q28,-22 24,-12", 2.6, "#ff6a50")),
    hair: path("M-17,-30 Q-27,-70 1,-72 Q26,-70 21,-34 Q20,-50 9,-61 Q-2,-51 -15,-49 Q-16,-40 -17,-30", gold, { s: 2.4 }) + lines("M-18,-54 q4,-11 14,-12.6 M16,-58 q4,5 4.6,10", 2, goldDk),
    over: o.out ? shades(dx + 1, -65, -4) : shades(1, -41.4) });
}

export function meeting(o: { talk?: boolean } = {}): string {
  const suit = "#5d2c62", deep = "#3c1a47", rim = "#ff6a50", body = "M-47,44 Q-49,0 -16,-8 L16,-8 Q49,0 47,44Z";
  let t = stroke(body, 9, "#ff5547") + stroke("M-20,-6 Q-33,-12 -28,-44 Q-31,-75 1,-76 Q29,-75 27,-44 Q32,-12 21,-6", 9, "#ff5547");
  t += path(body, suit, { s: 2.6 }) + flat("M22,-4 Q47,4 45.6,42.6 H26 Q36,16 22,-4Z", deep) + lines("M-44.4,38 Q-45,4 -20,-4.6", 2.6, rim);
  t += path("M-8.4,-17 V-2 Q0,9 8.4,-2 V-17", "#a4565a", { s: 2.2 }) + path("M-14,-9 L0,13 L14,-9 L9,44 H-9Z", "#f0b7ab", { s: 2.2 }) + path("M-16,-11 L-2,44 L-20,44 L-29,18 L-20,15 L-27,6 Q-25,-6 -16,-11Z", "#733a76", { s: 2.2 }) + path("M16,-11 L2,44 L20,44 L29,18 L20,15 L27,6 Q25,-6 16,-11Z", deep, { s: 2.2 });
  t += spokes(o);
  // Agenda item one: the light.
  t += path("M-35,-57 L25,-73 L42,-64 L-20,-46Z", "#b9713f", { s: 2.4 }) + path("M-35,-57 L25,-73 L26,-69 L-33,-53.4Z", "#ffb27a", { s: 1.6 }) + lines("M-34,-58.6 L25,-74.4", 2, rim) + lines("M-12,-52 L30,-64", 1.4, "#8a4a30");
  return t + path("M45.6,43 Q52,12 45,-4 L38,-50 L26,-48 L30,4 Q25,20 28,43", suit, { s: 2.6 }) + lines("M44.4,20 Q47,6 42.6,-4 L36,-46", 2.4, rim) + at(31, -56, path("M-7,6 Q-9,-2 -6,-8 Q-2,-11 1,-9 Q6,-10 7,-5 Q9,2 6,7Z", "#d98d78", { s: 2.2 }) + lines("M-2.6,-8 v6 M1.6,-8.4 v6", 1.3), 1, -10);
}

const FRESH = (o: Mood = {}): Who[] => [
  { leg: 60, body: 54, w: 24, c: PEACH, top: ["#8a4590", "#642d6e"], pants: ["#d9a58c", "#b07f6c"], shoe: shoes.black, skirt: [30, ["#4a4570", "#332e54"]],
    front: neck(PEACH) + lapels("#a860ad", "#642d6e", "#fff6e6"), head: spokes({ out: true, dx: 4, ...o }),
    arms: fist(24, 24, 190, PEACH[1]) + arm([18, 11], [30, 36], [26, 29], 11.4, "#642d6e") + folder(8, 26, 8) + fist(4, 38, -10, PEACH[0]) + arm([-18, 11], [-28, 42], [-2, 39], 11.4, "#8a4590") },
  // Hasn't seen a colour other than red since breakfast.
  { leg: 62, body: 56, w: 29, c: DARK, top: ["#a9d0ee", "#7aa5cc"], pants: ["#57506e", "#3d3752"], shoe: shoes.brown,
    front: neck(DARK) + at(2, 2, tie("#e8a23a", "#c47f22"), 1, 5) + collar("#e2f1fb", "#bcd7ec"),
    head: head({ blink: o.blink, c: DARK, w: 21, jaw: 13, dx: 4, brow: "#c9c2d4", brows: "M-14,-56 q6,-4 12,-1 M4,-57 q6,-4 12,1", mouth: "", nose: "big", eyes: "open", look: [1.8, -0.6],
      hair: path("M-22,-34 Q-27,-40 -25,-50 Q-22,-54 -20,-52 Q-20,-42 -18,-36Z", "#c9c2d4", { s: 2.2 }) + flat("M-10,-60 q6,-3 11,-2 l-1,2.6 q-5,-.4 -9,1.6z", "#fff", 0.45),
      over: lines("M-21,-40 L-8,-34", 2) + shades(5, -32, 3) + path("M-10,-20 Q-4,-26 5,-25 Q14,-26 19,-20 Q19,-6 6,-4 Q-6,-5 -10,-20 M-3,-17.4 q8,4.4 14,-.6 q-3,-3 -7,-2.4 q-4,0 -7,3", "#c9c2d4", { s: 2.2, x: 'fill-rule="evenodd"' }) }),
    arms: fist(16, 33, 170, DARK[1]) + arm([23, 12], [36, 36], [22, 35], 12.6, "#7aa5cc") + folder(6, 33, -82, "#7fc4a8", "#4f9680") + fist(8, 44, 0, DARK[0]) + arm([-23, 12], [-33, 43], [2, 44], 12.6, "#a9d0ee") },
  { leg: 57, body: 52, w: 23, c: TAN, top: ["#e58aa6", "#bb5f7f"], pants: ["#4a4570", "#332e54"], shoe: shoes.white, skirt: [45, ["#e58aa6", "#bb5f7f"]],
    front: "", head: head({ blink: o.blink, c: TAN, w: 18, jaw: 10, dx: 4, eyes: "glad", brow: "#4a2a20", brows: "M-13,-51 q6,-4 11,-1.4 M5,-52.4 q6,-3 11,1", mouth: "x", grin: true, nose: "small", noEar: true,
      back: path("M-19,-8 Q-32,-24 -27,-50 Q-25,-74 2,-75 Q27,-74 27,-46 Q28,-22 20,-8 Q28,8 14,17 Q0,24 -16,16 Q-28,6 -19,-8Z", "#4fb8ac", { s: 2.6 }),
      hair: `<path d="M-26,-46 Q-25,-74 2,-75 Q27,-74 26,-44 Q26,-22 18,-9 Q8,-1 2,-1 Q-8,-1 -17,-9 Q-28,-24 -26,-46 M-17,-42 Q-18,-24 -9,-14 Q1,-5 11,-13 Q20,-24 18.6,-42 Q17,-60 2,-60 Q-15,-60 -17,-42" fill="#4fb8ac" fill-rule="evenodd" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` + flat("M15,-71 Q27,-64 25,-44 Q25,-24 17,-10 L13,-13 Q21,-26 20,-44 Q19,-58 10,-62Z", "#2f8f83") + lines("M-15,-9 Q-2,6 16,-2 M-21,-20 Q-22,-8 -14,0", 2, "#2f8f83") }),
    arms: fist(22, 30, 176, TAN[1]) + arm([17, 13], [30, 36], [25, 33], 11, "#bb5f7f") + folder(9, 33, -6) + fist(4, 46, -4, TAN[0]) + arm([-17, 13], [-27, 43], [-2, 46], 11, "#e58aa6") },
  // Looking at a lamp. A yellow one. It's beautiful.
  { leg: 71, body: 57, w: 22, c: PALE, top: ["#f4f8fc", "#c3cde0"], pants: ["#8a7a6a", "#655a50"], shoe: shoes.brown,
    front: neck(PALE) + at(0, 4, tie("#37a597", "#2f8f83"), 1, -7) + collar() + lines("M-13,6 L-12,58 M13,6 L12,58", 5) + lines("M-13,6 L-12,58 M13,6 L12,58", 2, "#a3453f"),
    head: head({ blink: o.blink, c: PALE, w: 18, jaw: 10, dx: 4, eyes: "squint", brow: "#a8813f", brows: "M-13,-47 q6,-3 11,1 M5,-47 q5,-3.6 11,-1", mouth: "M-6,-18 Q3,-13 11,-20", nose: "big",
      hair: path("M-20,-38 Q-25,-54 -21,-62 Q-22,-74 -8,-73 Q0,-81 10,-74 Q24,-74 22,-58 Q24,-50 20,-46 Q16,-56 6,-58 Q-8,-56 -14,-56 Q-16,-46 -20,-38", "#d9b060", { s: 2.6 }) + lines("M-12,-66 q8,-5 16,-1", 2, "#a8813f"),
      over: lines("M-13,-22 q2,-3 5,-3", 1.4, "#d9a58c") }),
    arms: arm([16, 11], [37, 6], [24, -41], 10.6, "#c3cde0") + at(20, -51, path("M-12,-1 Q-11,-6 -5,-6 L7,-5 Q11,0 9,6 L2,7 Q-4,3 -10,3 Q-13,2 -12,-1", PALE[0], { s: 2.2 }) + lines("M-8,-1.4 h8", 1.3), 1, -6) + shades(11, 41, 14) + fist(-3, 42, 4, PALE[0]) + arm([-16, 11], [-27, 41], [-9, 42], 10.6, "#f4f8fc") },
  { leg: 57, body: 54, w: 28, c: OLIVE, top: ["#5b7a9c", "#425c7a"], pants: ["#3a3152", "#2a2340"], shoe: shoes.coral,
    front: neck(OLIVE) + path("M-15,-2 Q0,18 15,-2 L19,6 Q0,28 -19,6Z", "#6c8cb0", { s: 2.2 }) + lines("M-6,15 v11 M7,15 v11", 3.4) + lines("M-6,15 v10 M7,15 v10", 1.5, "#fff6ea") + path("M-14,55 L-10,42 H12 L16,55", "#4d6a8a", { s: 2 }),
    head: head({ blink: o.blink, c: OLIVE, w: 21, jaw: 14, dx: 4, eyes: "shut", brow: "#241a2a", brows: "M-14,-50 q6,-3 12,0 M5,-50.6 q6,-3 12,.6", mouth: "x", grin: true,
      back: circ(-11, -73.6, 8.6, "#2d2236", { s: 2.6, ry: 8 }),
      hair: flat("M-19,-34 Q-19,-18 -11,-10 Q0,-3 11,-10 Q20,-18 20,-34 Q16,-26 3,-27 Q-12,-26 -19,-34", "#2d2236", 0.28) + path("M-22,-38 Q-28,-70 1,-71 Q28,-70 23,-40 Q21,-54 10,-57 Q-8,-58 -16,-53 Q-18,-44 -22,-38", "#2d2236", { s: 2.6 }) + lines("M-14,-60 q2,-7 10,-8", 2.2, "#5d4c72"), over: shades(5, -58, -3) }),
    arms: fist(29, 57, 84, OLIVE[1]) + arm([22, 12], [32, 34], [29, 52], 12.6, "#425c7a") + folder(-2, 36, -70, "#f2a6b5", "#c9748a") + fist(11, 44, 0, OLIVE[0]) + arm([-22, 12], [-32, 44], [5, 44], 12.6, "#5b7a9c") },
];

/** They found a line, and got in the back of it. Front one's at x 0. */
export const queue5 = (): string => shadows(FRESH().map((_, i) => -i * LINE_PITCH)) + FRESH().map((p, i) => stand(-i * LINE_PITCH, p)).join("");

// ---- Outside. The reader's dead. The badges are ready. ----------------------------------

/** Held out at (x, y), still round the neck. */
const ready = (w: number, x: number, y: number, c: Tone, cloth: Cloth) =>
  stroke(`M-10,2 Q4,22 ${x - 3},${y}`, 4.6, INK) + stroke(`M-10,2 Q4,22 ${x - 3},${y}`, 2.2, "#5fb3e8") +
  at(x, y, path("M-7.6,-9 h15.2 v19 h-15.2z", "#fff6e6", { s: 2 }) + rect(-4.6, -5.6, 9.2, 7.4, "#7fc4d8", { s: 0 }) + lines("M-4,5.4 h8", 1.6), 1, 8) +
  fist(x - 6, y + 8, -24, c[1]) + arm([w - 6, 11], [w + 1, Math.max(36, y + 25)], [x - 11, y + 12], 11, cloth[1]);
const rest = (w: number, c: Tone, cloth: Cloth) => fist(-w - 4, 57, 96, c[0]) + arm([-w + 6, 11], [-w - 4, 33], [-w - 3, 52], 11.4, cloth[0]);

/** Closer together than the other line. They're keen. */
const LINEUP_PITCH = 36;
const EARLY = ((): Who[] => {
  const mir = true, out: Who[] = [];
  const add = (p: Omit<Who, "arms" | "mir">, x: number, y: number) => out.push({ ...p, mir, arms: ready(p.w, x, y, p.c, p.top) + rest(p.w, p.c, p.top) });
  add({ leg: 63, body: 54, w: 23, c: DEEP, top: ["#ffb13d", "#cf7f1f"], pants: ["#2f8f83", "#216b62"], shoe: shoes.white, front: neck(DEEP) + path("M-11,-3 Q0,10 11,-3 L13,5 Q0,20 -13,5Z", "#fff1d8", { s: 2 }) + lines("M0,14 V56", 2),
    head: head({ c: DEEP, w: 18, jaw: 10, dx: 4, mir, brow: "#1d1218", brows: "M-14,-52 q6,-4 12,-1.4 M5,-53.6 q6,-3 11,1", mouth: "x", grin: true, nose: "small", look: [2, 0.4],
      back: path("M-8,-60 q-12,4 -17,-5 q-9,-5 -3,-13 q0,-10 10,-9 q6,-8 14,-3 q10,-1 10,8 q7,6 1,13 q-4,9 -15,9z", "#2a1b22", { s: 2.6 }), hair: path("M-20,-38 Q-24,-68 1,-69 Q23,-68 21,-46 Q16,-57 4,-58 Q-12,-57 -20,-38", "#2a1b22", { s: 2.4 }) + lines("M-16,-63 Q-4,-71 12,-66", 3, "#ee6a5c"), over: circ(-17.6, -29, 2.6, "#ffd166", { s: 1.4 }) }) }, 34, 7);
  add({ leg: 57, body: 54, w: 27, c: PALE, top: ["#7a63c9", "#5a479c"], pants: ["#8a7a6a", "#655a50"], shoe: shoes.brown, front: neck(PALE) + path("M-13,-2 L0,20 L13,-2 Q0,8 -13,-2", "#fff", { s: 2 }) + collar() + path("M-1,9 L-11,3 V16Z M1,9 L11,3 V16Z", "#ffd166", { s: 1.9 }) + circ(0, 9.4, 2.8, "#d99a2b", { s: 1.6 }),
    head: head({ c: PALE, w: 20, jaw: 13, dx: 4, mir, specs: true, brow: "#c9c2d4", brows: "M-14,-54 q6,-4 12,-1 M5,-55.4 q6,-3.6 12,1", mouth: MOUTH.smile, nose: "big",
      hair: path("M-20,-33 Q-31,-34 -28,-45 Q-30,-56 -20,-58 Q-15,-50 -20,-33", "#efeaf6", { s: 2.4 }) + path("M-8,-64 q4,-8 12,-5 q-5,1 -5,5", "#efeaf6", { s: 2 }) }) }, 41, 16);
  add({ leg: 66, body: 57, w: 24, c: OLIVE, top: ["#8fc05a", "#65923a"], pants: ["#3f5a8c", "#2c4069"], shoe: shoes.coral, front: neck(OLIVE) + path("M-15,-2 Q0,18 15,-2 L18,6 Q0,26 -18,6Z", "#a6d672", { s: 2.2 }) + lines("M-5,14 v10 M7,14 v10", 3.2) + lines("M-5,14 v9 M7,14 v9", 1.4, "#fff6ea"),
    head: head({ c: OLIVE, w: 19, jaw: 11, dx: 4, mir, brow: "#2a1b22", mouth: "x", grin: true, look: [2, 0.2], hair: path("M-21,-40 Q-24,-58 -21,-62 Q-24,-76 -6,-76 Q4,-88 20,-78 Q31,-76 24,-62 Q24,-54 19,-50 Q14,-58 4,-58 Q-10,-58 -15,-55 Q-17,-46 -21,-40", "#33222b", { s: 2.6 }) + lines("M-12,-68 q12,-8 26,-3", 2.4, "#6b4a55") }) }, 38, 12);
  add({ leg: 59, body: 52, w: 22, c: PEACH, top: ["#ee7f9f", "#c2557a"], pants: ["#3a3152", "#2a2340"], shoe: shoes.yellow, front: neck(PEACH) + path("M-11,-3 Q0,14 11,-3 L13,3 Q0,21 -13,3Z", "#ffa9c0", { s: 2 }),
    head: head({ c: PEACH, w: 18, jaw: 10, dx: 4, mir, brow: "#a8742a", brows: "M-13,-52 q6,-4 11,-1.4 M5,-53 q6,-3 11,1", mouth: MOUTH.smile, nose: "small", look: [2, 0.2],
      back: path("M-12,-62 Q-34,-74 -40,-52 Q-46,-28 -34,-16 Q-32,-34 -22,-44Z", "#f0c25a", { s: 2.6 }), hair: path("M-19,-37 Q-25,-70 1,-72 Q25,-70 21,-46 Q14,-52 9,-61 Q-4,-54 -14,-54 Q-15,-44 -19,-37", "#f0c25a", { s: 2.4 }) + path("M-21,-62 q4,-5 8,-4 l1,7 q-4,1 -7,4z", "#37a597", { s: 1.8 }) + lines("M-36,-48 q-3,10 0,20", 2.2, "#c08c2e") }) }, 36, 18);
  add({ leg: 68, body: 58, w: 27, c: DARK, top: ["#e9f1fb", "#b9c6dd"], pants: ["#7a4f5f", "#573744"], shoe: shoes.black, front: neck(DARK) + collar() + lines("M0,12 V58", 1.6, "#9fb0cc"),
    head: head({ c: DARK, w: 20, jaw: 12, dx: 4, mir, brow: "#1d1218", mouth: "x", grin: true, look: [2, 0.2],
      back: path("M-14,-70 Q-30,-70 -30,-46 L-33,-8 Q-28,-3 -24,-8 Q-20,-2 -15,-8 L-10,-30 Z", "#33222b", { s: 2.6 }) + lines("M-28,-40 L-29,-12 M-22,-40 L-21,-12", 1.8, "#6b4a55"), hair: path("M-21,-30 Q-29,-72 0,-74 Q26,-73 22,-47 Q12,-60 0,-60 Q-14,-60 -16,-30Z", "#33222b", { s: 2.4 }) + lines("M-18,-58 Q-8,-70 8,-70 M-20,-48 Q-12,-64 4,-66", 1.8, "#6b4a55") }) }, 40, 8);
  add({ leg: 56, body: 52, w: 24, c: TAN, top: ["#3fb0c0", "#2b8292"], pants: ["#e8a23a", "#b9761f"], shoe: shoes.plum, skirt: [26, ["#3fb0c0", "#2b8292"]], front: neck(TAN) + path("M-10,-2 L0,22 L10,-2 Q0,8 -10,-2", TAN[0], { s: 2 }) + lines("M-13,0 L0,27 L13,0", 2.2, "#ffd166"),
    head: head({ c: TAN, w: 19, jaw: 11, dx: 4, mir, brow: "#2a1b22", mouth: MOUTH.smile, nose: "small", look: [2, 0.4], back: path("M-16,-56 Q-34,-40 -27,-10 Q-25,16 -21,30 Q-14,20 -14,-6Z", "#3f3440", { s: 2.6 }), hair: path("M-19,-34 Q-27,-70 1,-72 Q26,-70 22,-44 Q16,-58 6,-62 Q-8,-58 -19,-34", "#3f3440", { s: 2.4 }) + lines("M-14,-58 q4,-8 12,-9", 2, "#7d6c82") }) }, 38, 18);
  add({ leg: 65, body: 56, w: 28, c: PEACH, top: ["#5b7a9c", "#425c7a"], pants: ["#57506e", "#3d3752"], shoe: shoes.brown, front: neck(PEACH) + collar("#6c8cb0", "#4d6a8a") + lines("M0,12 V57", 2),
    head: head({ c: PEACH, w: 20, jaw: 13, dx: 4, mir, brow: "#a3502a", brows: "M-14,-48.6 q6,-3 12,-.6 M4,-49 q6,-3 12,.6", mouth: "", look: [2, 0.4], hair: path("M-22,-52 Q-27,-84 1,-85 Q28,-84 24,-52Z", "#ee6a5c", { s: 2.6 }) + path("M-24,-62 Q1,-70 26,-62 V-50 Q1,-59 -24,-50Z", "#d1493f", { s: 2.4 }),
      over: path("M-21,-36 Q-22,-14 -10,-5 Q2,4 13,-5 Q23,-14 22,-35 Q16,-23 3,-26 Q-14,-22 -21,-36 M-3,-18 q8,6 13,-1 q-7,-2 -13,1", "#c9683a", { s: 2.4, x: 'fill-rule="evenodd"' }) }) }, 41, 13);
  add({ leg: 60, body: 53, w: 23, c: PALE, top: ["#57506e", "#3d3752"], pants: ["#8f9ac0", "#6a75a0"], shoe: shoes.teal, front: neck(PALE) + path("M-11,-3 Q0,10 11,-3 L13,5 Q0,18 -13,5Z", "#8fbf4a", { s: 2 }),
    head: head({ c: PALE, w: 19, jaw: 10, dx: 4, mir, brow: "#5a479c", mouth: MOUTH.smile, nose: "small", look: [2, 0.4], hair: path("M-21,-36 Q-30,-74 2,-76 Q30,-74 22,-44 Q8,-48 2,-60 Q-8,-50 -21,-36", "#8a63c9", { s: 2.6 }) }) }, 37, 15);
  return out;
})();

/** Eight of them, facing left, badges out. The front one's at x 0, and the back
 *  ones are past the edge of the world. */
export const lineup = (): string => shadows(EARLY.map((_, i) => i * LINEUP_PITCH)) + EARLY.map((p, i) => stand(i * LINEUP_PITCH, p)).join("");

// ---- The first in line. ------------------------------------------------------------------

/** A coat stand, from behind. For about a second, it's a man. */
export function coatRack(o: { vest?: boolean; held?: boolean; back?: boolean } = {}): string {
  const wood = "#a0694a", woodDk = "#74422f", tan = "#d3a365", tanDk = "#a87636", hat = "#7a4a34", hatDk = "#56301f";
  let t = path("M2,-32 Q4,-13 17,-9 Q27,-7 28,0 H21 Q19,-4 11,-5 Q-2,-8 -4,-22Z", woodDk, { s: 2.4 }) + path("M-2,-32 Q-4,-13 -17,-9 Q-27,-7 -28,0 H-21 Q-19,-4 -11,-5 Q2,-8 4,-22Z", wood, { s: 2.4 }) + rect(-3.6, -70, 7.2, 50, wood, { s: 2.4 }) + flat("M.6,-60 h2 v39 h-2z", woodDk) + path("M-5,-24 H5 L4,0 Q0,2.6 -4,0Z", wood, { s: 2.4 }) + circ(0, -24, 6.4, "#e0a33a", { s: 2, ry: 2.8 });
  // One hook that isn't a shoulder.
  t += lines("M18,-138 Q35,-137 34,-150", 7) + lines("M18,-138 Q35,-137 34,-150", 3.2, wood) + circ(34, -152, 3.8, wood, { s: 2 });
  // Empty sleeves. It's a good listener.
  const sleeve = (k: number, c: string) => `<g transform="scale(${k},1)">` + circ(-32.6, -76, 5.6, "#4a2a20", { s: 2.2, ry: 2.6 }) + path("M-16,-143 Q-31,-139 -35,-118 L-39.6,-77.6 Q-33,-73 -25.6,-76 L-22,-112Z", c, { s: 2.6 }) + lines("M-38.6,-87 Q-32,-83.6 -25.4,-85.4", 2) + "</g>";
  t += sleeve(-1, tanDk) + sleeve(1, tan);
  t += path("M-11,-147 Q-25,-143 -26,-128 L-24,-94 L-30,-41 Q-16,-36.6 -1.4,-37.4 L0,-62 L2.6,-37.4 Q17,-37 30,-41 L24,-94 L26,-128 Q25,-143 11,-147Z", tan, { s: 2.8 }) + flat("M10,-146 Q24,-142 24.6,-128 L22.6,-94 L28.4,-42 Q20,-38.8 12,-38.6 Q16,-92 10,-146Z", tanDk);
  t += path("M-25.6,-128 Q-13,-115 0,-117 Q13,-115 25.6,-128 L24,-138 Q18,-146 10,-147 H-10 Q-18,-146 -24,-138Z", tan, { s: 2.2 }) + flat("M12,-145.6 Q20,-144 23,-137.4 L24.4,-128.4 Q18,-120.4 12,-118.4 Q14,-132 12,-145.6Z", tanDk);
  // The half belt. You'd have to be behind it to know it's only half.
  t += path("M-19,-99 Q0,-94.6 19,-99 L19,-90.6 Q0,-86 -19,-90.6Z", "#e0b478", { s: 2.2 }) + [-14, 14].map((x) => circ(x, -94, 2.5, "#6b4326", { s: 1.4 })).join("") + circ(0, -122, 2.2, "#6b4326", { s: 1.3 });
  if (o.vest) {
    t += path("M-11,-147 Q-23,-143 -24,-137 Q-19,-124 -26,-112 L-25,-78 Q0,-71 25,-78 L26,-112 Q19,-124 24,-137 Q23,-143 11,-147Z", "#ff7a2a", { s: 2.8 }) + flat("M11,-146 Q22,-142 22.6,-137 Q18,-124 24.6,-111.4 L23.6,-79 Q17,-76.6 12,-76 Q16,-112 11,-146Z", "#cf5517");
    t += stroke("M-14.6,-143 V-111 M14.6,-143 V-111", 8, INK) + stroke("M-14.6,-143.4 V-111 M14.6,-143.4 V-111", 4, "#fff3a8") + stroke("M-25.4,-88.6 Q0,-82 25.4,-88.6", 8.6, INK) + stroke("M-24,-88.4 Q0,-82 24,-88.4", 4.8, "#fff3a8");
    // `back`: it's about to be turned round, and lettering doesn't like that.
    t += path("M-23.6,-116 Q0,-111 23.6,-116 L23.6,-97 Q0,-91.6 -23.6,-97Z", "#fff6e6", { s: 1.8 }) + (o.back ? lines("M-15,-107.6 Q0,-104.6 15,-107.6 M-18,-100.4 Q0,-97 18,-100.4", 2.4) : text("INCIDENT", 0, -106, 6.8, INK, { align: "middle" }) + text("COMMANDER", 0, -98.4, 5.5, INK, { align: "middle" }));
  }
  // The collar's up. It looks like it knows something.
  t += path("M-15,-143 L-17,-159 H17 L15,-143 Q0,-137 -15,-143", tan, { s: 2.4 }) + flat("M6,-158 H15.6 L14,-143.6 Q10,-141.6 5,-141Z", tanDk);
  t += path("M-27,-159 Q-27,-164 -16,-163.6 H16 Q27,-164 27,-159 Q14,-152.6 0,-152.6 Q-14,-152.6 -27,-159", hat, { s: 2.6 }) + path("M-16,-162 Q-18,-179 -7,-178 Q0,-174.6 7,-178 Q18,-179 16,-162 Q0,-157 -16,-162", hat, { s: 2.6 }) + flat("M6,-176.4 Q16.4,-178 14.8,-162.6 Q10,-160.6 5,-160.2 Q10,-168 6,-176.4Z", hatDk) + path("M-16.4,-166.4 Q0,-161.4 16.4,-166.4 L16,-161.6 Q0,-156.8 -16,-161.6Z", "#2d2236", { s: 1.6 });
  return o.held ? at(0, -7, t, 1, -6) : circ(0, 1, 31, INK, { ry: 6, s: 0, x: 'opacity=".4"' }) + t;
}

// ---- One at a time, for when the line has to go somewhere. ------------------------------

const shade = circ(0, 1, 29, INK, { ry: 6, s: 0, x: 'opacity=".4"' });
/** `i`th in the line, 0 to 5. The first one's `second`. */
export const inLine = (i: number, step: 0 | 1 | 2 = 0, mood: Mood = {}): string => shade + stand(0, LINE(mood)[i]!, step);
/** `i`th out of the meeting, 0 to 4. */
export const outOfMeeting = (i: number, step: 0 | 1 | 2 = 0, mood: Mood = {}): string => shade + stand(0, FRESH(mood)[i]!, step);
