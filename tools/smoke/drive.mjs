// Plays the game the way a person does: taps, buttons, and typing.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright-core");

export const SIZES = {
  desktop: { viewport: { width: 1280, height: 800 } },
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  /** The same phone with the browser's bars showing, and a smaller one. */
  short: { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true },
  small: { viewport: { width: 375, height: 553 }, hasTouch: true, isMobile: true },
  sideways: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
};

export const launch = () => chromium.launch({ executablePath: process.env.CHROME ?? "/opt/pw-browsers/chromium" });

export async function open(browser, url, size = "desktop", extra = {}) {
  const ctx = await browser.newContext({ ...SIZES[size], ...extra });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForSelector("#t-new");
  const touch = !!SIZES[size].hasTouch;
  const g = {
    ctx, page, errors, size,
    /** What's going on right now? */
    see: () => page.evaluate(() => ({
      waiting: oq.ui.waiting, picking: oq.ui.picking, busy: oq.busy || oq.going, words: oq.ui.words,
      card: document.querySelector(".card .sheet, .card .doc")?.id || (document.querySelector(".card .doc") ? "doc" : document.querySelector(".card") ? "card" : ""),
      room: oq.state.room, items: [...oq.state.items], flags: [...oq.state.flags], tickets: [...oq.state.tickets], deaths: [...oq.state.deaths],
      picks: [...document.querySelectorAll(".picks button")].map((b) => b.textContent),
    })),
    /** Tap through everything until the game wants a decision or nothing. */
    async settle() {
      const said = [];
      for (let i = 0; i < 700; i++) {
        const s = await g.see();
        if (s.words && said.at(-1) !== s.words) said.push(s.words);
        if (s.card === "doc") await page.click("#putdown");
        else if (s.card) return { ...s, said };
        else if (s.waiting) await page.evaluate(() => oq.ui.advance());
        else if (s.picking || !s.busy) return { ...s, said };
        await page.waitForTimeout(25);
      }
      throw new Error("never settled: " + JSON.stringify(await g.see()));
    },
    async touch(x, y) {
      if (touch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    },
    /** Tap a thing in the picture. Walks over first if it's off screen. */
    async tap(id) {
      const find = async () => {
        // People don't tap a moving picture. Wait for it to hold still.
        await page.waitForFunction(() => !oq.scene.arrive);
        for (let i = 0, was = -1; i < 80; i++) {
          const cam = await page.evaluate(() => Math.round(oq.scene.cam * 2));
          if (cam === was) break;
          was = cam;
          await page.waitForTimeout(50);
        }
        return page.evaluate((i) => oq.scene.pointOn(i), id);
      };
      // Or at words they haven't read yet.
      await page.waitForFunction(() => !oq.ui.justSpoke);
      let p = await find();
      if (!p) throw new Error("can't find " + id + " to tap");
      const box = await page.locator("#stage canvas").boundingBox();
      if (p.x < box.x + 4 || p.x > box.x + box.width - 4) {
        await page.evaluate((x) => oq.scene.walkTo(x - 70), p.wx);
        await page.waitForFunction(() => !oq.scene.arrive);
        p = await find();
      }
      // A tap on the words goes through to what they're covering, unless
      // they were the end of something longer. Then it only clears them.
      // Phones round a near miss off to the nearest button, so near counts.
      const near = await page.evaluate(({ x, y, id }) => {
        const b = document.querySelector("#box"), r = b.getBoundingClientRect();
        return !b.hidden && (oq.read || oq.focus?.id === id || id === "mel") && x > r.left - 24 && x < r.right + 24 && y > r.top - 24 && y < r.bottom + 24;
      }, { ...p, id });
      if (near) await page.click("#box .words");
      await g.touch(p.x, p.y);
      await page.waitForTimeout(60);
    },
    /** Tap a thing, then press a button. */
    async act(id, verb = "look") {
      await g.tap(id);
      const a = await g.settle();
      if (verb === "look") return a;
      await page.click(`[data-verb="${verb}"]`);
      await page.waitForTimeout(60);
      return g.settle();
    },
    async use(item, id) {
      await page.click(`[data-item="${item}"]`);
      await page.waitForTimeout(40);
      await g.settle();
      await g.tap(id);
      return g.settle();
    },
    async choose(text) {
      await page.locator(".picks button", { hasText: text }).first().click();
      await page.waitForTimeout(40);
      return g.settle();
    },
    /** Says goodbye, if there's anything left to talk about. */
    async bye() {
      if ((await g.see()).picking) await g.choose("Never mind");
    },
    async type(line) {
      await page.fill("#line", line);
      await page.press("#line", "Enter");
      await page.waitForTimeout(60);
      return g.settle();
    },
    async start() {
      await page.click("#t-new");
      await page.waitForFunction(() => oq.ui.words && !document.querySelector("#title"));
      return g.settle();
    },
    shot: (path) => page.screenshot({ path }),
  };
  return g;
}
