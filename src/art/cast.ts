// Everybody who isn't Mel. Busts sit with the collar at (0, 0);
// full figures stand with their feet at (0, 0).
import { INK, at, circ, path, poly, rect, text } from "./kit";
import { mel, type MelPose } from "./mel";

const eyes = (x1: number, x2: number, y: number, r: number, o: { lid?: string; dx?: number; shut?: boolean } = {}) =>
  o.shut
    ? path(`M${x1 - r},${y} h${r * 2} M${x2 - r},${y} h${r * 2}`, "none", { s: 2.6 })
    : [x1, x2].map((x) => circ(x, y, r, "#fff6ea", { s: 2 }) + `<circle cx="${x + (o.dx ?? 0.6)}" cy="${y + 0.6}" r="${r * 0.42}" fill="${INK}"/>` +
        (o.lid ? `<path d="M${x - r - 0.6},${y - 0.4} a${r + 0.6},${r + 0.6} 0 0 1 ${2 * r + 1.2},0z" fill="${o.lid}" stroke="${INK}" stroke-width="1.8"/>` : "")).join("");

// ---- Merle. Fences, mostly. --------------------------------------------

export function merle(o: { talk?: boolean; blink?: boolean } = {}): string {
  const skin = "#e0a27c", dark = "#bd7a58", hair = "#d9d4de";
  let t = path("M-46,40 Q-46,-2 -16,-9 L16,-9 Q46,-2 46,40Z", "#5f7f95", { s: 2.6 });
  t += path("M18,-8 Q44,-1 45,40 L24,40Z", "#3f5b70", { s: 0, x: 'opacity=".8"' }) + path("M-17,-10 L-3,10 L-24,12 Q-27,0 -17,-10Z", "#c99a62", { s: 2.2 }) + path("M17,-10 L3,10 L24,12 Q27,0 17,-10Z", "#b98850", { s: 2.2 });
  t += path("M-9,-16 h18 v10 l-9,12 l-9,-12z", dark, { s: 2 });
  t += path("M-21,-42 Q-21,-62 0,-62 Q21,-62 21,-42 Q22,-20 12,-10 Q0,-3 -12,-10 Q-22,-20 -21,-42", skin, { s: 2.8 });
  t += `<path d="M11,-60 Q22,-56 20,-40 Q21,-20 11,-11 Q4,-7 2,-7 Q15,-24 11,-60" fill="${dark}" opacity=".5"/>`;
  t += circ(-22, -38, 4.6, skin, { s: 2.2, ry: 6.4 }) + circ(22, -38, 4.6, dark, { s: 2.2, ry: 6.4 });
  t += `<path d="M-22,-47 q-3,8 1,14 M22,-47 q3,8 -1,14" stroke="${hair}" stroke-width="5" fill="none"/>`;
  t += eyes(-9, 10, -39, 6, { lid: skin, dx: -0.8, shut: o.blink });
  t += path("M-17,-47 q7,-4 13,0 M5,-47 q7,-4 13,0", "none", { s: 4, sc: hair });
  t += path("M-3,-39 q-5,11 1,14 q6,2 8,-3 q0,-5 -4,-10", skin, { s: 2 });
  if (o.talk) t += circ(1, -14, 6, "#5a1a22", { ry: 4.6, s: 2 });
  t += path("M-17,-18 Q-11,-29 1,-24 Q12,-29 19,-18 Q13,-12 5,-17 Q1,-15 -3,-17 Q-11,-12 -17,-18", hair, { s: 2.2 });
  // The cap came free with something in 1991.
  t += path("M-24,-48 Q-26,-76 0,-77 Q26,-76 24,-48 Q0,-57 -24,-48", "#4f8a4c", { s: 2.6 }) + path("M-11,-72 q11,-5 22,0 l1,17 q-12,-3 -24,0z", "#f3ead2", { s: 1.6 }) + text("SEED", 0, -60, 7.4, "#4f8a4c", { align: "middle" });
  t += path("M-29,-45 Q-4,-60 31,-46 Q38,-41 29,-40 Q0,-51 -25,-40 Q-33,-41 -29,-45", "#3c6f3a", { s: 2.4 });
  return t;
}

