// Everything that gets saved. Snapshots also power "retry" after a death.

export interface Snapshot {
  room: string;
  flags: string[];
  items: string[];
  tickets: string[];
  counts: Record<string, number>;
  at: { x: number; y: number; flip: boolean };
}

export class GameState {
  room = "";
  flags = new Set<string>();
  items: string[] = [];
  tickets = new Set<string>();
  /** How many times each multi-part line has been read. */
  counts: Record<string, number> = {};
  at = { x: 0, y: 0, flip: false };
  /** Survives retries. Deaths are collectibles. */
  deaths: string[] = [];

  has = (id: string) => this.items.includes(id);

  snapshot(): Snapshot {
    return {
      room: this.room, flags: [...this.flags], items: [...this.items],
      tickets: [...this.tickets], counts: { ...this.counts }, at: { ...this.at },
    };
  }

  restore(s: Snapshot): void {
    this.room = s.room;
    this.flags = new Set(s.flags);
    this.items = [...s.items];
    this.tickets = new Set(s.tickets);
    this.counts = { ...s.counts };
    this.at = { ...s.at };
  }
}
