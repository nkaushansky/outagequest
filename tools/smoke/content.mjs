// Reads every line in the game without starting it. Catches the things a
// playthrough can miss: dead flags, typos in ids, and bad habits.
import { build } from "vite";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const SFX = "step beep zap clunk paper off on good bad think unlock ticket whoosh thud pump engine pop die done plug snap".split(" ");
const MAX_WORDS = 42;

export async function content() {
  const dir = mkdtempSync(join(tmpdir(), "oq-"));
  await build({ logLevel: "error", configFile: false, build: { outDir: dir, minify: false, lib: { entry: ["story", "parser"].map((f) => new URL(`../../src/${f}.ts`, import.meta.url).pathname), formats: ["es"], fileName: (_f, name) => `${name}.mjs` } } });
  const [story, parser] = await Promise.all(["story", "parser"].map((f) => import(pathToFileURL(join(dir, `${f}.mjs`)).href)));
  return { ...story, norm: parser.norm };
}

export async function check(say) {
  const m = await content();
  const { ROOMS, ITEMS, PEOPLE, DEATHS, HINTS, SAYINGS, DEFAULTS, MEL, LOST, END, TICKETS } = m;
  const bad = [];
  const uses = { set: new Set(), need: new Set(), give: new Set(), has: new Set(), die: new Set(), died: new Set(), ticket: new Set() };
  const lines = [];
  const cond = (c, where) => {
    if (c === undefined) return;
    if (Array.isArray(c)) return c.forEach((x) => cond(x, where));
    if (typeof c === "object") return cond(c.any, where);
    const k = c.replace(/^!/, "");
    if (k.startsWith("has:")) {
      uses.has.add(k.slice(4));
      if (!ITEMS[k.slice(4)]) bad.push(`${where}: no such item "${k}"`);
    } else if (k.startsWith("died:")) {
      uses.died.add(k.slice(5));
      if (!DEATHS[k.slice(5)]) bad.push(`${where}: no such death "${k}"`);
    } else uses.need.add(k);
  };
  const page = (t, where) => lines.push([where, t]);
  // Two things can share one script. Read it once.
  const read = new WeakSet();
  const steps = (list, where, room) => {
    if (read.has(list)) return;
    read.add(list);
    for (const s of list) {
      if (typeof s === "string") page(s, where);
      else if (Array.isArray(s)) {
        if (!PEOPLE[s[0]]) bad.push(`${where}: nobody called "${s[0]}"`);
        page(s[1], where);
      } else {
        if (s.set) uses.set.add(s.set);
        if (s.clear) uses.need.add(s.clear);
        for (const i of [s.give, s.lose, s.hold]) if (i && !ITEMS[i]) bad.push(`${where}: no such item "${i}"`);
        if (s.give) uses.give.add(s.give);
        if (s.ticket) uses.ticket.add(s.ticket);
        if (s.die) (uses.die.add(s.die), DEATHS[s.die] || bad.push(`${where}: no such death "${s.die}"`));
        if (s.go && !ROOMS[s.go]) bad.push(`${where}: no such room "${s.go}"`);
        if (s.sfx && !SFX.includes(s.sfx)) bad.push(`${where}: no such sound "${s.sfx}"`);
        if (s.scene && !room?.scenes?.[s.scene]) bad.push(`${where}: no such scene "${s.scene}"`);
        if (s.doc) [s.doc.title, ...s.doc.lines, s.doc.foot].forEach((t) => t && page(t, where));
        if (s.card) [s.card.title, s.card.text, s.card.button].forEach((t) => page(t, where));
        if (s.ask) choices(s.ask, where, room);
        if (s.check) reply(s.check, where, room);
      }
    }
  };
  const choices = (list, where, room) => list.forEach((c) => (cond(c.if, where), page(c.say, where), steps(c.do, `${where} > ${c.say}`, room)));
  const reply = (r, where, room) => {
    if (r === undefined || (typeof r === "object" && read.has(r))) return;
    if (typeof r === "object") read.add(r);
    for (const e of typeof r === "string" ? [r] : r) {
      if (typeof e === "string") page(e, where);
      else {
        cond(e.if, where);
        if (e.say) page(e.say, where);
        if (e.do) steps(e.do, where, room);
        for (const x of e.seq ?? e.loop ?? []) typeof x === "string" ? page(x, where) : steps(x, where, room);
      }
    }
  };
  let things = 0;
  for (const [rid, room] of Object.entries(ROOMS)) {
    reply(room.enter, `${rid}.enter`, room);
    reply(room.survey, `${rid}.survey`, room);
    Object.values(room.view).forEach((c) => cond(c, `${rid}.view`));
    for (const w of Object.values(room.ways ?? {})) if (!room.things[w]) bad.push(`${rid}.ways: no such thing "${w}"`);
    // Everything in the script is somewhere in the picture, and the reverse.
    const flags = Object.keys(room.view);
    const drawn = new Set((room.actors ?? []).map((a) => a.id).filter((a) => a !== "mel"));
    for (const v of [{}, Object.fromEntries(flags.map((f) => [f, true])), ...flags.map((f) => ({ [f]: true }))])
      for (const [, id] of room.draw(v).matchAll(/<g id="([^"]+)"/g)) drawn.add(id.split("~")[0]);
    for (const id of drawn) if (!room.things[id]) bad.push(`${rid}: "${id}" is drawn but says nothing`);
    // Two things answering to one word means one of them can't be typed. Fine
    // if they're never there together, or if it's a word for lots of things.
    const heard = new Map();
    for (const [id, t] of Object.entries(room.things)) for (const w of new Set([t.name, ...(t.also ?? [])].map((w) => m.norm(w).join(" ")))) {
      if (heard.has(w) && !t.if && !room.things[heard.get(w)].if) bad.push(`${rid}: "${w}" is both ${heard.get(w)} and ${id}`);
      heard.set(w, id);
    }
    for (const [id, t] of Object.entries(room.things)) {
      things++;
      const at = `${rid}.${id}`;
      if (!drawn.has(id)) bad.push(`${at}: not in the drawing`);
      cond(t.if, at);
      if (!t.look) bad.push(`${at}: no look`);
      for (const v of ["look", "use", "talk", "lick"]) reply(t[v], `${at}.${v}`, room);
      for (const [i, r] of Object.entries(t.with ?? {})) {
        if (i !== "*" && !ITEMS[i]) bad.push(`${at}.with: no such item "${i}"`);
        reply(r, `${at}.with.${i}`, room);
      }
      choices(t.topics ?? [], `${at}.topics`, room);
    }
  }
  for (const [id, i] of Object.entries(ITEMS)) (reply(i.look, `item.${id}`), reply(i.held, `item.${id}.held`), reply(i.lick, `item.${id}.lick`), reply(i.miss, `item.${id}.miss`));
  // He goes everywhere, so he can use any room's scenes. Where there isn't one, it's skipped.
  const anywhere = { scenes: Object.assign({}, ...Object.values(ROOMS).map((r) => r.scenes)) };
  for (const [i, r] of Object.entries(MEL.with ?? {})) reply(r, `mel.with.${i}`, anywhere);
  for (const v of ["look", "use", "talk", "lick"]) reply(MEL[v], `mel.${v}`);
  for (const [id, d] of Object.entries(DEATHS)) [d.title, d.text, d.button, d.hint].forEach((t) => page(t, `death.${id}`));
  for (const [id, t] of Object.entries(TICKETS)) [t.title, t.fix, t.hint].forEach((l) => page(l, `ticket.${id}`));
  HINTS.forEach((h, i) => (cond(h.if, `hint.${i}`), h.room && !ROOMS[h.room] && bad.push(`hint.${i}: no such room "${h.room}"`), h.say.forEach((t) => page(t, `hint.${i}`))));
  for (const [k, t] of [...Object.entries(SAYINGS), ...Object.entries(DEFAULTS).flatMap(([k, l]) => l.map((t) => [k, t])), ...LOST.map((t) => ["lost", t]), ["end", END.text]]) page(t, k);

  // Cutscenes can set one halfway through, and that's code.
  const rooms = new URL("../../src/rooms/", import.meta.url);
  for (const f of readdirSync(rooms)) for (const [, k] of readFileSync(new URL(f, rooms), "utf8").matchAll(/\bs\.set\("(\w+)", true\)/g)) uses.set.add(k);
  for (const f of uses.need) if (!uses.set.has(f)) bad.push(`flag "${f}" is checked but never set`);
  for (const i of Object.keys(ITEMS)) if (!uses.give.has(i)) bad.push(`item "${i}" can't be found`);
  for (const t of uses.ticket) if (!TICKETS[t]) bad.push(`ticket "${t}" isn't in the list`);
  for (const t of Object.keys(TICKETS)) if (!uses.ticket.has(t)) bad.push(`ticket "${t}" can't be closed`);
  for (const d of Object.keys(DEATHS)) if (!uses.die.has(d)) bad.push(`death "${d}" can't happen`);
  for (const [where, t] of lines) {
    if (/[–—]/.test(t)) bad.push(`${where}: has a dash: ${t}`);
    if (/[‘’“”]/.test(t)) bad.push(`${where}: curly quotes: ${t}`);
    if (/ {2}/.test(t) && where !== "ls" && where !== "ls -la") bad.push(`${where}: double space: ${t}`);
    const n = t.split(/\s+/).length;
    if (n > MAX_WORDS) bad.push(`${where}: ${n} words, cap is ${MAX_WORDS}: ${t}`);
  }
  say(`${lines.length} lines, ${things} things, ${uses.ticket.size} tickets, ${uses.die.size} deaths`);
  return { bad, tickets: uses.ticket.size, lines, m };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const { bad, lines } = await check(console.log);
  if (process.argv.includes("--print")) lines.forEach(([w, t]) => console.log(`${w}\t${t}`));
  bad.forEach((b) => console.log("  ! " + b));
  process.exit(bad.length ? 1 : 0);
}
