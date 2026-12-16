const CYCLE_MS = 1100;
const one = (q, root = document) => root.querySelector(q);
const all = (q, root = document) => Array.from(root.querySelectorAll(q));
const home = one("#home"),
  catalogue = one("#catalogue"),
  menu = one("#menu"),
  nav = one("#nav"),
  header = one(".mast");
const links = all("#nav a");
const sections = links.map((link) => one(link.hash));
const ribbon = one(".ribbon"),
  poster = one("#poster");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const palette = all(".ribbon>i");
let colourIndex = palette.findIndex((s) => s.dataset.name === "Yellow");
let colourCycle,
  colourVisible = false;
function paint() {
  const choice = palette[colourIndex];
  const tone = choice.style;
  const art = (colourIndex + palette.length - 5) % palette.length;
  const companion = one("#tint-poster");
  for (const frame of [poster, companion]) {
    Array.from(frame.children).forEach((picture, i) => {
      picture.classList.toggle("front", i === art % frame.children.length);
    });
  }
  companion.style.backgroundColor = tone.getPropertyValue("--light");
  const base = tone.getPropertyValue("--base");
  poster.style.backgroundColor = base;
  poster.style.color = tone.getPropertyValue("--on");
  one("#base-dot").style.backgroundColor = base;
  one("#tint-dot").style.backgroundColor = tone.getPropertyValue("--light");
  one("#colour-name").textContent = choice.dataset.name;
}
function cycleColours() {
  clearInterval(colourCycle);
  if (!colourVisible || document.hidden || reduced.matches) return;
  colourCycle = setInterval(() => {
    colourIndex = (colourIndex + 1) % palette.length;
    paint();
  }, 2 * CYCLE_MS);
}
paint();
const colourView = new IntersectionObserver(([entry]) => {
  colourVisible = entry.isIntersecting;
  cycleColours();
});
colourView.observe(one(".colour-body"));
document.addEventListener("visibilitychange", cycleColours);
reduced.addEventListener("change", cycleColours);
ribbon.classList.add("prepared");
const signal = new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting)) {
    ribbon.classList.add("ready");
    signal.disconnect();
  }
});
signal.observe(ribbon);
function alignNav(slide = false) {
  const active = one("[aria-current]", nav);
  nav.classList.toggle("moving", slide);
  if (!active || !nav.offsetWidth) return;
  nav.style.setProperty("--nav-x", `${active.offsetLeft}px`);
  nav.style.setProperty("--nav-y", `${active.offsetTop}px`);
  nav.style.setProperty("--nav-width", `${active.offsetWidth}px`);
}
function menuOpen(open) {
  if (open === nav.classList.contains("expanded")) return;
  nav.classList.toggle("expanded", open);
  menu.setAttribute("aria-expanded", String(open));
  alignNav();
}
menu.onclick = () => menuOpen(!nav.classList.contains("expanded"));
for (const type of ["pointerdown", "focusin"])
  document.addEventListener(type, (e) => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) menuOpen(false);
  });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("expanded")) {
    menuOpen(false);
    menu.focus();
  }
});
matchMedia("(min-width:781px)").addEventListener("change", () => menuOpen(false));
const motionGrid = one(".motion-grid");
motionGrid.style.setProperty("--beat", `${CYCLE_MS}ms`);
const showOnce = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    showOnce.unobserve(entry.target);
    const subject = entry.target;
    subject.classList.remove("awaiting");
    subject.dataset.seen = "";
    if (reduced.matches) continue;
    subject.classList.add("arrive");
    const done = (e) => {
      if (e.target !== subject) return;
      subject.classList.remove("arrive");
      subject.removeEventListener("animationend", done);
      subject.removeEventListener("animationcancel", done);
    };
    subject.addEventListener("animationend", done);
    subject.addEventListener("animationcancel", done);
  }
});
let cycle, scene, carousel;
function resetScene() {
  clearInterval(cycle);
  if (!scene) return;
  scene.classList.remove("playing");
  delete scene.dataset.phase;
  delete scene.dataset.panel;
  if (carousel) {
    carousel.destroy();
    carousel = null;
  }
  scene = null;
}
function switchSample(checked, root = scene) {
  const control = one('[data-slot="switch"]', root);
  control.setAttribute("aria-checked", String(checked));
  for (const node of [control, one('[data-slot="switch-thumb"]', control)])
    node.dataset.state = checked ? "checked" : "unchecked";
}
function navSample(index) {
  const choices = all('[data-slot="nav-link"]', scene);
  const bar = one('[data-slot="nav-links-indicator"]', scene);
  const current = choices[index];
  const offset = current.offsetLeft - choices[0].offsetLeft;
  bar.style.width = `${current.offsetWidth}px`;
  bar.style.transform = `translateX(${offset}px)`;
  choices.forEach((element, i) => {
    element.dataset.active = String(i === index);
    if (i === index) element.setAttribute("aria-current", "page");
    else element.removeAttribute("aria-current");
  });
}
const activity = [
  "Reading the launch notes",
  "Checking dates and deadlines",
  "Matching tasks to team members",
  "Grouping actions by owner",
  "Preparing the project summary",
];
const activityInterval = 1800;
function advanceActivity(panel) {
  const log = one('[data-slot="activity-log"]', panel);
  const track = log.firstElementChild.firstElementChild;
  const tick = Number(track.dataset.tick || 0) + 1;
  track.dataset.tick = tick;
  const position = tick % activity.length;
  const row = track.lastElementChild.cloneNode(true);
  row.firstElementChild.textContent = activity[(position + 1) % activity.length];
  row.style.top = `calc(var(--activity-row) * ${tick + 1})`;
  track.firstElementChild.remove();
  track.append(row);
  Array.from(track.children).forEach((item, index) => {
    item.classList.toggle("text-foreground", index === 2);
    item.classList.toggle("text-subtle-foreground", index !== 2);
  });
  track.style.transform = `translateY(calc(var(--activity-row) * ${1 - tick}))`;
}
function showProgress(panel, percent) {
  const progress = one('[data-slot="progress"]', panel);
  const bar = one('[data-slot="progress-indicator"]', panel);
  one(".progress-label span", panel).textContent = `${percent}%`;
  progress.setAttribute("aria-valuenow", percent);
  progress.setAttribute("aria-valuetext", `${percent}%`);
  for (const node of [progress, bar]) {
    node.dataset.value = percent;
    node.dataset.state = percent === 100 ? "complete" : "loading";
  }
  if (percent === 0) {
    bar.style.transition = "none";
    bar.style.transform = "translateX(-100%)";
    bar.getBoundingClientRect();
    bar.style.removeProperty("transition");
  } else bar.style.transform = `translateX(${percent - 100}%)`;
}
function listPreview(panel, selector, defaultIndex) {
  const rows = all(selector, panel);
  const host = panel.closest("figure");
  const fallback = rows[defaultIndex];
  const highlight = (active) =>
    rows.forEach((row) => {
      row.toggleAttribute("data-highlighted", row === active);
    });
  const point = (e) =>
    highlight(
      rows.find((row) => {
        const box = row.getBoundingClientRect();
        return (
          e.clientX >= box.left &&
          e.clientX < box.right &&
          e.clientY >= box.top &&
          e.clientY < box.bottom
        );
      }) || fallback,
    );
  host.addEventListener("pointermove", point);
  host.addEventListener("pointerdown", point);
  host.addEventListener("pointerleave", () => highlight(fallback));
  highlight(fallback);
}
function play() {
  clearInterval(cycle);
  if (!scene) return;
  const running = !reduced.matches && !document.hidden;
  const item = scene.dataset.item;
  const run = (fn, beats = 1) => {
    if (running) cycle = setInterval(fn, beats * CYCLE_MS);
  };
  let tick = 0;
  if (scene === motionGrid) {
    const panel = one('[data-slot="sheet-content"]', scene);
    delete scene.dataset.phase;
    switchSample(true);
    panel.dataset.state = "open";
    scene.classList.toggle("playing", running);
    run(() => {
      const closed = ++tick % 2 === 1;
      scene.dataset.phase = closed ? "closed" : "open";
      switchSample(!closed);
      if (tick % 2 === 0) panel.dataset.state = tick % 4 ? "closed" : "open";
    });
  } else if (item === "sheet") {
    const sheet = one('[data-slot="sheet-content"]', scene);
    sheet.dataset.state = "open";
    run(() => (sheet.dataset.state = ++tick % 3 === 1 ? "closed" : "open"), 1.45);
  } else if (item === "switch") {
    switchSample(true);
    run(() => switchSample(++tick % 2 === 0));
  } else if (item === "navigation-links") {
    navSample(0);
    run(() => navSample([0, 1, 2, 1][++tick % 4]));
  } else if (item === "live-activity") {
    const panel = scene;
    if (running) cycle = setInterval(() => advanceActivity(panel), activityInterval);
  } else if (item === "carousel") {
    if (!carousel) {
      carousel = window.EmblaCarousel(one('[data-slot="carousel-content"]', scene), {
        align: "start",
        watchDrag: false,
        watchFocus: false,
      });
      const prev = one('[data-slot="carousel-previous"]', scene);
      const next = one('[data-slot="carousel-next"]', scene);
      function updateArrows() {
        prev.disabled = !carousel.canScrollPrev();
        next.disabled = !carousel.canScrollNext();
      }
      carousel.on("select", updateArrows);
      updateArrows();
    }
    if (!running) carousel.scrollTo(0, true);
    run(() => (carousel.canScrollNext() ? carousel.scrollNext() : carousel.scrollPrev()), 2);
  }
}
const watch = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (entry.isIntersecting && entry.target.isConnected && entry.target.getClientRects().length) {
      resetScene();
      scene = entry.target;
      play();
    } else if (entry.target === scene) resetScene();
  }
});
const progressWatch = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    entry.target.classList.toggle("visible", entry.isIntersecting);
    playProgress();
  }
});
let uploadTimer;
function playProgress() {
  clearInterval(uploadTimer);
  const panel = one('.group-list [data-item="progress"]');
  if (!panel) return;
  let tick = 0;
  const stops = [68, 86, 100, 0, 24, 45];
  showProgress(panel, stops[0]);
  if (!reduced.matches && !document.hidden && panel.classList.contains("visible")) {
    uploadTimer = setInterval(() => showProgress(panel, stops[++tick % stops.length]), CYCLE_MS);
  }
}
document.addEventListener("visibilitychange", playProgress);
reduced.addEventListener("change", playProgress);
const studyWatch = new IntersectionObserver((entries) => {
  for (const entry of entries) entry.target.classList.toggle("visible", entry.isIntersecting);
});
const studySize = new ResizeObserver((entries) => {
  for (const { target, contentRect: box } of entries) {
    one('[data-slot="switch"]', target).style.transform =
      `scale(${Math.min(3.8, (box.width * 0.52) / 48, (box.height * 0.46) / 28)})`;
  }
});
function filmScenes(panel) {
  const track = one("[data-slot=timeline-markers]", panel);
  const thumb = one("[data-slot=timeline-thumb]", track);
  const input = one("input", track);
  const marks = all("button", track);
  const shots = one(".reel-shots", panel);
  const tones = ["bg-info", "bg-success", "bg-warning"];
  return (tick) => {
    const index = [1, 2, 1, 0][tick % 4];
    const selected = marks[index];
    const time = selected.getAttribute("aria-label").split(" ")[0];
    shots.style.setProperty("--scene", index);
    marks.forEach((mark, i) => {
      const on = mark === selected;
      mark.setAttribute("aria-pressed", on);
      mark.firstElementChild.classList.toggle(tones[i], !on);
      mark.firstElementChild.classList.toggle("bg-primary", on);
      mark.firstElementChild.classList.toggle("scale-125", on);
    });
    thumb.style.left = selected.style.left;
    input.previousElementSibling.firstElementChild.style.width = selected.style.left;
    input.value = 15 + index * 30;
    input.setAttribute("aria-valuetext", `${time} of 1:30`);
    track.lastElementChild.firstElementChild.textContent = time;
  };
}
function filmUpload(panel) {
  const row = one("[data-status=uploading]", panel);
  const done = one("[data-status=uploaded]", panel).firstElementChild.cloneNode(true);
  const ring = row.firstElementChild;
  const fill = one("[stroke-dasharray]", ring);
  const status = one("[data-slot=upload-status]", row);
  const stages = [68, 89, 100, 100, 7, 24, 46];
  return (tick) => {
    const value = stages[tick % stages.length];
    const complete = value === 100;
    const mark = complete ? done : ring;
    if (mark !== row.firstElementChild) row.firstElementChild.replaceWith(mark);
    status.textContent = complete ? "Uploaded" : `${value}%`;
    row.dataset.status = complete ? "uploaded" : "uploading";
    ring.setAttribute("aria-valuenow", value);
    fill.style.strokeDashoffset = Number(fill.getAttribute("stroke-dasharray")) * (1 - value / 100);
  };
}
const reels = new Map();
function runReel(demo) {
  clearInterval(demo.timer);
  demo.tick = 0;
  demo.set(0);
  if (demo.visible && !document.hidden && !reduced.matches)
    demo.timer = setInterval(() => demo.set(++demo.tick), demo.period);
}
const reelObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const demo = reels.get(entry.target);
    if (!demo) continue;
    demo.visible = entry.isIntersecting;
    runReel(demo);
  }
});
function watchReels() {
  reelObserver.disconnect();
  for (const demo of reels.values()) clearInterval(demo.timer);
  reels.clear();
  for (const [selector, setup, period] of [
    [".film-review", filmScenes, 2 * CYCLE_MS],
    [".film-queue", filmUpload, CYCLE_MS],
  ]) {
    const panel = one(selector, catalogue);
    if (!panel) continue;
    reels.set(panel, { set: setup(panel), period });
    reelObserver.observe(panel);
  }
}
function refreshReels() {
  for (const demo of reels.values()) runReel(demo);
}
document.addEventListener("visibilitychange", refreshReels);
reduced.addEventListener("change", refreshReels);
function motion() {
  watchReels();
  resetScene();
  watch.disconnect();
  clearInterval(uploadTimer);
  progressWatch.disconnect();
  const upload = one('.group-list [data-item="progress"]', catalogue);
  if (upload) progressWatch.observe(upload);
  showOnce.disconnect();
  studyWatch.disconnect();
  studySize.disconnect();
  if (home.hidden) {
    const animated = one(
      '.group-list .preview:is([data-item="switch"],[data-item="navigation-links"],[data-item="carousel"],[data-item="sheet"],[data-item="live-activity"])',
      catalogue,
    );
    if (animated) watch.observe(animated);
  } else {
    studySize.observe(one(".motion-switch", motionGrid));
    for (const n of all(".motion-example,.pace-board", home)) studyWatch.observe(n);
    watch.observe(motionGrid);
  }
  const subjects = home.hidden
    ? all(".directory-head,.tile", catalogue)
    : all(".hero .cover,.gallery figure,.face-row,#highlights .tile", home);
  for (const subject of subjects) {
    if (subject.hasAttribute("data-seen")) continue;
    subject.classList.add("awaiting");
    showOnce.observe(subject);
  }
}

