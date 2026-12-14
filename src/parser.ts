// The typed half. Four verbs, generous synonyms, and it would rather
// guess what you meant than make you guess what it wants.
import type { Verb } from "./types";

export type Command =
  | { do: Verb; target: string; kind: "thing" | "item"; fixed?: string }
  | { do: "with"; item: string; target: string; fixed?: string }
  | { do: "put"; item: string }
  | { do: "survey" }
  | { do: "go"; way: string }
  | { do: "missing"; verb: Verb | "with"; noun: string }
  | { do: "bare"; verb: Verb }
  | { do: "unknown"; input: string };

export interface Noun {
  phrase: string;
  id: string;
  kind: "thing" | "item";
}

const VERBS: Record<Verb, string[]> = {
  look: ["look at", "look in", "look", "examine", "inspect", "read", "check", "x", "l"],
  use: ["use", "take", "get", "grab", "pick up", "steal", "open", "close", "push", "press", "pull", "turn on", "turn off",
    "switch on", "switch off", "shut off", "shut down", "power off", "power on", "touch", "wear", "put on", "unplug", "reboot",
    "restart", "climb on", "climb", "stand on", "get in", "get on", "enter", "knock on", "knock", "edit", "change", "fix", "unlock", "hit", "kick", "pet", "ride", "shoot", "cross", "step in", "stand in", "call", "dial", "answer", "roll up", "ring"],
  talk: ["talk to", "talk with", "talk", "speak to", "speak with", "speak", "ask", "say hi to", "greet", "yell at", "argue with"],
  lick: ["lick", "taste", "eat", "drink", "bite", "kiss", "smell"],
};
const WITH = ["use", "put", "plug", "connect", "attach", "give", "show", "hand", "offer", "hang", "place", "stick", "run", "tie", "add", "hold"];
/** These only mean that if he's holding one thing and there's another to take it to. */
const MAYBE = ["take", "bring", "carry", "move", "lead", "walk"];
const PREPS = ["onto", "into", "on", "in", "with", "to", "at", "up to", "from"];
const WAYS: Record<string, string> = {
  left: "left", west: "left", w: "left", right: "right", east: "right", e: "right",
  out: "out", outside: "out", back: "back", home: "back", in: "in", inside: "in", north: "out", n: "out", south: "back", s: "back",
  up: "up", upstairs: "up", u: "up", down: "down", downstairs: "down", d: "down",
};

export const norm = (s: string): string[] =>
  s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
    .filter((t) => t && !["a", "an", "the", "my", "your", "some", "that", "this"].includes(t));

export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + c);
      d[i]![j] = v;
    }
  return d[a.length]![b.length]!;
}

/** Leading words can drop: "old cold coffee mug" still finds "mug". */
function find(words: string[], nouns: Noun[], kind?: Noun["kind"]): { noun: Noun; fixed?: string } | null {
  const pool = kind ? nouns.filter((n) => n.kind === kind) : nouns;
  for (let i = 0; i < words.length; i++) {
    const p = words.slice(i).join(" ");
    const hit = pool.find((n) => n.phrase === p);
    if (hit) return { noun: hit };
  }
  const p = words.join(" ");
  let best: Noun | null = null;
  let bd = p.length <= 4 ? 2 : 3;
  for (const n of pool) {
    const d = editDistance(p, n.phrase);
    if (d < bd) [bd, best] = [d, n];
  }
  return best ? { noun: best, fixed: best.phrase } : null;
}

/** `hands` are the words on the buttons. If a button says it, typing it works. */
export function parse(raw: string, nouns: Noun[], hands: string[] = []): Command {
  const w = norm(raw);
  const all = w.join(" ");
  if (!w.length || ["look", "l", "look around", "look room", "survey"].includes(all)) return { do: "survey" };
  if (all === "enter") return { do: "go", way: "in" };
  if (WAYS[all]) return { do: "go", way: WAYS[all]! };
  if (["go", "walk", "run", "leave", "exit", "head", "move"].includes(w[0]!)) {
    const rest = w.slice(1).filter((t) => t !== "to" && t !== "through");
    if (!rest.length) return { do: "go", way: "out" };
    const way = WAYS[rest.join(" ")];
    if (way) return { do: "go", way };
    const hit = find(rest, nouns, "thing");
    return hit ? { do: "use", target: hit.noun.id, kind: "thing", fixed: hit.fixed } : { do: "missing", verb: "use", noun: rest.join(" ") };
  }
  // Two words or more that are somebody's name for it: "sign in", "call noreen".
  const whole = all.includes(" ") && nouns.find((n) => n.phrase === all);
  if (whole && [...VERBS.use, ...hands].includes(w[0]!)) return { do: "use", target: whole.id, kind: whole.kind };
  if (["put", "set", "drop", "leave"].includes(w[0]!) && (w[0] === "drop" || ["down", "back"].includes(w.at(-1)!))) {
    const a = find(w.slice(1).filter((t) => t !== "down" && t !== "back"), nouns, "item");
    if (a && !a.fixed) return { do: "put", item: a.noun.id };
  }
  // ITEM on THING
  if (WITH.includes(w[0]!) || MAYBE.includes(w[0]!)) {
    for (let i = w.length - 2; i >= 2; i--) {
      if (!PREPS.includes(w[i]!)) continue;
      const a = find(w.slice(1, i), nouns, "item");
      const b = find(w.slice(i + 1), nouns, "thing");
      if (a && b) return { do: "with", item: a.noun.id, target: b.noun.id, fixed: a.fixed ?? b.fixed };
      if (b && !a && !MAYBE.includes(w[0]!)) return { do: "missing", verb: "with", noun: w.slice(1, i).join(" ") };
    }
  }
  let verb: Verb | null = null;
  let used = 0;
  for (const v of Object.keys(VERBS) as Verb[])
    for (const s of v === "use" ? [...VERBS.use, ...hands] : VERBS[v]) {
      const t = s.split(" ");
      if (t.length > used && t.every((x, i) => w[i] === x)) [verb, used] = [v, t.length];
    }
  if (!verb) {
    const hit = nouns.find((n) => n.phrase === all);
    return hit ? { do: "look", target: hit.id, kind: hit.kind } : { do: "unknown", input: raw.trim() };
  }
  const rest = w.slice(used).filter((t, i, arr) => !(i === arr.length - 1 && PREPS.includes(t)));
  if (!rest.length) return { do: "bare", verb };
  const hit = find(rest, nouns);
  return hit ? { do: verb, target: hit.noun.id, kind: hit.noun.kind, fixed: hit.fixed } : { do: "missing", verb, noun: rest.join(" ") };
}
