import { type CSSProperties, useEffect, useState } from "react";

const OVERLAY_LAYER: CSSProperties = {
  position: "fixed",
  inset: 0,
  pointerEvents: "none",
  zIndex: 2147483647,
};
const LABEL: CSSProperties = {
  background: "rgb(219 39 119)",
  color: "white",
  font: "600 10px/14px ui-sans-serif, system-ui",
  padding: "0 4px",
  borderRadius: 4,
  whiteSpace: "nowrap",
};

type GapBox = {
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
  size: number;
};

const MIN_GAP_PX = 4;
// Cells sit edge to edge by design; their padding is what Measure (M) already shows.
const SKIPPED_PARENTS = new Set(["TABLE", "THEAD", "TBODY", "TFOOT", "TR", "svg"]);
const OUT_OF_FLOW = new Set(["absolute", "fixed"]);

function flowRects(parent: Element) {
  return [...parent.children].flatMap((child) => {
    const style = getComputedStyle(child);
    const rect = child.getBoundingClientRect();
    const inFlow = !OUT_OF_FLOW.has(style.position) && style.display !== "inline";
    return inFlow && rect.width > 0 && rect.height > 0 && style.visibility !== "hidden"
      ? [rect]
      : [];
  });
}

function gapBetween(first: DOMRect, second: DOMRect, key: string): GapBox | null {
  const overlapLeft = Math.max(first.left, second.left);
  const overlapRight = Math.min(first.right, second.right);
  const overlapTop = Math.max(first.top, second.top);
  const overlapBottom = Math.min(first.bottom, second.bottom);
  const verticalGap = second.top - first.bottom;
  const horizontalGap = second.left - first.right;
  if (verticalGap >= MIN_GAP_PX && overlapRight > overlapLeft) {
    const width = overlapRight - overlapLeft;
    return {
      key,
      left: overlapLeft,
      top: first.bottom,
      width,
      height: verticalGap,
      size: verticalGap,
    };
  }
  if (horizontalGap >= MIN_GAP_PX && overlapBottom > overlapTop) {
    const height = overlapBottom - overlapTop;
    return {
      key,
      left: first.right,
      top: overlapTop,
      width: horizontalGap,
      height,
      size: horizontalGap,
    };
  }
  return null;
}

function collectGaps(root: Element): GapBox[] {
  return [root, ...root.querySelectorAll("*")]
    .filter((parent) => parent.childElementCount > 1 && !SKIPPED_PARENTS.has(parent.tagName))
    .flatMap((parent, parentIndex) => {
      const rects = flowRects(parent);
      return rects
        .slice(1)
        .map((rect, index) => gapBetween(rects[index], rect, `${parentIndex}-${index}`));
    })
    .filter((gap): gap is GapBox => gap !== null);
}

/** Draws the space between neighbouring elements with its size, which Measure cannot show: a flex or grid `gap` belongs to no element, and a margin only shows on the one element that carries it. */
export function GapsOverlay() {
  const [gaps, setGaps] = useState<GapBox[]>([]);

  useEffect(() => {
    const root = document.getElementById("storybook-root");
    if (!root) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setGaps(collectGaps(root)));
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { subtree: true, childList: true, attributes: true });
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, []);
  return (
    <div aria-hidden style={OVERLAY_LAYER}>
      {gaps.map(({ key, left, top, width, height, size }) => (
        <div
          key={key}
          style={{
            position: "fixed",
            left,
            top,
            width,
            height,
            background: "rgb(236 72 153 / 0.18)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span style={LABEL}>{Math.round(size)}</span>
        </div>
      ))}
    </div>
  );
}

const TEXT_TOKEN = /^--text-[a-z0-9]+(-[a-z0-9]+)*$/;

// Tailwind declares its tokens inside @layer and @media blocks, so the walk descends into them.
function customProperties(rules: CSSRuleList): string[] {
  return [...rules].flatMap((rule) => [
    ...(rule instanceof CSSStyleRule
      ? [...rule.style].filter((property) => property.startsWith("--"))
      : []),
    ...("cssRules" in rule ? customProperties(rule.cssRules as CSSRuleList) : []),
  ]);
}

// The text-* tokens are fluid clamps, so each is resolved at the current viewport by a probe.
// Several tokens can share a size (text-sm and text-label), so a size keeps every name.
function resolveTextTokens(): Map<string, string[]> {
  const names = new Set(
    [...document.styleSheets].flatMap((sheet) => {
      try {
        return customProperties(sheet.cssRules).filter(
          (property) => TEXT_TOKEN.test(property) && !property.includes("--", 2),
        );
      } catch {
        return [];
      }
    }),
  );
  const probe = document.createElement("span");
  document.body.append(probe);
  const sizes = new Map<string, string[]>();
  for (const name of names) {
    probe.style.fontSize = `var(${name})`;
    const size = getComputedStyle(probe).fontSize;
    sizes.set(size, [...(sizes.get(size) ?? []), name.slice(2)]);
  }
  probe.remove();
  return sizes;
}

const toComponentName = (slot: string) =>
  slot.replace(/(^|-)([a-z])/g, (_match, _dash, letter: string) => letter.toUpperCase());

function componentChain(element: Element) {
  const slots: string[] = [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    const slot = node.getAttribute("data-slot");
    if (slot) slots.unshift(toComponentName(slot));
  }
  return slots.slice(-3).join(" › ");
}

type Inspection = { rect: DOMRect; component: string; type: string };

function inspect(element: Element, tokens: Map<string, string[]>): Inspection {
  const style = getComputedStyle(element);
  const token = tokens.get(style.fontSize)?.join(" | ");
  const lineHeight =
    style.lineHeight === "normal"
      ? "normal"
      : `${Math.round(Number.parseFloat(style.lineHeight))}px`;
  return {
    rect: element.getBoundingClientRect(),
    component: componentChain(element) || element.tagName.toLowerCase(),
    type: `${Math.round(Number.parseFloat(style.fontSize))}px / ${lineHeight} · ${style.fontWeight}${token ? ` · ${token}` : ""}`,
  };
}

/** On hover: the component the element belongs to (its data-slot chain), and its font size, line height, weight and matching text token. */
export function InspectOverlay() {
  const [inspection, setInspection] = useState<Inspection | null>(null);

  useEffect(() => {
    const tokens = resolveTextTokens();
    const onMove = (event: PointerEvent) => {
      const target = event.target;
      setInspection(
        target instanceof Element && target.closest("#storybook-root")
          ? inspect(target, tokens)
          : null,
      );
    };
    document.addEventListener("pointermove", onMove);
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  if (!inspection) return null;
  const { rect, component, type } = inspection;
  const labelTop = rect.top > 40 ? rect.top - 36 : rect.bottom + 4;
  return (
    <div aria-hidden style={OVERLAY_LAYER}>
      <div
        style={{
          position: "fixed",
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          outline: "1px solid rgb(219 39 119)",
        }}
      />
      <div
        style={{
          position: "fixed",
          left: rect.left,
          top: labelTop,
          display: "grid",
          gap: 2,
          justifyItems: "start",
        }}
      >
        <span style={LABEL}>{component}</span>
        <span style={{ ...LABEL, background: "rgb(30 30 30)" }}>{type}</span>
      </div>
    </div>
  );
}
