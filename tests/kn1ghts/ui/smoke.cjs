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
        await page
          .getByRole("link", { name: "Join recruitment" })
          .getAttribute("href"),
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
      assert(
        await page.getByRole("link", { name: "Join recruitment" }).isVisible(),
      );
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
      const desk = page.getByRole("link", { name: "Dossier desk" });
      await desk.focus();
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name: "Dossier desk" }).waitFor();
      assert.equal(await scene.getAttribute("data-destination"), null);
      if (width === 375)
        assert.equal(
          await page
            .locator(".dossier")
            .evaluate((el) => getComputedStyle(el).animationName),
          "none",
        );
      await page.goBack();
      await room.waitFor();
      assert(await desk.evaluate((el) => document.activeElement === el));
      for (const [name, route] of [
        ["Dossier desk", "missions"],
        ["Spy phone", "phone"],
        ["Wanted board", "board"],
      ]) {
        await page.getByRole("link", { name }).click();
        await page.getByRole("heading", { name }).waitFor();
        assert.equal(
          await scene.getAttribute("data-destination"),
          width >= 768 ? route : null,
        );
        if (width >= 768) {
          await page.waitForFunction(() => {
            const set = document.querySelector(".stage-room .set");
            return new DOMMatrix(getComputedStyle(set).transform).a > 1.25;
          });
        }
        await page.getByRole("link", { name: "Back to room" }).click();
        await room.waitFor();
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
