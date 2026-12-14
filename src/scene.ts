// The stage: draws the room, walks Mel around it, and knows what you
// tapped. Drawings are SVG, rasterised once per state, then composited.
import { GONE, type Actor, type Moment, type Outfit, type Room, type Stage, type View } from "./types";
import { DEFS } from "./art/kit";
import { GAITS, MEL_FRAMES, mel } from "./art/mel";

const H = 360;
const MEL_BOX = { x: -80, y: -208, w: 160, h: 224, k: 0.92 };

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

/** SVG text in, pixels out. */
function raster(inner: string, box: [number, number, number, number], scale: number, attrs = ""): Promise<HTMLCanvasElement> {
  return new Promise((ok, no) => {
    const [x, y, w, h] = box;
    const out = canvas(w * scale, h * scale);
    const img = new Image();
    img.onload = () => {
      out.getContext("2d", { willReadFrequently: scale === 1 })!.drawImage(img, 0, 0, out.width, out.height);
      ok(out);
    };
    img.onerror = () => no(new Error("a drawing failed to load"));
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${out.width}" height="${out.height}" ${attrs}>${DEFS}${inner}</svg>`);
  });
}

interface Hit {
  ids: string[];
  data: Uint8ClampedArray;
  w: number;
}

export interface SceneCallbacks {
  tap(x: number, y: number, thing: string | null): void;
  hover(thing: string | null): void;
}

export class Scene {
  readonly canvas: HTMLCanvasElement;
  private c: CanvasRenderingContext2D;
  private room: Room | null = null;
  private view: View = {};
  private gone = new Set<string>();
  private offstage = new Set<string>();
  private scale = 2;
  private cssW = 640;
  private cssH = 360;
  private vw = 640;
  private cam = 0;
  private panTo: number | null = null;
  private tracking: (() => number) | null = null;
  private panning: { from: number; to: number; t0: number; ms: number; ok: () => void } | null = null;
  private mel = { x: 0, y: 0, flip: false, tx: 0, ty: 0, speed: 0.2, pose: "", until: 0, hidden: false, fit: {} as Outfit };
  private arrive: ((ok: boolean) => void) | null = null;
  private cache = new Map<string, { v: HTMLCanvasElement | null; p: Promise<HTMLCanvasElement> }>();
  private shown: { bg?: HTMLCanvasElement; light?: HTMLCanvasElement; fore?: HTMLCanvasElement; mel: Record<string, HTMLCanvasElement> } = { mel: {} };
  private hit: Hit | null = null;
  private actorHits = new Map<string, ImageData>();
  private melHit: ImageData | null = null;
  /** Goes up every time the set is struck, so an old cutscene knows it's over. */
  private reel = 0;
  private lastTap = { px: 0, py: 0, at: 0, x: 0, y: 0, id: null as string | null };
  private over: { fn: (c: CanvasRenderingContext2D, ms: number) => void; t0: number } | null = null;
  private behind: { fn: (c: CanvasRenderingContext2D, ms: number) => void; t0: number } | null = null;
  private under: { fn: (c: CanvasRenderingContext2D, ms: number) => void; t0: number } | null = null;
  private fade = 0;
  private fadeTo = 0;
  private last = 0;
  private press: { id: number; x: number; y: number; cam: number; moved: boolean } | null = null;
  private keys = new Set<string>();
  /** How far round the walk cycle he is. Counted in ground covered, so his feet stay put. */
  private stride = 0;
  private stepped = 0;
  talking: string | null = null;
  paused = false;
  onStep: () => void = () => {};
  readonly still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(private host: HTMLElement, private cb: SceneCallbacks) {
    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("aria-hidden", "true");
    this.c = this.canvas.getContext("2d")!;
    host.prepend(this.canvas);
    this.canvas.addEventListener("pointerdown", (e) => this.down(e));
    this.canvas.addEventListener("pointermove", (e) => this.move(e));
    this.canvas.addEventListener("pointerup", (e) => this.up(e));
    this.canvas.addEventListener("pointercancel", () => (this.press = null));
    this.canvas.addEventListener("pointerleave", () => this.cb.hover(null));
    // Keys let go of in another window never say so.
    addEventListener("blur", () => this.keys.clear());
    new ResizeObserver(() => this.fit()).observe(host);
    this.fit();
    requestAnimationFrame((t) => this.frame(t));
  }

