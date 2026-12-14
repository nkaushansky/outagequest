// The whole test suite: npm run smoke
//   1. reads every line       2. plays to the end, every ticket, by tapping
//   3. dies every way         4. does it again by typing
//   5. saves and comes back   6. plays on a phone, both ways up
//   7. tries every verb on every thing
//   8. does the things people do by accident
import { build, preview } from "vite";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check } from "./content.mjs";
import { launch, open } from "./drive.mjs";

const only = process.argv[2];
let failed = 0;
const ok = (pass, what, extra = "") => {
  if (!pass) failed++;
  console.log(`${pass ? "  ok  " : "  FAIL"} ${what}${!pass && extra ? "\n         " + extra : ""}`);
};
const has = (r, text) => r.said.some((l) => l.includes(text));

console.log("content");
const { bad, tickets, m } = await check((s) => ok(true, s));
bad.forEach((b) => ok(false, b));

// Its own copy, so two runs can't trip over each other.
const outDir = mkdtempSync(join(tmpdir(), "oq-dist-"));
await build({ logLevel: "error", build: { outDir, emptyOutDir: true } });
const server = await preview({ build: { outDir }, preview: { port: 0, host: "127.0.0.1" }, logLevel: "error" });
const url = `http://127.0.0.1:${server.httpServer.address().port}/`;
const browser = await launch();

async function part(name, size, extra, fn) {
  if (only && !name.includes(only)) return;
  console.log(name);
  const g = await open(browser, url, size, extra);
  try {
    await fn(g);
  } catch (e) {
    ok(false, "ran to the end", e.message.split("\n")[0]);
    await g.shot(`smoke-fail-${name.replace(/\W+/g, "-")}.png`);
  }
  ok(g.errors.length === 0, "no console errors", g.errors.slice(0, 3).join(" | "));
  await g.ctx.close();
}

/** The road from bed to truck, with nothing extra. */
async function office(g) {
  await g.act("cabinet", "use");
  await g.use("cable", "lock");
  // The other end's already in his hand.
  await g.tap("rack");
  await g.settle();
  await g.act("page", "use");
  await g.choose("Yes");
  await g.act("print", "use");
  const r = await g.act("door", "use");
  ok(has(r, "thanked you"), "the door opens");
  await g.act("door", "use");
  ok((await g.see()).room === "street", "out on the street");
}
async function ad(g) {
  await g.act("pump", "talk");
  await g.choose("What counts");
  await g.choose("Never mind");
  await g.act("tag", "use");
  await g.act("robot", "talk");
  ok(has(await g.choose("40 Main Street"), "You don't."), "the robot wants proof");
  await g.choose("Never mind");
  await g.act("number");
  await g.act("robot", "talk");
  await g.choose("It says so on the wall");
  await g.act("banner", "use");
  await g.use("boat", "frame");
  await g.use("tag", "frame");
  const r = await g.use("banner", "frame");
  ok(has(r, "THANK YOU FOR YOUR ATTENTION"), "the pump is satisfied");
}
const ending = async (g) => {
  await g.act("truck", "use");
  for (let i = 0; i < 60 && !(await g.see()).card; i++) await g.page.waitForTimeout(150);
  ok((await g.page.textContent(".card h2")) === m.END.title, "reaches the ending");
};

