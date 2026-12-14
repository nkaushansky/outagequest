// Runs the scripts. Knows how to walk over, reach out, say a line, change
// the picture and kill Mel. Doesn't know what any of it is about.
import type { Choice, Entry, Response, Room, Step, Thing, Verb } from "./types";
import { GameState, type Snapshot } from "./state";
import { passes, resolve } from "./resolver";
import { norm, parse, type Noun } from "./parser";
import { decodeSave, encodeSave, writeLocal, type SaveData } from "./save";
import { Scene } from "./scene";
import { Sound } from "./audio";
import { UI, el } from "./ui";
import { DEATHS, DEFAULTS, END, HINTS, ITEMS, LOST, MEL, PEOPLE, ROOMS, SAYINGS, START, SUDO, TICKETS } from "./story";

type Focus = { kind: "thing" | "item"; id: string } | null;

/** Every ticket in the game and the last room you can close it in, read off the content itself. */
function countTickets(): Map<string, string> {
  const found = new Map<string, string>();
  let room = "";
  const dig = (v: unknown): void => {
    if (Array.isArray(v)) v.forEach(dig);
    else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) {
        // In a `with`, "ticket" is the piece of paper.
        if (k === "with") dig(Object.values(x as object));
        else if (k === "ticket" && typeof x === "string") found.set(x, room);
        else dig(x);
      }
  };
  for (const [id, r] of [...Object.entries(ROOMS), [START, MEL] as const]) {
    room = id;
    dig(r);
  }
  return found;
}

const CHANGES = ["set", "clear", "give", "lose", "hold", "ticket", "sfx"];
/** Is there another line coming, with nothing but small changes in the way? */
function speaks(q: Step[]): boolean {
  const s = q.find((n) => typeof n === "string" || Array.isArray(n) || !CHANGES.some((c) => c in n));
  return typeof s === "string" || Array.isArray(s);
}

export class Engine {
  readonly state = new GameState();
  readonly sound = new Sound();
  readonly ui: UI;
  readonly scene: Scene;
  private readonly tickets = countTickets();
  readonly total = this.tickets.size;
  private turn = 0;
  private busy = false;
  private chatting = false;
  /** On his way to do something. Another tap changes his mind. */
  private going = false;
  private focus: Focus = null;
  /** What the hand button says right now. */
  private grip = "";
  private armed: string | null = null;
  private snap: Snapshot;
  private low = false;
  /** He's been tapping through pages, so the next tap is just to put them away. */
  private read = false;
  private tapped = { id: "", at: 0, x: 0, y: 0 };
  private quiet = 0;
  /** He's in the game, not on the title or the end card. */
  private playing = false;
  /** Set by main: what "back to the title" does. */
  onTitle: () => void = () => {};

  constructor(root: HTMLElement) {
    this.ui = new UI(root, {
      verb: (v) => this.press(v),
      item: (id) => this.pocket(id),
      command: (t) => this.typed(t),
      menu: () => void this.menu(),
      on: (f) => this.state.flags.has(f),
      tickets: () => void this.log(),
      thing: (id) => this.reach(id),
      steer: (k, down) => {
        if (down && this.free) this.ui.hide();
        this.scene.key(k, down && this.free);
      },
      dismiss: (x, y) => this.through(x, y),
    }, PEOPLE);
    this.scene = new Scene(this.ui.stage, {
      tap: (x, y, id) => this.tap(x, y, id),
      hover: (id) => this.ui.hover(id && this.free && this.present(id) ? this.label(id) : null),
    });
    this.scene.onStep = () => this.sound.sfx("step");
    this.snap = this.state.snapshot();
  }

  // ---- getting in and out of the game --------------------------------------

  private get room(): Room {
    return ROOMS[this.state.room]!;
  }

  private get free(): boolean {
    return !this.busy && !this.ui.waiting && !this.ui.picking;
  }

  /** A new game. The ways he's died come along. */
  async restart(): Promise<void> {
    this.turn++;
    this.ui.unpick();
    this.fresh();
    this.keep(this.data());
    await this.show();
    await this.arrive();
  }

  fresh(): void {
    const r = ROOMS[START]!;
    this.state.restore({ room: START, flags: [], items: [], tickets: [], counts: {}, at: { x: r.start.x, y: r.start.y, flip: !!r.start.flip } });
  }