/** His arm, along the truck's window sill. The sill is y = 0, his collar's at x = 0. */
export const merlesArm = (): string =>
  path("M-19,-9 Q-31,-8 -33,2 Q-34,11 -25,11 L-2,9 L-3,0 L-14,-1Z", "#5f7f95", { s: 2.4 }) + path("M-24,4 q5,-1 9,0", "none", { s: 1.8, sc: "#3f5b70" }) +
  path("M-3,0 q10,-2 13,3 q1,6 -5,6 l-7,0z", "#e0a27c", { s: 2 }) + path("M4,2.6 h5.6 M3.6,5.6 h5.6", "none", { s: 1.2, sc: "#8f5a3f" });

// ---- Brayden. VP of Incident Excellence. --------------------------------

export function brayden(o: { talk?: boolean; blink?: boolean } = {}): string {
  const skin = "#eeb48c", dark = "#d18f6a", hair = "#c98a3a";
  let t = path("M-48,40 Q-48,0 -16,-8 L16,-8 Q48,0 48,40Z", "#2b3f7a", { s: 2.6 });
  t += path("M-15,-9 Q0,8 15,-9 L22,40 H-22Z", "#8d95a6", { s: 2.2 }) + path("M-19,-10 L-6,40 L-30,40 Q-32,2 -19,-10Z", "#35509c", { s: 2.2 }) + path("M19,-10 L6,40 L30,40 Q32,2 19,-10Z", "#23356a", { s: 2.2 });
  t += path("M-5,4 v13 M5,4 v13", "none", { s: 1.8, sc: "#fff" });
  t += rect(24, 14, 15, 11, "#fff", { s: 1.6 }) + `<path d="M27,18h9M27,21h6" stroke="${INK}" stroke-width="1.4"/>`;
  t += path("M-9,-16 h18 v10 q-9,8 -18,0z", dark, { s: 2 });
  t += path("M-20,-44 Q-20,-64 0,-64 Q20,-64 20,-44 Q21,-24 11,-13 Q0,-4 -11,-13 Q-21,-24 -20,-44", skin, { s: 2.8 });
  t += `<path d="M11,-62 Q21,-56 19,-42 Q20,-24 10,-13 Q5,-9 2,-8 Q15,-26 11,-62" fill="${dark}" opacity=".45"/>`;
  t += circ(-21, -39, 4.4, skin, { s: 2.2, ry: 6 }) + circ(21, -39, 4.4, dark, { s: 2.2, ry: 6 });
  t += path("M-21,-46 Q-27,-72 -6,-76 Q14,-86 25,-68 Q27,-56 21,-46 Q20,-58 10,-60 Q-6,-54 -14,-60 Q-20,-56 -21,-46", hair, { s: 2.6 }) + `<path d="M-12,-68 q12,-8 28,0 M-8,-62 q12,-4 22,-1" stroke="#f0c070" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  t += eyes(-8, 10, -41, 5.6, { shut: o.blink }) + path("M-15,-51 q7,-4 13,-1 M4,-52 q7,-3 13,1", "none", { s: 3, sc: "#8a5a20" });
  t += path("M1,-38 q5,7 -1,9", "none", { s: 2, sc: "#a8633f" });
  // He has never once stopped smiling, including now.
  t += o.talk
    ? path("M-12,-24 Q1,-19 14,-25 Q13,-10 1,-10 Q-10,-10 -12,-24", "#5a1a22", { s: 2.2 }) + `<path d="M-10,-23 Q1,-18 12,-24 L11,-19 Q1,-14 -9,-18Z" fill="#fff"/>`
    : path("M-12,-24 Q1,-19 14,-25 Q11,-13 1,-13 Q-9,-13 -12,-24", "#fff", { s: 2.2 }) + `<path d="M-4,-21 v7 M2,-20 v7 M8,-21.5 v7" stroke="#b9a8b0" stroke-width="1"/>`;
  t += path("M-22,-44 Q-24,-80 2,-80 Q24,-80 23,-44", "none", { s: 3 }) + circ(-22, -39, 5, "#2d2640", { ry: 7.5 }) + path("M-22,-32 Q-20,-14 -9,-13", "none", { s: 2.4 }) + circ(-8, -13, 2.8, "#2d2640", { s: 1.4 });
  return t;
}

/** What the mattress store's television is showing. 80 x 60. */
export function onAir(o: { talk?: boolean; blink?: boolean; guest?: MelPose } = {}): string {
  return `<clipPath id="tube"><rect x="0" y="0" width="80" height="60" rx="5"/></clipPath><g clip-path="url(#tube)"><rect width="80" height="60" fill="#3c6fb8"/>` +
    `<path d="M0,12h80M0,26h80" stroke="#5f90d4" stroke-width="5" opacity=".5"/>` + at(o.guest ? 53 : 42, 46, brayden(o), 0.56) + (o.guest ? at(15, 106, mel({ ...o.guest, noShadow: true }), 0.56) : "") +
    `<rect y="47" width="80" height="13" fill="#b3202c"/><rect x="0" y="47" width="17" height="13" fill="#ffd166"/></g>` + text("6", 8.5, 57.5, 12, INK, { align: "middle" }) + text("STILL DOWN", 48, 56.6, 8, "#fff", { align: "middle" });
}

// ---- Craig. Waiting. ------------------------------------------------------

export function craig(o: { run?: number; talk?: boolean; blink?: boolean; bust?: boolean } = {}): string {
  const skin = "#b9794f", dark = "#935a38";
  const w = (o.run ?? 0) * Math.PI * 2;
  const legFor = (x: number, p: number, back: boolean) => {
    const up = Math.max(0, Math.sin(p)) * 17, kx = x + 7 + up * 0.75, ky = -42 - up * 0.65, fx = x + 2 - up * 0.1, fy = -5 - up * 1.15;
    const c = back ? dark : skin;
    return path(`M${x},-70 L${kx},${ky} L${fx},${fy}`, "none", { s: 15 }) + path(`M${x},-70 L${kx},${ky} L${fx},${fy}`, "none", { s: 10, sc: c }) +
      path(`M${fx - 7},${fy - 12.5} h14 v7 h-14z`, "#fff", { s: 2 }) +
      path(`M${fx - 9},${fy + 4} q-1,-10 8,-10 q10,0 16,5 q2,5 -3,6 q-11,1 -21,-1`, back ? "#c93a28" : "#ff5547", { s: 2.4 });
  };
  const bob = -Math.abs(Math.cos(w)) * 5;
  const swing = Math.sin(w) * 9, ex = -30 - swing * 0.4;
  let t = "";
  if (!o.bust) {
    t += circ(2, 1, 28, INK, { ry: 6, s: 0, x: 'opacity=".4"' }) + `<g transform="translate(0,${bob})">` + legFor(5, w + Math.PI, true) + legFor(-7, w, false);
    t += path("M-19,-84 H18 L22,-58 L4,-55 L-1,-66 L-5,-55 L-23,-58Z", "#2b3f7a", { s: 2.6 });
    const bx = 44 + swing, by = -100 - swing * 0.4, back = `M17,-112 Q${31 + swing * 0.3},-104 ${30 + swing * 0.5},-90 L${bx - 3},${by + 2}`;
    t += path(back, "none", { s: 13.5 }) + path(back, "none", { s: 8.6, sc: dark }) + circ(bx, by, 6, dark, { s: 2.4 }) + path(`M${bx - 0.5},${by - 2.4} h4 M${bx - 0.2},${by + 1} h4`, "none", { s: 1.5 });
    t += path(`M-17,-111 Q-32,-104 ${ex},-88`, "none", { s: 13.5 }) + path(`M-17,-111 Q-32,-104 ${ex},-88`, "none", { s: 8.6, sc: skin });
  } else t += `<g>`;
  t += path("M-20,-118 Q-25,-100 -20,-80 H19 Q25,-100 20,-118 Q9,-122 8,-110 Q0,-104 -8,-110 Q-9,-122 -20,-118", "#c6e34a", { s: 2.6 }) + `<path d="M-21,-96 H20.6" stroke="#f3ffd0" stroke-width="5"/>`;
  t += path("M-7,-124 h14 v12 q-7,6 -14,0z", dark, { s: 2 });
  t += path("M-19,-150 Q-20,-172 0,-172 Q20,-172 19,-150 Q19,-128 3,-120 Q-14,-123 -19,-150", skin, { s: 2.8 }) + `<path d="M10,-170 Q20,-165 18,-149 Q18,-129 4,-121 Q15,-136 10,-170" fill="${dark}" opacity=".5"/>`;
  t += circ(-20, -147, 4.2, skin, { s: 2.2, ry: 6 }) + circ(20, -147, 4.2, dark, { s: 2.2, ry: 6 });
  t += path("M-21,-157 Q-24,-182 0,-183 Q24,-182 21,-157 Q10,-164 0,-164 Q-12,-164 -21,-157", "#2a1b22", { s: 2.6 });
  t += path("M-22,-164 Q0,-173 22,-164 L22,-156 Q0,-165 -22,-156Z", "#fff6ea", { s: 2.2 }) + path("M-22,-160 Q0,-169 22,-160", "none", { s: 2.4, sc: "#ff5547" });
  t += eyes(-8, 9, -147, 6.6, { dx: o.bust ? 1.6 : -1.8, shut: o.blink }) + path("M-15,-156 q6,-3 12,1 M4,-155 q6,-4 12,-1", "none", { s: 2.6 });
  t += path("M1,-143 q5,4 0,7", "none", { s: 2, sc: "#6d3f25" });
  t += o.talk ? circ(1, -130, 5, "#5a1a22", { ry: 4.4, s: 2 }) : path("M-5,-131 h11", "none", { s: 2.4 });
  t += `<path d="M16,-160 q4,6 0,8 q-4,-2 0,-8" fill="#9fe0f0" stroke="${INK}" stroke-width="1.2"/>`;
  if (!o.bust) {
    const hx = -2 - swing, hy = -98 + swing * 0.5;
    t += path(`M${ex},-88 L${hx - 4},${hy + 1}`, "none", { s: 13.5 }) + path(`M${ex},-88 L${hx - 4},${hy + 1}`, "none", { s: 8.6, sc: skin }) + circ(hx, hy, 6.4, skin, { s: 2.4 }) + path(`M${hx + 1},${hy - 2.5} h4 M${hx + 1.4},${hy + 1} h4`, "none", { s: 1.5 });
    // His watch. It has questions.
    t += circ(hx - 10, hy + 2.6, 5, INK, { s: 1.6 }) + circ(hx - 10, hy + 2.6, 2.8, "#ff3b30", { s: 0 });
  }
  return t + "</g>";
}

// ---- Things with faces ------------------------------------------------------

/** The front door's face. */
export const doorFace = (talk: boolean): string =>
  path("M-34,-66 q0,-8 8,-8 h52 q8,0 8,8 v76 q0,8 -8,8 h-52 q-8,0 -8,-8z", "#e9f1fb", { s: 3.4 }) + path("M-26,-60 q0,-5 5,-5 h42 q5,0 5,5 v38 q0,5 -5,5 h-42 q-5,0 -5,-5z", "#173a4a", { s: 2.4 }) +
  circ(-11, -46, 4, "#7df3e1", { s: 0 }) + circ(11, -46, 4, "#7df3e1", { s: 0 }) + (talk ? circ(0, -32, 8, "#7df3e1", { s: 0, ry: 6 }) : path("M-12,-35 q12,10 24,0", "none", { s: 3.6, sc: "#7df3e1" })) +
  rect(-9, -9, 18, 17, "#241a38", { s: 2.2 }) + path("M-5,8 v-7 h10 v7", "#e0a33a", { s: 0 });

/** The gas pump, close up. */
export const pumpFace = (talk: boolean): string =>
  path("M-44,-74 h88 v96 h-88z", "#d94a3d", { s: 3.4 }) + rect(-35, -66, 70, 50, "#0f2436", { s: 2.6 }) + circ(0, -59, 2.6, "#ff3b30", { s: 1 }) +
  path("M-24,-47 h14 M10,-47 h14", "none", { s: 5, sc: "#7df3e1" }) + (talk ? rect(-18, -34, 36, 11, "#7df3e1", { s: 0 }) + path("M-12,-34 v11 M-6,-34 v11 M0,-34 v11 M6,-34 v11 M12,-34 v11", "none", { s: 1.6, sc: "#0f2436" }) : path("M-18,-28 h36", "none", { s: 4, sc: "#7df3e1" })) +
  [0, 1, 2].map((i) => rect(-30 + i * 22, -8, 16, 10, "#fff6ea", { s: 2 })).join("");

/** A delivery robot. Feet at (0, 0), about 62 wide. */
export function robot(o: { done?: boolean; talk?: boolean; face?: boolean } = {}): string {
  let t = circ(0, 1, 36, INK, { ry: 5, s: 0, x: 'opacity=".4"' });
  t += path("M24,-40 V-92", "none", { s: 3 }) + path("M24,-92 l20,6 l-20,7z", o.done ? "#35c2ae" : "#ff8a3a", { s: 2 });
  for (const x of [-20, 1, 21]) t += circ(x, -7, 8, "#2d2640", { s: 2.4 }) + circ(x, -7, 3, "#8d82a8", { s: 1.2 });
  if (o.done) t += path("M-30,-44 L-37,-72 L15,-75 L20,-46Z", "#d7e3ee", { s: 2.4 });
  t += path("M-31,-42 q0,-5 5,-5 h52 q5,0 5,5 l-2,28 q-1,4 -5,4 h-48 q-4,0 -5,-4z", "#f4f8fc", { s: 2.8 }) + path("M-31,-38 h62", "none", { s: 3.4, sc: "#ff8a3a" });
  // Facing the wall, so this is its back.
  if (o.face) t += rect(-20, -34, 40, 18, "#173a4a", { s: 2, x: 'rx="5"' }) + circ(-9, -25, 3, "#7df3e1", { s: 0 }) + circ(9, -25, 3, "#7df3e1", { s: 0 }) + (o.talk ? circ(0, -21, 3.4, "#7df3e1", { s: 0, ry: 2.4 }) : "");
  else t += rect(-19, -33, 38, 15, o.done ? "#2fb574" : "#fff", { s: 1.8, x: 'rx="2"' }) + text(o.done ? "DONE" : "FOR: 40", 0, o.done ? -22 : -22.4, o.done ? 9.5 : 7.8, o.done ? "#fff" : INK, { align: "middle" });
  return t;
}

/** What it was all for. Sits in the robot's open top. */
export const burrito = (): string =>
  `<g transform="translate(-3,-52) rotate(-24)">` + path("M-8,4 V-12 Q-8,-20 0,-20 Q8,-20 8,-12 V8Z", "#ecd3a0", { s: 2.2 }) + path("M-9,2 V-6 l4,-3 l4,3 l4,-3 l4,3 l2,-2 V10Z", "#cfd4de", { s: 2 }) +
  path("M-4,-1 l2,3 M4,-1 l-2,4", "none", { s: 1.3, sc: "#8d95a8" }) + path("M-4,-14 h1 M2,-16 h1 M3,-11 h1", "none", { s: 2, sc: "#a8743a" }) + "</g>";

/** The dog. Called shotgun. Collar at (0, 0). */
export const dog = (o: { pant?: boolean; blink?: boolean } = {}): string =>
  path("M-15,16 Q-16,-2 -8,-7 H8 Q16,-2 15,16Z", "#d9964f", { s: 2.4 }) + path("M-10,-2 q10,5 20,0", "none", { s: 6.4 }) + path("M-10,-2 q10,5 20,0", "none", { s: 3, sc: "#37a597" }) +
  // Head, then the ears, which have never once been up.
  path("M-15,-25 Q-15,-41 0,-41 Q15,-41 15,-25 Q15,-6 0,-6 Q-15,-6 -15,-25", "#d9964f", { s: 2.6 }) + path("M-3,-39.6 H3 L5,-24 H-5Z", "#fff1d8", { s: 0 }) +
  path("M-8,-40 Q-22,-43 -24,-25 Q-25,-9 -18,-9 Q-12,-10 -12,-24 Q-12,-33 -8,-40", "#6e3d22", { s: 2.4 }) + path("M8,-40 Q22,-43 24,-25 Q25,-9 18,-9 Q12,-10 12,-24 Q12,-33 8,-40", "#6e3d22", { s: 2.4 }) +
  (o.pant ? path("M-4,-11 h8 v11 q-4,6 -8,0z", "#ff8fa3", { s: 2 }) + path("M0,-8 v6", "none", { s: 1.2, sc: "#d95f7a" }) : path("M-1,-10 h6 v4 q-3,4 -6,0z", "#ff8fa3", { s: 1.8 })) +
  circ(0, -15.5, 10, "#fff1d8", { ry: 7.4, s: 2 }) + path("M-5.4,-21.6 q5.4,-2.4 10.8,0 q0,5 -5.4,6.4 q-5.4,-1.4 -5.4,-6.4", INK, { s: 1 }) + `<path d="M-3,-21 h3.4" stroke="#fff" stroke-width="1.4" opacity=".7"/>` + path("M0,-16 v3 M-5.4,-13.6 q2.7,3 5.4,.6 q2.7,2.4 5.4,-.6", "none", { s: 1.6 }) +
  (o.blink ? path("M-9.5,-27 h5 M4.5,-27 h5", "none", { s: 2.2 }) : circ(-7, -27, 2.7, INK, { s: 0 }) + circ(7, -27, 2.7, INK, { s: 0 }) + circ(-6.1, -28, 0.9, "#fff", { s: 0 }) + circ(7.9, -28, 0.9, "#fff", { s: 0 }));

/** Same-day. Nobody's driving. Faces left, wheels at y = 0. About 400 x 190. */
export const van = (): string =>
  circ(200, 2, 210, INK, { ry: 10, s: 0, x: 'opacity=".4"' }) +
  path("M10,-26 Q6,-70 34,-88 L74,-150 Q82,-164 104,-164 H386 Q398,-164 398,-150 V-20 H12Z", "#f4f8fc", { s: 4 }) +
  path("M12,-40 H398 V-20 H12Z", "#b9c6d6", { s: 3 }) + path("M46,-88 L82,-144 H140 V-84 H46Z", "#23384f", { s: 3.4 }) + `<path d="M62,-92 L92,-140 h14 L76,-92Z" fill="#fff" opacity=".2"/>` +
  path("M150,-154 V-34", "none", { s: 2.4 }) + path("M8,-52 h20 v14 h-18z", "#ffd166", { s: 2.6 }) +
  text("SAME DAY", 274, -99, 36, "#ff5547", { align: "middle", s: 2 }) + text("no driver, no problem", 270, -70, 17, "#2b3f7a", { align: "middle", font: "soft" }) +
  path("M104,-164 q4,-16 22,-16 q18,0 22,16z", "#2d2640", { s: 2.6 }) +
  [78, 318].map((x) => circ(x, -18, 29, "#1d1530", { s: 4 }) + circ(x, -18, 13, "#8d82a8", { s: 3 })).join("");

/** The pigeon. Fully operational. */
export const pigeon = (o: { peck?: boolean } = {}): string =>
  path("M-4,-2 v4 M3,-2 v4", "none", { s: 1.8, sc: "#e2604f" }) + path("M-16,-14 L-24,-11 L-15,-7 Q-4,0 7,-5 Q13,-9 11,-18 L-2,-18 Q-10,-18 -16,-14", "#8d95b5", { s: 2 }) + path("M-13,-12 q8,-4 14,1 q-6,5 -14,-1", "#6a7196", { s: 1.4 }) +
  (o.peck ? at(13, -12, circ(0, 0, 5.6, "#5f6a94", { s: 2 }) + circ(1.6, -1, 1.5, "#ffb020", { s: 0.8 }) + path("M5,1 l7,3 l-7,1z", "#e0a33a", { s: 1.2 }), 1, 30)
    : path("M4,-17 L5,-25 L13,-24 L12,-14Z", "#4f8a7c", { s: 1.6 }) + circ(9, -27, 5.6, "#5f6a94", { s: 2 }) + circ(10.6, -28, 1.5, "#ffb020", { s: 0.8 }) + path("M14,-27 l7,2 l-7,1.6z", "#e0a33a", { s: 1.2 }));

/** Merle's truck, facing right, wheels at y = 0. About 268 x 138. The cab
 *  window opening is at (138..214, -131..-84). */
export const truck = (): string =>
  circ(134, 1, 140, INK, { ry: 8, s: 0, x: 'opacity=".4"' }) +
  path("M6,-78 H118 L130,-130 Q133,-140 144,-140 H198 Q208,-140 212,-131 L226,-80 H250 Q264,-78 264,-62 V-24 H4 V-72 Q4,-78 6,-78", "#c9602f", { s: 3.2 }) +
  // The bed: posts, a roll of fence wire, and the side they're behind.
  path("M6,-78 H118 L117,-68 H6Z", "#8f3f1e", { s: 2.4 }) + path("M24,-64 l14,-44 l5,1 l-12,43z M52,-64 l6,-50 l5,0 l-4,50z M76,-64 l-2,-38 l5,0 l3,38z", "#a0764a", { s: 2 }) +
  circ(98, -75, 13, "none", { s: 6 }) + circ(98, -75, 13, "none", { s: 3, sc: "#b9b4c4" }) + circ(98, -75, 7, "none", { s: 5 }) + circ(98, -75, 7, "none", { s: 2.4, sc: "#d9d4de" }) +
  path("M5,-68 H117 V-52 H5Z", "#c9602f", { s: 2.4 }) + path("M4,-52 H264 V-36 H4Z", "#f3dfb8", { s: 2.4 }) +
  path("M138,-84 L146,-126 Q147,-131 152,-131 H194 Q200,-131 202,-125 L214,-84Z", "#2a1c38", { s: 3 }) +
  path("M122,-76 V-26 M220,-78 V-26", "none", { s: 2.2 }) + path("M126,-62 h13", "none", { s: 4.4 }) + path("M127,-62 h11", "none", { s: 2, sc: "#d9d4de" }) +
  circ(255, -62, 7, "#ffe9a8", { s: 2.4, ry: 8 }) + rect(246, -30, 24, 10, "#b9b4c4", { s: 2.4 }) + rect(-4, -30, 20, 10, "#b9b4c4", { s: 2.4 }) +
  [58, 220].map((x) => path(`M${x - 33},-24 a33,33 0 0 1 66,0z`, "#4a2416", { s: 2.4 }) + circ(x, -22, 23, "#1d1530", { s: 3.4 }) + circ(x, -22, 10, "#d9d4de", { s: 2.6 }) + circ(x, -22, 3.4, "#8d82a8", { s: 1.4 })).join("") +
  path("M18,-14 q60,6 14,-8", "none", { s: 0 });
