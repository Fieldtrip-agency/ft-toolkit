import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import pixelmatch from "pixelmatch";
import { type Browser, chromium, type Page } from "playwright";
import { PNG } from "pngjs";
import { argument, openStory, ROOT, storybook, storyIds } from "./storybook";

// Visual regression for @fieldtripagency/ui: screenshots every Storybook story and fails when a pixel
// differs from the approved run. Screenshots stay local in .visual/ (gitignored).
//   bun run visual             build Storybook, snapshot, compare with .visual/baseline
//   bun run visual:approve     accept the current snapshot as the new baseline
//   --url http://localhost:6006    snapshot a running Storybook instead of building one
//   --filter organisms-page        only stories whose id contains the text

const VISUAL = join(ROOT, ".visual");
const BASELINE = join(VISUAL, "baseline");
const CURRENT = join(VISUAL, "current");
const DIFF = join(VISUAL, "diff");

type Viewport = { name: string; width: number; height: number };
type Job = { id: string; viewport: Viewport };

const EVERY_STORY: Viewport[] = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
];
// A component story is the same panel at any width between phone and desktop; a page reflows.
const FULL_PAGE_STORY: Viewport[] = [
  { name: "tablet", width: 834, height: 1112 },
  { name: "wide", width: 1920, height: 1080 },
];
// Stories that show today (a calendar, a relative date) must not change overnight.
const FROZEN_NOW = new Date("2026-01-15T12:00:00Z");
// Two cores stay free for the Storybook server and the machine.
const PAGES = Math.max(1, availableParallelism() - 2);

const SETTLE_ATTEMPTS = 10;
const SETTLE_INTERVAL_MS = 100;
// A story that animates for ever (a progress bar that keeps filling) has no still frame to approve.
const SKIP_TAG = "no-visual";

const snapshotName = ({ id, viewport }: Job) => join(viewport.name, `${id}.png`);
const jobsFor = (ids: string[], viewports: Viewport[]): Job[] =>
  viewports.flatMap((viewport) => ids.map((id) => ({ id, viewport })));

function approve() {
  if (!existsSync(CURRENT)) {
    console.error("Nothing to approve: run `bun run visual` first.");
    process.exit(1);
  }
  rmSync(BASELINE, { recursive: true, force: true });
  cpSync(CURRENT, BASELINE, { recursive: true });
  console.log("Baseline updated from the current snapshot.");
}

/** Screenshots until two in a row are identical, so a late image, font or transition is never caught half way. */
async function settledScreenshot(page: Page) {
  const shoot = () => page.screenshot({ fullPage: true, animations: "disabled" });
  let screenshot = await shoot();
  for (let attempt = 0; attempt < SETTLE_ATTEMPTS; attempt++) {
    await page.waitForTimeout(SETTLE_INTERVAL_MS);
    const next = await shoot();
    if (next.equals(screenshot)) return next;
    screenshot = next;
  }
  return screenshot;
}

/** Screenshots every job on a pool of pages and returns the ids of the full-page stories among them. */
async function capture(browser: Browser, baseUrl: string, jobs: Job[]) {
  const queue = [...jobs];
  const fullPageIds = new Set<string>();
  await Promise.all(
    Array.from({ length: Math.min(PAGES, jobs.length) }, async () => {
      const context = await browser.newContext({
        deviceScaleFactor: 1,
        locale: "en-US",
        timezoneId: "UTC",
        reducedMotion: "reduce",
      });
      const page = await context.newPage();
      await page.clock.setFixedTime(FROZEN_NOW);
      for (let job = queue.shift(); job; job = queue.shift()) {
        await page.setViewportSize(job.viewport);
        await openStory(page, baseUrl, job.id);
        if (await page.evaluate(() => document.body.classList.contains("sb-main-fullscreen")))
          fullPageIds.add(job.id);
        const path = join(CURRENT, snapshotName(job));
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, await settledScreenshot(page));
      }
      await context.close();
    }),
  );
  return [...fullPageIds];
}

async function snapshot(baseUrl: string, ids: string[]) {
  // Partial raster reuses the tiles of the previous story, so the same story came out a level or two
  // different from one run to the next (about 20 of 882 snapshots, measured 2026-12-09).
  const browser = await chromium.launch({ args: ["--disable-partial-raster"] });
  const everyStory = jobsFor(ids, EVERY_STORY);
  const fullPage = jobsFor(await capture(browser, baseUrl, everyStory), FULL_PAGE_STORY);
  await capture(browser, baseUrl, fullPage);
  await browser.close();
  return [...everyStory, ...fullPage].map(snapshotName);
}

function compareSnapshot(name: string): string | null {
  const before = join(BASELINE, name);
  if (!existsSync(before)) return `NEW      ${name}`;
  const baselineBytes = readFileSync(before);
  const currentBytes = readFileSync(join(CURRENT, name));
  if (baselineBytes.equals(currentBytes)) return null;
  const baseline = PNG.sync.read(baselineBytes);
  const current = PNG.sync.read(currentBytes);
  if (baseline.width !== current.width || baseline.height !== current.height)
    return `RESIZED  ${name}  ${baseline.width}×${baseline.height} → ${current.width}×${current.height}`;
  const diff = new PNG({ width: baseline.width, height: baseline.height });
  const pixels = pixelmatch(
    baseline.data,
    current.data,
    diff.data,
    baseline.width,
    baseline.height,
    { threshold: 0, includeAA: true },
  );
  if (pixels === 0) return null;
  mkdirSync(join(DIFF, dirname(name)), { recursive: true });
  writeFileSync(join(DIFF, name), PNG.sync.write(diff));
  return `CHANGED  ${name}  (${pixels} px)`;
}

const baselineNames = () =>
  (readdirSync(BASELINE, { recursive: true }) as string[]).filter((name) => name.endsWith(".png"));

function compare(names: string[], everyStoryRan: boolean) {
  rmSync(DIFF, { recursive: true, force: true });
  const snapshotted = new Set(names);
  const removed = everyStoryRan
    ? baselineNames()
        .filter((name) => !snapshotted.has(name))
        .map((name) => `REMOVED  ${name}`)
    : [];
  const differences = [...names.flatMap((name) => compareSnapshot(name) ?? []), ...removed];
  for (const line of differences) console.log(line);
  console.log(
    differences.length === 0
      ? `No visual change in ${names.length} snapshots.`
      : `${differences.length} of ${names.length} snapshots differ. Diff images: .visual/diff. If they are intended: bun run visual:approve`,
  );
  return differences.length;
}

async function check() {
  const filter = argument("--filter");
  const { baseUrl, stop } = storybook();
  // A filtered run refreshes its own snapshots and keeps the rest, so an approve still sees them all.
  if (!filter) rmSync(CURRENT, { recursive: true, force: true });
  const names = await snapshot(baseUrl, await storyIds(baseUrl, { withoutTag: SKIP_TAG }));
  stop();
  if (!existsSync(BASELINE)) {
    console.log(
      `No baseline yet: ${names.length} snapshots taken. Run \`bun run visual:approve\` to accept them.`,
    );
    return 0;
  }
  return compare(names, !filter);
}

if (process.argv.includes("--approve")) {
  approve();
} else {
  process.exit((await check()) === 0 ? 0 : 1);
}
