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
  /** A card in the middle of the screen: the end of an act. */
  | { card: { title: string; text: string; button: string } }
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
  stand?: number | { if?: Cond; at: number }[];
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
  /** Too big for a pocket. He pulls it along, and the room draws it behind him. */
  towed?: boolean;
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
  /** Head and shoulders, drawn in `box`. Two frames. `on` asks about a flag. */
  portrait(talk: boolean, on: (flag: string) => boolean): string;
  box: [x: number, y: number, w: number, h: number];
  back: string;
  /** Voice pitch for the mumble, Hz. 0 = silent. */
  pitch: number;
}

/** Art switches: name -> true while its condition passes. */
export type View = Record<string, boolean>;

/** What Mel's got on over the shirt and tie. */
export interface Outfit {
  worn?: boolean;
  sticker?: boolean;
  /** Pulling something along behind him. The coffee's had to change hands. */
  tow?: boolean;
}

/** What an actor gets to know when it's asked what it's doing. */
export interface Moment {
  talking: boolean;
  still: boolean;
  view: View;
  mel: { x: number; y: number; flip: boolean; walking: boolean };
  /** Only asking where it is. Don't move anything. */
  asking: boolean;
}

export const GONE = -9999;
export type Box = [x: number, y: number, w: number, h: number];

export interface Actor {
  /** Matches the thing you get when you tap it. */
  id: string;
  if?: Cond;
  /** Local drawing box for every frame. */
  box: [x: number, y: number, w: number, h: number];
  /** If there's somebody behind it, that's who you tapped. */
  glass?: boolean;
  frames: Record<string, string>;
  /** Which frame, and where its (0, 0) sits, right now. `sx` stretches it
   *  sideways, so -1 turns it around. x: GONE means not here. Two actors can
   *  share an id, if their boxes match and only one's here at a time. The id
   *  "mel" plays his own frames, in whatever he's wearing. `clip` is a box in
   *  the room, and nothing outside it shows: for doorways. */
  play(t: number, s: Moment): { frame: string; x: number; y: number; sx?: number; clip?: Box };
}

/** What a cutscene can do. */
export interface Stage {
  /** Draw over everything each frame until the next call. World units. */
  over(fn: ((c: CanvasRenderingContext2D, ms: number) => void) | null): void;
  /** Draw between the room and the people in it. */
  behind(fn: ((c: CanvasRenderingContext2D, ms: number) => void) | null): void;
  /** Draw on the floor, where Mel was. */
  under(fn: ((c: CanvasRenderingContext2D, ms: number) => void) | null): void;
  /** Offstage until he's shown again, or the room changes. */
  hideMel(hidden: boolean): void;
  hide(actor: string, hidden: boolean): void;
  pose(name: string, ms: number): void;
  melAt(): { x: number; y: number };
  /** A drawing of Mel in whatever he's wearing. */
  mel(pose?: "phone" | "reach" | "sit", vest?: boolean): string;
  moveMel(x: number, y: number): void;
  /** Send him on his way. Doesn't drag the camera along. */
  walkMel(x: number, y?: number): Promise<void>;
  flipMel(left: boolean): void;
  /** The player would rather things didn't move. */
  still: boolean;
  /** To black, or back. */
  fade(out: boolean): Promise<void>;
  wait(ms: number): Promise<void>;
  sfx(name: string): void;
  /** Change a flag now, in the middle of things, and redraw. */
  set(flag: string, on: boolean): void;
  /** One of this room's actors, in one of its frames. */
  frame(actor: string, name: string): HTMLCanvasElement | null;
  /** A drawing, rasterised and ready for drawImage in its own box. */
  art(svg: string, box: [number, number, number, number]): Promise<HTMLCanvasElement>;
  say(step: string | [string, string]): Promise<void>;
  pan(x: number, ms: number): Promise<void>;
  /** Keep the camera on something until the next pan, or the next null. */
  follow(where: (() => number) | null): void;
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
  /** A tune, or the first that fits. */
  music?: string | { if?: Cond; play: string }[];
  enter?: Entry[];
  survey: Response;
  /** "go left" -> use this thing. */
  ways?: Record<string, string>;
  scenes?: Record<string, (s: Stage) => Promise<void>>;
  /** Called every time the room's put up, in case a cutscene got interrupted
   *  and left something lying around. */
  reset?(): void;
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