await part("play: every ticket", "desktop", {}, async (g) => {
  await g.start();
  await g.act("door", "use");
  await g.act("hoodie", "use");
  await g.act("cabinet", "use");
  await g.use("cable", "modem");
  await g.act("cable", "use");
  await g.use("cable", "lock");
  await g.tap("modem");
  ok(has(await g.settle(), "none of them mean yes"), "the wrong end of the wrong thing gets an answer");
  ok((await g.see()).items.includes("end"), "and he's still holding it");
  ok(has(await g.use("end", "lock"), "hoping you'd know"), "the door can't vouch for itself");
  ok(has(await g.use("end", "mel"), "very old cloud"), "his mouth isn't the cloud");
  await g.act("cable", "use");
  await g.use("cable", "rack");
  await g.tap("lock");
  ok(has(await g.settle(), "shortest internet"), "works from either end");
  await g.act("rack", "use");
  const dark = await g.act("door", "use");
  ok(has(dark, "very dark in here"), "the door notices the server's off");
  await g.act("rack", "use");
  const no = await g.act("door", "use");
  ok(has(no, "It says NO"), "the door believes the status page");
  await g.act("page", "use");
  await g.choose("Yes");
  await g.act("print", "use");
  await g.act("door", "use");
  const bye = await g.act("door", "use");
  ok(bye.room === "street" && bye.items.includes("ticket"), "he doesn't leave without the ticket");
  await g.act("home", "use");
  ok((await g.see()).room === "office", "can go back home");
  await g.act("door", "use");
  await g.act("meter", "use");
  await g.act("postcard", "use");
  await g.act("postcard");
  const m1 = await g.act("merle", "talk");
  ok(m1.picks.some((p) => p.includes("Walt")), "Merle knows about Walt once you do");
  await g.choose("drive me");
  await g.choose("Never mind");
  await g.act("craig", "talk");
  ok(!(await g.see()).picks.some((p) => p.includes("running.")), "Craig's way out isn't offered too early");
  await g.choose("Never mind");
  await g.act("signal");
  await g.act("craig", "talk");
  await g.choose("You're running.");
  await ad(g);
  const s = await g.see();
  ok(s.tickets.length === tickets, `all ${tickets} tickets can be closed in one game`, `got ${s.tickets.length}: ${s.tickets}`);
  await ending(g);
  await g.page.click(".card .go");
  await g.page.waitForTimeout(600);
  ok((await g.see()).room === "street", "can go back and look around");
});

await part("die: every way", "desktop", {}, async (g) => {
  const wake = async (id) => {
    const s = await g.settle();
    ok(s.card === "death" && s.deaths.includes(id), `died: ${m.DEATHS[id].title}`, JSON.stringify(s));
    await g.page.click("#retry");
    // However long this machine takes, he has to get up.
    const up = await g.page.waitForFunction(() => !oq.busy && !document.querySelector(".card"), null, { timeout: 8000 }).catch(() => null);
    await g.page.waitForTimeout(600);
    const on = await g.page.evaluate(() => !oq.scene.mel.hidden && oq.scene.mel.x > oq.scene.cam && oq.scene.mel.x < oq.scene.cam + oq.scene.vw);
    ok(up && on, "and got back up, where you can see him");
  };
  await g.start();
  await g.act("ups", "use");
  await g.act("ups", "use");
  await wake("ups");
  await g.act("ups", "lick");
  await wake("lick_ups");
  await office(g);
  await g.act("road", "use");
  await wake("road");
  await g.act("robot", "use");
  await wake("robot");
  for (let i = 0; i < 6; i++) await g.act("tv");
  await wake("tv");
  ok(!(await g.act("tv")).card, "the television stops being fatal");
  ok((await g.see()).deaths.length === Object.keys(m.DEATHS).length, "all of them count");
});

await part("type: the whole thing", "desktop", {}, async (g) => {
  await g.start();
  ok(has(await g.type("look"), "Your home office"), "look");
  ok(has(await g.type("lick modem"), "Warm plastic"), "lick modem");
  ok(has(await g.type("look at hodie"), "Your hoodie"), "forgives a typo");
  ok(has(await g.type("sudo open door"), "administrator"), "sudo");
  ok(has(await g.type("eat the moon"), "don't see"), "says when there's no such thing");
  ok(has(await g.type("defenestrate"), "not sure what that means"), "says when it's lost");
  await g.type("open the file cabinet");
  await g.type("use cable on door");
  await g.type("plug other end into server");
  await g.type("edit status page");
  await g.choose("Yes");
  await g.type("take boat");
  await g.type("open door");
  await g.type("go outside");
  ok((await g.see()).room === "street", "out on the street");
  await g.type("take price tag");
  await g.type("look at number 40");
  await g.type("talk to robot");
  await g.choose("40 Main Street");
  await g.type("take last day sign");
  await g.type("put boat in frame");
  await g.type("put tag in frame");
  ok(has(await g.type("hang last day on pump"), "THANK YOU"), "the pump is satisfied");
});

