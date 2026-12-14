// Brayden and Gail, on the move: the trips he takes when the camera goes off,
// and the revolving door they end up in. Used by the lobby and by out front.
import { GONE, type Actor, type Box, type Moment, type Stage } from "../types";
import { INK, at } from "../art/kit";
import { CREW_FAR, braydenBody, gailBody } from "../art/crew";
import { DOOR, doorBack, doorFront } from "../art/door";

export type Who = "brayden" | "gail";
type Rider = Who | "mel";
const K = 0.92;
const BOX: Box = [-96, -206, 192, 222];
const STEPS = 8;
const strip = (name: string, draw: (walk: number) => string) =>
  Object.fromEntries(Array.from({ length: STEPS }, (_, i) => [name + i, draw(i / STEPS)]));
const scaled = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, at(0, 0, v, K)]));

/** Every drawing of them there is. "on" and "W" are Gail with the light on. */
export const FRAMES: Record<Who, Record<string, string>> = {
  brayden: scaled({
    stand: braydenBody({}), talk: braydenBody({ talk: true }), blink: braydenBody({ blink: true }),
    open: braydenBody({ arms: "open" }), opentalk: braydenBody({ arms: "open", talk: true }),
    heart: braydenBody({ arms: "heart" }), hearttalk: braydenBody({ arms: "heart", talk: true }), peace: braydenBody({ peace: true }),
    ...strip("w", (walk) => braydenBody({ walk })),
  }),
  gail: scaled({
    on: gailBody({ on: true }), ontalk: gailBody({ on: true, talk: true }), onblink: gailBody({ on: true, blink: true }),
    off: gailBody({}), offtalk: gailBody({ talk: true }), plug: gailBody({ arms: "plug" }), plugon: gailBody({ arms: "plug", on: true }), open: gailBody({ arms: "open", on: true }),
    ...strip("w", (walk) => gailBody({ walk })), ...strip("W", (walk) => gailBody({ walk, on: true })),
  }),
};

// ------------------------------------------------------------ the revolving door

const LAP = 3200;
/** What the door's up to while a scene's running it. Otherwise the room's flags decide. */
export const door = {
  /** When the first one stepped in. */
  since: null as number | null,
  /** Where in the circle each of them is. 0 is this side when the door's at rest. */
  in: {} as Partial<Record<Rider, number>>,
};
/** They've walked off their marks, or the light's gone out on them. */
export const marks = { away: false, dark: false };
export const reset = (): void => {
  Object.assign(marks, { away: false, dark: false });
  door.since = null;
  door.in = {};
};

/** Where the door is in its trip around, 0 to 1. */
export const lap = (t: number) => ((t - (door.since ?? 0)) / LAP) % 1;
const spinning = (s: Moment) => !s.still && (s.view.looped || door.since !== null);
/** The man who won't leave, and the woman who came in to get him. */
const SLOT: Partial<Record<Rider, number>> = { brayden: 0, gail: 0.5 };

/** The door, and whoever's in it. `flip`: seen from the street. */
export function roundabout(cx: number, y: number, flip = false): Actor[] {
  // Elbows in. It's a small door, and one of them's got a camera.
  const clip: Box = [cx - 66, y - 240, 132, 280];
  const quarter = (t: number, s: Moment) => (spinning(s) ? (lap(t) * 4 + 0.5) % 1 : 0.5);
  const glass = (name: string, draw: (q: number) => string): Actor => ({
    id: "revolving", box: DOOR.box, glass: true,
    frames: { hit: `<path d="M-68,-200h136v206h-136z" fill="#000"/>`, ...Object.fromEntries(Array.from({ length: DOOR.steps }, (_, i) => [name + i, draw(i / DOOR.steps)])) },
    play: (t, s) => ({ frame: name + (Math.floor(quarter(t, s) * DOOR.steps) % DOOR.steps), x: cx, y }),
  });
  const rider = (who: Rider, near: boolean): Actor => ({
    id: who, box: who === "mel" ? [-80, -208, 160, 224] : BOX, frames: who === "mel" ? { idle: "" } : FRAMES[who],
    play: (t, s) => {
      const slot = door.in[who] ?? (s.view.looped ? SLOT[who] : undefined);
      if (slot === undefined) return { frame: "", x: GONE, y: 0 };
      // Holding still, they're side by side, so you can see there's two of them.
      const a = ((spinning(s) ? lap(t) : s.view.looped ? 0.17 : 0) + slot + 0.25 + (flip ? 0.5 : 0)) * Math.PI * 2;
      const deep = Math.sin(a), side = Math.cos(a);
      if (deep >= 0 !== near) return { frame: "", x: GONE, y: 0 };
      // This side goes left, the far side goes right. Straight on, they've got
      // their arms out. Crossing over, they're walking.
      const step = lap(t) * 5, w = Math.floor(step * STEPS) % STEPS;
      const frame = who === "mel" ? (s.still ? "idle" : "walk" + (Math.floor(step * 12) % 12)) : s.still || Math.abs(side) < 0.42 ? "open" : (who === "gail" ? "W" : "w") + w;
      return { frame, x: cx + side * 27, y: y + 3 + deep * 6, sx: (near ? -1 : 1) * (0.74 + 0.2 * Math.abs(deep)), clip };
    },
  });
  return [glass("b", doorBack), rider("brayden", false), rider("gail", false), rider("mel", false), rider("brayden", true), rider("gail", true), rider("mel", true), glass("f", doorFront)];
}

