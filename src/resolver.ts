// Which lines does the player get? Conditions in, a script out.
import type { Cond, Entry, Response, Step } from "./types";
import type { GameState } from "./state";

export function passes(cond: Cond | undefined, s: GameState): boolean {
  if (cond === undefined) return true;
  if (Array.isArray(cond)) return cond.every((c) => passes(c, s));
  if (typeof cond === "object") return cond.any.some((c) => passes(c, s));
  const no = cond.startsWith("!");
  const key = no ? cond.slice(1) : cond;
  const yes = key.startsWith("has:") ? s.has(key.slice(4)) : key.startsWith("died:") ? s.deaths.includes(key.slice(5)) : s.flags.has(key);
  return no ? !yes : yes;
}

const steps = (x: string | Step[]): Step[] => (typeof x === "string" ? [x] : x);

/** First entry that passes. `key` names the counter for seq and loop. */
export function resolve(r: Response | undefined, s: GameState, key: string): Step[] | null {
  if (r === undefined) return null;
  const entries: Entry[] = typeof r === "string" ? [r] : r;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i]!;
    if (typeof e === "string") return [e];
    if (!passes(e.if, s)) continue;
    if ("say" in e) return [e.say];
    if ("do" in e) return e.do;
    const list = "seq" in e ? e.seq : e.loop;
    const k = `${key}.${i}`;
    const n = s.counts[k] ?? 0;
    s.counts[k] = n + 1;
    const pick = list["seq" in e ? Math.min(n, list.length - 1) : n % list.length];
    return pick === undefined ? null : steps(pick);
  }
  return null;
}