  // ---- size ------------------------------------------------------------

  private fit(): void {
    const w = this.host.clientWidth || 640;
    const h = this.host.clientHeight || 360;
    const width = this.room?.width ?? 640;
    // Wide screens see more of the street. Tall phones see less, but bigger.
    this.vw = Math.max(330, Math.min(width, 780, (w / h) * H));
    const k = Math.min(w / this.vw, h / H);
    this.cssW = this.vw * k;
    this.cssH = H * k;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    this.canvas.style.width = this.cssW + "px";
    this.canvas.style.height = this.cssH + "px";
    this.canvas.width = Math.round(this.cssW * dpr);
    this.canvas.height = Math.round(this.cssH * dpr);
    const want = Math.max(1, Math.min(3, Math.ceil((this.cssH * dpr) / H * 2) / 2));
    if (want !== this.scale) {
      this.scale = want;
      this.cache.clear();
      if (this.room) void this.load();
    }
    this.cam = this.clampCam(this.mel.x - this.vw / 2);
  }

  private clampCam = (x: number) => Math.max(0, Math.min((this.room?.width ?? 640) - this.vw, x));

  // ---- drawings --------------------------------------------------------

  private get(key: string, make: () => Promise<HTMLCanvasElement>): HTMLCanvasElement | null {
    let e = this.cache.get(key);
    if (!e) {
      const fresh: { v: HTMLCanvasElement | null; p: Promise<HTMLCanvasElement> } = { v: null, p: make() };
      fresh.p.then((v) => (fresh.v = v)).catch((err) => console.error(key, err));
      this.cache.set(key, (e = fresh));
      // A room has a handful of states in play at once. Let old ones go.
      const rooms = [...this.cache.keys()].filter((k) => k.startsWith("bg:"));
      if (rooms.length > 5) this.cache.delete(rooms[0]!);
    }
    return e.v;
  }

  private viewKey = () => Object.keys(this.view).filter((k) => this.view[k]).join(",");
  private whole = (): [number, number, number, number] => [0, 0, this.room!.width, H];
  private bg() {
    const r = this.room!, v = this.view;
    return this.get(`bg:${r.id}:${this.viewKey()}`, () => raster(r.draw(v), this.whole(), this.scale));
  }
  private lightLayer() {
    const r = this.room!, v = this.view;
    return this.get(`li:${r.id}:${this.viewKey()}`, () => raster(r.light?.(v) ?? "", this.whole(), 1));
  }
  private foreLayer() {
    const r = this.room!, v = this.view;
    return this.get(`fo:${r.id}`, () => raster(r.fore?.(v) ?? "", this.whole(), Math.min(2, this.scale)));
  }
  private melFrame(name: string) {
    const fit = this.mel.fit;
    const { x, y, w, h, k } = MEL_BOX;
    return this.get(`mel:${name}:${this.wearing()}`, () =>
      raster(`<g transform="scale(${k})">${mel({ ...MEL_FRAMES[name], ...fit })}</g>`, [x, y, w, h], this.scale));
  }
  private wearing = () => `${!!this.mel.fit.worn}${!!this.mel.fit.sticker}${!!this.mel.fit.tow}`;
  private moment = (talking: boolean, asking = false): Moment => {
    const m = this.mel;
    return { talking, still: asking || this.still, asking, view: this.view, mel: { x: m.x, y: m.y, flip: m.flip, walking: Math.hypot(m.tx - m.x, m.ty - m.y) > 2 } };
  };
  private actorFrame(a: Actor, name: string) {
    if (a.id === "mel") return this.melFrame(name);
    return this.get(`ac:${this.room!.id}:${a.id}:${name}`, () => raster(a.frames[name] ?? "", a.box, this.scale));
  }

