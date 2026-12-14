// The content contract. A room is ONE file in src/rooms: its drawing, its
// things, what they say, and what they change. The engine reads these and
// knows nothing about any particular room. See docs/ROOMS.md.

/** "flag", "!flag", "has:item", "!has:item", "died:road". An array means
 *  all of them. */
export type Cond = string | Cond[] | { any: Cond[] };

/** One beat of a script. */
export type Step =
  /** The narrator says a page. */
  | string
  /** Somebody else says a page: ["merle", "Morning."] */
  | [who: string, line: string]
  | { set: string }
  | { clear: string }
  | { give: string }
  | { lose: string }
  /** Put something from his pocket in his hand, ready to use on the next tap. */
  | { hold: string }
  /** Award a ticket, once ever. */
  | { ticket: string }
  | { die: string }
  | { go: string; x?: number; flip?: boolean }
  | { sfx: string }
  | { doc: Doc }
  /** The player picks one. */
  | { ask: Choice[] }
  /** Decide now, with everything that's changed so far. */
  | { check: Entry[] }
  | { walk: number }
  | { pose: string; ms?: number }
  | { wait: number }
  /** A cutscene the room defines in `scenes`. */
  | { scene: string }
  | { end: true };

export interface Choice {
  say: string;
  if?: Cond;
  do: Step[];
}

/** What happens. First entry whose `if` passes wins. */
export type Entry =
  | string
  | { if?: Cond; say: string }
  | { if?: Cond; do: Step[] }
  /** First time the first, next time the next, then stay on the last. */
  | { if?: Cond; seq: (string | Step[])[] }
  /** Round and round. */
  | { if?: Cond; loop: (string | Step[])[] };
export type Response = string | Entry[];

export type Verb = "look" | "use" | "talk" | "lick";

/** Something you can point at. Its key matches a <g id> in the drawing,
 *  or an actor's id. */
export interface Thing {
  name: string;
  /** Other words the typed parser accepts. */
  also?: string[];
  /** Only here while this passes. */
  if?: Cond;
  /** Where Mel stands to touch it (x). Defaults to near where you tapped. */
  stand?: number;
  /** Label for the hand button. Default "Use". First one that fits. */
  hand?: string | { if?: Cond; say: string }[];
  person?: boolean;
  look: Response;
  use?: Response;
  talk?: Response;
  lick?: Response;
  /** Using an item on it. "*" catches the rest. */
  with?: Record<string, Response>;
  /** Conversation choices, offered after `talk`. */
  topics?: Choice[];
}

export interface Item {
  name: string;
  also?: string[];
  /** Drawn in a 48x48 box. */
  icon: string;
  look: Response;
  /** Said when he takes it out to use it. Default: `look`. */
  held?: Response;
  lick?: Response;
  /** Tried on something that has no opinion about it. */
  miss?: Response;
}

export interface Doc {
  style: "ticket" | "postcard" | "paper";
  title?: string;
  lines: string[];
  foot?: string;
}

export interface Person {
  name: string;
  /** Head and shoulders, drawn in `box`. Two frames. */
  portrait(talk: boolean): string;
  box: [x: number, y: number, w: number, h: number];
  back: string;
  /** Voice pitch for the mumble, Hz. 0 = silent. */
  pitch: number;
}

/** Art switches: name -> true while its condition passes. */
export type View = Record<string, boolean>;

export interface Actor {
  /** Matches the thing you get when you tap it. */
  id: string;
  if?: Cond;
  /** Local drawing box for every frame. */
  box: [x: number, y: number, w: number, h: number];
  frames: Record<string, string>;
  /** Which frame, and where its (0, 0) sits, right now. */
  play(t: number, s: { talking: boolean; still: boolean; view: View }): { frame: string; x: number; y: number };
}

/** What a cutscene can do. */
export interface Stage {
  /** Draw over everything each frame until the next call. World units. */
  over(fn: ((c: CanvasRenderingContext2D, ms: number) => void) | null): void;
  /** Draw between the room and the people in it. */
  behind(fn: ((c: CanvasRenderingContext2D, ms: number) => void) | null): void;
  /** Draw on the floor, where Mel was. */
  under(fn: ((c: CanvasRenderingContext2D, ms: number) => void) | null): void;
  hideMel(hidden: boolean): void;
  hide(actor: string, hidden: boolean): void;
  pose(name: string, ms: number): void;
  melAt(): { x: number; y: number };
  /** A drawing of Mel in whatever he's wearing. */
  mel(pose?: "phone" | "reach"): string;
  moveMel(x: number, y: number): void;
  wait(ms: number): Promise<void>;
  sfx(name: string): void;
  /** A drawing, rasterised and ready for drawImage in its own box. */
  art(svg: string, box: [number, number, number, number]): Promise<HTMLCanvasElement>;
  say(step: string | [string, string]): Promise<void>;
  pan(x: number, ms: number): Promise<void>;
}

export interface Room {
  id: string;
  name: string;
  width: number;
  /** Where Mel can walk. */
  floor: { x0: number; x1: number; y0: number; y1: number };
  start: { x: number; y: number; flip?: boolean };
  view: Record<string, Cond>;
  draw(v: View): string;
  light?(v: View): string;
  fore?(v: View): string;
  actors?: Actor[];
  /** Small living details, drawn every frame in world units. */
  fx?(c: CanvasRenderingContext2D, t: number, v: View, mel: { x: number; y: number; flip: boolean }): void;
  music?: string;
  enter?: Entry[];
  survey: Response;
  /** "go left" -> use this thing. */
  ways?: Record<string, string>;
  scenes?: Record<string, (s: Stage) => Promise<void>>;
  things: Record<string, Thing>;
}

/** One job done. Counted wherever a script says { ticket: id }. */
export interface Ticket {
  title: string;
  /** How it was closed. */
  fix: string;
  /** For the list, while it's open. Never a spoiler. */
  hint: string;
}

export interface Death {
  title: string;
  text: string;
  button: string;
  /** Where to find it, for the gallery. Never a spoiler. */
  hint: string;
}