  use(save: SaveData): boolean {
    if (!ROOMS[save.snap.room]) return false;
    this.state.restore(save.snap);
    this.state.items = this.state.items.filter((i) => ITEMS[i]);
    this.state.deaths = [...new Set([...this.state.deaths, ...save.deaths])].filter((d) => DEATHS[d]);
    this.kept = this.data();
    return true;
  }

  /** Put the current room on screen. */
  async show(): Promise<void> {
    this.armed = null;
    this.setFocus(null);
    this.ui.hide();
    this.ui.hover(null);
    this.scene.paused = true;
    await this.scene.setRoom(this.room, this.view(), this.outfit(), this.state.at);
    this.state.counts["been." + this.state.room] = 1;
    this.refresh();
    this.scene.paused = false;
  }

  /** Walk in and see what's going on. */
  async arrive(): Promise<void> {
    const me = this.begin();
    this.tune(true);
    this.busy = true;
    await this.perform(resolve(this.room.enter, this.state, `${this.room.id}.enter`) ?? [], me);
    this.finish(me);
  }

  /** Pick up where you left off, with a look around to remember where that was. */
  async resume(): Promise<void> {
    this.tune(true);
    await this.remark(this.room.survey, `${this.room.id}.survey`);
  }

  save(): void {
    this.state.at = this.scene.where;
    this.keep(this.data());
  }

  /** The last save that wasn't in the middle of anything. */
  private kept: SaveData = { v: 2, snap: this.state.snapshot(), deaths: [] };
  private keep(d: SaveData): void {
    this.kept = d;
    writeLocal(d);
  }

  private data = (): SaveData => ({ v: 2, snap: this.state.snapshot(), deaths: [...this.state.deaths] });

  // ---- keeping the picture honest ---------------------------------------------

  private view(): Record<string, boolean> {
    return Object.fromEntries(Object.entries(this.room.view).map(([k, c]) => [k, passes(c, this.state)]));
  }

  private outfit = () => ({ worn: this.state.flags.has("worn"), sticker: this.state.flags.has("sticker_on"), tow: this.state.items.some((i) => ITEMS[i]?.towed) });

  /** Play what the room's playing, if the music's started. */
  private tune(start = false): void {
    const m = this.room.music;
    if (start) this.playing = true;
    if (this.playing) this.sound.music((typeof m === "string" ? m : m?.find((o) => passes(o.if, this.state))?.play) ?? null);
  }

  private refresh(up = false): void {
    const r = this.room;
    const gone = new Set<string>();
    for (const a of r.actors ?? []) if (!passes(a.if, this.state)) gone.add(a.id);
    this.scene.setView(this.view(), this.outfit(), gone);
    this.tune();
    if (this.armed && !this.state.has(this.armed)) this.armed = null;
    this.ui.items(this.state.items.map((id) => ({ id, name: ITEMS[id]!.name, icon: ITEMS[id]!.icon })), this.armed);
    this.ui.score(this.state.tickets.size, this.total, up);
    this.ui.things(Object.keys(r.things).filter((id) => this.present(id)).map((id) => ({ id, name: this.label(id) })));
  }

  private thing(id: string): Thing | undefined {
    return id === "mel" ? MEL : this.room.things[id];
  }

  private present(id: string): boolean {
    const t = this.thing(id);
    return !!t && passes(t.if, this.state);
  }

  private label(id: string): string {
    const n = this.thing(id)?.name ?? "";
    return n.charAt(0).toUpperCase() + n.slice(1);
  }

  private hand(t: Thing): string {
    const h = t.hand ?? "Use";
    return typeof h === "string" ? h : h.find((o) => passes(o.if, this.state))?.say ?? "Use";
  }

  private setFocus(f: Focus): void {
    this.focus = f;
    this.grip = f?.kind === "thing" ? this.hand(this.thing(f.id)!) : "";
    if (!f) return this.ui.idle();
    if (f.kind === "item") {
      const name = ITEMS[f.id]!.name;
      return this.ui.focus(name.charAt(0).toUpperCase() + name.slice(1), [["look", "Look"], ["lick", "Lick"]], "Tap what it's for");
    }
    const t = this.thing(f.id)!;
    const verbs: [Verb, string][] = [["look", "Look"], ["use", this.grip], ["talk", "Talk"], ["lick", "Lick"]];
    this.ui.focus(this.label(f.id), verbs);
  }

  // ---- what the player did -------------------------------------------------------