  /** Everything the room needs before it's shown. */
  private async load(): Promise<void> {
    const room = this.room!;
    this.bg(); this.lightLayer(); this.foreLayer();
    for (const f of Object.keys(MEL_FRAMES)) this.melFrame(f);
    for (const a of room.actors ?? []) for (const f of Object.keys(a.frames)) this.actorFrame(a, f);
    await Promise.all([...this.cache.values()].map((e) => e.p.catch(() => null)));
    await this.buildHits();
  }

  async setRoom(room: Room, view: View, fit: Outfit, at: { x: number; y: number; flip: boolean }): Promise<void> {
    this.reel++;
    this.fadeTo = 1;
    if (this.room && !this.still) await this.sleep(260);
    this.arrive?.(false);
    this.arrive = null;
    // Everybody who isn't in this one can go home.
    if (this.room !== room) for (const k of [...this.cache.keys()]) if (k.startsWith("ac:") && !k.startsWith(`ac:${room.id}:`)) this.cache.delete(k);
    this.room = room;
    room.reset?.();
    this.view = view;
    this.shown = { mel: {} };
    this.over = this.under = this.behind = null;
    this.offstage.clear();
    this.panTo = null;
    this.tracking = null;
    this.panning?.ok();
    this.panning = null;
    Object.assign(this.mel, { ...at, tx: at.x, ty: at.y, pose: "", hidden: false, fit });
    for (const k of [...this.cache.keys()]) if (k.startsWith("mel:") && !k.endsWith(":" + this.wearing())) this.cache.delete(k);
    this.actorHits.clear();
    this.fit();
    this.cam = this.clampCam(at.x - this.vw / 2);
    await this.load();
    this.fadeTo = 0;
  }

  /** Things changed. Redraw, keeping the old picture until it's ready. */
  setView(view: View, fit: Outfit, gone: Set<string>): void {
    this.gone = gone;
    this.view = view;
    this.mel.fit = fit;
    if (!this.room) return;
    this.bg(); this.lightLayer();
    for (const f of Object.keys(MEL_FRAMES)) this.melFrame(f);
    void this.buildHits().catch(() => {});
  }

  // ---- what did you tap? -------------------------------------------------

