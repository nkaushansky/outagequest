// The two who walk: Brayden, who goes where the light is, and Gail, who is
// carrying it. Feet at (0, 0), facing right, about 198 tall.
import { INK, type Ink, type XY, at, circ, path, poly, rect, text } from "./kit";

// ---- Legs and arms -----------------------------------------------------------

/** px of ground one full cycle covers at scale 1, so feet don't skate. */
export const CREW_FAR = 104;

/** Where Gail's fingers are in `arms: "plug"`. Put the socket here. */
export const GAIL_PLUG: XY = [66, -67];

const f1 = (n: number) => +n.toFixed(1);
const mix = (a: XY, b: XY, k: number): XY => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const unit = (x: number, y: number): XY => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const deg = (a: XY, b: XY) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

/** A sleeve, or a shin: from `a` to `b`, by way of `c` and `d`. The end at `a`
 *  is left open, so it grows out of the shoulder instead of being stuck on it. */
function tube(a: XY, c: XY, d: XY, b: XY, wa: number, wb: number, fill: string, o: Ink = {}): string {
  const off = (z: XY, p: XY, q: XY, w: number) => { const u = unit(q[0] - p[0], q[1] - p[1]); return `${f1(z[0] - u[1] * w)},${f1(z[1] + u[0] * w)}`; };
  const side = (k: number): string[] => [off(a, a, c, wa * k), off(c, a, d, (wa * 0.62 + wb * 0.38) * k), off(d, c, b, (wa * 0.38 + wb * 0.62) * k), off(b, d, b, wb * k)];
  const l = side(0.5), r = side(-0.5);
  return path(`M${l[0]} C${l[1]} ${l[2]} ${l[3]} L${r[3]} C${r[2]} ${r[1]} ${r[0]}`, fill, { s: 2.6, ...o });
}
/** The same, when it only bends once. */
const limb = (a: XY, c: XY, b: XY, wa: number, wb: number, fill: string, o: Ink = {}) => tube(a, mix(a, c, 0.67), mix(b, c, 0.67), b, wa, wb, fill, o);

/** The near arm, folded: out from the shoulder at `a`, round the point of the
 *  elbow at `e`, along to the wrist at `b`, and back to a crease. */
function fold(a: XY, e: XY, b: XY, fill: string): string {
  const u = unit(b[0] - e[0], b[1] - e[1]), p = (z: XY, k: number, n: number) => `${f1(z[0] + u[0] * k + u[1] * n)},${f1(z[1] + u[1] * k - u[0] * n)}`;
  return path(`M${a} Q${a[0] - 12},${a[1] + 4} ${e[0] - 1},${e[1] - 12} Q${e} ${p(e, 12, 0)} L${p(b, 0, -6.5)} L${p(b, 0, 6.5)} L${p(e, 20, 13)} q-4,-1 ${f1((a[0] - e[0]) * 0.2 - 4)},${f1((a[1] - e[1]) * 0.2)}`, fill, { s: 2.6 });
}

interface Step { x: number; up: number; tilt: number }
/** One foot, `p` of the way round. On the floor it goes back at one speed, always. */
function foot(p: number, duty: number, lift: number): Step {
  const s = (CREW_FAR * duty) / 2;
  if (p < duty) return { x: s - CREW_FAR * p, up: 0, tilt: p < duty * 0.25 ? -14 + (56 * p) / duty : Math.max(0, (p / duty - 0.6) * 55) };
  const q = (p - duty) / (1 - duty);
  return { x: -s + 2 * s * q * q * (3 - 2 * q), up: Math.sin(q * Math.PI) * lift, tilt: 22 - 36 * q };
}
/** The ankle, for a shoe that rolls over its heel and then its toe. */
function ankle(f: Step, heel: number, toe: number, h: number): XY {
  const a = (f.tilt * Math.PI) / 180, cx = f.tilt > 0 ? toe : heel;
  return [f.x + cx - (cx * Math.cos(a) - h * Math.sin(a)), 1 - f.up - (cx * Math.sin(a) + h * Math.cos(a))];
}
const turn = (p: XY, r: number, inner: string) => at(f1(p[0]), f1(p[1]), inner, 1, f1(r));