  /** True if this tap was spent moving the conversation along. */
  private spent(): boolean {
    if (this.ui.waiting) {
      if (!this.ui.justSpoke) this.ui.advance();
      return true;
    }
    if (this.chatting) {
      this.ui.unpick();
      return false;
    }
    return this.busy || this.ui.picking;
  }

  private tap(x: number, y: number, hit: string | null): void {
    this.sound.wake();
    if (this.spent()) return;
    const id = hit && this.present(hit) ? hit : null;
    if (id && this.armed) {
      const item = this.armed;
      this.arm(null);
      this.setFocus({ kind: "thing", id });
      return void this.command(id, "with", x, y, item);
    }
    const now = performance.now();
    const twice = id !== null && this.tapped.id === id && now - this.tapped.at < 380;
    this.tapped = { id: id ?? "", at: now, x, y };
    if (!id || id === "rug" || id === "road") {
      if (!twice) {
        this.begin();
        this.ui.hide();
        // Whatever's in his hand stays there. He might be walking it over.
        if (!id && !this.armed) this.setFocus(null);
        void this.scene.walkTo(x, y);
      }
      if (!id) return;
    }
    this.setFocus({ kind: "thing", id });
    void this.command(id, twice ? "use" : "look", x, y);
  }

  /** He tapped the words. If they were covering something, he meant that. */
  private through(x: number, y: number): void {
    if (!this.free) return;
    const p = this.read ? null : this.scene.point(x, y);
    const same = this.focus?.kind === "thing" && this.focus.id === p?.id;
    if (p?.id && !same && !["mel", "sky", "rug", "road"].includes(p.id)) this.tap(p.x, p.y, p.id);
    else this.ui.hide();
  }

  private press(v: Verb): void {
    this.sound.wake();
    const f = this.focus;
    if (this.spent() || !f) return;
    if (f.kind === "item") return void this.handle(f.id, v);
    this.go(f.id, v);
  }

  /** Do something to whatever's being looked at. */
  private go(id: string, v: Verb | "with", item?: string): void {
    // The bit he tapped, if he tapped it. There might be two of them.
    const s = this.tapped.id === id ? this.tapped : this.scene.spot(id);
    this.setFocus({ kind: "thing", id });
    void this.command(id, v, s?.x ?? this.scene.where.x, s?.y ?? 200, item);
  }

  /** Picked off the list instead of the picture. */
  private reach(id: string): void {
    this.sound.wake();
    if (this.spent() || !this.present(id)) return;
    const item = this.armed;
    if (item) this.arm(null);
    this.go(id, item ? "with" : "look", item ?? undefined);
  }

  private arm(id: string | null): void {
    this.armed = id;
    this.refresh();
  }

  private pocket(id: string): void {
    this.sound.wake();
    if (this.spent()) return;
    if (this.armed === id) {
      this.arm(null);
      this.setFocus(null);
      return this.ui.hide();
    }
    this.arm(id);
    this.setFocus({ kind: "item", id });
    void this.handle(id, "look", ITEMS[id]!.held);
  }

  /** False if now isn't the time, so the words stay in the box. */
  private typed(raw: string): boolean {
    this.sound.wake();
    if (this.ui.answer(raw)) return true;
    if (this.spent()) return false;
    this.obey(raw);
    return true;
  }

