// The drawing kit. Every room, person and prop is inked with these, which
// is what makes them look like one hand drew them. World units: a room is
// 360 tall and at least 640 wide.
import { LETTERS } from "./letters";

export type XY = [number, number];
export interface Ink {
  /** Line width. 0 = no line. Default 2. */
  s?: number;
  /** Line colour. Default INK. */
  sc?: string;
  /** Vertical radius, for circ. */
  ry?: number;
  /** Extra attributes, verbatim. */
  x?: string;
}

export const INK = "#150d24";
const pts = (p: XY[]) => p.map((q) => q.join(",")).join(" ");
const line = (o: Ink, caps = false) =>
  o.s === 0 ? "" : `stroke="${o.sc ?? INK}" stroke-width="${o.s ?? 2}" stroke-linejoin="round"${caps ? ' stroke-linecap="round"' : ""}`;

export const poly = (p: XY[], fill: string, o: Ink = {}) =>
  `<polygon points="${pts(p)}" fill="${fill}" ${line(o)} ${o.x ?? ""}/>`;
export const path = (d: string, fill: string, o: Ink = {}) =>
  `<path d="${d}" fill="${fill}" ${line(o, true)} ${o.x ?? ""}/>`;
export const circ = (x: number, y: number, r: number, fill: string, o: Ink = {}) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${o.ry ?? r}" fill="${fill}" ${line(o)} ${o.x ?? ""}/>`;
export const rect = (x: number, y: number, w: number, h: number, fill: string, o: Ink = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${line(o)} ${o.x ?? ""}/>`;
/** A named group. The id is how the game knows what you tapped. */
export const g = (id: string, inner: string, x = "") => `<g id="${id}" ${x}>${inner}</g>`;
export const at = (x: number, y: number, inner: string, s = 1, r = 0) =>
  `<g transform="translate(${x},${y})${r ? ` rotate(${r})` : ""}${s !== 1 ? ` scale(${s})` : ""}">${inner}</g>`;

/** Lettering as outlines. (x, y) is the baseline start, or middle/end. */
export function text(
  str: string, x: number, y: number, size: number, fill: string,
  o: { font?: "fat" | "soft"; align?: "start" | "middle" | "end"; s?: number; sc?: string; track?: number; r?: number } = {},
): string {
  const table = LETTERS[o.font ?? "fat"] ?? {};
  const k = size / 100;
  let w = 0;
  let out = "";
  for (const ch of str) {
    const glyph = table[ch];
    if (!glyph) continue;
    if (glyph[1]) out += `<path transform="translate(${w},0)" d="${glyph[1]}"/>`;
    w += glyph[0] + (o.track ?? 0);
  }
  const dx = o.align === "middle" ? -w / 2 : o.align === "end" ? -w : 0;
  const ink = o.s ? `stroke="${o.sc ?? INK}" stroke-width="${o.s / k}" stroke-linejoin="round" paint-order="stroke"` : "";
  return `<g transform="translate(${x},${y})${o.r ? ` rotate(${o.r})` : ""} scale(${k}) translate(${dx},0)" fill="${fill}" ${ink}>${out}</g>`;
}

export function mug(x: number, y: number, c: string, s = 1, extra = ""): string {
  return at(x, y,
    path("M7,-10 q7,0 6,5 q-1,5 -7,4", "none", { s: 2.6 }) +
    path("M7,-10 q6,0 5,5 q-1,4 -6,3", "none", { s: 1, sc: c }) +
    path("M-7,-14 L7,-14 L6,0 Q0,2 -6,0 Z", c, { s: 1.6 }) +
    '<path d="M-5,-12 L-2,-12 L-2,-1 L-4,-1Z" fill="#fff" opacity=".22"/>' +
    circ(0, -14, 7, "#2a1512", { ry: 2, s: 1.4 }) + extra, s);
}

/** The cloud with the X eyes. The company logo, and lately a diagnosis. */
export function deadCloud(x: number, y: number, s: number, ink = "#7c0f14", fill = "#fff0ea"): string {
  return at(x, y,
    `<path d="M-16,8 a8,8 0 0 1 1,-16 a11,11 0 0 1 21,-3 a9,9 0 0 1 10,9 a6,6 0 0 1 -1,10z" fill="${fill}" stroke="${ink}" stroke-width="1.6"/>` +
    `<path d="M-8,-5 l5,5 m0,-5 l-5,5 M4,-5 l5,5 m0,-5 l-5,5" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M-4,5 q4,-4 8,0" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`, s);
}

/** Gradients and patterns every drawing can use. */
export const DEFS = `<defs>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2258"/><stop offset="1" stop-color="#57408c"/></linearGradient>
<linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b6fc4"/><stop offset=".45" stop-color="#f08a8a"/><stop offset=".8" stop-color="#ffcf7a"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a62c0"/><stop offset=".42" stop-color="#d98aa8"/><stop offset=".72" stop-color="#ffc98a"/><stop offset="1" stop-color="#ffe3a8"/></linearGradient>
<linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5547"/><stop offset="1" stop-color="#c81f2e"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2f52"/><stop offset="1" stop-color="#7d4a58"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ff4a40" stop-opacity=".62"/><stop offset=".5" stop-color="#ff3b4a" stop-opacity=".22"/><stop offset="1" stop-color="#ff3b4a" stop-opacity="0"/></radialGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffc46b" stop-opacity=".55"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient>
<radialGradient id="green"><stop offset="0" stop-color="#4dffa0" stop-opacity=".4"/><stop offset="1" stop-color="#4dffa0" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".52" r=".72"><stop offset=".62" stop-color="#0c0618" stop-opacity="0"/><stop offset="1" stop-color="#0c0618" stop-opacity=".62"/></radialGradient>
<pattern id="plaid" width="11" height="14" patternUnits="userSpaceOnUse"><rect width="11" height="14" fill="#c8394a"/><path d="M2.5,0v14M0,3h11" stroke="#7e1f34" stroke-width="3.2"/><path d="M8,0v14M0,10h11" stroke="#ffd9a0" stroke-width="1"/></pattern>
</defs>`;
