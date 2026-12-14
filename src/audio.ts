// All sound is synthesised here. No files, nothing to load, nothing to
// license. Starts on the first tap, because browsers insist.
import { pref } from "./save";

type Voice = "bass" | "reed" | "whistle" | "stab" | "bell";
/** "D4:1 F4:.5 r:1" - note and length in beats. "+" stacks a chord. */
interface Tune {
  bpm: number;
  swing: number;
  parts: [Voice, number, string][];
}

const TUNES: Record<string, Tune> = {
  // Sneaking around somewhere you work.
  title: { bpm: 108, swing: 0.16, parts: [
    ["bass", 0.5, "D2:1 A2:1 D2:1 A2:1 F2:1 A2:1 D2:1 A2:1 G2:1 D3:1 Bb2:1 G2:1 A2:1 E2:1 C#3:1 A2:1 D2:1 A2:1 D2:1 A2:1 F2:1 C3:1 A2:1 F2:1 G2:1 Bb2:1 A2:1 C#3:1 D3:1 A2:1 D2:2"],
    ["stab", 0.16, "r:1 F3+A3+D4:.4 r:1.6 F3+A3+D4:.4 r:1.6 F3+A3+D4:.4 r:1.6 F3+A3+D4:.4 r:1.6 G3+Bb3+D4:.4 r:1.6 G3+Bb3+D4:.4 r:1.6 G3+C#4+E4:.4 r:1.6 G3+C#4+E4:.4 r:1.6 F3+A3+D4:.4 r:1.6 F3+A3+D4:.4 r:1.6 F3+A3+C4:.4 r:1.6 F3+A3+C4:.4 r:1.6 G3+Bb3+D4:.4 r:1.6 G3+C#4+E4:.4 r:1.6 F3+A3+D4:.4 r:2.6"],
    ["reed", 0.3, "D4:1 F4:.5 A4:1 G#4:.5 A4:1 F4:1 D4:1 r:1 D4:.5 E4:.5 F4:1 G4:.5 Bb4:1 A4:.5 G4:1 E4:1.5 C#4:.5 A3:1 r:1 D4:1 F4:.5 A4:1 G#4:.5 A4:1 C5:1 A4:.5 F4:.5 D4:1 r:1 Bb4:.5 A4:.5 G4:.5 F4:.5 E4:1 C#4:1 D4:2 r:1 A3:.5 C#4:.5"],
  ] },
  // The same tune, heard through a closed door.
  office: { bpm: 78, swing: 0.16, parts: [
    ["bass", 0.28, "D2:2 A2:2 F2:2 A2:2 G2:2 D3:2 A2:2 C#3:2 D2:2 A2:2 F2:2 C3:2 G2:2 A2:2 D2:4"],
    ["bell", 0.2, "r:2 A4:1 F4:1 r:4 r:2 Bb4:1 G4:1 r:2 C#5:1 r:1 r:2 A4:1 F4:1 r:2 C5:2 r:1 Bb4:1 A4:1 G4:1 F4:4"],
  ] },
  // A nice morning, if you don't check anything.
  street: { bpm: 112, swing: 0.2, parts: [
    ["bass", 0.42, "F2:1 r:1 C3:1 r:1 G2:1 r:1 D3:1 r:1 C3:1 r:1 G2:1 r:1 F2:1 r:1 C3:1 r:1 F2:1 r:1 A2:1 r:1 Bb2:1 r:1 F2:1 r:1 C3:1 r:1 E2:1 r:1 F2:1 C2:1 F2:2"],
    ["stab", 0.1, "r:1 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:1.7 G3+Bb3+D4:.3 r:1.7 G3+Bb3+D4:.3 r:1.7 G3+Bb3+E4:.3 r:1.7 G3+Bb3+E4:.3 r:1.7 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:1.7 F3+Bb3+D4:.3 r:1.7 F3+Bb3+D4:.3 r:1.7 G3+Bb3+E4:.3 r:1.7 G3+Bb3+E4:.3 r:1.7 F3+A3+C4:.3 r:2.7"],
    ["whistle", 0.2, "C5:.5 A4:.5 F4:1 A4:.5 C5:.5 r:1 D5:.5 C5:.5 Bb4:1 G4:1 r:1 Bb4:.5 A4:.5 G4:.5 F4:.5 E4:1 G4:1 A4:1.5 G4:.5 F4:1 r:1 C5:.5 A4:.5 F4:1 A4:.5 C5:.5 r:1 F5:1 D5:.5 Bb4:.5 D5:1 r:1 C5:.5 A4:.5 G4:.5 A4:.5 Bb4:.5 G4:.5 E4:1 F4:2 r:2 r:32"],
  ] },
  // Somebody paid for this to be tasteful.
  front: { bpm: 100, swing: 0, parts: [
    ["bass", 0.42, "F2:1.5 F2:.5 C3:2 F2:1.5 F2:.5 A2:2 Bb2:1.5 Bb2:.5 F3:2 Bb2:1.5 Bb2:.5 D3:2 C3:1.5 C3:.5 G2:2 C3:1.5 C3:.5 E3:2 F2:1.5 F2:.5 C3:2 F2:1 C3:1 F2:2"],
    ["stab", 0.1, "r:1 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:.7 r:1 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:.7 r:1 F3+Bb3+D4:.3 r:1.7 F3+Bb3+D4:.3 r:.7 r:1 F3+Bb3+D4:.3 r:1.7 F3+Bb3+D4:.3 r:.7 r:1 G3+Bb3+E4:.3 r:1.7 G3+Bb3+E4:.3 r:.7 r:1 G3+Bb3+E4:.3 r:1.7 G3+Bb3+E4:.3 r:.7 r:1 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:.7 r:1 F3+A3+C4:.3 r:1.7 F3+A3+C4:.3 r:.7"],
    ["whistle", 0.17, "C5:1.5 F5:.5 A5:2 r:1 G5:.5 F5:.5 C5:2 D5:1.5 F5:.5 Bb5:2 r:1 A5:.5 G5:.5 F5:2 E5:1.5 G5:.5 C5:2 r:1 D5:.5 E5:.5 G5:2 F5:3 r:5 r:32"],
  ] },
  // The same tune, in an elevator. It's been stuck in there a while.
  lobby: { bpm: 96, swing: 0, parts: [
    ["bass", 0.36, "F2:1.5 C3:.5 F2:2 F2:1.5 C3:.5 F2:2 G2:1.5 D3:.5 G2:2 C2:1.5 G2:.5 C3:2 F2:1.5 C3:.5 F2:2 A2:1.5 E3:.5 A2:2 Bb2:1.5 F3:.5 C3:2 F2:1.5 C3:.5 F2:2"],
    ["stab", 0.09, "r:1 A3+C4+E4:.4 r:1.1 A3+C4+E4:.4 r:1.1 r:1 A3+C4+E4:.4 r:1.1 A3+C4+E4:.4 r:1.1 r:1 G3+Bb3+D4:.4 r:1.1 G3+Bb3+D4:.4 r:1.1 r:1 G3+Bb3+E4:.4 r:1.1 G3+Bb3+E4:.4 r:1.1 r:1 A3+C4+E4:.4 r:1.1 A3+C4+E4:.4 r:1.1 r:1 A3+C4+G4:.4 r:1.1 A3+C4+G4:.4 r:1.1 r:1 F3+Bb3+D4:.4 r:1.1 F3+Bb3+D4:.4 r:1.1 r:1 F3+A3+C4:.4 r:1.1 F3+A3+C4:.4 r:1.1"],
    ["bell", 0.17, "A4:1 C5:.5 E5:1 D#5:.5 E5:1 C5:1 A4:1 r:2 A4:.5 Bb4:.5 C5:1 D5:.5 F5:1 E5:.5 D5:1 Bb4:1 G4:1 r:1 A4:1 C5:.5 E5:1 D#5:.5 E5:1 G5:1 E5:.5 C5:.5 A4:1 r:1 F5:.5 E5:.5 D5:.5 C5:.5 Bb4:1 G4:1 A4:2 r:2 r:32"],
  ] },
  // Everybody's waiting for the next bar.
  upstairs: { bpm: 88, swing: 0.1, parts: [
    ["bass", 0.3, "D2:4 A2:4 F2:4 C3:4 G2:4 D3:4 A2:4 E2:4"],
    ["stab", 0.07, "A3+D4:.3 r:.7 A3+D4:.3 r:.7 A3+D4:.3 r:.7 A3+D4:.3 r:.7 A3+D4:.3 r:.7 A3+D4:.3 r:.7 A3+D4:.3 r:.7 A3+D4:.3 r:.7 A3+C4:.3 r:.7 A3+C4:.3 r:.7 A3+C4:.3 r:.7 A3+C4:.3 r:.7 A3+C4:.3 r:.7 A3+C4:.3 r:.7 A3+C4:.3 r:.7 A3+C4:.3 r:.7 Bb3+D4:.3 r:.7 Bb3+D4:.3 r:.7 Bb3+D4:.3 r:.7 Bb3+D4:.3 r:.7 Bb3+D4:.3 r:.7 Bb3+D4:.3 r:.7 Bb3+D4:.3 r:.7 Bb3+D4:.3 r:.7 G3+C#4:.3 r:.7 G3+C#4:.3 r:.7 G3+C#4:.3 r:.7 G3+C#4:.3 r:.7 G3+C#4:.3 r:.7 G3+C#4:.3 r:.7 G3+C#4:.3 r:.7 G3+C#4:.3 r:.7"],
    ["bell", 0.16, "r:2 A4:.5 r:.5 A4:1 r:6 r:2 C5:.5 r:.5 A4:1 r:2 r:2 D5:.5 r:.5 Bb4:1 r:6 r:2 E5:1 C#5:1 r:2"],
  ] },
  // Round and round. Nobody's stopping it.
  carousel: { bpm: 168, swing: 0, parts: [
    ["bass", 0.42, "D2:3 A2:3 F2:3 A2:3 G2:3 D3:3 A2:3 E2:3 D2:3 A2:3 F2:3 C3:3 G2:3 A2:3 D2:3 A2:3"],
    ["stab", 0.13, "r:1 F3+A3+D4:.4 r:.6 F3+A3+D4:.4 r:.6 r:1 F3+A3+D4:.4 r:.6 F3+A3+D4:.4 r:.6 r:1 F3+A3+C4:.4 r:.6 F3+A3+C4:.4 r:.6 r:1 F3+A3+D4:.4 r:.6 F3+A3+D4:.4 r:.6 r:1 G3+Bb3+D4:.4 r:.6 G3+Bb3+D4:.4 r:.6 r:1 G3+Bb3+D4:.4 r:.6 G3+Bb3+D4:.4 r:.6 r:1 G3+C#4+E4:.4 r:.6 G3+C#4+E4:.4 r:.6 r:1 G3+C#4+E4:.4 r:.6 G3+C#4+E4:.4 r:.6 r:1 F3+A3+D4:.4 r:.6 F3+A3+D4:.4 r:.6 r:1 F3+A3+D4:.4 r:.6 F3+A3+D4:.4 r:.6 r:1 F3+A3+C4:.4 r:.6 F3+A3+C4:.4 r:.6 r:1 F3+A3+C4:.4 r:.6 F3+A3+C4:.4 r:.6 r:1 G3+Bb3+D4:.4 r:.6 G3+Bb3+D4:.4 r:.6 r:1 G3+C#4+E4:.4 r:.6 G3+C#4+E4:.4 r:.6 r:1 F3+A3+D4:.4 r:.6 F3+A3+D4:.4 r:.6 r:1 F3+A3+D4:.4 r:.6 F3+A3+D4:.4 r:.6"],
    ["whistle", 0.17, "D5:1 F5:1 A5:1 G#5:1 A5:1 F5:1 C5:1 F5:1 A5:1 F5:2 D5:1 D5:1 G5:1 Bb5:1 A5:1 Bb5:1 G5:1 E5:1 G5:1 C#5:1 A4:2 r:1 D5:1 F5:1 A5:1 G#5:1 A5:1 F5:1 C5:1 F5:1 A5:1 C6:2 A5:1 Bb5:1 A5:1 G5:1 E5:1 F5:1 C#5:1 D5:3 r:3"],
  ] },
  // Two people, one heater.
  warm: { bpm: 76, swing: 0.1, parts: [
    ["bass", 0.28, "F2:2 C3:2 D3:2 A2:2 Bb2:2 F2:2 C3:2 C2:2 F2:2 C3:2 D3:2 A2:2 G2:2 C3:2 F2:4"],
    ["bell", 0.2, "r:1 A4:.5 C5:.5 F5:2 r:1 F5:.5 E5:.5 D5:1 C5:1 r:1 D5:.5 F5:.5 D5:1 C5:1 Bb4:2 G4:2 r:1 A4:.5 C5:.5 F5:2 r:1 A5:.5 G5:.5 F5:1 D5:1 Bb4:1 D5:1 C5:1 E4:1 F4:4"],
  ] },
};

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n: string): number => {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  if (!m) return 0;
  return 440 * 2 ** ((SEMI[m[1]!]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) - 4) * 12 - 9) / 12);
};

