import "./preview.css";
import type { Decorator, Preview } from "@storybook/react-vite";
import { Toaster } from "../src/components/sonner";
import { TooltipProvider } from "../src/components/tooltip";
import { GapsOverlay, InspectOverlay } from "./inspect-overlays";

const withAppProviders: Decorator = (Story) => (
  <TooltipProvider>
    <Story />
    <Toaster />
  </TooltipProvider>
);

// Component stories sit where apps put them: on the white panel inside the grey canvas from md, and on the
// full-bleed white page below it, as in the app's phone layout. A wider story scrolls inside the panel, as
// in the app's content area: a panel that grew with its story would also grow with every table's own
// scroller. Fullscreen stories (shells and pages) are left alone.
const withPanel: Decorator = (Story, context) =>
  context.parameters.layout === "fullscreen" ? (
    <Story />
  ) : (
    <>
      <div aria-hidden className="fixed inset-0 -z-10 bg-sidebar max-md:hidden" />
      <div className="overflow-x-auto rounded-3xl bg-background p-(--page-padding) max-md:contents">
        <Story />
      </div>
    </>
  );

const withInspectTools: Decorator = (Story, context) => (
  <>
    <Story />
    {context.globals.gaps === "on" ? <GapsOverlay /> : null}
    {context.globals.inspect === "on" ? <InspectOverlay /> : null}
  </>
);

const onOffToolbar = (title: string, icon: string) => ({
  toolbar: {
    title,
    icon,
    items: [
      { value: "off", title: `${title} off` },
      { value: "on", title: `${title} on` },
    ],
  },
});

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    gaps: {
      description: "Spacing between neighbouring elements",
      ...onOffToolbar("Gaps", "ruler"),
    },
    inspect: { description: "Component and type on hover", ...onOffToolbar("Inspect", "eye") },
  },
  initialGlobals: {
    gaps: "off",
    inspect: "off",
    viewport: { value: "desktop", isRotated: false },
  },
  parameters: {
    // Desktop first: every story opens at 1440×900; phone and tablet stay one click away in the toolbar.
    viewport: {
      options: {
        desktop: { name: "Desktop", styles: { width: "1440px", height: "900px" }, type: "desktop" },
        laptop: { name: "Laptop", styles: { width: "1280px", height: "800px" }, type: "desktop" },
        tablet: { name: "Tablet", styles: { width: "834px", height: "1112px" }, type: "tablet" },
        mobile2: { name: "Phone", styles: { width: "390px", height: "844px" }, type: "mobile" },
      },
    },
    layout: "centered",
    controls: { expanded: true },
    a11y: { test: "todo" },
    options: {
      storySort: {
        order: ["Foundations", "Atoms", "Molecules", "Organisms", "Blocks", "Explorations"],
      },
    },
  },
  decorators: [withAppProviders, withPanel, withInspectTools],
};

export default preview;