/** Two eyes, the same ones everybody has. */
const eyes = (x1: number, x2: number, y: number, r: number, dx: number, lid = "", drop = 0) =>
  [x1, x2].map((x) => circ(x, y, r, "#fff6ea", { s: 2 }) + `<circle cx="${x + dx}" cy="${y + 0.6}" r="${r * 0.42}" fill="${INK}"/>` +
    (lid ? `<path d="M${x - r - 0.6},${y - 0.4 - drop} a${r + 0.6},${r + 0.6 - drop} 0 0 1 ${2 * r + 1.2},0z" fill="${lid}" stroke="${INK}" stroke-width="1.8"/>` : "")).join("");

/** What the head's on. Goes under the shirt. */
const neck = (skin: string, x = 0, y = 0) => at(x, y, path("M-9,-16 V4 Q0,16 9,4 V-16", skin, { s: 2.4 }));

/** An open hand. The wrist is (0, 0), the fingers go right, the thumb is up. */
const palm = (p: XY, r: number, skin: string, flip = 1) =>
  turn(p, r, `<g transform="scale(1,${flip})">` + path("M-1,-5 Q2,-6 4,-6 Q5,-13 9,-13 Q12,-12 10,-6 L18,-5 Q21,-3 18,-1 Q22,1 18,3 Q19,6 13,6 Q5,8 -1,5Z", skin, { s: 2.2 }) + path("M12,-1 h6 M12,2.6 h5", "none", { s: 1.3 }) + "</g>");
/** A hand with something in it. */
const fist = (p: XY, r: number, skin: string) =>
  turn(p, r, path("M-6,-5 Q0,-9 6,-5 Q9,0 6,5 Q0,9 -6,5 Q-9,0 -6,-5", skin, { s: 2.2 }) + path("M2,-3.4 h4.6 M2.4,0 h5 M2,3.4 h4.6", "none", { s: 1.3 }));

// ---- Brayden. The podium went to the belt, and so did the suit. ----------------

const B = { skin: "#eeb48c", dark: "#d18f6a", suit: "#2b3f7a", lapel: "#35509c", deep: "#23356a", trunks: "#37a597", trunksDk: "#23776d", shoe: "#a5673f", shoeDk: "#7a4636" };

