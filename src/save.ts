// Autosave to localStorage, plus a save string you can paste anywhere.
import type { Snapshot } from "./state";

export interface SaveData {
  v: 2;
  snap: Snapshot;
  deaths: string[];
}

const KEY = "outagequest.save";
const PREFIX = "OQ2.";

export function encodeSave(data: SaveData): string {
  let bin = "";
  for (const b of new TextEncoder().encode(JSON.stringify(data))) bin += String.fromCharCode(b);
  return PREFIX + btoa(bin);
}

export function decodeSave(raw: string): SaveData | null {
  const s = raw.trim();
  if (!s.startsWith(PREFIX)) return null;
  try {
    const bytes = Uint8Array.from(atob(s.slice(PREFIX.length)), (c) => c.charCodeAt(0));
    const d = JSON.parse(new TextDecoder().decode(bytes)) as SaveData;
    const ok = d.v === 2 && typeof d.snap?.room === "string" && Array.isArray(d.snap.flags) &&
      Array.isArray(d.snap.items) && Array.isArray(d.snap.tickets) && typeof d.snap.at?.x === "number" &&
      typeof d.snap.counts === "object" && Array.isArray(d.deaths);
    return ok ? d : null;
  } catch {
    return null;
  }
}

export function writeLocal(data: SaveData): void {
  try {
    localStorage.setItem(KEY, encodeSave(data));
  } catch {
    // Private mode. Play on without it.
  }
}

export function readLocal(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? decodeSave(raw) : null;
  } catch {
    return null;
  }
}

export function clearLocal(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

/** Settings live apart from the save, so a new game keeps them. */
export function pref(key: string, value?: string): string | null {
  try {
    if (value !== undefined) localStorage.setItem("outagequest." + key, value);
    return localStorage.getItem("outagequest." + key);
  } catch {
    return null;
  }
}
