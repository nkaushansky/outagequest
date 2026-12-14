// The revolving door at headquarters. Walt oiled it. Drawn in slices, so people
// can be put in the middle of it. The floor of the drum is centred on (0, 0).
import { circ, path, poly, rect } from "./kit";

export const DOOR = { r: 68, top: -188, box: [-86, -212, 172, 236] as [number, number, number, number], steps: 10 };
const { r: R, top: TOP } = DOOR;
const TILT = 9;

/** One leaf, at an angle. Positive depth is this side of the post. */
function leaf(a: number): { front: boolean; art: string } {
  const x = Math.cos(a) * (R - 5), d = Math.sin(a), y = d * TILT;
  const t = TOP + 16 + d * 3, thin = Math.abs(x) < 16;
  let art = poly([[0, TOP + 16], [x, t], [x, y], [0, 0]], "#d9eef6", { s: 2.2, x: `fill-opacity="${d < 0 ? 0.16 : 0.15}"` });
  if (!thin) {
    const k = x * 0.86, at = (f: number) => [x * f, y * f] as const;
    art += path(`M${at(0.22)[0]},${-92 + at(0.22)[1] * 0.6} L${k},${-92 + y * 0.6}`, "none", { s: 6 }) + path(`M${at(0.22)[0]},${-92 + at(0.22)[1] * 0.6} L${k},${-92 + y * 0.6}`, "none", { s: 2.6, sc: "#e0a33a" });
    art += poly([[x * 0.05, -16 + y * 0.05], [x, -16 + y], [x, y], [x * 0.05, y * 0.05]], "#a86f22", { s: 1.8 });
  }
  art += path(`M${x},${t} L${x},${y}`, "none", { s: 5.4 }) + path(`M${x},${t + 2} L${x},${y - 2}`, "none", { s: 2.4, sc: d < 0 ? "#a86f22" : "#e0a33a" });
  return { front: d >= 0, art };
}
/** `q` is how far through a quarter turn it is. Four leaves, so that's all there is to know. */
const leaves = (q: number, front: boolean) =>
  [0, 1, 2, 3].map((i) => leaf(((q + i) * Math.PI) / 2)).filter((l) => l.front === front).map((l) => l.art).join("");

/** Behind whoever's in there. */
export function doorBack(q: number): string {
  let s = circ(0, 0, R + 5, "#6f6699", { ry: TILT + 5, s: 2.4 }) + circ(0, -1, R - 2, "#8f86b4", { ry: TILT + 1, s: 1.4 });
  s += path(`M${-R},0 V${TOP + 10} Q0,${TOP + 2} ${R},${TOP + 10} V0 Q0,${-TILT * 2} ${-R},0Z`, "#24304e", { s: 0, x: 'opacity=".34"' });
  return s + leaves(q, false) + path(`M0,${TOP + 14} V0`, "none", { s: 7 }) + path(`M0,${TOP + 14} V0`, "none", { s: 3.4, sc: "#a86f22" });
}

/** In front of them: the near leaves, the curved sides, and all the brass. */
export function doorFront(q: number): string {
  let s = leaves(q, true);
  for (const k of [-1, 1]) {
    s += path(`M${k * R},${TOP + 10} Q${k * (R - 8)},${TOP + 16} ${k * 45},${TOP + 18} V${TILT - 1} Q${k * (R - 10)},${TILT - 4} ${k * R},0Z`, "#bfe0ee", { s: 2.4, x: 'fill-opacity=".16"' });
    s += path(`M${k * 62},${TOP + 40} L${k * 50},${TOP + 74}`, "none", { s: 3, sc: "#fff" }) + path(`M${k * 62},${TOP + 54} L${k * 53},${TOP + 80}`, "none", { s: 2, sc: "#fff" });
    s += path(`M${k * 45},${TOP + 18} V${TILT}`, "none", { s: 6.4 }) + path(`M${k * 45},${TOP + 18} V${TILT - 1}`, "none", { s: 3, sc: "#e0a33a" });
    s += path(`M${k * (R + 1)},${TOP + 8} V2`, "none", { s: 7.6 }) + path(`M${k * (R + 1)},${TOP + 8} V1`, "none", { s: 4, sc: k < 0 ? "#f0bd58" : "#c98a2c" });
  }
  // The lid.
  s += path(`M${-R - 8},${TOP - 14} Q0,${TOP - 26} ${R + 8},${TOP - 14} V${TOP + 10} Q0,${TOP + 24} ${-R - 8},${TOP + 10}Z`, "#e0a33a", { s: 2.8 }) +
    path(`M30,${TOP - 19} Q54,${TOP - 18} ${R + 8},${TOP - 14} V${TOP + 10} Q54,${TOP + 16} 30,${TOP + 17}Z`, "#a86f22", { s: 0, x: 'opacity=".75"' }) +
    path(`M${-R - 7},${TOP - 5} Q0,${TOP - 16} ${R + 7},${TOP - 5}`, "none", { s: 2, sc: "#ffe0a0" }) + path(`M${-R - 8},${TOP + 10} Q0,${TOP + 24} ${R + 8},${TOP + 10}`, "none", { s: 2.4 });
  return s;
}

/** PLEASE USE OTHER DOOR. It's laminated, so it's the law. Hangs from (0, 0). */
export const otherDoor = (words: (s: string, x: number, y: number, size: number) => string): string =>
  path("M-17,8 L0,-6 L17,8", "none", { s: 1.6, sc: "#57506e" }) + rect(-29, 8, 58, 37, "#fffdf4", { s: 2.4, x: 'rx="3"' }) + rect(-26, 11, 52, 7.4, "#f2b632", { s: 0 }) +
  words("PLEASE USE", 0, 27.6, 7.6) + words("OTHER DOOR", 0, 37.6, 7.6) + path("M-22,41 L-10,11 M14,41 L20,26", "none", { s: 2.4, sc: "#fff", x: 'opacity=".75"' });