/** His head, line for line from cast.ts, plus the one time it goes quiet. */
function braydenHead(o: { talk?: boolean; blink?: boolean; peace?: boolean }): string {
  let t = path("M-20,-44 Q-20,-64 0,-64 Q20,-64 20,-44 Q21,-24 11,-13 Q0,-4 -11,-13 Q-21,-24 -20,-44", B.skin, { s: 2.8 });
  t += `<path d="M11,-62 Q21,-56 19,-42 Q20,-24 10,-13 Q5,-9 2,-8 Q15,-26 11,-62" fill="${B.dark}" opacity=".45"/>`;
  t += circ(-21, -39, 4.4, B.skin, { s: 2.2, ry: 6 }) + circ(21, -39, 4.4, B.dark, { s: 2.2, ry: 6 });
  t += path("M-21,-46 Q-27,-72 -6,-76 Q14,-86 25,-68 Q27,-56 21,-46 Q20,-58 10,-60 Q-6,-54 -14,-60 Q-20,-56 -21,-46", "#c98a3a", { s: 2.6 }) + `<path d="M-12,-68 q12,-8 28,0 M-8,-62 q12,-4 22,-1" stroke="#f0c070" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  t += o.peace ? path("M-14,-41 q6,5 12,0 M4,-41 q6,5 12,0", "none", { s: 2.6 }) : o.blink ? path("M-13.6,-41 h11.2 M4.4,-41 h11.2", "none", { s: 2.6 }) : eyes(-8, 10, -41, 5.6, 1.6);
  t += path(o.peace ? "M-15,-50 q6,-3.4 13,-.6 M4,-50.6 q7,-2.8 13,.6" : "M-15,-51 q7,-4 13,-1 M4,-52 q7,-3 13,1", "none", { s: 3, sc: "#8a5a20" });
  t += path("M1,-38 q5,7 -1,9", "none", { s: 2, sc: "#a8633f" });
  t += o.peace ? path("M-8,-21 Q1,-14.5 11,-21.5", "none", { s: 2.4 })
    : o.talk ? path("M-12,-24 Q1,-19 14,-25 Q13,-10 1,-10 Q-10,-10 -12,-24", "#5a1a22", { s: 2.2 }) + `<path d="M-10,-23 Q1,-18 12,-24 L11,-19 Q1,-14 -9,-18Z" fill="#fff"/>`
    : path("M-12,-24 Q1,-19 14,-25 Q11,-13 1,-13 Q-9,-13 -12,-24", "#fff", { s: 2.2 }) + `<path d="M-4,-21 v7 M2,-20 v7 M8,-21.5 v7" stroke="#b9a8b0" stroke-width="1"/>`;
  return t + path("M-22,-44 Q-24,-80 2,-80 Q24,-80 23,-44", "none", { s: 3 }) + circ(-22, -39, 5, "#2d2640", { ry: 7.5 }) + path("M-22,-32 Q-20,-14 -9,-13", "none", { s: 2.4 }) + circ(-8, -13, 2.8, "#2d2640", { s: 1.4 });
}

/** Regatta season. */
const boat = (x: number, y: number, r: number) =>
  at(x, y, `<path d="M.7,-7 V2 H6Z M-.7,-5 V2 H-4.8Z M-6.4,3.4 H6.6 L4,7 H-4Z" fill="#fff" stroke="#fff" stroke-width=".8" stroke-linejoin="round"/>`, 0.88, r);

export function braydenBody(o: { walk?: number; talk?: boolean; blink?: boolean; arms?: "down" | "open" | "heart"; peace?: boolean } = {}): string {
  const w = o.walk, duty = 0.56, go = w != null;
  const fa = go ? foot((w + 0.5) % 1, duty, 5) : { x: 12, up: 0, tilt: 0 }, ne = go ? foot(w, duty, 5) : { x: -12, up: 0, tilt: 0 };
  // He glides. There's barely a dip in it.
  const dip = go ? 2.6 * Math.cos(w * Math.PI * 2) ** 2 : 0;
  const leg = (hx: number, f: Step, far: boolean) => {
    const hip: XY = [hx, dip - 64], an = ankle({ ...f, x: f.x + hx * 0.35 }, -9, 14, 8), knee = mix(hip, an, 0.52);
    knee[0] += 1.5 + f.up * 1.3;
    const hang = deg(hip, knee) - 90;
    return limb(mix(hip, knee, 0.4), knee, an, 15, 10, far ? B.dark : B.skin) + path(`M${f1(knee[0] - 2.6)},${f1(knee[1] + 8)} q2.4,2 5,-.2`, "none", { s: 1.5, sc: "#a8633f" }) +
      turn(an, f.tilt, path("M-9,8 Q-12,0 -8,-4 Q-4,-1 3,-3 Q8,0 13,1.4 Q18,3 17,8Z", far ? B.shoeDk : B.shoe, { s: 2.4 }) + path("M-10,5.6 H17 Q18,9 15,9 H-8 Q-11,9 -10,5.6Z", "#fff6e6", { s: 1.8 }) + path("M2,-1.6 l3.4,4 M5.6,-.2 l2.8,3", "none", { s: 1.7, sc: "#fff6e6" })) +
      turn(hip, hang, path("M-12,-6 L-14.5,31 Q0,35 14.5,31 L12,-6", far ? B.trunksDk : B.trunks, { s: 2.6 }) + path("M-14,26.6 Q0,30.6 14,26.6", "none", { s: 1.8, sc: "#fff" }) + (far ? boat(-4, 19, 5) + boat(6.4, 12, -8) : boat(-5.4, 13, -6) + boat(6, 19.5, 7)));
  };
  let t = circ(2, 1, 32, INK, { ry: 7, s: 0, x: 'opacity=".45"' }) + path(`M-18.5,${f1(dip - 72)} v12 Q0,${f1(dip - 49)} 18.5,${f1(dip - 60)} v-12Z`, B.trunksDk, { s: 2.6 }) + leg(9, fa, true) + leg(-9, ne, false);
  t += `<g transform="translate(0,${f1(dip)})">`;

  // Both hands go first. The near one's a little late.
  const sw = go ? foot((w + 0.5) % 1, duty, 5).x / (CREW_FAR * duty / 2) : 0;
  const cuff = (d: XY, b: XY) => { const u = unit(b[0] - d[0], b[1] - d[1]); return limb(mix(d, b, 0.7), mix(d, b, 0.9), [b[0] + u[0] * 4, b[1] + u[1] * 4], 10.6, 10.6, "#fff", { s: 2 }); };
  const sleeve = (a: XY, c: XY, d: XY, b: XY, far: boolean, hand: string) => hand + cuff(d, b) + tube(a, c, d, b, 17, 13.5, far ? B.deep : B.suit);
  const folded = (e: XY, b: XY, hand: string) => hand + cuff([e[0], e[1] - 6], b) + fold([-16, -113], e, b, B.suit);
  const rest = (x: number, y: number, k: number, skin: string) => at(x, y, `<g transform="scale(${k},1)">` + path("M-6,-4 Q-8,4 -6,9 Q-3,13 2,11 Q7,9 6,2 L5.6,-4Z", skin, { s: 2.2 }) + path("M-2.6,7 v4 M1.4,6.6 v3.6", "none", { s: 1.3 }) + "</g>");
  const farArm = o.arms === "open" ? sleeve([13, -108], [30, -100], [44, -92], [54, -112], true, palm([57, -117], -56, B.dark))
    : go ? sleeve([13, -108], [28, -100], [30, -84], [52 - sw * 4, -96], true, palm([56 - sw * 4, -98], -24, B.dark))
    : sleeve([13, -108], [30, -101], [33, -88], [32, -71], true, rest(32, -65, -1, B.dark));
  const down = () => sleeve([-13, -108], [-30, -101], [-34, -88], [-32, -71], false, rest(-32, -65, 1, B.skin));
  const nearArm = o.arms === "open" ? sleeve([-13, -108], [-30, -100], [-44, -92], [-54, -112], false, palm([-57, -117], -124, B.skin, -1))
    : o.arms === "heart" ? folded([-37, -74], [-8, -87], palm([-5, -88], -16, B.skin))
    : go ? folded([-31 + sw * 2, -70], [21 + sw * 6, -79], palm([25 + sw * 6, -79.6], -9, B.skin)) : down();

  t += farArm;
  // The trunks, up where the jacket should have been longer, and the string.
  t += path("M-13,-72 L-12,-57.6 Q0,-50 12,-57.6 L13,-72Z", B.trunks, { s: 0 }) + path("M-1,-70 Q-6,-64 -4,-57 M1,-70 Q5,-64 3,-55", "none", { s: 1.8, sc: "#fff" });
  t += path("M-16,-115 Q-29,-110 -27,-64 Q-17,-58 -7,-62 L0,-73 L8,-62 Q17,-58 27,-64 Q29,-110 16,-115 Q0,-120 -16,-115", B.suit, { s: 2.6 });
  t += neck(B.dark, 0, -117) + path("M-14,-121 Q0,-109 14,-121 L1,-78Z", "#8d95a6", { s: 0 }) + path("M-13,-120.4 Q0,-109 13,-120.4", "none", { s: 2.2 }) + path("M-4.4,-111 v12 M4.8,-111 v12", "none", { s: 1.8, sc: "#fff" });
  t += path("M14.6,-123 L1,-79 L11,-91 L19,-92 L16,-98 L22,-101 Q22,-115 14.6,-123Z", B.deep, { s: 2.2 }) + path("M-14.6,-123 L1.4,-79 L-10,-91 L-17.6,-93 L-14.6,-98.6 L-20,-102 Q-21,-115 -14.6,-123Z", B.lapel, { s: 2.2 });
  t += path("M1,-79 L0,-72", "none", { s: 2.2 }) + circ(3, -75, 1.8, "#e0a33a", { s: 1.2 });
  t += rect(9, -93, 14, 10, "#fff", { s: 1.6 }) + path("M12,-90 h8 M12,-86.6 h5", "none", { s: 1.4 });
  t += at(0, -117, braydenHead(o)) + nearArm;
  return t + "</g>";
}

// ---- Gail. Channel 6. She does the weather. ------------------------------------

const G = { skin: "#b9794f", dark: "#935a38", hair: "#2a1b22", shine: "#5f3f45", red: "#b3202c", deep: "#8a1722", trouser: "#3a3152", trouserDk: "#2a2340", boot: "#ffcf3d", bootDk: "#d99a2b", line: "#6d3f25" };

/** Curls, held back, more or less. From a distance it's cumulus. */
const curls = path("M-19,-46 Q-31,-42 -34,-52 Q-43,-58 -36,-67 Q-38,-78 -26,-78.6 Q-21,-88 -9,-83.6 Q1,-90 10,-83 Q22,-85 23,-74.6 Q31,-70 25,-61 Q27,-52 19,-48Z", G.hair, { s: 2.6 }) +
  path("M-30,-60 q-2,-8 5,-9 M-22,-74 q4,-7 11,-3 M-2,-81 q6,-5 11,1 M-27,-50 q-4,-2 -3,-5", "none", { s: 2.4, sc: G.shine });

function gailHead(o: { talk?: boolean; blink?: boolean; glad?: boolean }): string {
  let t = curls + path("M-20,-44 Q-20,-64 0,-64 Q20,-64 20,-44 Q20,-24 11,-13 Q0,-5 -11,-13 Q-20,-24 -20,-44", G.skin, { s: 2.8 });
  t += `<path d="M11,-62 Q21,-56 19,-42 Q19,-24 10,-13 Q5,-9 2,-8 Q15,-26 11,-62" fill="${G.dark}" opacity=".55"/>`;
  t += circ(-21, -38, 4.2, G.skin, { s: 2.2, ry: 6 }) + circ(21, -38, 4.2, G.dark, { s: 2.2, ry: 6 }) + circ(-21.6, -30, 2.4, "#ffd166", { s: 1.4 }) + circ(21.6, -30, 2.4, "#e0a33a", { s: 1.4 });
  // The band is doing its best.
  t += path("M-21,-47 Q-22,-66 0,-67 Q22,-66 21,-47 Q16,-57 1,-57 Q-14,-57 -21,-47", G.hair, { s: 2.4 }) + path("M-22,-55 Q-19,-72 0,-72.5 Q19,-72 22,-55 L21,-48.6 Q17,-64 0,-64.6 Q-17,-64 -21,-48.6Z", "#37a597", { s: 2.2 });
  t += o.blink ? path("M-13.6,-39 h11.2 M4.4,-39 h11.2", "none", { s: 2.6 }) : eyes(-8, 10, -40, 5.8, 1.6, o.glad ? "" : G.skin, 1.4);
  t += path("M-13,-31.6 q4,2 8,.4 M7,-31.2 q4,1.6 7,-.6", "none", { s: 1.4, sc: G.line });
  // One eyebrow's heard this before.
  t += path(o.glad ? "M-15,-51 q6,-5 12,-2 M4,-53 q6,-4 12,1" : "M-15,-48.6 q6,-3 12,-.4 M4,-51.6 q6,-5 12.6,-.6", "none", { s: 3, sc: G.hair });
  t += path("M1,-37 q5,7 -1,9", "none", { s: 2, sc: G.line });
  return t + (o.talk ? path("M-6,-21.6 Q3,-24 11,-22.6 Q11,-12.4 3,-12.4 Q-5,-13 -6,-21.6", "#5a1a22", { s: 2.2 }) + path("M-4,-21 Q3,-22.6 9.4,-21.6 L9,-19 Q3,-18.6 -3.4,-18.8Z", "#fff", { s: 0 })
    : o.glad ? path("M-9,-22.6 Q2,-20 13,-24 Q11,-13 2,-13 Q-7,-13.4 -9,-22.6", "#fff", { s: 2.2 })
    : path("M-6,-19 Q4,-16 11,-22.6 q1.6,-.6 2,-2", "none", { s: 2.4 }));
}

/** The microphone, held at (0, 0), pointing up. */
const mike = (label = "") =>
  path("M-3,12 L-3.6,-6 H3.6 L3,12Z", "#2d2640", { s: 2 }) + circ(0, -27, 6.6, "#2d2640", { s: 2.2, ry: 7.4 }) + path("M-3,-30 q2,-2 4,-1.6", "none", { s: 1.6, sc: "#8d82a8" }) +
  rect(-9, -21, 18, 16, "#ffd166", { s: 2.2 }) + (label ? text(label, 0, -7.6, 15, INK, { align: "middle" }) : poly([[3.4, -21], [9, -21], [9, -5], [3.4, -5]], "#d99a2b", { s: 0 }) + rect(-9, -21, 18, 16, "none", { s: 2.2 }));

/** The camera. The shoulder's at (0, 0), and it's been there for years. */
function camera(on: boolean): string {
  let t = rect(-62, -27, 16, 24, "#2d2640", { s: 2.4, x: 'rx="2"' }) + path("M-48,-32 H20 Q23,-32 23,-29 V-5 Q23,-2 20,-2 H-48Z", "#5b5577", { s: 2.6 }) + path("M-48,-12 H23 V-5 Q23,-2 20,-2 H-48Z", "#423c5e", { s: 0 }) + path("M-48,-32 H20 Q23,-32 23,-29 V-5 Q23,-2 20,-2 H-48Z", "none", { s: 2.6 });
  t += path("M-41,-27 v11 M-46.5,-21.5 h11 M-45,-25.4 l8,8 M-37,-25.4 l-8,8", "none", { s: 1.5, sc: "#ffd166" }) + circ(-41, -21.5, 3, "#ffd166", { s: 0 });
  // Barrel, focus ring, hood, glass.
  t += rect(23, -26, 15, 19, "#2d2640", { s: 2.4 }) + path("M28,-26 v19 M32.6,-26 v19", "none", { s: 1.6, sc: "#8590b3" }) + path("M38,-27 L52,-32 V-1 L38,-6Z", "#1d1530", { s: 2.6 }) + path("M52,-30 Q56,-16.5 52,-3Z", "#7fc4d8", { s: 2 });
  // The light everybody's here for.
  t += (on ? `<circle cx="17" cy="-37" r="22" fill="url(#glow)"/>` : "") + rect(11.6, -35, 11, 4, "#2d2640", { s: 2 }) + path("M12.6,-35 Q12.6,-43 17,-43 Q21.4,-43 21.4,-35Z", on ? "#ff3b30" : "#4a1d2c", { s: 2 }) + (on ? `<circle cx="15.8" cy="-39.4" r="1.4" fill="#fff" opacity=".9"/>` : "");
  return t;
}

export function gailBody(o: { walk?: number; talk?: boolean; blink?: boolean; on?: boolean; arms?: "film" | "plug" | "open" } = {}): string {
  const down = o.arms === "plug", w = down ? undefined : o.walk, duty = 0.5, go = w != null;
  const fa = go ? foot((w + 0.5) % 1, duty, 9) : { x: down ? 24 : 12, up: 0, tilt: 0 }, ne = go ? foot(w, duty, 9) : { x: down ? -20 : -12, up: 0, tilt: down ? 10 : 0 };
  const dip = go ? 4 * Math.cos(w * Math.PI * 2) ** 2 : 0;
  // Everything above the belt turns about the hips. P is where a point ends up.
  const hip: XY = down ? [-14, -46] : [0, dip - 60], lean = down ? 27 : go ? 1.6 * Math.sin(w * Math.PI * 2) : 0, r = (lean * Math.PI) / 180;
  const P = (x: number, y: number): XY => [f1(hip[0] + x * Math.cos(r) - (y + 60) * Math.sin(r)), f1(hip[1] + x * Math.sin(r) + (y + 60) * Math.cos(r))];
  const put = (p: XY, inner: string, turned = 0) => turn(p, turned, inner);
  const leg = (h: XY, f: Step, far: boolean, bend: number) => {
    const an = ankle(f, -11, 16, 9), knee = mix(h, an, 0.48);
    knee[0] += bend + f.up * 1.2;
    const c = far ? G.bootDk : G.boot, top = mix(knee, an, down ? 0.2 : 0.1);
    // Boots on a dry day. She was told "cloud".
    return limb(h, down ? mix(h, knee, 0.8) : mix(h, knee, 0.6), mix(knee, an, 0.24), 20, 17, far ? G.trouserDk : G.trouser) +
      turn(an, f.tilt, path("M-11,9 Q-13,-2 -9,-8 H8 Q10,-2 16,0 Q22,3 20,9Z", c, { s: 2.6 })) + limb(top, mix(top, an, 0.5), an, 20, 18, c) +
      turn(an, f.tilt, path("M-9.6,7 Q-11.4,-2 -8,-8 L7,-6 Q9,-1 15,1.4 Q19,3.6 18.6,7Z", c, { s: 0 }) + path("M-12,6.4 H20.4 Q21,10 18,10 H-9 Q-12,10 -12,6.4Z", "#a86f22", { s: 2 }) + (far ? "" : path("M8,-.6 q5,1 6.6,3", "none", { s: 1.8, sc: "#fff3c4" }))) +
      turn(top, deg(top, an) - 90, path("M-11,-3 h22 v5.6 h-22z", far ? "#b97f20" : "#ffe08a", { s: 2.2 }));
  };
  let t = circ(down ? 6 : 2, 1, down ? 40 : 33, INK, { ry: 7, s: 0, x: 'opacity=".45"' });
  t += down ? leg([-8, -46], fa, true, 24) + circ(-21, -47, 13, G.trouser, { s: 2.6 }) + leg([-18, -46], ne, false, 27) : leg([8, hip[1] - 2], { ...fa, x: fa.x + 2 }, true, 1) + leg([-8, hip[1] - 2], { ...ne, x: ne.x - 2 }, false, 1);
  const cam = P(17, -116), hold: XY = [cam[0] + 29, cam[1] - 1];
  // Thirty feet of extension cord, and this end of it.
  const tail = `M${P(-43, -124)} C${P(-60, -120)} ${P(-54, -72)} ${P(-18, -72)}`;
  t += path(tail, "none", { s: 7 }) + path(tail, "none", { s: 3.2, sc: "#ff8a3a" }) + put(cam, camera(!!o.on), down ? 5 : lean);
  t += put(hip, at(0, 60, path("M-16,-110 Q-28,-106 -26,-60 Q0,-53 26,-60 Q28,-106 16,-110 Q0,-116 -16,-110", G.red, { s: 2.6 }) + `<path d="M9,-110 Q26,-106 25,-61 Q16,-57 8,-57 Q15,-84 9,-110" fill="${G.deep}"/>` +
    neck(G.dark, 0, -114) + path("M-13,-119 L1,-104 L13,-119 L1,-82Z", "#fff6e6", { s: 2 }) + path("M13,-120.6 L1,-82 L11,-90 L18,-92 L15.4,-97 L21,-102 Q20,-113 13,-120.6Z", G.deep, { s: 2.2 }) + path("M-13,-120.6 L1.4,-82 L-9,-90 L-16,-92 L-13.4,-97 L-19,-102 Q-19,-113 -13,-120.6Z", "#d13a44", { s: 2.2 }) + path("M1,-82 V-57", "none", { s: 2.2 }) + circ(5, -76, 1.8, "#e0a33a", { s: 1.2 })), lean);
  t += fist(hold, -80, G.dark) + tube(P(14, -104), P(32, -100), [hold[0] - 8, hold[1] + 33], [hold[0] - 2, hold[1] + 7], 16, 12.5, G.deep);
  t += put(P(0, -114), gailHead({ ...o, glad: o.arms === "open" }), down ? 9 : 0);
  if (down) {
    // Both hands full, so the microphone goes where a newspaper would.
    const s = P(-13, -104);
    t += put(P(-13, -88), mike(), -62) + turn([GAIL_PLUG[0] - 13, GAIL_PLUG[1]], 8, path("M-2,-5 Q4,-7 8,-4.4 L13,-1.6 Q14,.6 11,.8 L13,2.4 Q12,5 8,5 Q2,6.6 -2,5Z", G.skin, { s: 2.2 }) + path("M5,.4 h5", "none", { s: 1.3 })) +
      tube(s, [s[0] - 8, s[1] + 16], [s[0] + 20, s[1] + 38], [GAIL_PLUG[0] - 14, GAIL_PLUG[1]], 17, 12.5, G.red);
  } else if (o.arms === "open") t += put(P(-58, -116), mike(), -24) + fist(P(-57, -115), 160, G.skin) + tube(P(-13, -104), P(-30, -99), P(-46, -90), P(-54, -109), 16, 12.5, G.red);
  else t += put(P(66, -80), mike(), 16) + fist(P(65, -79), -10, G.skin) + put(hip, at(0, 60, fold([-16, -109], [-17, -65], [59, -78], G.red)), lean);
  return t;
}

/** From the collar up, with the 6 the right way round. */
export function gail(o: { talk?: boolean; blink?: boolean } = {}): string {
  let t = path("M-47,40 Q-47,0 -16,-8 L16,-8 Q47,0 47,40Z", G.red, { s: 2.6 }) + path("M18,-7 Q46,0 46,39 L22,39Z", G.deep, { s: 0 });
  t += neck(G.dark) + path("M-16,-12 L0,8 L16,-12 L8,40 H-8Z", "#fff6e6", { s: 2.2 }) + path("M-18,-11 L-4,40 L-20,40 L-30,14 L-20,12 L-29,4 Q-26,-6 -18,-11Z", "#d13a44", { s: 2.2 }) + path("M18,-11 L4,40 L20,40 L30,14 L20,12 L29,4 Q26,-6 18,-11Z", G.deep, { s: 2.2 });
  t += gailHead(o) + at(25, 12, mike("6"), 1, -14) + path("M45,40 Q46,27 35,18 L24,25 Q30,31 28,40Z", G.red, { s: 2.4 }) + fist([27, 17], -24, G.skin);
  return t;
}
