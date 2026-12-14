// Everything that isn't the picture: the words, the buttons, the pockets.
import type { Death, Doc, Person, Verb } from "./types";
import { DEFS } from "./art/kit";

type Attrs = Record<string, string | boolean | ((e: Event) => void)>;
/** Tiny element helper. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...kids: (Node | string)[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (typeof v === "function") e.addEventListener(k, v);
    else if (v === true) e.setAttribute(k, "");
    else if (v !== false) e.setAttribute(k, v);
  }
  e.append(...kids);
  return e;
}
const svg = (box: string, inner: string) => {
  const s = el("span");
  s.innerHTML = `<svg viewBox="${box}" aria-hidden="true">${inner}</svg>`;
  return s.firstElementChild!;
};

/** Marks a box that's got more in it than you can see, so the bottom can fade. */
function deep<E extends HTMLElement>(e: E): E {
  const look = () => void e.classList.toggle("deeper", e.scrollHeight - e.clientHeight - e.scrollTop > 8);
  e.addEventListener("scroll", look);
  new ResizeObserver(look).observe(e);
  return e;
}

const I = 'stroke="#150d24" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
export const ICONS: Record<Verb | "menu" | "next", string> = {
  look: `<path d="M2,16 Q16,1 30,16 Q16,31 2,16Z" fill="#fff6ea" ${I}/><circle cx="16" cy="16" r="6.5" fill="#35c2ae" ${I}/><circle cx="16" cy="16" r="2.6" fill="#150d24"/>`,
  use: `<path d="M9,17 V7 q0,-3 2.4,-3 q2.4,0 2.4,3 v-2 q0,-3 2.5,-3 q2.5,0 2.5,3 v2 q0,-2.6 2.3,-2.6 q2.4,0 2.4,3 v3 q0,-2.2 2,-2.2 q2.2,0 2.2,3 v9 q0,9 -9,9 q-6,0 -8.4,-4.6 L3.6,20 q-1.4,-2.6 .8,-3.8 q2,-1 3.6,.8z" fill="#f2b58c" ${I}/><path d="M13.8,8 v7 M18.8,7 v8 M23.5,9 v6" ${I} fill="none"/>`,
  talk: `<path d="M3,5 H29 V22 H16 L9,29 V22 H3Z" fill="#fff6ea" ${I}/><path d="M9,11h14M9,16h9" ${I} fill="none"/>`,
  lick: `<path d="M3,8 Q16,2 29,8 Q28,15 22,17 L22,24 q0,6 -6,6 q-6,0 -6,-6 L10,17 Q4,15 3,8Z" fill="#8a1f33" ${I}/><path d="M10,14 Q16,11 22,14 V24 q0,6 -6,6 q-6,0 -6,-6Z" fill="#ff8fa3" ${I}/><path d="M16,15 v8" ${I} fill="none"/><path d="M6,8 Q16,5 26,8 L24,11 Q16,8.5 8,11Z" fill="#fff6ea"/>`,
  menu: `<path d="M5,9h22M5,16h22M5,23h22" stroke="#fbf1e4" stroke-width="3.4" stroke-linecap="round"/>`,
  next: `<path d="M3,4 L13,4 L8,12Z" fill="#2a0710"/>`,
};

export interface UICallbacks {
  verb(v: Verb): void;
  item(id: string): void;
  /** False if it can't be dealt with right now. */
  command(text: string): boolean;
  menu(): void;
  /** Is this flag set? People change their coats. */
  on(flag: string): boolean;
  tickets(): void;
  /** Picked from the list of things in the room. */
  thing(id: string): void;
  steer(key: string, down: boolean): void;
  /** Nothing is waiting, and the player tapped the words. */
  dismiss(x: number, y: number): void;
}

