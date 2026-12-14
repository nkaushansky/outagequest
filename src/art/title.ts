// The title picture. The cloud is down.
import { INK, at, circ, path, poly, rect, text } from "./kit";
import { LETTERS } from "./letters";
import { mel } from "./mel";
import { pigeon } from "./cast";

const G = 590; // the street

const house = (x: number, w: number, h: number, wall: string, roof: string, sag = 0, lit = "#ff5547") =>
  rect(x, G - h, w, h, wall, { s: 3 }) + `<path d="M${x + w * 0.7},${G - h} h${w * 0.3} v${h} h${-w * 0.3}z" fill="#1a0f33" opacity=".28"/>` +
  path(`M${x - 12},${G - h + 4} L${x + w * 0.2},${G - h - 44 + sag} Q${x + w / 2},${G - h - 44 + sag * 1.6} ${x + w * 0.8},${G - h - 44 + sag} L${x + w + 12},${G - h + 4}Z`, roof, { s: 3 }) +
  [0.09, 0.69].map((k) => rect(x + w * k, G - h + 24, w * 0.22, 28, lit, { s: 2.6 }) + path(`M${x + w * (k + 0.11)},${G - h + 24} v28 M${x + w * k},${G - h + 38} h${w * 0.22}`, "none", { s: 2 })).join("") +
  path(`M${x + w * 0.44 - 6},${G} v-34 q0,-6 6,-6 h${w * 0.12} q6,0 6,6 v34z`, "#3a2350", { s: 2.6 });

const puff = (x: number, y: number, r: number) => at(x, y, path("M-34,12 q-14,-16 4,-24 q4,-20 24,-14 q16,-12 26,4 q20,2 14,20 q4,16 -16,16 q-14,10 -26,2 q-18,6 -26,-4z", "#f3d3c6", { s: 3 * 36 / r }) + path("M-12,6 q8,10 18,2", "none", { s: 2.4 * 36 / r, sc: "#b98fa0" }), r / 36);

