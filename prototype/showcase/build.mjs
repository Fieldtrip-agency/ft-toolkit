import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const ui = join(root, "../../packages/ui");
const dependencies = join(ui, "node_modules");
const requireUI = createRequire(join(ui, "package.json"));
const { compile } = requireUI("tailwindcss");
const read = (path) => readFileSync(join(root, path), "utf8");
const readPackage = (path) => readFileSync(join(dependencies, path), "utf8");
const data = (mime, path) => `data:${mime};base64,${readFileSync(path, "base64")}`;
const groups = [
  "actions",
  "inputs",
  "data",
  "feedback",
  "media",
  "navigation",
  "people",
  "overlays",
  "chat",
];
const version = JSON.parse(read("../../.release-please-manifest.json"))["packages/ui"];
const examples = groups.map((group) => read(`examples/${group}.html`)).join("\n");
const motion = read("motion.html");
const page = read("index.html");
const scripts = read("showcase.js");

async function kitStyles() {
  const css = [
    readPackage("tailwindcss/index.css"),
    readPackage("tw-animate-css/dist/tw-animate.css"),
    readPackage("shadcn/dist/tailwind.css"),
    read("theme.css"),
  ].join("\n");
  const compiler = await compile(css);
  const classes = new Set([
    "bg-info",
    "bg-success",
    "bg-warning",
    "bg-primary",
    "scale-125",
    "text-foreground",
    "text-subtle-foreground",
  ]);
  const markup = [page, examples, motion]
    .join("\n")
    .replaceAll("&amp;", "&")
    .replaceAll("&gt;", ">")
    .replaceAll("&lt;", "<");
  for (const [, values] of markup.matchAll(/class="([^"]+)"/g)) {
    for (const name of values.split(/\s+/)) classes.add(name);
  }
  return compiler.build([...classes]);
}

const styles = [await kitStyles(), read("guide.css"), read("gallery.css"), read("motion-page.css")]
  .join("\n")
  .replace("{{DIPLOMAT}}", data("font/ttf", join(ui, "fonts/DiplomatST_Regular.ttf")))
  .replace(
    "{{GEIST}}",
    data(
      "font/woff2",
      join(dependencies, "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2"),
    ),
  )
  .replace(/url\("assets\/([\w-]+\.(svg|webp))"\)/g, (_, file, extension) => {
    const mime = extension === "svg" ? "image/svg+xml" : "image/webp";
    return `url("${data(mime, join(root, "assets", file))}")`;
  });
const requireCarousel = createRequire(requireUI.resolve("embla-carousel-react"));
const embla = join(dirname(requireCarousel.resolve("embla-carousel")), "../embla-carousel.umd.js");
const licenses = [
  read("embla-license.txt"),
  readPackage("lucide-react/LICENSE"),
  readPackage("@fontsource-variable/geist/LICENSE"),
].join("\n");
const script = `/*! ${licenses} */\n${readFileSync(embla, "utf8")};\n${scripts}`;
const cover = process.argv[2] ? new URL("cover.png", process.argv[2]).href : "cover.png";
const parts = {
  STYLES: `<style>${styles}</style>`,
  BEHAVIOUR: `<script>${script}</script>`,
  HASH: createHash("sha256").update(script).digest("base64"),
  EXAMPLES: examples,
  MOTION: motion,
  RELEASE: version,
  COVER: cover,
  LOGO: read("assets/wordmark.svg"),
  SYMBOLS: read("assets/illustrations.svg"),
};
const html = page.replace(/{{(\w+)}}/g, (_, key) => {
  if (!parts[key]) throw new Error(`Missing ${key}`);
  return parts[key];
});
mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/index.html"), html);
copyFileSync(join(root, "../../.github/assets/ui-cover.png"), join(root, "dist/cover.png"));