await part("save: and come back", "desktop", {}, async (g) => {
  await g.start();
  await g.act("cabinet", "use");
  await g.act("hoodie", "use");
  const before = await g.see();
  await g.page.click("#menu");
  await g.page.click("#m-save");
  const code = await g.page.inputValue("textarea");
  ok(code.startsWith("OQ2."), "gives a save code");
  await g.page.click(".card .quiet");
  await g.page.reload();
  await g.page.click("#t-continue");
  await g.page.waitForTimeout(800);
  const after = await g.see();
  ok(after.items.join() === before.items.join() && after.flags.join() === before.flags.join(), "a reload picks up where you left off");
  await g.page.click("#menu");
  await g.page.click("#m-over");
  await g.page.click(".card .go");
  await g.page.waitForTimeout(500);
  await g.settle();
  ok((await g.see()).items.length === 0, "start over empties the pockets");
  await g.page.click("#menu");
  await g.page.click("#m-save");
  await g.page.fill("textarea", "nonsense");
  await g.page.click("#load");
  ok((await g.page.textContent(".card .count")).includes("isn't a save code"), "turns down nonsense");
  await g.page.fill("textarea", code);
  await g.page.click("#load");
  await g.page.waitForTimeout(700);
  ok((await g.see()).items.includes("cable"), "a save code loads");
  await g.page.click("#menu");
  await g.page.click("#m-save");
  await g.page.evaluate((c) => {
    const d = new DataTransfer();
    d.setData("text", c + "\n");
    document.querySelector("textarea").dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true }));
  }, code);
  ok((await g.page.inputValue("textarea")) === code, "pasting a code replaces the one that's there");
  await g.page.click(".card .quiet");
  await g.page.click("#tickets");
  ok((await g.page.textContent(".tickets li:last-child")).includes("haven't been yet") && (await g.page.locator(".tickets li").count()) < tickets, "the ticket list doesn't give away the next room");
  await g.page.mouse.move(6, 6);
  await g.page.waitForTimeout(450);
  await g.page.mouse.click(6, 6);
  ok(!(await g.see()).card, "tapping off a card puts it away");
  await g.page.click("#menu");
  await g.page.click("#m-hint");
  ok(!!(await g.settle()).words, "gives a hint");
});

for (const size of ["phone", "sideways"])
  await part(`${size}: start to finish`, size, {}, async (g) => {
    await g.start();
    await g.act("hoodie");
    const small = await g.page.evaluate(() => [...document.querySelectorAll("#deck button")].filter((b) => b.offsetParent).map((b) => [b.ariaLabel, b.offsetWidth, b.offsetHeight]).filter(([, w, h]) => w < 44 || h < 44));
    ok(!small.length, "every button fits a thumb", JSON.stringify(small));
    await office(g);
    await ad(g);
    const wide = await g.page.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, innerHeight]);
    ok(wide[0] <= wide[1] && wide[2] <= wide[3], "nothing hangs off the screen", wide.join());
    await ending(g);
  });