/** Mel, all the way round. `turns` can stop partway, if something's happened to him. */
export async function spinMel(s: Stage, cx: number, turns = 1): Promise<void> {
  await s.walkMel(cx, 302);
  if (s.still) return;
  door.since = performance.now();
  door.in.mel = 0;
  s.hideMel(true);
  s.sfx("whoosh");
  await s.wait(LAP * turns);
  reset();
  s.hideMel(false);
}

/** In with the other two, and they've been going for a while. */
export async function caught(s: Stage, cx: number): Promise<void> {
  await s.walkMel(cx, 302);
  door.in.mel = 0.25;
  s.hideMel(true);
  s.sfx("whoosh");
  await s.wait(s.still ? 600 : LAP);
}

// ------------------------------------------------------------------- their marks

export const MARK = { gail: 1196, brayden: 1330, y: 303 };
export const PODIUM = { x: 1316, y: 300, box: [-44, -134, 88, 144] as Box };

/** Where they stand when he's on the air. */
export const onMarks = (): Actor[] => [
  { id: "gail", box: BOX, frames: FRAMES.gail, play: (t, s) => {
    if (s.view.looped || marks.away) return { frame: "", x: GONE, y: 0 };
    const f = marks.dark ? "off" : "on";
    return { frame: s.talking && Math.floor(t / 130) % 2 ? f + "talk" : f, x: MARK.gail, y: MARK.y };
  } },
  { id: "brayden", box: BOX, frames: FRAMES.brayden, play: (t, s) => {
    if (s.view.looped || marks.away) return { frame: "", x: GONE, y: 0 };
    // He's always in the middle of an answer.
    const frame = marks.dark ? "stand" : s.still ? "stand" : t % 4100 > 3960 ? "blink" : s.talking || t % 9000 < 6400 ? (Math.floor(t / 140) % 5 < 2 ? "talk" : "stand") : "stand";
    return { frame, x: MARK.brayden, y: MARK.y - 4, sx: -1 };
  } },
];

// ----------------------------------------------------------------------- trips

/** Something for somebody to wait for. */
export function cue(): { up: Promise<void>; go: () => void } {
  let go = () => {};
  const up = new Promise<void>((ok) => (go = ok));
  return { up, go };
}

interface Walker {
  x: number; y: number; left: boolean; pose: string; outside: boolean; scale: number; gone: boolean; talk: number; landed: number;
  /** Nothing outside this shows. For going through doorways. */
  clip: Box | null;
  leg: { x: number; y: number; scale: number; t0: number; ms: number; ok: () => void } | null;
}

/** What you can see the street through, from the lobby. */
const PANES: Box[] = [[36, 90, 121, 164], [167, 88, 145, 166], [321, 88, 120, 166]];

/** What's between the end of the floor cord and her camera, wherever she's taken it. */
export function slack(c: CanvasRenderingContext2D, x: number): void {
  const a = 1112, b = x - 12, k = Math.sign(b - a) || 1;
  for (const [w, colour] of [[5.4, INK], [3, "#ff8a3a"]] as const) {
    c.beginPath();
    c.moveTo(a, 278);
    for (let p = a + k * 12; (b - p) * k > 0; p += k * 12) c.lineTo(p, 279 + 4.4 * Math.sin((p - a) / 37) * Math.min(1, Math.abs(b - p) / 40));
    c.lineTo(b, 279);
    Object.assign(c, { lineWidth: w, strokeStyle: colour, lineCap: "round", lineJoin: "round" });
    c.stroke();
  }
}

/** Takes over from the actors, moves them about, and gives them back. */
export class Trip {
  readonly who: Record<Who, Walker>;
  light = true;
  /** He's made it as far as the red window. */
  window = false;
  /** Pixels per millisecond. */
  pace: number;

  constructor(private s: Stage, readonly quick: boolean) {
    const w = (x: number, y: number, left: boolean): Walker => ({ x, y, left, pose: "", outside: false, scale: 1, gone: false, talk: 0, landed: 0, clip: null, leg: null });
    this.who = { gail: w(MARK.gail, MARK.y, false), brayden: w(MARK.brayden, MARK.y - 4, true) };
    this.pace = quick ? 0.75 : 0.36;
  }

  begin(): void {
    marks.away = true;
    this.s.hide("podium", true);
    this.s.behind((c) => {
      c.save();
      c.beginPath();
      for (const [x, y, w, h] of PANES) c.rect(x, y, w, h);
      c.clip();
      this.draw(c, true);
      c.restore();
      if (this.window) this.upstairs(c);
    });
    this.s.under((c) => {
      this.draw(c, false);
      const p = this.s.frame("podium", "on");
      if (p) c.drawImage(p, PODIUM.x + PODIUM.box[0], PODIUM.y + PODIUM.box[1], PODIUM.box[2], PODIUM.box[3]);
    });
  }

