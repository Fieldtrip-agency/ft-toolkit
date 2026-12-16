import assert from "node:assert/strict";
import test from "node:test";
import { chromium, firefox } from "playwright";

for (const engine of [chromium, firefox]) {
  test(`${engine.name()} plays the progress demo unless motion is reduced`, async (t) => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ offline: true, reducedMotion: "no-preference" });
    page.setDefaultTimeout(5000);
    await page.goto(new URL("./dist/index.html#motion", import.meta.url).href);
    await page.locator(".motion-progress").scrollIntoViewIfNeeded();
    const bar = page.locator(
      '.motion-grid.playing .motion-progress.visible [data-slot="progress-indicator"]',
    );
    const timing = await bar.evaluate((el) => {
      const css = getComputedStyle(el);
      return [
        css.animationName,
        css.animationDuration,
        css.animationIterationCount,
        css.animationPlayState,
      ];
    });
    assert.deepEqual(timing, ["load-bar", "3.3s", "infinite", "running"]);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator(".motion-grid:not(.playing)").waitFor();
    assert.equal(
      await page
        .locator('.motion-progress [data-slot="progress-indicator"]')
        .evaluate((el) => el.getAnimations().length),
      0,
    );
  });
}