interface Note { beat: number; len: number; hz: number[]; voice: Voice; vol: number }

export class Sound {
  private ac: AudioContext | null = null;
  private out!: GainNode;
  private song!: GainNode;
  private tune: string | null = null;
  private notes: Note[] = [];
  private loop = 0;
  private next = 0;
  private t0 = 0;
  private timer = 0;
  on = pref("sound") !== "off";
  /** For tests: the last few effects asked for. */
  readonly log: string[] = [];

  /** Call from a tap or key press. */
  wake(): void {
    if (!this.ac) {
      try {
        this.ac = new AudioContext();
      } catch {
        return;
      }
      this.out = this.ac.createGain();
      this.out.gain.value = this.on ? 0.5 : 0;
      const squash = this.ac.createDynamicsCompressor();
      this.out.connect(squash).connect(this.ac.destination);
      this.song = this.ac.createGain();
      this.song.connect(this.out);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) void this.ac!.suspend();
        else void this.ac!.resume();
      });
      const t = this.tune;
      this.tune = null;
      if (t) this.music(t);
    }
    if (this.ac.state === "suspended") void this.ac.resume();
  }

  toggle(): boolean {
    this.on = !this.on;
    pref("sound", this.on ? "on" : "off");
    this.wake();
    if (this.ac) this.out.gain.setTargetAtTime(this.on ? 0.5 : 0, this.ac.currentTime, 0.05);
    return this.on;
  }

  music(name: string | null): void {
    if (name === this.tune) return;
    this.tune = name;
    if (!this.ac) return;
    clearInterval(this.timer);
    const now = this.ac.currentTime;
    this.song.gain.setTargetAtTime(0, now, 0.15);
    this.song = this.ac.createGain();
    this.song.connect(this.out);
    const tune = name ? TUNES[name] : undefined;
    if (!tune) return;
    this.notes = [];
    this.loop = 0;
    for (const [voice, vol, text] of tune.parts) {
      let beat = 0;
      for (const tok of text.split(" ")) {
        const [n, l] = tok.split(":") as [string, string];
        const len = Number(l);
        if (n !== "r") {
          const off = beat % 1 === 0.5 ? tune.swing : 0;
          this.notes.push({ beat: beat + off, len, hz: n.split("+").map(hz), voice, vol });
        }
        beat += len;
      }
      this.loop = Math.max(this.loop, Math.round(beat));
    }
    // Shorter parts repeat to fill the longest.
    for (const [voice, , text] of tune.parts) {
      const len = Math.round(text.split(" ").reduce((s, t) => s + Number(t.split(":")[1]), 0));
      const own = this.notes.filter((n) => n.voice === voice);
      for (let o = len; o < this.loop; o += len) for (const n of own) this.notes.push({ ...n, beat: n.beat + o });
    }
    this.notes.sort((a, b) => a.beat - b.beat);
    this.next = 0;
    this.t0 = now + 0.35;
    const spb = 60 / tune.bpm;
    const ahead = () => {
      if (!this.ac || this.ac.state !== "running") return;
      const t = this.ac.currentTime;
      // Coming back from a suspended tab: pick up from here, not from then.
      for (let guard = 0; guard < 400; guard++) {
        const n = this.notes[this.next % this.notes.length];
        if (!n) return;
        const when = this.t0 + (Math.floor(this.next / this.notes.length) * this.loop + n.beat) * spb;
        if (when > t + 0.3) return;
        if (when > t - 0.05) this.play(n, when, n.len * spb);
        this.next++;
      }
    };
    this.timer = window.setInterval(ahead, 90);
  }

  private play(n: Note, t: number, len: number): void {
    const ac = this.ac!;
    for (const f of n.hz) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      const v = n.vol * 0.5;
      const env = (a: number, hold: number, rel: number) => {
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(v, t + a);
        g.gain.setValueAtTime(v, t + Math.max(a, hold));
        g.gain.exponentialRampToValueAtTime(0.0004, t + Math.max(a, hold) + rel);
        o.stop(t + Math.max(a, hold) + rel + 0.02);
      };
      o.frequency.value = f;
      o.start(t);
      if (n.voice === "bass") { o.type = "triangle"; lp.frequency.value = 700; env(0.008, 0.02, Math.min(0.5, len)); }
      else if (n.voice === "stab") { o.type = "triangle"; lp.frequency.value = 1400; env(0.005, 0.02, 0.14); }
      else if (n.voice === "bell") { o.type = "sine"; lp.frequency.value = 4000; env(0.004, 0.01, 1.4); }
      else {
        o.type = n.voice === "reed" ? "square" : "sine";
        lp.frequency.value = n.voice === "reed" ? 1300 : 3000;
        const vib = ac.createOscillator(), amt = ac.createGain();
        vib.frequency.value = 5.2;
        amt.gain.setValueAtTime(0, t);
        amt.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(0.4, len));
        vib.connect(amt).connect(o.frequency);
        vib.start(t);
        vib.stop(t + len + 0.2);
        env(0.03, len * 0.78, 0.09);
      }
      o.connect(lp).connect(g).connect(this.song);
    }
  }

  // ---- effects -----------------------------------------------------------

  private tone(type: OscillatorType, f0: number, f1: number, dur: number, vol: number, at = 0): void {
    const ac = this.ac!, t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, f0: number, f1: number, vol: number, at = 0): void {
    const ac = this.ac!, t = ac.currentTime + at;
    const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf;
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    s.connect(bp).connect(g).connect(this.out);
    s.start(t);
  }

  sfx(name: string): void {
    this.log.push(name);
    if (this.log.length > 40) this.log.shift();
    if (!this.ac || !this.on) return;
    const { tone, noise } = { tone: this.tone.bind(this), noise: this.noise.bind(this) };
    switch (name) {
      case "step": return noise(0.06, 300, 160, 0.22);
      case "beep": return tone("square", 466, 466, 0.18, 0.1);
      case "zap": tone("sawtooth", 900, 60, 0.9, 0.16); tone("square", 1400, 80, 0.7, 0.08); return noise(0.9, 3000, 700, 0.2);
      case "clunk": tone("triangle", 160, 60, 0.14, 0.4); return noise(0.05, 1800, 600, 0.14);
      case "paper": return noise(0.16, 3800, 1800, 0.16);
      case "off": tone("sine", 420, 60, 0.7, 0.2); return tone("triangle", 160, 60, 0.12, 0.3);
      case "on": tone("triangle", 160, 60, 0.1, 0.3); return tone("sine", 70, 420, 0.6, 0.15, 0.06);
      case "good": tone("sine", 660, 660, 0.12, 0.16); return tone("sine", 880, 880, 0.25, 0.16, 0.1);
      case "bad": return tone("square", 160, 120, 0.28, 0.13);
      case "think": for (let i = 0; i < 4; i++) tone("sine", 700 + (i % 2) * 180, 700 + (i % 2) * 180, 0.09, 0.09, i * 0.17); return;
      case "unlock": tone("triangle", 220, 90, 0.1, 0.4); tone("sine", 523, 523, 0.16, 0.14, 0.12); tone("sine", 659, 659, 0.16, 0.14, 0.24); return tone("sine", 784, 784, 0.4, 0.14, 0.36);
      case "ticket": tone("sine", 1175, 1175, 0.09, 0.1); return tone("sine", 1568, 1568, 0.22, 0.1, 0.08);
      case "plug": noise(0.05, 2400, 900, 0.3); tone("triangle", 190, 90, 0.1, 0.4); return tone("sine", 330, 660, 0.16, 0.12, 0.1);
      case "snap": noise(0.34, 900, 5200, 0.42); tone("triangle", 260, 70, 0.12, 0.5, 0.3); return noise(0.07, 2600, 500, 0.5, 0.3);
      case "whoosh": noise(1.1, 300, 2400, 0.5); return tone("sawtooth", 90, 50, 1.1, 0.2);
      case "thud": tone("sine", 130, 40, 0.3, 0.6); return noise(0.1, 700, 200, 0.3);
      case "pump": for (let i = 0; i < 5; i++) noise(0.14, 260, 180, 0.6, i * 0.22); return tone("sine", 1318, 1318, 0.5, 0.16, 1.15);
      case "engine": tone("sawtooth", 48, 62, 1.5, 0.18); return noise(1.4, 160, 260, 0.25);
      case "pop": return tone("sine", 320, 620, 0.07, 0.12);
      case "die": [392, 370, 349, 262].forEach((f, i) => tone("square", f, f * (i === 3 ? 0.94 : 1), i === 3 ? 0.9 : 0.2, 0.13, i * 0.22)); return;
      case "done": [523, 659, 784, 1047].forEach((f, i) => tone("triangle", f, f, 0.35, 0.2, i * 0.12)); return;
    }
  }

  /** People talk in blips. Nobody's paying for voice actors. */
  mumble(pitch: number, text: string): void {
    if (!this.ac || !this.on || !pitch) return;
    const n = Math.min(14, Math.ceil(text.length / 7));
    for (let i = 0; i < n; i++) {
      const f = pitch * (1 + (((text.charCodeAt((i * 7) % text.length) * 13) % 9) - 4) * 0.035);
      this.tone("triangle", f, f * 0.93, 0.07, 0.11, i * 0.085);
    }
  }
}