  private obey(raw: string): void {
    const plain = raw.toLowerCase().trim().replace(/[.!?]+$/, "");
    if (plain.startsWith("sudo")) return void this.remark(SUDO);
    if (plain === "save" || plain === "load") return void this.code();
    if (plain === "hint") return void this.hint();
    if (plain === "tickets") return void this.log();
    const egg = SAYINGS[plain] ?? (plain === "i" ? SAYINGS["inventory"] : undefined);
    if (egg) return void this.remark(egg);
    const nouns: Noun[] = [];
    const add = (id: string, kind: Noun["kind"], words: string[]) => words.forEach((w) => nouns.push({ id, kind, phrase: norm(w).join(" ") }));
    // What he's carrying comes first, or "use boat" would mean the wall.
    for (const id of this.state.items) add(id, "item", [ITEMS[id]!.name, ...(ITEMS[id]!.also ?? [])]);
    for (const [id, t] of [...Object.entries(this.room.things), ["mel", MEL] as [string, Thing]]) if (this.present(id)) add(id, "thing", [t.name, ...(t.also ?? [])]);
    const hands = [...Object.entries(this.room.things)].filter(([id]) => this.present(id)).map(([, t]) => norm(this.hand(t)).join(" "));
    const c = parse(raw, nouns, hands);
    switch (c.do) {
      case "survey": return void this.remark(this.room.survey, `${this.room.id}.survey`);
      case "go": {
        const ways = this.room.ways ?? {}, way = ways[c.way];
        return way && this.present(way) ? this.go(way, "use") : void this.remark("You head that way until you run out of room.");
      }
      case "with": return this.go(c.target, "with", c.item);
      case "put": return this.present(c.item) ? this.go(c.item, "use") : void this.remark("You'd only have to come back for it.");
      case "bare": {
        // It's on a button, so it's a thing you can say.
        const all = norm(raw).join(" "), own = Object.entries(this.room.things).filter(([id, t]) => this.present(id) && norm(this.hand(t)).join(" ") === all).map(([id]) => id);
        const id = own.find((i) => i === this.focus?.id) ?? (own.every((i) => this.room.things[i]!.use === this.room.things[own[0]!]!.use) ? own[0] : undefined);
        if (id) return this.go(id, "use");
        return void this.remark(c.verb === "talk" ? "To whom? You're open to suggestions." : `${c.verb.charAt(0).toUpperCase() + c.verb.slice(1)} what?`);
      }
      case "missing": return void this.remark(c.verb === "with" ? `You don't have a ${c.noun}. You check twice, to be polite.` : `You don't see a ${c.noun} here.`);
      case "unknown": return void this.remark([{ loop: LOST }], "lost");
      default:
        if (c.kind === "thing") return this.go(c.target, c.do);
        if (c.do === "use") this.arm(c.target);
        this.setFocus({ kind: "item", id: c.target });
        return void this.handle(c.target, c.do);
    }
  }

  // ---- doing it ----------------------------------------------------------------------

  private begin(): number {
    this.busy = false;
    this.chatting = false;
    this.going = false;
    this.scene.talking = null;
    this.scene.paused = false;
    return ++this.turn;
  }

  private finish(me: number): void {
    if (me !== this.turn) return;
    this.busy = false;
    this.chatting = false;
    this.scene.paused = false;
    const f = this.focus;
    if (f && (f.kind === "item" ? !this.state.has(f.id) : !this.present(f.id))) this.setFocus(null);
    else if (f?.kind === "thing" && this.hand(this.thing(f.id)!) !== this.grip) this.setFocus(f);
    this.save();
  }

  private mark(): void {
    this.state.at = this.scene.where;
    this.snap = this.state.snapshot();
  }

  private async remark(r: Response, key = "remark"): Promise<void> {
    const me = this.begin();
    this.low = false;
    await this.perform(resolve(r, this.state, key) ?? [], me);
    this.finish(me);
  }

  /** Something in your pocket. */
  private async handle(id: string, v: Verb, held?: Response): Promise<void> {
    const me = this.begin();
    const it = ITEMS[id]!;
    this.low = false;
    this.busy = true;
    const key = `item.${id}.${held ? "held" : v}`;
    await this.perform(
      (held ? resolve(held, this.state, key) : v === "look" ? resolve(it.look, this.state, key) : v === "lick" ? resolve(it.lick, this.state, key) : ["Tap the thing you want to use it on. It's in your hand."]) ?? this.shrug(v), me);
    this.finish(me);
  }

  private spotFor = (t: Thing): number | undefined => (Array.isArray(t.stand) ? t.stand.find((s) => passes(s.if, this.state))?.at : t.stand);

  private shrug(v: Verb | "with"): Step[] {
    return resolve([{ loop: DEFAULTS[v] }], this.state, `shrug.${v}`) ?? [];
  }