  /** The drawing is the tap map: every named object in its own flat colour. */
  private async buildHits(): Promise<void> {
    const room = this.room!;
    const doc = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${room.draw(this.view)}</svg>`, "image/svg+xml");
    const ids: string[] = [];
    let out = "";
    for (const n of [...doc.documentElement.children]) {
      if (n.tagName !== "g" || !n.id) continue;
      ids.push(n.id.split("~")[0]!);
      const i = ids.length;
      const col = `rgb(${(i % 16) * 16 + 8},${(i >> 4) * 16 + 8},0)`;
      for (const e of [n, ...n.querySelectorAll("*")]) {
        if (e.getAttribute("fill") && e.getAttribute("fill") !== "none") e.setAttribute("fill", col);
        if (e.getAttribute("stroke") && e.getAttribute("stroke") !== "none") e.setAttribute("stroke", col);
        e.removeAttribute("opacity");
      }
      out += new XMLSerializer().serializeToString(n);
    }
    const c = await raster(out, this.whole(), 1, 'shape-rendering="crispEdges"');
    if (!this.melHit) {
      const { x, y, w, h, k } = MEL_BOX;
      this.melHit = (await raster(`<g transform="scale(${k})">${mel({})}</g>`, [x, y, w, h], 1)).getContext("2d")!.getImageData(0, 0, w, h);
    }
    if (room !== this.room) return;
    this.hit = { ids, w: room.width, data: c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height).data };
    for (const a of room.actors ?? []) {
      const first = Object.keys(a.frames)[0]!;
      if (this.actorHits.has(a.id)) continue;
      const pic = await raster(a.frames[first]!, a.box, 1);
      if (room !== this.room) return;
      this.actorHits.set(a.id, pic.getContext("2d")!.getImageData(0, 0, pic.width, pic.height));
    }
  }

  private at(x: number, y: number): string | null {
    const h = this.hit;
    if (!h || x < 0 || y < 0 || x >= h.w || y >= H) return null;
    const i = (Math.floor(y) * h.w + Math.floor(x)) * 4;
    if (h.data[i + 3]! < 200) return null;
    const n = Math.floor(h.data[i]! / 16) + Math.floor(h.data[i + 1]! / 16) * 16;
    return h.ids[n - 1] ?? null;
  }

  private actorAt(x: number, y: number): string | null {
    const now = performance.now();
    let pane: string | null = null;
    for (const a of [...(this.room?.actors ?? [])].reverse()) {
      if (this.gone.has(a.id) || this.offstage.has(a.id)) continue;
      const p = a.play(now, this.moment(false));
      const c = this.actorHits.get(a.id);
      if (p.x === GONE) continue;
      const u = Math.floor((x - p.x) / (p.sx ?? 1) - a.box[0]), v = Math.floor(y - p.y - a.box[1]);
      if (p.clip && (x < p.clip[0] || x > p.clip[0] + p.clip[2])) continue;
      if (c && u >= 0 && v >= 0 && u < c.width && v < c.height && c.data[(v * c.width + u) * 4 + 3]! > 120) {
        if (!a.glass) return a.id;
        pane ??= a.id;
      }
    }
    return pane;
  }

  /** Him, not the air around him. He's usually standing in front of something. */
  private onMel(x: number, y: number): boolean {
    const m = this.mel, h = this.melHit;
    if (m.hidden || !h) return false;
    const u = Math.round((m.flip ? m.x - x : x - m.x) - MEL_BOX.x), v = Math.round(y - m.y - MEL_BOX.y);
    return u >= 0 && v >= 0 && u < h.width && v < h.height && h.data[(v * h.width + u) * 4 + 3]! > 120;
  }

  /** Generous: near enough counts. The floor only wins if nothing else is close. */
  pick(x: number, y: number): string | null {
    if (this.onMel(x, y)) return "mel";
    const actor = this.actorAt(x, y);
    if (actor) return actor;
    const dull = new Set(["rug", "road", "sky"]);
    const direct = this.at(x, y);
    if (direct && !dull.has(direct)) return direct;
    for (const r of [5, 10, 15])
      for (let a = 0; a < 12; a++) {
        const px = x + r * Math.cos((a * Math.PI) / 6), py = y + r * Math.sin((a * Math.PI) / 6);
        const near = this.actorAt(px, py) ?? this.at(px, py);
        if (near && !dull.has(near)) return near;
      }
    return direct;
  }

  /** The middle of a thing, in world units. */
  spot(id: string): { x: number; y: number } | null {
    if (id === "mel") return { x: this.mel.x, y: this.mel.y - 90 };
    for (const a of this.room?.actors ?? []) {
      if (a.id !== id) continue;
      const p = a.play(performance.now(), this.moment(false, true));
      if (p.x === GONE) continue;
      return { x: p.x + a.box[0] + a.box[2] / 2, y: p.y + a.box[1] + a.box[3] / 2 };
    }
    const h = this.hit;
    if (!h) return null;
    let sx = 0, sy = 0, n = 0;
    for (let y = 2; y < H; y += 4) for (let x = 2; x < h.w; x += 4) if (this.at(x, y) === id) [sx, sy, n] = [sx + x, sy + y, n + 1];
    return n ? { x: sx / n, y: sy / n } : null;
  }

  /** For tests: how much of each thing can actually be tapped. */
  areas(): Record<string, number> {
    const out: Record<string, number> = {};
    const h = this.hit;
    if (!h) return out;
    for (let y = 2; y < H; y += 4) for (let x = 2; x < h.w; x += 4) {
      const id = this.actorAt(x, y) ?? this.at(x, y);
      if (id) out[id] = (out[id] ?? 0) + 16;
    }
    return out;
  }

  /** How much of each thing is behind Mel, when he's standing where he uses it. */
  hidden(stand: (id: string) => number | undefined): Record<string, number> {
    const all: Record<string, number> = {}, lost: Record<string, number> = {}, m = this.mel, was = m.x;
    const spots = Object.fromEntries(Object.keys(this.room?.things ?? {}).map((id) => [id, stand(id)]));
    m.hidden = true;
    for (let y = 2; y < H; y += 4) for (let x = 2; x < (this.hit?.w ?? 0); x += 4) {
      const id = this.actorAt(x, y) ?? this.at(x, y), at = id && spots[id];
      if (!id || at === undefined) continue;
      all[id] = (all[id] ?? 0) + 1;
      m.hidden = false;
      m.x = at as number;
      if (this.onMel(x, y)) lost[id] = (lost[id] ?? 0) + 1;
      m.hidden = true;
    }
    m.hidden = false;
    m.x = was;
    return Object.fromEntries(Object.entries(all).map(([id, n]) => [id, (lost[id] ?? 0) / n]));
  }

  /** Any tappable point on a thing, in page pixels. */
  pointOn(id: string): { x: number; y: number; wx: number } | null {
    let best: { x: number; y: number; n: number } | null = null;
    const on = (x: number, y: number) => (this.actorAt(x, y) ?? this.at(x, y)) === id;
    for (let y = 3; y < H; y += 3) for (let x = 3; x < (this.room?.width ?? 0); x += 3) {
      if ((id !== "mel" && !on(x, y)) || this.pick(x, y) !== id) continue;
      // Aim for the middle, like a person would.
      let n = 0;
      for (const r of [4, 9, 16]) for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r]] as const) if (on(x + dx, y + dy)) n++;
      if (!best || n > best.n) best = { x, y, n };
      if (n === 12) break;
    }
    if (!best) return null;
    const r = this.canvas.getBoundingClientRect();
    const k = r.height / H;
    return { x: r.left + (best.x - this.cam) * k, y: r.top + best.y * k, wx: best.x };
  }

  private world(e: PointerEvent): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    const k = r.height / H;
    return { x: (e.clientX - r.left) / k + this.cam, y: (e.clientY - r.top) / k };
  }

  /** What's under a spot on the page, if the picture's there at all. */
  point(px: number, py: number): { x: number; y: number; id: string | null } | null {
    const r = this.canvas.getBoundingClientRect();
    if (px < r.left || px > r.right || py < r.top || py > r.bottom) return null;
    const k = r.height / H, x = (px - r.left) / k + this.cam, y = (py - r.top) / k;
    return { x, y, id: this.pick(x, y) };
  }

  private down(e: PointerEvent): void {
    if (!e.isPrimary || e.button !== 0) return;
    this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, cam: this.cam, moved: false };
  }

  private move(e: PointerEvent): void {
    // Let go of it somewhere else, did he?
    if (this.press && e.pointerType === "mouse" && !(e.buttons & 1)) this.press = null;
    const p = this.press;
    if (p && p.id === e.pointerId) {
      const dx = e.clientX - p.x;
      if (Math.abs(dx) > 9) {
        if (!p.moved) this.canvas.setPointerCapture(e.pointerId);
        p.moved = true;
      }
      if (p.moved) {
        this.cam = this.clampCam(p.cam - dx / (this.cssH / H));
        this.panTo = this.cam;
      }
      return;
    }
    if (e.pointerType === "mouse" && !this.paused) {
      const w = this.world(e);
      const id = this.pick(w.x, w.y);
      this.canvas.style.cursor = id && id !== "mel" ? "pointer" : "default";
      this.cb.hover(id);
    }
  }

  private up(e: PointerEvent): void {
    const p = this.press;
    this.press = null;
    if (!p || p.moved) return;
    const w = this.world(e), t = this.lastTap, now = performance.now();
    // Two quick taps mean the same thing twice, even if the view moved in between.
    const again = now - t.at < 380 && Math.hypot(e.clientX - t.px, e.clientY - t.py) < 24;
    this.lastTap = { px: e.clientX, py: e.clientY, at: now, ...(again ? { x: t.x, y: t.y, id: t.id } : { ...w, id: this.pick(w.x, w.y) }) };
    this.cb.tap(this.lastTap.x, this.lastTap.y, this.lastTap.id);
  }

  // ---- Mel ---------------------------------------------------------------

  get where() {
    return { x: this.mel.x, y: this.mel.y, flip: this.mel.flip };
  }

  /** Resolves true on arrival, false if something else came up. */
  walkTo(x: number, y?: number): Promise<boolean> {
    this.cutPan();
    return this.march(x, y);
  }

  /** He's off. Whatever the camera was still drifting back from, it's done. */
  private cutPan(): void {
    const p = this.panning;
    this.panning = this.panTo = null;
    p?.ok();
  }

  private march(x: number, y?: number): Promise<boolean> {
    const f = this.room!.floor;
    const m = this.mel;
    this.arrive?.(false);
    m.tx = Math.max(f.x0, Math.min(f.x1, x));
    m.ty = Math.max(f.y0, Math.min(f.y1, y ?? m.y));
    const far = Math.abs(m.tx - m.x);
    // Long walks are brisk. Nobody came here to watch him commute.
    m.speed = this.still ? 99 : Math.max(0.21, far / 1500);
    m.pose = "";
    this.panTo = null;
    if (far < 6) {
      this.arrive = null;
      return Promise.resolve(true);
    }
    return new Promise((ok) => (this.arrive = ok));
  }

  face(x: number): void {
    // With something in tow he only turns round by walking, or it'd be in front of him.
    if (Math.abs(x - this.mel.x) > 12 && !this.mel.fit.tow) this.mel.flip = x < this.mel.x;
  }

  stop(): void {
    this.mel.tx = this.mel.x;
    this.mel.ty = this.mel.y;
  }

  pose(name: string, ms = 450): void {
    this.mel.pose = name;
    this.mel.until = performance.now() + ms;
  }

  /** Bring a thing into view if it's off to the side. */
  lookToward(x: number): void {
    const l = this.cam, r = this.cam + this.vw;
    if (x < l || x > r) this.panTo = this.clampCam(x - this.vw / 2);
    // Nearly off the edge: just enough, so the next tap lands where it's aimed.
    else if (x < l + 46) this.panTo = this.clampCam(x - 90);
    else if (x > r - 46) this.panTo = this.clampCam(x + 90 - this.vw);
  }

  /** The scene's over. The camera stays where it was left, until he walks. */
  letGo(): void {
    if (!this.tracking) return;
    this.tracking = null;
    this.panTo = this.cam;
  }

  /** Somebody's talking. If there's room for both of them, get both of them in. */
  include(x: number): void {
    if (this.panning || this.tracking || (x > this.cam + 56 && x < this.cam + this.vw - 56)) return;
    const l = Math.min(x, this.mel.x) - 58, r = Math.max(x, this.mel.x) + 58;
    if (r - l <= this.vw) this.panTo = this.clampCam((l + r - this.vw) / 2);
  }

  key(k: string, down: boolean): void {
    if (down) this.keys.add(k);
    else this.keys.delete(k);
  }

  // ---- cutscenes ---------------------------------------------------------

  sleep = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

  stage(extra: Pick<Stage, "sfx" | "say" | "set">): Stage {
    // If the room changes halfway through, the rest of the scene never comes.
    const reel = this.reel;
    const then = <T>(p: Promise<T>) => p.then((v) => (reel === this.reel ? v : new Promise<T>(() => {})));
    return {
      ...extra,
      over: (fn) => (this.over = fn && { fn, t0: performance.now() }),
      behind: (fn) => (this.behind = fn && { fn, t0: performance.now() }),
      under: (fn) => (this.under = fn && { fn, t0: performance.now() }),
      hideMel: (h) => (this.mel.hidden = h),
      hide: (id, h) => void (h ? this.offstage.add(id) : this.offstage.delete(id)),
      pose: (n, ms) => this.pose(n, ms),
      melAt: () => ({ x: this.mel.x, y: this.mel.y }),
      mel: (pose, vest) => mel({ pose, vest, ...this.mel.fit, noShadow: true }),
      moveMel: (x, y) => Object.assign(this.mel, { x, y, tx: x, ty: y }),
      walkMel: (x, y) => {
        const cam = this.panTo;
        const p = this.march(x, y);
        this.panTo = cam ?? this.cam;
        return then(p.then(() => {}));
      },
      flipMel: (left) => (this.mel.flip = left),
      still: this.still,
      fade: (out) => {
        this.fadeTo = out ? 1 : 0;
        return then(this.sleep(this.still ? 0 : 260));
      },
      wait: (ms) => then(this.sleep(ms)),
      frame: (id, name) => {
        const a = this.room?.actors?.find((a) => a.id === id && name in a.frames);
        return a ? this.actorFrame(a, name) : null;
      },
      art: (svg, box) => then(raster(svg, box, this.scale)),
      follow: (where) => {
        // A pan that finishes later would let go of him halfway across the floor.
        this.cutPan();
        this.tracking = where;
        this.panTo = this.cam;
      },
      pan: (x, ms) => then(new Promise<void>((ok) => (this.panning = { from: this.cam, to: this.clampCam(x - this.vw / 2), t0: performance.now(), ms: this.still ? 30 : ms, ok }))),
    };
  }

  // ---- every frame -------------------------------------------------------

  private frame(now: number): void {
    requestAnimationFrame((t) => this.frame(t));
    const dt = Math.min(50, now - this.last);
    this.last = now;
    if (!this.room) return;
    this.update(now, dt);
    this.render(now);
  }

  private update(now: number, dt: number): void {
    const m = this.mel;
    const f = this.room!.floor;
    const steer = (this.keys.has("ArrowRight") ? 1 : 0) - (this.keys.has("ArrowLeft") ? 1 : 0);
    const rise = (this.keys.has("ArrowDown") ? 1 : 0) - (this.keys.has("ArrowUp") ? 1 : 0);
    if ((steer || rise) && !this.paused) {
      this.arrive?.(false);
      this.arrive = null;
      m.speed = 0.21;
      m.tx = Math.max(f.x0, Math.min(f.x1, m.x + steer * 14));
      m.ty = Math.max(f.y0, Math.min(f.y1, m.y + rise * 5));
      m.pose = "";
      this.cutPan();
    }
    const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy);
    if (d > 1) {
      const go = Math.min(d, m.speed * dt);
      if (Math.abs(dx) > 3) m.flip = dx < 0;
      m.x += (dx / d) * go;
      m.y += (dy / d) * go;
      const was = this.stride;
      this.stride += go / (GAITS[this.gait()].far * MEL_BOX.k);
      // A foot lands every half cycle. Flat out, you only hear every other one.
      if (Math.floor(was * 2) !== Math.floor(this.stride * 2) && now - this.stepped > 150) {
        this.stepped = now;
        this.onStep();
      }
    } else {
      // Next time, he sets off from feet together.
      this.stride = 0.2;
      const ok = this.arrive;
      this.arrive = null;
      ok?.(true);
    }
    if (this.panning) {
      const p = this.panning, k = Math.min(1, (now - p.t0) / p.ms), e = k * k * (3 - 2 * k);
      this.cam = this.clampCam(p.from + (p.to - p.from) * e);
      if (k >= 1) {
        this.panning = null;
        this.tracking = null;
        this.panTo = this.cam;
        p.ok();
      }
    } else if (this.tracking) {
      this.cam += (this.clampCam(this.tracking() - this.vw / 2) - this.cam) * (this.still ? 1 : 1 - Math.exp(-dt / 150));
      this.panTo = this.cam;
    } else if (!this.press?.moved) {
      const want = this.clampCam(this.panTo ?? m.x - this.vw / 2);
      this.cam += (want - this.cam) * (this.still ? 1 : 1 - Math.exp(-dt / 180));
    }
    this.fade += (this.fadeTo - this.fade) * (this.still ? 1 : 1 - Math.exp(-dt / 70));
  }

  private render(now: number): void {
    const c = this.c, room = this.room!;
    const k = this.canvas.height / H;
    const bg = this.bg() ?? this.shown.bg, li = this.lightLayer() ?? this.shown.light, fo = this.foreLayer() ?? this.shown.fore;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!bg) {
      c.fillStyle = "#0c0618";
      c.fillRect(0, 0, this.canvas.width, this.canvas.height);
      return;
    }
    this.shown.bg = bg;
    if (li) this.shown.light = li;
    if (fo) this.shown.fore = fo;
    const cam = Math.round(this.cam * k) / k;
    c.setTransform(k, 0, 0, k, -cam * k, 0);
    c.globalCompositeOperation = "source-over";
    c.imageSmoothingQuality = "high";
    c.drawImage(bg, 0, 0, room.width, H);
    const t = this.still ? 0 : now;
    c.save();
    room.fx?.(c, t, this.view, this.mel);
    c.restore();
    if (this.behind) this.behind.fn(c, Math.max(0, now - this.behind.t0));
    for (const a of room.actors ?? []) {
      if (this.gone.has(a.id) || this.offstage.has(a.id)) continue;
      const p = a.play(now, this.moment(this.talking === a.id));
      const img = p.x === GONE ? null : this.actorFrame(a, p.frame);
      if (!img) continue;
      const sx = p.sx ?? 1;
      c.save();
      if (p.clip) {
        c.beginPath();
        c.rect(...p.clip);
        c.clip();
      }
      c.translate(p.x, p.y);
      c.scale(sx, 1);
      c.drawImage(img, a.box[0], a.box[1], a.box[2], a.box[3]);
      c.restore();
    }
    if (this.under) this.under.fn(c, Math.max(0, now - this.under.t0));
    if (!this.mel.hidden) this.drawMel(now);
    if (li) {
      c.globalCompositeOperation = "screen";
      c.drawImage(li, 0, 0, room.width, H);
      c.globalCompositeOperation = "source-over";
    }
    if (this.over) this.over.fn(c, Math.max(0, now - this.over.t0));
    if (fo) c.drawImage(fo, 0, 0, room.width, H);
    if (this.fade > 0.01) {
      c.fillStyle = `rgba(12,6,24,${this.fade})`;
      c.fillRect(0, 0, room.width, H);
    }
  }

  private gait = (): "walk" | "trot" => (this.mel.speed > 0.3 ? "trot" : "walk");

  private drawMel(now: number): void {
    const m = this.mel, c = this.c;
    const walking = Math.hypot(m.tx - m.x, m.ty - m.y) > 2 && !this.still;
    const blink = !this.still && now % 4300 > 4160;
    const gait = this.gait(), n = GAITS[gait].frames;
    const name = walking ? gait + (Math.round(this.stride * n) % n) : m.pose && now < m.until ? m.pose : blink ? "blink" : "idle";
    const key = this.wearing();
    const img = this.melFrame(name) ?? this.shown.mel[key] ?? Object.values(this.shown.mel)[0];
    if (!img) return;
    this.shown.mel[key] = img;
    c.save();
    c.translate(m.x, m.y);
    if (m.flip) c.scale(-1, 1);
    c.drawImage(img, MEL_BOX.x, MEL_BOX.y, MEL_BOX.w, MEL_BOX.h);
    c.restore();
  }
}