document.addEventListener("visibilitychange", play);
reduced.addEventListener("change", play);

const groups = all("template[data-group]").map((template) => ({
  id: template.dataset.group,
  name: template.dataset.title,
  template,
}));
const cover = (g) => `#kit/${g.id}`;
function tile(group, index) {
  const article = one("#highlight").content.firstElementChild.cloneNode(true);
  const preview = one(".preview", group.template.content).cloneNode(true);
  preview.removeAttribute("role");
  preview.removeAttribute("aria-label");
  preview.setAttribute("aria-hidden", "true");
  preview.inert = true;
  if (group.id === "media") {
    const art = document.createElement("div");
    art.className = "cover-art picture-rocks";
    preview.replaceChildren(art);
  }
  article.prepend(preview);
  article.style.setProperty("--span", group.template.dataset.span);
  article.style.setProperty("--sequence", index % 3);
  one("a", article).href = cover(group);
  one("a span", article).textContent = group.name;
  return article;
}
one("#highlights").replaceChildren(...groups.map(tile));
function page(group) {
  const name = group.name;
  catalogue.replaceChildren(one("#category").content.cloneNode(true));
  one("h1", catalogue).textContent = name;
  one(".group-list", catalogue).append(group.template.content.cloneNode(true));
  const demo = one('[data-item="menu"]', catalogue);
  if (demo) listPreview(demo, '[data-slot="dropdown-menu-item"]', 1);
  const popover = one('[data-item="popover"]', catalogue);
  if (popover) listPreview(popover, '[data-slot="button"]', 2);
  document.title = `${name} · Fieldtrip Design System`;
}
function sampleWidth(item, room, design) {
  switch (item) {
    case "dialog":
      return Math.min(design, Math.max(260, Math.round(room * 0.76)));
    case "record-card":
      return room < 430 ? 354 : design;
    case "table":
      return room < 485 ? 322 : design;
    case "chain-of-thought":
      return Math.max(304, Math.min(432, room * 0.86));
    case "pagination":
      return room < 478 ? 256 : design;
    case "carousel":
      return room < 446 ? Math.min(314, Math.round(room * 0.81)) : design;
    case "file-upload":
      return room < 444 ? Math.max(264, Math.round(room * 0.84)) : design;
    case "timeline":
    case "media-frame":
      return Math.min(design, Math.max(290, room * 0.78));
    case "progress":
      return Math.min(design, Math.max(240, room * 0.78));
    case "suggestions":
      return room < 488 ? Math.min(350, Math.max(240, room * 0.81)) : design;
    case "messages":
      return Math.max(260, Math.min(design, room * 0.844));
    case "message-box":
      return room < 425 ? 320 : design;
    default:
      return design;
  }
}
function preferredZoom(n, room, width, square, basis) {
  if (square) return room / 150;
  if (n === "dialog") return (room * 0.76) / width;
  if (n === "messages") return 1.15;
  if (n === "suggestions" && room < 488) return 1;
  if (n === "tooltip" && room < 250) return 1;
  return room / (basis || 358);
}
function fit(node) {
  const content = one(".matte", node);
  const room = node.clientWidth;
  if (!content || !room) return;
  const n = node.dataset.item;
  const index = !!node.closest(".collection");
  const square = index && room < 255 && n === "status-marks";
  const width = square ? 102 : sampleWidth(n, room, Number(node.dataset.width));
  node.classList.toggle("narrow", n === "table" && room < 485);
  node.classList.toggle("square-marks", square);
  content.style.width = `${width}px`;
  const h = Math.max(1, content.offsetHeight);
  const actual = Math.max(width, content.scrollWidth);
  const height = node.clientHeight;
  let zoom;
  if (n === "sheet") {
    content.style.width = `${Math.min(365, room * 0.67)}px`;
    const inset = Math.min(26, room * 0.052);
    node.style.setProperty("--panel-gap", `${inset}px`);
    node.style.setProperty("--shell-inset", `${Math.ceil(inset + 1)}px`);
    content.style.right = `${inset}px`;
    content.style.left = "auto";
    content.style.transform = "translateY(-50%)";
    return;
  } else {
    const caption = one("a > span", node.nextElementSibling) || node.nextElementSibling;
    const reserved = caption.offsetHeight;
    const pad = Math.min(44, room * (["table", "dialog", "calendar"].includes(n) ? 0.055 : 0.078));
    const vertical = Math.min(pad, height * 0.072);
    const cap = Number(node.dataset.zoom) || 1.88;
    const limit = index ? Math.min(1.44, cap) : cap;
    const desired = preferredZoom(n, room, width, square, Number(node.dataset.basis));
    const target = desired > 1.25 ? 1.25 + (desired - 1.25) * 0.75 : desired;
    content.style.top = `${(height + reserved) / 2 - 4}px`;
    zoom = Math.min(
      limit,
      target,
      (room - pad * 2) / actual,
      (height - reserved - 2 * vertical) / h,
    );
  }
  content.style.transform = `translate(-50%, -50%) scale(${zoom})`;
}