  private async command(id: string, v: Verb | "with", x: number, y: number, item?: string): Promise<void> {
    const me = this.begin();
    const t = this.thing(id);
    if (!t) return;
    this.mark();
    this.scene.pose("", 0);
    this.low = y < 150;
    const here = this.scene.where.x;
    if (v === "look") {
      // He's already on his way across the floor. Don't talk him out of it.
      if (id !== "rug" && id !== "road") {
        this.scene.lookToward(x);
        // Close enough to see, not so close he's in the way.
        if (Math.abs(x - here) > 270) void this.scene.walkTo(x - Math.sign(x - here) * 150);
        else this.scene.stop();
      }
      this.scene.face(x);
    } else if (id !== "mel") {
      this.ui.hide();
      this.going = true;
      const ok = await this.scene.walkTo(this.spotFor(t) ?? x - Math.sign(x - here || 1) * 34);
      if (me !== this.turn) return;
      this.going = false;
      if (!ok) return;
      this.mark();
      this.scene.face(x);
      // Up, if that's where it is.
      if (v !== "talk") this.scene.pose((this.scene.spot(id)?.y ?? y) < 200 && !(t.person && v === "with") ? "up" : "reach", 520);
    }
    this.busy = true;
    const key = `${this.room.id}.${id}.${v}`;
    const own: Response | undefined = v === "with" ? t.with?.[item!] ?? t.with?.["*"] : t[v];
    // "That doesn't go there" takes turns, wherever you try it.
    const steps = (own === undefined && v === "with" ? resolve(ITEMS[item!]?.miss, this.state, `miss.${item}`) : resolve(own, this.state, v === "with" ? `${key}.${item}` : key)) ?? this.shrug(v);
    const chat = v === "talk" && !!t.topics?.length;
    const alive = await this.perform(steps, me, chat);
    if (alive && chat) await this.chat(id, t.topics!, me);
    this.finish(me);
  }

  /** Ask about things until one of you has had enough. */
  private async chat(id: string, topics: Choice[], me: number): Promise<void> {
    for (;;) {
      if (me !== this.turn || !this.present(id)) return;
      // New questions on top. The ones you've asked are underneath, in case you weren't listening.
      const asked = (key: string) => Number(!!this.state.counts[key]);
      const open = topics.map((c, i) => ({ c, key: `topic.${this.room.id}.${id}.${i}` })).filter(({ c }) => passes(c.if, this.state))
        .sort((a, b) => asked(a.key) - asked(b.key));
      if (!open.length) return;
      this.save();
      this.chatting = true;
      this.scene.paused = true;
      const n = await this.ui.pick([...open.map(({ c, key }) => ({ label: c.say, old: !!asked(key) })), { label: "Never mind.", bye: true }]);
      if (me !== this.turn) return;
      this.chatting = false;
      const o = open[n];
      if (!o) return this.ui.hide();
      this.state.counts[o.key] = 1;
      if (!(await this.perform(o.c.do, me, true))) return;
    }
  }