export class UI {
  readonly stage = el("div", { id: "stage" });
  private talk = deep(el("div", { id: "talk" }));
  private box = deep(el("div", { id: "box", role: "status", "aria-live": "polite", hidden: true }));
  private hoverEl = el("div", { id: "hover", hidden: true });
  private acts = el("div", { id: "acts" });
  private bag = el("div", { id: "bag", role: "group", "aria-label": "In your pockets" });
  private tickets = el("button", { id: "tickets", click: () => this.cb.tickets() });
  /** Everything in the picture, for anybody playing without the picture. */
  private list = el("div", { id: "things", role: "group", "aria-label": "What you can see" });
  private input = el("input", { id: "line", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Type a command", placeholder: "or type it, like it's 1989: open door, lick modem" });
  private go: (() => void) | null = null;
  private picked: ((i: number) => void) | null = null;
  private mouth = 0;
  private bagWas: string[] = [];
  private said = 0;
  private cardOpen = false;

  constructor(private root: HTMLElement, private cb: UICallbacks, private people: Record<string, Person>) {
    const tall = matchMedia("(max-aspect-ratio: 1/1)");
    const place = () => (tall.matches ? this.talk : this.stage).append(this.box);
    const form = el("form", { id: "cmd", submit: (e) => {
      e.preventDefault();
      const t = this.input.value.trim();
      if (!t) return void (this.go && !this.justSpoke && this.advance());
      if (this.cb.command(t)) this.input.value = "";
      else this.box.querySelector(".picks")?.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, {}], 180);
    } }, el("label", { for: "line" }, ">"), this.input);
    const deck = el("div", { id: "deck" }, this.acts, this.bag,
      el("div", { id: "meta" }, this.tickets, el("button", { class: "tool", id: "menu", "aria-label": "Menu", click: () => this.cb.menu() }, svg("0 0 32 32", ICONS.menu))));
    this.stage.append(this.hoverEl);
    root.append(this.stage, this.list, this.talk, deck, form);
    place();
    tall.addEventListener("change", place);
    this.talk.hidden = false;
    this.box.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest(".picks") || this.justSpoke) return;
      if (this.go) this.advance();
      else if (!this.picking) this.cb.dismiss(e.clientX, e.clientY);
    });
    addEventListener("keydown", (e) => this.keydown(e));
    addEventListener("keyup", (e) => this.cb.steer(e.key, false));
    this.idle();
  }

  private keydown(e: KeyboardEvent): void {
    if (this.cardOpen || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = document.activeElement === this.input;
    const onButton = document.activeElement instanceof HTMLButtonElement && document.activeElement !== this.box.querySelector(".more");
    if (e.key.startsWith("Arrow") && !(typing && this.input.value)) {
      this.cb.steer(e.key, true);
      e.preventDefault();
      return;
    }
    if (this.go && (e.key === "Escape" || (!onButton && ((e.key === " " && !(typing && this.input.value)) || (e.key === "Enter" && !typing))))) {
      e.preventDefault();
      if (!this.justSpoke) this.advance();
      return;
    }
    const picks = [...this.box.querySelectorAll<HTMLButtonElement>(".picks button")];
    if (picks.length && /^[1-9]$/.test(e.key) && !(typing && this.input.value)) {
      picks[Number(e.key) - 1]?.click();
      e.preventDefault();
      return;
    }
    // Start typing anywhere and the command line catches it.
    if (!typing && e.key.length === 1 && /\S/.test(e.key) && this.input.offsetParent) this.input.focus();
  }

  // ---- words -------------------------------------------------------------

  get waiting(): boolean {
    return this.go !== null;
  }

  advance(): void {
    const g = this.go;
    this.go = null;
    this.box.querySelector(".more")?.remove();
    g?.();
  }

  /** Say something. Waits for a tap only if there's more coming. */
  page(text: string, who: string | null, more: boolean, low: boolean): Promise<void> {
    this.go = null;
    clearInterval(this.mouth);
    this.box.hidden = false;
    this.box.classList.toggle("low", low);
    this.box.replaceChildren();
    const p = who ? this.people[who] : undefined;
    const said = el("div", { class: "said" });
    if (p) {
      const [x, y, w, h] = p.box;
      const face = el("div", { class: "face" });
      face.style.background = p.back;
      const draw = (open: boolean) => `<svg viewBox="${x} ${y} ${w} ${h}" width="100%" height="100%" aria-hidden="true">${DEFS}${p.portrait(open, this.cb.on)}</svg>`;
      const [shut, open] = [draw(false), draw(true)];
      face.innerHTML = open;
      const until = performance.now() + Math.min(2600, 300 + text.length * 34);
      let o = true;
      this.mouth = window.setInterval(() => {
        if (performance.now() > until) {
          clearInterval(this.mouth);
          face.innerHTML = shut;
          return;
        }
        face.innerHTML = (o = !o) ? open : shut;
      }, 120);
      this.box.append(face);
      said.append(el("div", { class: "who" }, p.name));
    }
    const words = el("div", { class: "words" }, text);
    if (more) words.append(" ", el("button", { class: "more", "aria-label": "Continue" }, svg("0 0 16 16", ICONS.next)));
    said.append(words);
    this.box.append(said);
    this.said = performance.now();
    this.squeeze();
    this.talk.scrollTop = 0;
    this.box.scrollTop = 0;
    this.talk.dispatchEvent(new Event("scroll"));
    this.box.dispatchEvent(new Event("scroll"));
    return more ? new Promise((ok) => (this.go = ok)) : Promise.resolve();
  }

  /** Short phones: shrink the words a little before making anybody scroll. */
  private squeeze(): void {
    this.box.classList.remove("snug", "tight");
    if (this.box.parentNode !== this.talk) return;
    for (const c of ["snug", "tight"]) {
      if (this.talk.scrollHeight <= this.talk.clientHeight) return;
      this.box.classList.add(c);
    }
  }

  /** Was that tap too quick to have been meant for these words? */
  get justSpoke(): boolean {
    return performance.now() - this.said < 300;
  }

  /** Offer choices under whatever was just said. -1 if they're taken away. */
  pick(options: { label: string; old?: boolean; bye?: boolean }[]): Promise<number> {
    this.box.hidden = false;
    this.unpick();
    return new Promise((ok) => {
      this.picked = ok;
      const list = el("div", { class: "picks" }, ...options.map((o, i) =>
        el("button", { class: o.bye ? "bye" : o.old ? "old" : "", click: () => {
          list.remove();
          this.picked = null;
          ok(i);
        } }, o.label)));
      (this.box.querySelector(".said") ?? this.box).append(list);
      this.talk.dispatchEvent(new Event("scroll"));
      this.box.dispatchEvent(new Event("scroll"));
    });
  }

  /** Somebody typed their answer instead of tapping it. */
  answer(raw: string): boolean {
    const t = raw.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const picks = [...this.box.querySelectorAll<HTMLButtonElement>(".picks button")];
    const said = picks.map((b) => (b.textContent ?? "").toLowerCase().replace(/[^a-z0-9 ]/g, ""));
    const i = [said.indexOf(t), said.findIndex((s) => s.startsWith(t)), said.findIndex((s) => ` ${s} `.includes(` ${t} `))].find((n) => n >= 0);
    if (!t || i === undefined) return false;
    picks[i]!.click();
    return true;
  }

  unpick(): void {
    this.box.querySelector(".picks")?.remove();
    const p = this.picked;
    this.picked = null;
    p?.(-1);
  }

  hide(): void {
    clearInterval(this.mouth);
    this.go = null;
    this.box.hidden = true;
    this.box.replaceChildren();
  }

  get picking(): boolean {
    return !!this.box.querySelector(".picks");
  }

  get words(): string {
    return this.box.hidden ? "" : this.box.querySelector(".words")?.textContent ?? "";
  }

  // ---- buttons -------------------------------------------------------------

  hover(name: string | null): void {
    this.hoverEl.hidden = !name;
    if (name) this.hoverEl.textContent = name;
  }

  idle(text = "Tap anything. Most of it deserves it."): void {
    this.acts.replaceChildren(el("div", { id: "focus", class: "idle" }, text));
  }

  focus(name: string, verbs: [Verb, string][], hint?: string): void {
    this.acts.replaceChildren(el("div", { id: "focus" }, name, ...(hint ? [el("small", {}, hint)] : [])), ...verbs.map(([v, label]) =>
      el("button", { class: "verb", "data-verb": v, "aria-label": label, title: label, click: (e) => {
        // A mouse is done with it. Space should turn the page, not press it again.
        if ((e as MouseEvent).detail) (e.currentTarget as HTMLElement).blur();
        this.cb.verb(v);
      } }, svg("0 0 32 32", ICONS[v]), el("span", {}, label))));
  }

  items(list: { id: string; name: string; icon: string }[], armed: string | null): void {
    const held = (document.activeElement as HTMLElement | null)?.dataset?.item;
    this.bag.replaceChildren(...list.map((i) => {
      const b = el("button", { class: "item" + (this.bagWas.includes(i.id) ? "" : " new"), "data-item": i.id, "aria-label": i.name, title: i.name, "aria-pressed": String(armed === i.id), click: () => this.cb.item(i.id) });
      b.append(svg("0 0 48 48", i.icon));
      return b;
    }));
    const fresh = this.bag.querySelector<HTMLElement>(".new");
    if (fresh) this.bag.scrollLeft = fresh.offsetLeft - this.bag.offsetLeft;
    if (held) this.bag.querySelector<HTMLElement>(`[data-item="${held}"]`)?.focus();
    this.bagWas = list.map((i) => i.id);
  }

  things(list: { id: string; name: string }[]): void {
    const sig = list.map((t) => t.id).join();
    if (this.list.dataset.sig === sig) return;
    const held = (document.activeElement as HTMLElement | null)?.dataset?.thing;
    this.list.dataset.sig = sig;
    this.list.replaceChildren(...list.map((t) => el("button", { "data-thing": t.id, click: () => this.cb.thing(t.id) }, t.name)));
    if (held) this.list.querySelector<HTMLElement>(`[data-thing="${held}"]`)?.focus();
  }

  score(n: number, total: number, up: boolean): void {
    this.tickets.replaceChildren("Tickets", el("i", {}, " closed"), el("b", {}, `${n} of ${total}`));
    this.tickets.setAttribute("aria-label", `Tickets closed: ${n} of ${total}`);
    if (up) {
      this.tickets.classList.add("up");
      setTimeout(() => this.tickets.classList.remove("up"), 1200);
    }
  }

  // ---- cards -----------------------------------------------------------------

  /** Only the front thing gets the keyboard. */
  private front(): void {
    const up = [...this.root.children].filter((n) => n.matches(".card, #title:not(.leave)")).pop();
    for (const n of this.root.children) n.toggleAttribute("inert", !!up && n !== up && !n.matches("#title.leave"));
    this.cardOpen = !!up;
  }

  /** A modal card. Resolves when something inside calls `close`. */
  private card<T>(build: (close: (v: T) => void) => HTMLElement, escape?: T): Promise<T> {
    return new Promise((ok) => {
      const back = document.activeElement as HTMLElement | null;
      const born = performance.now();
      let mouse = false;
      const close = (v: T) => {
        removeEventListener("keydown", onKey);
        wrap.remove();
        this.front();
        // Give the keyboard its place back, if it was the keyboard's.
        if (!mouse) back?.focus?.();
        ok(v);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && escape !== undefined) close(escape);
        if (e.key !== "Tab") return;
        const f = [...wrap.querySelectorAll<HTMLElement>("button, textarea")];
        const i = f.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length]?.focus();
      };
      const wrap = el("div", { class: "card", role: "dialog", "aria-modal": "true", pointerdown: () => (mouse = true), click: (e) => {
        // Tapping off the edge of a card puts it away, if it's the kind you can put away.
        if (escape !== undefined && performance.now() - born > 400 && !(e.target as HTMLElement).closest(".sheet, .doc, button")) close(escape);
      } });
      wrap.append(build(close));
      wrap.setAttribute("aria-label", wrap.querySelector("h2")?.textContent ?? "A piece of paper");
      this.root.append(wrap);
      this.front();
      addEventListener("keydown", onKey);
      wrap.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    });
  }

  death(d: Death, found: number, total: number): Promise<void> {
    return this.card<void>((close) => el("div", { class: "sheet", id: "death" }, el("h2", {}, d.title), el("p", {}, d.text),
      el("p", { class: "count" }, `That's ${found} of ${total} ways to go, so far.`),
      el("button", { class: "go", id: "retry", click: () => close() }, d.button)));
  }

  doc(d: Doc): Promise<void> {
    return this.card<boolean>((shut) => {
      const close = () => shut(true);
      const page = el("div", { class: "doc " + d.style, tabindex: "0" });
      if (d.title) page.append(el("h2", {}, d.title));
      page.append(...d.lines.map((t) => el("p", {}, t)));
      if (d.foot) page.append(el("div", { class: "foot" }, d.foot));
      return el("div", { class: "under" }, page, el("button", { class: "go", id: "putdown", click: () => close() }, "Put it down"));
    }, true).then(() => {});
  }

  menu(rows: { label: string; id: string }[]): Promise<string> {
    return this.card<string>((close) => el("div", { class: "sheet" }, el("h2", {}, "Outage Quest"),
      el("div", { class: "menu" }, ...rows.map((r) => el("button", { class: "row", id: "m-" + r.id, click: () => close(r.id) }, r.label)))), "");
  }

  note(title: string, body: (Node | string)[], button: string, second?: string): Promise<boolean> {
    return this.card<boolean>((close) => el("div", { class: "sheet end" }, el("h2", {}, title), deep(el("div", { class: "inner" }, ...body)),
      el("div", { class: "keys" }, el("button", { class: "go", click: () => close(true) }, button), ...(second ? [el("button", { class: "quiet", click: () => close(false) }, second)] : []))), false);
  }

  /** Are you sure? */
  over(): Promise<boolean> {
    return this.note("Start over?", [el("p", {}, "You'll lose your tickets and your pockets. You keep the ways you've died. Those are yours.")], "Start over", "Never mind");
  }

  /** The save string, to take with you or bring back. */
  code(now: string, load: (s: string) => boolean): Promise<void> {
    return this.card<boolean>((shut) => {
      const area = el("textarea", { class: "code", rows: "5", spellcheck: "false", "aria-label": "Save code" });
      area.value = now;
      // It's full of the current one. Nobody means "paste this into the middle."
      area.addEventListener("paste", (e) => {
        const t = e.clipboardData?.getData("text");
        if (!t) return;
        e.preventDefault();
        area.value = t.trim();
      });
      const say = el("p", { class: "count", role: "status" }, "Copy this somewhere that isn't a computer. Or paste an old one in and load it.");
      return el("div", { class: "sheet" }, el("h2", {}, "Your progress, in full"), area, say,
        el("button", { class: "go", id: "copy", click: () => {
          area.select();
          const done = () => (say.textContent = "Copied. It's the only backup in town.");
          if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(done, () => document.execCommand("copy") && done());
          else if (document.execCommand("copy")) done();
        } }, "Copy"), " ",
        el("button", { class: "go", id: "load", click: () => (load(area.value) ? shut(true) : (say.textContent = "That isn't a save code. It's nice, though.")) }, "Load"),
        el("button", { class: "quiet", click: () => shut(true) }, "Close"));
    }, true).then(() => {});
  }

  title(art: string, logo: string, saved: boolean): Promise<"new" | "continue"> {
    const uri = (s: string, box: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${DEFS}${s}</svg>`);
    return new Promise((ok) => {
      const done = (v: "new" | "continue") => {
        t.classList.add("leave");
        this.front();
        setTimeout(() => t.remove(), 520);
        ok(v);
      };
      const anew = async () => {
        if (!saved || (await this.over())) done("new");
      };
      const t = el("div", { id: "title" },
        el("img", { class: "art", alt: "", src: uri(art, "0 0 1280 720") }),
        el("img", { class: "logo", alt: "Outage Quest", src: uri(logo, "0 0 900 270") }),
        el("div", { class: "start" },
          ...(saved ? [el("button", { class: "go", id: "t-continue", click: () => done("continue") }, "Back to work")] : []),
          el("button", { class: "go" + (saved ? " second" : ""), id: "t-new", click: () => void anew() }, saved ? "Start over" : "Go to work")));
      this.root.append(t);
      this.front();
      t.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    });
  }
}