// Everything here was a real bug, found by somebody's thumb.
await part("fumble: things people do by accident", "desktop", {}, async (g) => {
  const { page } = g;
  await page.click("#t-new");
  await page.waitForFunction(() => oq.ui.waiting && !oq.ui.justSpoke && !document.querySelector("#title"));
  await page.click("#menu");
  await page.click("#m-hint");
  ok(!!(await g.see()).card, "asks for a hint in the middle of a line, and gets one");
  await page.click(".card .go");
  ok((await g.see()).waiting, "and the line's still waiting");
  await g.settle();

  await g.tap("cabinet");
  await g.settle();
  await page.click('[data-verb="use"]');
  await page.waitForFunction(() => oq.ui.waiting && !oq.ui.justSpoke);
  const first = (await g.see()).words;
  await page.dblclick("#box .words");
  const second = (await g.see()).words;
  ok(second && second !== first, "a double tap turns one page, not two", `${first} / ${second}`);
  await page.waitForTimeout(320);

  await page.type("#line", "look at window");
  await page.press("#line", "Enter");
  ok((await g.settle()).said.join().includes("town"), "typing works with words up");
  await g.type("use cable");
  ok(await page.evaluate(() => oq.armed === "cable"), "'use cable' puts it in his hand");
  await g.tap("lock");
  await g.settle();
  await g.tap("rack");
  await g.settle();
  await g.act("page", "use");
  ok((await g.type("yes")).flags.includes("page_yes"), "a question can be answered by typing");
  await g.act("door", "talk");
  ok((await g.choose("Let me out")).flags.includes("door_open"), "'Let me out' works once the door believes it");
  await g.choose("Never mind");
  await g.act("door", "use");

  await page.waitForTimeout(400);
  await page.keyboard.down("ArrowRight");
  await page.evaluate(() => dispatchEvent(new Event("blur")));
  await page.waitForTimeout(200);
  const at = await page.evaluate(() => oq.scene.mel.x);
  await page.waitForTimeout(400);
  ok(Math.abs((await page.evaluate(() => oq.scene.mel.x)) - at) < 4, "he stops walking when the window loses the keyboard");
  await page.keyboard.up("ArrowRight");

  await g.act("robot", "talk").catch(() => {});
  await g.choose("Never mind");
  await g.tap("robot");
  await g.settle();
  await page.click('[data-verb="talk"]');
  await page.waitForFunction(() => oq.ui.picking || (oq.ui.waiting && !oq.ui.justSpoke));
  if (await page.evaluate(() => oq.ui.waiting)) await page.dblclick("#box .more", { delay: 10 }).catch(() => {});
  await page.waitForTimeout(150);
  ok((await g.see()).picking, "a double tap on Continue doesn't pick an answer");
  await g.choose("Never mind");

  // Over again, halfway through a cutscene.
  await g.tap("road");
  await g.settle();
  await page.click('[data-verb="use"]');
  await page.waitForTimeout(500);
  await page.click("#menu");
  await page.click("#m-over");
  await page.click(".card .go");
  await page.waitForTimeout(2500);
  const s = await page.evaluate(() => ({ hidden: oq.scene.mel.hidden, props: !!(oq.scene.over || oq.scene.under || oq.scene.behind), room: oq.state.room, cam: oq.scene.cam }));
  ok(s.room === "office" && !s.hidden && !s.props && s.cam === 0, "starting over mid-cutscene leaves nothing behind", JSON.stringify(s));
  await g.settle();
  await g.act("hoodie", "use");
  await page.reload();
  await page.waitForSelector("#t-continue");
  await page.click("#t-new");
  ok(!!(await g.see()).card, "the title asks before it throws a game away");
  await page.click(".card .quiet");
  await page.click("#t-continue");
  await page.waitForTimeout(800);
  ok((await g.see()).flags.includes("worn"), "and takes no for an answer");
});