  /** Play a script. False if it was cut short. `menu`: choices come next. */
  private async perform(script: Step[], me: number, menu = false): Promise<boolean> {
    const q: Step[] = [...script];
    let spoke = false;
    this.read = false;
    this.busy = true;
    this.scene.paused = true;
    this.ui.hover(null);
    // Small changes land with the words that describe them. That's the next
    // line, or the one that's up if it's the last.
    const settle = () => {
      let up = false, dirty = false;
      for (;;) {
        const s = q[0];
        if (s === undefined || typeof s === "string" || Array.isArray(s)) break;
        const st = this.state;
        if ("check" in s) {
          q.splice(0, 1, ...(resolve(s.check, st, this.keyFor(s.check)) ?? []));
          continue;
        }
        if ("set" in s) st.flags.add(s.set);
        else if ("clear" in s) st.flags.delete(s.clear);
        else if ("give" in s) { if (!st.has(s.give)) st.items.push(s.give); }
        else if ("lose" in s) st.items = st.items.filter((i) => i !== s.lose);
        else if ("hold" in s) {
          this.armed = s.hold;
          this.setFocus({ kind: "item", id: s.hold });
        }
        else if ("ticket" in s) {
          if (!st.tickets.has(s.ticket)) {
            st.tickets.add(s.ticket);
            up = true;
          }
        } else if ("sfx" in s && q.slice(1).every((n) => typeof n === "object" && !Array.isArray(n) && ("set" in n || "ticket" in n))) this.sound.sfx(s.sfx);
        else break;
        dirty = true;
        q.shift();
      }
      if (dirty) this.refresh(up);
      if (up) this.sound.sfx("ticket");
    };
    for (;;) {
      settle();
      const s = q.shift();
      if (s === undefined) break;
      if (me !== this.turn) return false;
      if (typeof s === "string" || Array.isArray(s)) {
        spoke = true;
        const [who, line] = typeof s === "string" ? [null, s] : s;
        while (q[0] && typeof q[0] === "object" && "check" in q[0]) q.splice(0, 1, ...(resolve(q[0].check, this.state, this.keyFor(q[0].check)) ?? []));
        if (!speaks(q)) settle();
        const next = q[0];
        const asks = next !== undefined && typeof next === "object" && !Array.isArray(next) && "ask" in next;
        this.voice(who, line);
        const at = who && this.scene.spot(who);
        if (at) this.scene.include(at.x);
        const more = next !== undefined && !asks;
        await this.ui.page(line, who, more, this.low);
        if (more) this.read = true;
        this.scene.talking = null;
      } else if ("ask" in s) {
        const open = s.ask.filter((c) => passes(c.if, this.state));
        const n = await this.ui.pick(open.map((c) => ({ label: c.say })));
        if (me !== this.turn) return false;
        const c = open[n];
        if (c) q.unshift(...c.do);
      } else if ("sfx" in s) this.sound.sfx(s.sfx);
      else if ("wait" in s) await this.scene.sleep(s.wait);
      else if ("pose" in s) this.scene.pose(s.pose, s.ms);
      else if ("walk" in s) await this.scene.walkTo(s.walk);
      else if ("doc" in s) {
        this.ui.hide();
        await this.ui.doc(s.doc);
      } else if ("card" in s) {
        this.ui.hide();
        const open = Object.keys(TICKETS).filter((t) => !this.state.tickets.has(t) && this.state.counts["been." + this.tickets.get(t)]).length;
        await this.ui.note(s.card.title, [el("p", {}, s.card.text), el("dl", {},
          el("dt", {}, "Tickets closed"), el("dd", {}, String(this.state.tickets.size)), el("dt", {}, "Left open"), el("dd", {}, String(open)))], s.card.button);
      } else if ("scene" in s) {
        this.ui.hide();
        spoke = false;
        await this.room.scenes?.[s.scene]?.(this.scene.stage({
          sfx: (n) => this.sound.sfx(n),
          set: (flag, on) => {
            if (me !== this.turn) return;
            this.state.flags[on ? "add" : "delete"](flag);
            this.refresh();
          },
          say: (p) => {
            // Somebody started over halfway through. The show doesn't go on.
            if (me !== this.turn) return new Promise(() => {});
            const [who, line] = typeof p === "string" ? [null, p] : p;
            this.voice(who, line);
            return this.ui.page(line, who, true, this.low).then(() => this.ui.hide());
          },
        }));
        this.scene.letGo();
      } else if ("go" in s) {
        const r = ROOMS[s.go]!;
        this.state.room = s.go;
        this.state.at = { x: s.x ?? r.start.x, y: r.start.y, flip: s.flip ?? !!r.start.flip };
        this.arm(null);
        // Arriving saves. Quit before then and he's still on the doorstep.
        await this.show();
        this.mark();
        void this.arrive();
        return false;
      } else if ("die" in s) {
        await this.die(s.die);
        return false;
      } else if ("end" in s) {
        await this.end();
        return false;
      }
      if (me !== this.turn) return false;
    }
    if (!spoke && !menu) this.scene.paused = false;
    return me === this.turn;
  }

  /** Shared judgement calls keep one counter, wherever they're asked from. */
  private keys = new Map<Entry[], string>();
  private keyFor(e: Entry[]): string {
    let k = this.keys.get(e);
    if (!k) {
      const first = JSON.stringify(e);
      let h = 0;
      for (let i = 0; i < first.length; i++) h = (h * 31 + first.charCodeAt(i)) | 0;
      this.keys.set(e, (k = "check." + (h >>> 0).toString(36)));
    }
    return k;
  }

  private voice(who: string | null, line: string): void {
    clearTimeout(this.quiet);
    this.scene.talking = who;
    if (who) this.sound.mumble(PEOPLE[who]?.pitch ?? 0, line);
    this.quiet = window.setTimeout(() => (this.scene.talking = null), Math.min(2600, 300 + line.length * 34));
  }

  // ---- the two ways a day can go --------------------------------------------------------

  private async back(): Promise<void> {
    this.state.restore(this.snap);
    await this.show();
    this.finish(this.begin());
  }

  private async die(id: string): Promise<void> {
    const first = !this.state.deaths.includes(id);
    if (first) this.state.deaths.push(id);
    this.keep({ v: 2, snap: this.snap, deaths: [...this.state.deaths] });
    this.sound.sfx("die");
    this.ui.hide();
    await this.ui.death(DEATHS[id]!, this.state.deaths.length, Object.keys(DEATHS).length);
    await this.back();
  }