export function picture(): string {
  let t = `<rect width="1280" height="720" fill="url(#sky)"/>`;
  // Sunrise, from behind the problem.
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, b = a + 0.17;
    t += `<path d="M640,470 L${(640 + Math.cos(a) * 1100).toFixed(0)},${(470 + Math.sin(a) * 1100).toFixed(0)} L${(640 + Math.cos(b) * 1100).toFixed(0)},${(470 + Math.sin(b) * 1100).toFixed(0)}Z" fill="#fff3c4" opacity=".16"/>`;
  }
  t += circ(640, 470, 330, "#fff0b8", { s: 0, x: 'opacity=".28"' });
  // Hills, and the tower that promised nothing.
  t += path("M-10,520 Q160,420 340,480 T700,470 T1010,450 T1300,490 V720 H-10Z", "#8a5a9a", { s: 0 }) + path("M-10,560 Q200,490 420,540 T900,520 T1300,550 V720 H-10Z", "#6b4487", { s: 0 });
  t += path("M196,540 L212,380 M284,540 L268,380 M240,590 V380 M203,470 H277 M208,430 L274,500 M272,430 L206,500", "none", { s: 5 }) +
    path("M180,318 Q180,276 240,266 Q300,276 300,318 V362 Q300,388 240,392 Q180,388 180,362Z", "#e9b7a0", { s: 3.6 }) + path("M262,271 Q300,280 300,318 V362 Q298,384 262,390Z", "#7a3f6a", { s: 0, x: 'opacity=".35"' }) + text("UPTIME", 240, 344, 21, INK, { align: "middle" });
  // Wires that used to go places.
  t += path("M1040,600 V330 M1012,356 h56 M1018,378 h44", "none", { s: 8 }) + path("M1014,352 Q1160,430 1300,360 M1066,352 Q1180,420 1300,340", "none", { s: 2.6 }) + path("M1014,352 Q960,400 930,505 q-4,16 6,22", "none", { s: 2.6 }) + path("M930,524 l-9,-5 M938,528 l3,-12 M934,530 l-4,9", "none", { s: 3, sc: "#ffe066" });
  // The far houses got off easy.
  t += house(-30, 130, 92, "#c97f9a", "#57307a") + house(118, 118, 74, "#9d7ac0", "#4a2a66") + house(1120, 130, 88, "#c97f9a", "#57307a") + house(1236, 120, 72, "#9d7ac0", "#4a2a66");
  t += house(262, 140, 96, "#e8a06a", "#7a2f5a") + house(892, 146, 100, "#d98aa8", "#63306f");
  // These did not.
  t += house(420, 138, 84, "#7fb0c9", "#7a2f5a", 20) + house(566, 150, 74, "#f0c27a", "#8a3350", 26) + house(726, 150, 84, "#86b58f", "#63306f", 20);
  // The cloud. It's down.
  const body = "M418,486 Q352,480 352,414 Q352,352 416,346 Q420,262 508,262 Q548,206 628,214 Q716,196 762,262 Q846,262 858,338 Q930,346 928,414 Q926,478 866,486 Q800,508 720,496 Q640,516 560,498 Q480,506 418,486Z";
  t += `<clipPath id="cl"><path d="${body}"/></clipPath>` + path(body, "#fff3ee", { s: 6 });
  t += `<g clip-path="url(#cl)"><path d="M340,440 Q640,510 940,430 V540 H340Z" fill="#c9a2c8"/><path d="M780,250 Q960,320 900,520 H800 Q880,380 780,250" fill="#dcbcd4"/><path d="M420,350 q10,-64 84,-74 M520,262 q40,-34 96,-34" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/></g>` +
    path("M520,262 q-30,10 -38,38 M762,262 q-26,2 -40,22 M858,338 q-22,-2 -36,10", "none", { s: 4, sc: "#b98fb8" });
  t += path("M530,330 l48,48 m0,-48 l-48,48 M704,330 l48,48 m0,-48 l-48,48", "none", { s: 15 });
  t += path("M584,438 Q640,400 700,438", "none", { s: 11 }) + path("M646,421 q34,0 34,12 v28 q0,17 -16,17 q-17,0 -17,-17z", "#ff8fa3", { s: 5 }) + path("M663,430 v26", "none", { s: 3 });
  // A tie would've been too much. A bandage isn't.
  t += at(812, 300, rect(-30, -11, 60, 22, "#f2c79a", { s: 3.4, x: 'rx="10"' }) + rect(-11, -11, 22, 22, "#e2ab78", { s: 0 }) + path("M-5,-4 v0.1 M5,-4 v0.1 M-5,4 v0.1 M5,4 v0.1", "none", { s: 3 }), 1, 34);
  for (const [x, y, r] of [[330, 566, 26], [372, 528, 40], [424, 562, 34], [952, 568, 26], [906, 528, 42], [852, 564, 34]] as const) t += puff(x, y, r);
  // Birds. The pole doesn't do anything else now.
  for (const [x, y, f] of [[1018, 350, -1], [1064, 350, 1], [884, 345, 1]] as const) t += `<g transform="translate(${x},${y}) scale(${1.1 * f},1.1)">${pigeon()}</g>`;
  // Street.
  t += rect(-10, G, 1300, 16, "#e0b7ae", { s: 3 }) + rect(-10, G + 16, 1300, 130, "#4b3a66", { s: 3 }) + `<path d="M-85,684 h90 M85,684 h90 M255,684 h90 M425,684 h90 M595,684 h90 M765,684 h90 M935,684 h90 M1105,684 h90 M1275,684 h90" stroke="#ffd166" stroke-width="7" opacity=".7"/>`;
  t += poly([[-10, 622], [1290, 622], [1290, 606], [-10, 606]], "#6a5488", { s: 0 });
  t += at(528, G + 26, mel({ pose: "phone" }), 0.86);
  return t;
}

export function logo(): string {
  // Set by hand, then dropped.
  const word = "OUTAGE QUEST", size = 128, k = size / 100, table = LETTERS["fat"]!;
  const tilt = [-3, 2, -1.5, 2, -2, 13, 0, 2, -2, 1.5, -2.5, 3], drop = [4, -3, 2, -4, 0, 15, 0, -2, 3, -3, 2, -2];
  const wide = [...word].reduce((s, c) => s + (c === " " ? 30 : table[c]![0] * k - 1), 0);
  const fit = 856 / wide;
  let x = (900 - 856) / 2, back = "", mid = "", top = "";
  [...word].forEach((c, i) => {
    const w = (c === " " ? 30 : table[c]![0] * k - 1) * fit;
    if (c !== " ") {
      const one = (fill: string, o: { s?: number; sc?: string }, dy: number) => `<g transform="translate(${(x + w / 2).toFixed(1)},${128 + drop[i]! + dy}) rotate(${tilt[i]})">${text(c, 0, 0, size * fit, fill, { align: "middle", ...o })}</g>`;
      back += one(INK, { s: 22 }, 11) + one(INK, { s: 22 }, 0);
      mid += one("#b3202c", { s: 3, sc: "#b3202c" }, 7);
      top += one(i < 6 ? "#fff3ee" : "#ffd166", {}, 0);
    }
    x += w;
  });
  const sub = path("M196,176 L704,170 L690,198 L706,226 L194,228 L210,202Z", "#2f8f83", { s: 5 }) + text("SINGLE POINT OF FAILURE", 450, 213, 36, "#fff6ea", { align: "middle", font: "soft", track: 3, r: -0.4 });
  return back + mid + top + sub;
}