for (const size of ["short", "small"])
  await part(`${size}: words fit on a real phone`, size, {}, async (g) => {
    const { page } = g;
    await g.start();
    await page.evaluate(async () => {
      oq.state.flags = new Set(["intro", "street_seen", "ticket_read", "ticket_taken", "tag_taken", "boat_taken", "banner_taken", "robot_done", "door_open"]);
      oq.state.items = ["ticket", "boat", "tag", "banner"];
      oq.state.room = "street";
      oq.state.at = { x: 500, y: 312, flip: false };
      await oq.show();
    });
    const look = () => page.evaluate(() => {
      const t = document.querySelector("#talk"), r = t.getBoundingClientRect(), m = document.querySelector("#box .more")?.getBoundingClientRect(), menu = document.querySelector("#menu").getBoundingClientRect();
      return { over: t.scrollHeight - t.clientHeight, more: !m || (m.bottom <= r.bottom + 1 && m.top >= r.top), menu: innerWidth - menu.right, stage: document.querySelector("#stage").offsetHeight };
    });
    const cut = [];
    let worst = 0;
    for (const id of ["walts", "merle", "truck", "robot", "postcard", "tv", "radios", "window", "flamingo"]) {
      await g.tap(id);
      for (let i = 0; i < 8; i++) {
        const v = await g.see();
        if (v.words) {
          const l = await look();
          worst = Math.max(worst, l.over);
          if (l.over > (size === "short" ? 2 : 40) || !l.more) cut.push(`${id}: ${l.over}px over, button ${l.more ? "in" : "out"}`);
          if (l.menu > 14) cut.push(`${id}: menu button ${l.menu}px from the edge`);
        }
        if (v.card === "doc") await page.click("#putdown");
        else if (v.waiting) await page.evaluate(() => oq.ui.advance());
        else if (!v.busy) break;
        await page.waitForTimeout(60);
      }
    }
    ok(!cut.length, `four things in his pockets, and the words still fit (worst ${worst}px)`, cut.join(" | "));
    await g.act("merle", "talk");
    const seen = await page.evaluate(() => {
      const r = document.querySelector("#talk").getBoundingClientRect();
      return [...document.querySelectorAll(".picks button")].filter((b) => b.getBoundingClientRect().bottom <= r.bottom + 1).length;
    });
    ok(seen >= (size === "short" ? 3 : 2), `${seen} answers show without scrolling`);
    // Turn it sideways with the view dragged all the way over.
    await page.evaluate(() => (oq.scene.panTo = oq.scene.clampCam(9999)));
    await page.waitForTimeout(900);
    await page.setViewportSize({ width: 664, height: 390 });
    await page.waitForTimeout(900);
    ok(await page.evaluate(() => oq.scene.cam + oq.scene.vw <= oq.scene.room.width + 1), "turning the phone doesn't run the view off the end of the street");
  });

await part("sweep: every verb on every thing", "desktop", { reducedMotion: "reduce" }, async (g) => {
  await g.start();
  await office(g);
  for (const room of ["street", "office"]) {
    if (room === "office") await g.act("home", "use");
    const base = await g.page.evaluate(() => JSON.stringify(oq.state.snapshot()));
    const areas = await g.page.evaluate(() => oq.scene.areas());
    const ids = await g.page.evaluate((all) => all.filter((i) => oq.present(i)), Object.keys(m.ROOMS[room].things));
    const tiny = ids.filter((i) => (areas[i] ?? 0) < 200);
    ok(!tiny.length, `${room}: everything is big enough to tap`, tiny.map((i) => `${i} ${areas[i] ?? 0}`).join(", "));
    const silent = [];
    for (const id of [...ids, "mel"])
      for (const v of ["look", "use", "talk", "lick"]) {
        await g.page.evaluate(([i, w]) => {
          const s = oq.scene.spot(i);
          void oq.command(i, w, s.x, s.y);
        }, [id, v]);
        await g.page.waitForTimeout(30);
        const r = await g.settle();
        if (!r.said.length && !r.card && r.room === room) silent.push(`${id}.${v}`);
        await g.page.evaluate(async (b) => {
          document.querySelector("#retry")?.click();
          await new Promise((k) => setTimeout(k, 60));
          oq.ui.unpick();
          oq.begin();
          const s = JSON.parse(b), moved = s.room !== oq.state.room;
          oq.state.restore(s);
          if (moved) await oq.show();
          else oq.refresh();
        }, base);
      }
    ok(!silent.length, `${room}: ${ids.length} things, nothing is silent`, silent.join(", "));
  }
});

await browser.close();
server.httpServer.close();
console.log(failed ? `\n${failed} failed` : "\nall good");
process.exit(failed ? 1 : 0);
