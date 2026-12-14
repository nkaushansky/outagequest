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
  command(text: string): void;
  menu(): void;
  steer(key: string, down: boolean): void;
  /** Nothing is waiting, and the player tapped the words. */
  dismiss(x: number, y: number): void;
}

export class UI {
  readonly stage = el("div", { id: "stage" });
  private talk = el("div", { id: "talk" });
  private box = el("div", { id: "box", role: "status", "aria-live": "polite", hidden: true });
  private hoverEl = el("div", { id: "hover", hidden: true });
  private acts = el("div", { id: "acts" });
  private bag = el("div", { id: "bag", role: "group", "aria-label": "In your pockets" });
  private tickets = el("div", { id: "tickets" });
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
      this.input.value = "";
      if (this.go && !t) this.advance();
      else if (t) this.cb.command(t);
    } }, el("label", { for: "line" }, ">"), this.input);
    const deck = el("div", { id: "deck" }, this.acts, this.bag,
      el("div", { id: "meta" }, this.tickets, el("button", { class: "tool", id: "menu", "aria-label": "Menu", click: () => this.cb.menu() }, svg("0 0 32 32", ICONS.menu))));
    this.stage.append(this.hoverEl);
    root.append(this.stage, this.talk, deck, form);
    place();
    tall.addEventListener("change", place);
    this.talk.hidden = false;
    this.box.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest(".picks")) return;
      if (this.go) this.advance();
      else if (!this.box.querySelector(".picks") && !this.justSpoke) this.cb.dismiss(e.clientX, e.clientY);
    });
    addEventListener("keydown", (e) => this.keydown(e));
    addEventListener("keyup", (e) => this.cb.steer(e.key, false));
    this.idle();
  }

  private keydown(e: KeyboardEvent): void {
    if (this.cardOpen || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = document.activeElement === this.input;
    const onButton = document.activeElement instanceof HTMLButtonElement;
    if (e.key.startsWith("Arrow") && !(typing && this.input.value)) {
      this.cb.steer(e.key, true);
      e.preventDefault();
      return;
    }
    if (this.go && ((e.key === " " && !(typing && this.input.value)) || e.key === "Escape" || (e.key === "Enter" && !typing)) && !onButton) {
      e.preventDefault();
      this.advance();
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
      const draw = (open: boolean) => `<svg viewBox="${x} ${y} ${w} ${h}" width="100%" height="100%" aria-hidden="true">${DEFS}${p.portrait(open)}</svg>`;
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
    said.append(el("div", { class: "words" }, text));
    this.box.append(said);
    this.said = performance.now();
    this.talk.scrollTop = 0;
    this.box.scrollTop = 0;
    if (!more) return Promise.resolve();
    this.box.append(el("button", { class: "more", "aria-label": "Continue" }, svg("0 0 16 16", ICONS.next)));
    return new Promise((ok) => (this.go = ok));
  }

  /** Was that tap too quick to have been meant for these words? */
  get justSpoke(): boolean {
    return performance.now() - this.said < 120;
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
    });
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
      el("button", { class: "verb", "data-verb": v, "aria-label": label, title: label, click: () => this.cb.verb(v) }, svg("0 0 32 32", ICONS[v]), el("span", {}, label))));
  }

  items(list: { id: string; name: string; icon: string }[], armed: string | null): void {
    this.bag.replaceChildren(...list.map((i) => {
      const b = el("button", { class: "item" + (this.bagWas.includes(i.id) ? "" : " new"), "data-item": i.id, "aria-label": i.name, title: i.name, "aria-pressed": String(armed === i.id), click: () => this.cb.item(i.id) });
      b.append(svg("0 0 48 48", i.icon));
      return b;
    }));
    this.bagWas = list.map((i) => i.id);
  }

  score(n: number, total: number, up: boolean): void {
    this.tickets.replaceChildren("Tickets closed", el("b", {}, `${n} of ${total}`));
    if (up) {
      this.tickets.classList.add("up");
      setTimeout(() => this.tickets.classList.remove("up"), 1200);
    }
  }

  // ---- cards -----------------------------------------------------------------

  /** A modal card. Resolves when something inside calls `close`. */
  private card<T>(build: (close: (v: T) => void) => HTMLElement, escape?: T): Promise<T> {
    return new Promise((ok) => {
      const back = document.activeElement as HTMLElement | null;
      this.cardOpen = true;
      const close = (v: T) => {
        removeEventListener("keydown", onKey);
        wrap.remove();
        this.cardOpen = false;
        back?.focus?.();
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
      const wrap = el("div", { class: "card", role: "dialog", "aria-modal": "true" });
      wrap.append(build(close));
      this.root.append(wrap);
      addEventListener("keydown", onKey);
      wrap.querySelector<HTMLElement>("button")?.focus();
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
      return el("div", { class: "under", click: (e) => { if (e.target === e.currentTarget) close(); } }, page, el("button", { class: "go", id: "putdown", click: () => close() }, "Put it down"));
    }, true).then(() => {});
  }

  menu(rows: { label: string; id: string }[]): Promise<string> {
    return this.card<string>((close) => el("div", { class: "sheet" }, el("h2", {}, "Outage Quest"),
      el("div", { class: "menu" }, ...rows.map((r) => el("button", { class: "row", id: "m-" + r.id, click: () => close(r.id) }, r.label)))), "");
  }

  note(title: string, body: (Node | string)[], button: string, second?: string): Promise<boolean> {
    return this.card<boolean>((close) => el("div", { class: "sheet end" }, el("h2", {}, title), ...body,
      el("button", { class: "go", click: () => close(true) }, button), ...(second ? [el("button", { class: "quiet", click: () => close(false) }, second)] : [])), false);
  }

  /** The save string, to take with you or bring back. */
  code(now: string, load: (s: string) => boolean): Promise<void> {
    return this.card<boolean>((shut) => {
      const area = el("textarea", { class: "code", rows: "5", spellcheck: "false", "aria-label": "Save code" });
      area.value = now;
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
      this.cardOpen = true;
      const done = (v: "new" | "continue") => {
        t.classList.add("leave");
        this.cardOpen = false;
        setTimeout(() => t.remove(), 520);
        ok(v);
      };
      const t = el("div", { id: "title" },
        el("img", { class: "art", alt: "", src: uri(art, "0 0 1280 720") }),
        el("img", { class: "logo", alt: "Outage Quest", src: uri(logo, "0 0 900 270") }),
        el("div", { class: "start" },
          ...(saved ? [el("button", { class: "go", id: "t-continue", click: () => done("continue") }, "Back to work")] : []),
          el("button", { class: "go" + (saved ? " second" : ""), id: "t-new", click: () => done("new") }, saved ? "Start over" : "Go to work")));
      this.root.append(t);
      t.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    });
  }
}