  /** The camera's off. */
  dark(): void {
    this.light = false;
    marks.dark = true;
  }

  /** Off the stage, but the door keeps going. */
  leave(): void {
    Object.assign(marks, { away: false, dark: false });
    this.s.hide("podium", false);
    this.s.behind(null);
    this.s.under(null);
  }

  /** Back on their marks, as if nothing happened. */
  end(): void {
    reset();
    this.s.hide("podium", false);
    this.s.behind(null);
    this.s.under(null);
  }

  private frame(who: Who, w: Walker, now: number): string {
    const on = this.light;
    // One foot after the other, and that goes for corners.
    if (w.leg || (!w.pose && now - w.landed < 90)) {
      const step = Math.floor((Math.abs(w.x) / (CREW_FAR * K)) * STEPS) % STEPS;
      return (who === "gail" ? (on ? "W" : "w") : "w") + (w.left ? STEPS - 1 - step : step);
    }
    const chat = now < w.talk && Math.floor(now / 130) % 2 ? "talk" : "";
    if (who === "gail") return w.pose === "plug" ? (on ? "plugon" : "plug") : w.pose || (on ? "on" : "off") + chat;
    return w.pose ? (w.pose + chat in FRAMES.brayden ? w.pose + chat : w.pose) : chat || "stand";
  }

  /** A very small man, thanking a wall. */
  private upstairs(c: CanvasRenderingContext2D): void {
    const now = performance.now(), img = this.s.frame("brayden", now < this.who.brayden.talk && Math.floor(now / 130) % 2 ? "opentalk" : "open");
    if (!img) return;
    c.save();
    c.beginPath();
    c.rect(886, 36, 64, 35);
    c.clip();
    c.translate(929, 112);
    c.scale(-0.4, 0.4);
    c.drawImage(img, ...BOX);
    c.restore();
    c.save();
    c.globalCompositeOperation = "multiply";
    c.fillStyle = "#f08a7a";
    c.fillRect(886, 36, 64, 35);
    c.restore();
  }

  private draw(c: CanvasRenderingContext2D, outside: boolean): void {
    const now = performance.now();
    for (const who of ["brayden", "gail"] as const) {
      const w = this.who[who], l = w.leg;
      if (l && !outside) {
        // Moved once a frame, whichever side of the glass it's on.
        const k = Math.min(1, (now - l.t0) / l.ms);
        w.x = l.x + (this.to[who].x - l.x) * k;
        w.y = l.y + (this.to[who].y - l.y) * k;
        w.scale = l.scale + (this.to[who].scale - l.scale) * k;
        if (k >= 1) {
          w.leg = null;
          w.landed = now;
          l.ok();
        }
      }
      if (w.gone || w.outside !== outside) continue;
      const img = this.s.frame(who, this.frame(who, w, now));
      if (!img) continue;
      c.save();
      if (w.clip) {
        c.beginPath();
        c.rect(...w.clip);
        c.clip();
      }
      c.globalAlpha = outside ? 0.86 : 1;
      c.translate(w.x, w.y);
      c.scale((w.left ? -1 : 1) * w.scale, w.scale);
      c.drawImage(img, ...BOX);
      c.restore();
    }
  }
  private to = { gail: { x: 0, y: 0, scale: 1 }, brayden: { x: 0, y: 0, scale: 1 } };

  /** `scale`: how big he is by the time he gets there. It's a long way up. */
  walk(who: Who, x: number, y?: number, pace = this.pace, scale = this.who[who].scale): Promise<void> {
    const w = this.who[who];
    w.pose = "";
    w.leg?.ok();
    w.left = Math.abs(x - w.x) < 2 ? w.left : x < w.x;
    this.to[who] = { x, y: y ?? w.y, scale };
    const ms = this.s.still ? 30 : Math.max(60, Math.hypot(x - w.x, (y ?? w.y) - w.y) / pace);
    const p = new Promise<void>((ok) => (w.leg = { x: w.x, y: w.y, scale: w.scale, t0: performance.now(), ms, ok }));
    // Through the stage's clock, so a scene that's been cut short stays cut.
    return p.then(() => this.s.wait(0));
  }

  say(who: string, line: string): Promise<void> {
    if (who === "brayden" || who === "gail") this.who[who].talk = performance.now() + Math.min(2600, 300 + line.length * 34);
    return this.s.say([who, line]);
  }

  /** Gail goes to the wall, and gets it back on when you say so. There's tape. */
  async plugIn(x: number, until: Promise<void>, pace = this.pace): Promise<void> {
    const g = this.who.gail;
    await this.walk("gail", x, undefined, pace);
    g.left = true;
    g.pose = "plug";
    await until;
    await this.s.wait(this.quick ? 160 : 380);
    this.s.sfx("plug");
    this.light = true;
    marks.dark = false;
    // The wall knows before anybody's said so.
    this.s.set("unplugged", false);
    await this.s.wait(this.quick ? 160 : 420);
    g.pose = "";
  }
}