const observer = new ResizeObserver((entries) => {
  for (const entry of entries) fit(entry.target);
});
function layout() {
  observer.disconnect();
  const art = all(home.hidden ? "#catalogue .preview" : "#highlights .preview");
  for (const node of art) {
    fit(node);
    observer.observe(node);
  }
}
let frame = 0,
  current = -1;
function update() {
  const top = Math.max(header.offsetHeight + 58, innerHeight * 0.23);
  let which = -1;
  sections.forEach((node, i) => {
    if (node.getBoundingClientRect().top <= top) which = i;
  });
  if (home.hidden || innerHeight + scrollY >= document.documentElement.scrollHeight - 5)
    which = links.length - 1;
  if (current !== which) {
    links.forEach((link, i) => {
      if (which === i) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    alignNav(current >= 0 && which >= 0);
    current = which;
  }
  frame = 0;
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", () => {
  alignNav();
  schedule();
});
let drawn = "";
history.scrollRestoration = "manual";
const legacy = {
  buttons: "actions",
  "icon-buttons": "actions",
  "row-actions": "actions",
  "keyboard-shortcut": "actions",
  search: "inputs",
  "toggle-pills": "inputs",
  switch: "inputs",
  calendar: "inputs",
  stat: "data",
  "data-table": "data",
  "record-card": "data",
  "area-chart": "data",
  "status-mark": "feedback",
  spinner: "feedback",
  badges: "feedback",
  progress: "feedback",
  "live-activity": "feedback",
  "media-frame": "media",
  "timeline-markers": "media",
  dropzone: "media",
  carousel: "media",
  "navigation-links": "navigation",
  "app-navigation": "navigation",
  "folder-navigation": "navigation",
  pagination: "navigation",
  avatar: "people",
  "person-identity": "people",
  "member-avatar-stack": "people",
  "status-dot": "people",
  tooltip: "overlays",
  "dialog-with-a-form": "overlays",
  "record-sheet": "overlays",
  popover: "overlays",
  "chat-box": "chat",
  messages: "chat",
  "chain-of-thought": "chat",
  suggestions: "chat",
  trace: "chat",
  "comparison-bars": "data",
  "activity-log": "feedback",
  "description-list": "data",
  sheet: "overlays",
  dialog: "overlays",
};
const oldNames = {
  "actions-and-overlays": "actions",
  "search-and-filters": "inputs",
  forms: "inputs",
  "tables-and-records": "data",
  "feedback-and-status": "feedback",
  "media-and-identity": "media",
  "layout-and-navigation": "navigation",
  "ai-and-activity": "chat",
};
function route() {
  let hash = location.hash || "#home";
  if (hash === "#motion/examples") {
    hash = "#motion";
    history.replaceState(history.state, "", hash);
  }
  const [, name, sample] = hash.split("/");
  const destination = legacy[sample] || oldNames[name] || name;
  const g = hash.startsWith("#kit/") && groups.find((group) => group.id === destination);
  if (!g && (hash === "#kit" || hash.startsWith("#kit/"))) {
    hash = "#components";
    history.replaceState(history.state, "", hash);
  }
  const inside = !!g;
  const next = g ? cover(g) : "home";
  if (inside && hash !== next) history.replaceState(history.state, "", next);
  return { hash, group: g, next };
}
function render(restore = false) {
  const { hash, group: g, next } = route();
  const inside = !!g;
  if (next !== drawn) {
    if (inside && ribbon.classList.contains("ready")) ribbon.classList.remove("prepared", "ready");
    home.hidden = inside;
    catalogue.hidden = !inside;

    if (inside) page(g);
    else {
      catalogue.replaceChildren();
      document.title = "Fieldtrip Design System";
    }
    drawn = next;
    layout();
    motion();
  }
  focusPage(hash, inside, restore);
  update();
}
function focusPage(hash, inside, restore) {
  const section = sections.find((s) => `#${s.id}` === hash);
  const target = inside ? one("h1", catalogue) : section ? one("h2", section) : one("#hero-title");
  if (restore && history.state?.returning) {
    const origin = all(".tile a, .return, #nav a").find(
      (a) => a.getAttribute("href") === history.state.returning && a.getClientRects().length,
    );
    (origin || target).focus({ preventScroll: true });
    scrollTo(0, history.state.offset);
  } else {
    target.focus({ preventScroll: true });
    if (section) section.scrollIntoView({ block: "start" });
    else scrollTo(0, 0);
  }
}
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (
    !a ||
    e.button !== 0 ||
    e.metaKey ||
    e.altKey ||
    e.shiftKey ||
    e.ctrlKey ||
    e.defaultPrevented
  )
    return;
  e.preventDefault();
  menuOpen(false);
  const dest = a.getAttribute("href");
  if (dest === "#main") {
    one("main").focus();
    scrollTo(0, 0);
    return;
  }
  if (a.matches(".return") && history.state?.fromGrid) {
    history.back();
    return;
  }
  if (dest !== location.hash) {
    history.replaceState({ ...history.state, offset: scrollY, returning: dest }, "");
    history.pushState({ fromGrid: !!a.closest("#highlights") }, "", dest);
  }
  render();
});
addEventListener("popstate", () => {
  menuOpen(false);
  render(true);
});
addEventListener("hashchange", () => {
  const key =
    location.hash === "#motion/examples" || location.hash.startsWith("#kit")
      ? location.hash
      : "home";
  if (key !== drawn) render();
});
document.fonts.ready.then(() => {
  render();
  document.fonts.ready.then(() => {
    layout();
    alignNav();
    schedule();
  });
  document.documentElement.setAttribute("data-ready", "");
});
