const assert = require("node:assert/strict");
const { launch } = require("./browser.cjs");
const {
  entry,
  render,
  success,
  failure,
  mockPage,
  screenshot,
} = require("./case-harness.cjs");

async function run() {
  const markup = render("dossier");
  const browser = await launch();
  try {
    for (const width of [1440, 375]) {
      const page = await browser.newPage({
        viewport: { width, height: 900 },
        reducedMotion: width === 375 ? "reduce" : "no-preference",
      });
      page.setDefaultTimeout(6500);
      let state = "scheduled";
      let detailReads = 0;
      let indexFailure = true;
      let wave = 0;
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await mockPage(page, markup, (route, endpoint) => {
        if (wave && endpoint.startsWith("missions")) {
          const items = Array.from({ length: 6 }, (_, i) => ({
            slug: "case-" + i,
            title: "Operation " + i,
            creator: "Agent " + i,
            available: wave * 3,
            solved: 0,
            state: "released",
          }));
          if (endpoint === "missions") return success(route, { items });
          const mission = items.find(
            (item) => endpoint === "missions/" + item.slug,
          );
          if (!mission) return failure(route, 404, "not_found", "Not found");
          return success(route, {
            ...mission,
            sections: [
              {
                heading: "Mission overview",
                body: "Orders for " + mission.creator,
                asset_ids: [],
              },
            ],
            stages: Array.from({ length: wave * 3 }, (_, i) => ({
              state: "available",
              ordinal: i + 1,
              challenge_ref: mission.slug + "-" + (i + 1),
              name: "Task " + (i + 1),
              category: "Forensics",
              points: 100,
            })),
            next_wave: true,
          });
        }
        if (endpoint === "missions") {
          if (indexFailure) {
            indexFailure = false;
            return failure(route, 503, "unavailable", "Unavailable");
          }
          return success(route, {
            items:
              state === "withdrawn"
                ? []
                : [
                    {
                      slug: "training-case",
                      title: "Training case",
                      teaser: "A sealed file has arrived.",
                      state,
                    },
                  ],
          });
        }
        detailReads++;
        if (state !== "published" || endpoint !== "missions/training-case")
          return failure(route, 404, "not_found", "Not found");
        return success(route, {
          revision: 1,
          sections: [
            {
              id: 1,
              heading: "Training brief",
              body: "Follow the synthetic archive lead.",
              asset_ids: [],
            },
          ],
          stages: [
            { ordinal: 1, state: "available", challenge_ref: "fixture-ref" },
            { state: "locked" },
            { state: "locked" },
          ],
        });
      });
      await page.goto(entry + "#room");
      await page.keyboard.press("Tab");
      assert.equal(await page.locator(":focus").innerText(), "Approach desk");
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      assert.equal(await page.locator(":focus").innerText(), "Dossier desk");
      await page.keyboard.press("Enter");
      await page
        .getByText("Case files could not be loaded. Refresh to try again.")
        .waitFor();
      await page.getByRole("button", { name: "Refresh files" }).click();
      const folder = page.getByRole("link", { name: /Training case/ });
      await folder.waitFor();
      await folder.focus();
      await page.keyboard.press("Enter");
      await page.getByRole("heading", { name: "Training case" }).waitFor();
      assert.equal(detailReads, 0);
      assert.equal(await page.getByText("Training brief").count(), 0);
      await screenshot(page, "sealed-" + width + ".png");
      await page.goBack();
      await folder.waitFor();
      assert(await folder.evaluate((link) => link === document.activeElement));
      state = "published";
      await page.getByRole("button", { name: "Refresh files" }).click();
      await folder.click();
      await page.getByRole("heading", { name: "Training brief" }).waitFor();
      assert.equal(
        await page
          .getByText("Additional stage locked", { exact: true })
          .count(),
        1,
      );
      assert.equal(
        await page
          .locator("body")
          .innerText()
          .then((body) => body.includes("fixture-ref")),
        false,
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (width === 375)
        assert.equal(
          await page
            .locator("[data-case-paper]")
            .evaluate((node) => getComputedStyle(node).animationName),
          "none",
        );
      await screenshot(page, "released-" + width + ".png");
      state = "withdrawn";
      await page.getByRole("button", { name: "Refresh files" }).click();
      await page.getByText("This case file is unavailable.").waitFor();
      assert.equal(await page.getByText("Training brief").count(), 0);
      assert.equal(await folder.count(), 0);
      await page.goto(entry + "#missions/undiscoverable");
      await page.getByText("This case file is unavailable.").waitFor();
      assert.equal(detailReads, 1);
      wave = 1;
      await page.goto(entry + "#missions");
      const files = page.locator(".case-folder[data-file]");
      await files.nth(5).waitFor();
      assert.equal(await files.count(), 6);
      for (const i of [5, 0]) {
        await files.nth(i).click();
        await page.getByText("Orders for Agent " + i).waitFor();
        assert.equal(await page.locator(".open-task").count(), 3);
        assert.equal(await page.locator(".classified").count(), 3);
        assert.equal(
          await page
            .locator(".classified :is(a,button,[data-stage-ref])")
            .count(),
          0,
        );
        assert.equal(await page.getByText("Task 4").count(), 0);
        await page.getByRole("link", { name: "Back to files" }).click();
        await files.first().waitFor();
      }
      wave = 2;
      await files.nth(2).click();
      await page.getByText("Task 6").waitFor();
      assert.equal(await page.locator(".open-task").count(), 6);
      assert.equal(await page.locator(".classified").count(), 3);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.deepEqual(errors, []);
      console.log(
        width +
          " px: dossier error recovery, teaser-only, authorized sections, opaque direct route, withdrawal and keyboard passed",
      );
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