  private async end(): Promise<void> {
    this.ui.hide();
    this.playing = false;
    this.sound.music("title");
    const row = (a: string, b: string) => [el("dt", {}, a), el("dd", {}, b)];
    const stay = await this.ui.note(END.title, [el("p", {}, END.text), el("dl", {},
      ...row("Tickets closed", `${this.state.tickets.size} of ${this.total}`),
      ...row("Ways you died", `${this.state.deaths.length} of ${Object.keys(DEATHS).length}`))], END.stay, END.leave);
    // You go back to before the door. The work still counts.
    const done = [...this.state.tickets];
    await this.back();
    for (const t of done) this.state.tickets.add(t);
    this.mark();
    this.save();
    this.ui.score(this.state.tickets.size, this.total, false);
    if (!stay) return this.onTitle();
    this.tune(true);
  }

  // ---- the menu -----------------------------------------------------------------------------

  private async menu(): Promise<void> {
    this.sound.wake();
    const c = await this.ui.menu([
      { id: "hint", label: "I'm stuck" },
      { id: "sound", label: this.sound.on ? "Turn the sound off" : "Turn the sound on" },
      { id: "tickets", label: `Tickets closed (${this.state.tickets.size} of ${this.total})` },
      { id: "deaths", label: `Ways you've died (${this.state.deaths.length} of ${Object.keys(DEATHS).length})` },
      { id: "save", label: "Save code" },
      { id: "over", label: "Start over" },
      { id: "close", label: "Back to work" },
    ]);
    if (c === "sound") this.sound.toggle();
    if (c === "hint") return this.hint();
    if (c === "save") return this.code();
    if (c === "tickets") return this.log();
    if (c === "deaths") {
      await this.ui.note("Ways you've died", [el("ul", { class: "graves" }, ...Object.entries(DEATHS).map(([id, d]) =>
        this.state.deaths.includes(id) ? el("li", {}, el("b", {}, d.title), d.text) : el("li", { class: "no" }, el("b", {}, "Not yet"), d.hint))),
        ...(this.state.deaths.length < Object.keys(DEATHS).length ? [el("p", {}, "Some of these you have to get to early. Start over, and you keep the ones you've got.")] : [])], "Close");
    }
    if (c === "over" && (await this.ui.over())) await this.restart();
  }

  /** What's been closed, and a nudge toward what hasn't. */
  private async log(): Promise<void> {
    const all = Object.entries(TICKETS), done = all.filter(([id]) => this.state.tickets.has(id));
    const open = all.filter(([id]) => !this.state.tickets.has(id) && this.state.counts["been." + this.tickets.get(id)]);
    const rest = all.length - done.length - open.length;
    await this.ui.note(`Tickets closed: ${done.length} of ${this.total}`, [el("ul", { class: "graves tickets" },
      ...done.map(([, t]) => el("li", {}, el("b", {}, t.title), t.fix)),
      ...open.map(([, t]) => el("li", { class: "no" }, el("b", {}, "Still open"), t.hint)),
      ...(rest ? [el("li", { class: "no" }, el("b", {}, `${rest} more`), "They're in places you haven't been yet.")] : []))], "Close");
  }

  private async hint(): Promise<void> {
    const i = HINTS.findIndex((h) => (!h.room || h.room === this.state.room) && passes(h.if, this.state));
    if (i < 0) return;
    const say: Entry[] = [{ seq: HINTS[i]!.say }], key = `hint.${i}`;
    // In the middle of something? On a card, then, so it can stay in the middle.
    if (!this.free && !this.chatting) return void (await this.ui.note("I'm stuck", [el("p", {}, String(resolve(say, this.state, key)?.[0] ?? ""))], "Got it"));
    if (this.chatting) this.ui.unpick();
    await this.remark(say, key);
  }

  private async code(): Promise<void> {
    // Halfway through something, the last finished thing is the safe place to be.
    const mid = this.busy && !this.chatting;
    if (!mid) this.state.at = this.scene.where;
    let loaded = false;
    await this.ui.code(encodeSave(mid ? this.kept : this.data()), (raw) => {
      const d = decodeSave(raw);
      return (loaded = !!d && this.use(d));
    });
    if (!loaded) return;
    this.begin();
    this.ui.unpick();
    await this.show();
    await this.resume();
  }
}
