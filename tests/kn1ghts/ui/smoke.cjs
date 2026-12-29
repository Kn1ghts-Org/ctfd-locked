const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { launch } = require("./browser.cjs");
const { event, fixtureAdapter } = require("./bootstrap-mock.cjs");

const plugin = path.resolve(__dirname, "../../../CTFd/plugins/kn1ghts");
const origin = "http://kn1ghts.test";
const entry = `${origin}/kn1ghts/`;
const staticPrefix = "/kn1ghts/static/";
const mime = {
  ".svg": "image/svg+xml",
  ".css": "text/css",
  ".js": "application/javascript",
};

async function checkText(locator, pattern) {
  await locator.filter({ hasText: pattern }).waitFor();
}

async function main() {
  const markup = execFileSync(
    process.env.KN1GHTS_PYTHON || "python3",
    [path.join(__dirname, "preview.py"), "--render"],
    { encoding: "utf8" },
  );
  for (const width of [1440, 375]) {
    const browser = await launch({
      args: [
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--no-zygote",
        "--single-process",
      ],
    });
    try {
      const page = await browser.newPage({
        viewport: { width, height: width === 375 ? 812 : 900 },
        reducedMotion: width === 375 ? "reduce" : "no-preference",
      });
      page.setDefaultTimeout(7000);
      const fixture = fixtureAdapter();
      const errors = [];
      let breakArt = false;
      let reads = 0;
      let boardState = "confirmed";
      let boardReads = 0;
      page.on("pageerror", (error) => errors.push(error.message));
      await page.route(`${origin}/**`, async (route) => {
        const url = new URL(route.request().url());
        if (url.pathname === "/api/v1/kn1ghts/bootstrap") {
          reads += 1;
          try {
            const data = await fixture.bootstrap();
            return route.fulfill({ json: { success: true, data } });
          } catch (error) {
            return route.fulfill({
              status: error.status,
              json: { success: false },
            });
          }
        }
        if (url.pathname === "/api/v1/kn1ghts/wanted") {
          boardReads++;
          if (boardState === "error")
            return route.fulfill({ status: 503, json: { success: false } });
          const team = {
            team: "Example team",
            status: "upheld",
            disqualified: true,
            appeal_status: "none",
            summary: "Public ruling",
          };
          const first = [
            { ...team, team: "Pending", appeal_status: "under_appeal" },
            {
              ...team,
              team: "Reversed",
              status: "overturned",
              appeal_status: "overturned",
            },
            { ...team, team: "Points", disqualified: false },
          ];
          const more =
            boardState === "confirmed" && !url.searchParams.has("cursor");
          return route.fulfill({
            json: {
              success: true,
              data: {
                items:
                  more || boardState === "empty"
                    ? first
                    : [
                        team,
                        { ...team, appeal_status: "upheld" },
                        ...["Second", "Third", "Fourth", "Fifth", "Sixth"].map(
                          (name) => ({ ...team, team: name }),
                        ),
                      ],
                next_cursor: more ? "page2" : null,
              },
            },
          });
        }
        if (url.pathname.startsWith(staticPrefix)) {
          const file = url.pathname.slice(staticPrefix.length);
          if (breakArt && /\.(svg|webp)$/.test(file)) return route.abort();
          return route.fulfill({
            path: path.join(plugin, "static", file),
            contentType: mime[path.extname(file)],
          });
        }
        return route.fulfill({
          body: markup,
          contentType: "text/html",
        });
      });

      await page.goto(entry);
      await checkText(page.getByRole("timer"), /^1d 00:00:00$/);
      await checkText(page.locator("time"), /27 Dec 2026.*9:00.*IST/i);
      assert.equal(
        await page.getByRole("link", { name: "Sign in" }).getAttribute("href"),
        "/login",
      );
      assert.equal(
        await page.getByRole("link", { name: "Register" }).getAttribute("href"),
        "/register",
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (process.env.KN1GHTS_SCREENSHOTS) {
        await page.screenshot({
          path: path.join(
            process.env.KN1GHTS_SCREENSHOTS,
            `landing-${width}.png`,
          ),
          fullPage: true,
          animations: "disabled",
        });
      }

      if (width === 1440) {
        await page.getByRole("button", { name: "Next", exact: true }).click();
        await page.getByRole("button", { name: "I didn’t sign it." }).click();
        await checkText(page.locator("[data-line]"), /other side is mine/);
        await page.getByRole("button", { name: "Log" }).click();
        const log = page.getByRole("dialog", { name: "Dialogue log" });
        await checkText(log, /I didn’t sign it/);
        await page.keyboard.press("Escape");
        await log.waitFor({ state: "hidden" });
        await page.getByRole("button", { name: "Hide" }).click();
        assert(
          await page.getByRole("button", { name: "Show menu" }).isVisible(),
        );
        await page.keyboard.press("Escape");
        await page.getByRole("link", { name: "Sign in" }).waitFor();
      }

      fixture.next = {
        data: { event: { ...event, server_now: event.start_at } },
      };
      const readsBeforeZero = reads;
      await page.reload();
      await page
        .getByRole("button", { name: "Refresh event status" })
        .waitFor();
      await checkText(page.getByRole("status"), /Waiting for event status/);
      assert.equal(reads - readsBeforeZero, 2);
      assert(!(await page.getByRole("timer").isVisible()));
      fixture.next = { data: { event: { ...event, state: "open" } } };
      await page.reload();
      await checkText(page.getByRole("status"), /^EVENT OPEN$/);
      fixture.next = { status: 503 };
      await page.reload();
      await checkText(page.getByRole("status"), /could not be loaded/);
      fixture.next = { data: {} };
      await page.getByRole("button", { name: "Retry" }).click();
      await checkText(page.getByRole("status"), /No event timing/);
      fixture.next = {};
      breakArt = true;
      await page.reload();
      assert(await page.getByRole("link", { name: "Register" }).isVisible());
      assert(await page.getByRole("link", { name: "Sign in" }).isVisible());
      breakArt = false;
      // Give the background a clean load after the failed-media check.
      await page.reload();

      await page.goto(`${entry}#room`);
      await page
        .locator("[data-bootstrap][aria-busy=false]")
        .waitFor({ state: "attached" });
      const room = page.getByRole("heading", { name: "Detective room" });
      await room.waitFor();
      await page
        .locator("[data-scene] img:visible")
        .evaluateAll((images) =>
          Promise.all(images.map((image) => image.decode())),
        );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (process.env.KN1GHTS_SCREENSHOTS) {
        await page.screenshot({
          path: path.join(process.env.KN1GHTS_SCREENSHOTS, `room-${width}.png`),
          fullPage: true,
        });
      }
      const scene = page.locator("[data-scene]");
      await scene
        .locator(".stage-room[data-ready]")
        .waitFor({ timeout: 20000 });
      const hasModel = await scene.locator(".office-render").count();

      async function expectView(view, count) {
        await scene.locator('[data-step="forward"]').waitFor();
        assert.equal(await scene.getAttribute("data-vantage"), view);
        assert.equal(await scene.locator(".hotspot:visible").count(), count);
        if (hasModel)
          await scene.locator('canvas[data-shot="' + view + '"]').waitFor();
        else await scene.locator(".room-still").evaluate((el) => el.decode());
        assert.equal(new URL(page.url()).hash, "#room");
      }
      await expectView("office", 3);
      const motion = page.getByRole("button", { name: "Room animations" });
      if (width >= 768) {
        assert.equal(await motion.getAttribute("aria-pressed"), "true");
        await motion.click();
        assert.equal(await motion.getAttribute("aria-pressed"), "false");
        await page.reload();
        await scene
          .locator(".stage-room[data-ready]")
          .waitFor({ timeout: 20000 });
        await expectView("office", 3);
      }
      assert.equal(await scene.getAttribute("data-instant"), "");
      await scene.locator("[data-step=forward]").click();
      await expectView("desk", 2);
      assert(await scene.locator(".phone").isVisible());
      assert(await scene.locator(".desk").isVisible());
      if (width >= 768) {
        await motion.click();
        assert.equal(await motion.getAttribute("aria-pressed"), "true");
        assert.equal(await scene.getAttribute("data-instant"), null);
      }
      await scene.locator("[data-step=left]").click();
      await expectView("archives", 1);
      assert(await scene.locator(".records").isVisible());
      await page.keyboard.press("ArrowDown");
      await expectView("office", 3);
      assert.equal(boardReads, 0);
      await scene.locator("[data-step=right]").click();
      await expectView("evidence", 1);
      if (hasModel) {
        const summary = scene.locator("#wanted-summary");
        await summary
          .filter({ hasText: "Example team" })
          .waitFor({ state: "attached" });
        assert.equal(
          await summary.textContent(),
          "Upheld disqualifications shown here include Example team, Second, Third.",
        );
        assert.equal(boardReads, 2);
        const nextPosters = scene.getByRole("button", { name: "Next posters" });
        await nextPosters.click();
        await checkText(scene.locator(".poster-pages span"), /2 \/ 2/);
        assert.equal(
          await summary.textContent(),
          "Upheld disqualifications shown here include Fourth, Fifth, Sixth.",
        );
        assert(await nextPosters.isDisabled());
        await scene.getByRole("button", { name: "Previous posters" }).click();
        assert(!(await summary.textContent()).includes("Sixth"));
        for (const [state, expected] of [
          ["empty", "No published disqualifications"],
          ["error", "Records unavailable"],
        ]) {
          await scene.locator("[data-step=forward]").click();
          await expectView("office", 3);
          assert.equal(await summary.textContent(), "");
          boardState = state;
          await scene.locator("[data-step=right]").click();
          await expectView("evidence", 1);
          await summary
            .filter({ hasText: expected })
            .waitFor({ state: "attached" });
          assert.equal(await summary.textContent(), expected);
        }
        boardState = "confirmed";
      }
      assert(await scene.locator(".board").isVisible());
      await scene.locator("[data-step=forward]").click();
      await expectView("office", 3);
      const desk = page.getByRole("link", { name: "Dossier desk" });
      const writing = page.getByRole("heading", { name: "Writing desk" });
      assert.equal(await desk.count(), 0);
      assert.equal(await scene.locator(".phone:visible").count(), 0);
      await scene.locator(".approach").click();
      await expectView("desk", 2);
      assert.equal(await scene.getAttribute("data-destination"), null);
      await desk.focus();
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name: "Dossier desk" }).waitFor();
      assert.equal(await scene.getAttribute("data-destination"), null);
      if (hasModel) await scene.locator('canvas[data-folder="open"]').waitFor();
      else
        await scene
          .locator('.room-still[src$="study-missions.webp"]')
          .waitFor();
      if (width === 375)
        assert.equal(
          await page
            .locator(".dossier")
            .evaluate((el) => getComputedStyle(el).animationName),
          "none",
        );
      await page.goBack();
      await writing.waitFor();
      if (hasModel)
        await scene.locator('canvas[data-folder="closed"]').waitFor();
      assert(await desk.evaluate((el) => document.activeElement === el));
      for (const [name, route] of [
        ["Dossier desk", "missions"],
        ["Spy phone", "phone"],
        ["Wanted board", "board"],
      ]) {
        if (route === "board") {
          await page.keyboard.press("ArrowDown");
          await expectView("office", 3);
        }
        await page.getByRole("link", { name }).click();
        await page.getByRole("heading", { name }).waitFor();
        assert.equal(
          await scene.getAttribute("data-destination"),
          width >= 768 || route === "phone" ? route : null,
        );
        if ((width >= 768 || route === "phone") && hasModel) {
          await scene.locator(`canvas[data-shot="${route}"]`).waitFor();
        }
        if (route === "board") {
          await page.locator('[data-poster-state="pending"]').waitFor();
          await page.getByRole("button", { name: "Load more" }).click();
          await page
            .locator('[data-poster-state="disqualified"]')
            .first()
            .waitFor();
        }
        if (route === "phone" && hasModel)
          await scene.locator("canvas[data-cover=open]").waitFor();
        if (route === "phone") {
          const screen = scene.locator(".touchscreen");
          await screen.waitFor();
          assert.equal(await screen.locator("[data-app]").count(), 6);
          await screen.getByRole("button", { name: "Profile" }).click();
          await screen.getByText("Private channel").waitFor();
          await page
            .locator("#phone")
            .getByText("Sign in to see your profile and score.")
            .waitFor();
          await page
            .locator("#phone")
            .getByRole("link", { name: "Sign in" })
            .waitFor();
          await screen.getByRole("button", { name: "Back" }).click();
          await screen.getByRole("button", { name: "Leaderboard" }).waitFor();
        }
        await page.getByRole("link", { name: "Back to room" }).click();
        if (route === "phone" && hasModel)
          await scene.locator("canvas[data-cover=closed]").waitFor();
        await (route === "board" ? room : writing).waitFor();
        assert.equal(await scene.getAttribute("data-destination"), null);
      }
      await page.goto(`${entry}#phone`);
      await page.getByRole("heading", { name: "Spy phone" }).waitFor();
      await page.keyboard.press("Escape");
      await room.waitFor();
      breakArt = true;
      await page.reload();
      await page.locator("[data-art-failed]").waitFor();
      await page.getByRole("link", { name: "Wanted board" }).click();
      await page.getByRole("heading", { name: "Wanted board" }).waitFor();
      assert.equal(await scene.getAttribute("data-destination"), null);
      assert.deepEqual(errors, []);
      console.log(
        `Chromium ${width}px: countdown, retry, assets, room routes, keyboard and focus passed`,
      );
    } finally {
      await browser.close();
    }
  }
}

if (process.env.KN1GHTS_SCREENSHOTS)
  fs.mkdirSync(process.env.KN1GHTS_SCREENSHOTS, { recursive: true });
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
