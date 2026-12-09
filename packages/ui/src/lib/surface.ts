/** A tile's fill: cream on the page, white inside a cream container (a Card, a CardGroup or a
 * CollapsibleSection), where a cream one would vanish. */
export const tileSurfaceClassName =
  "surface-muted in-data-[slot=card]:surface-card in-data-[slot=card-group]:surface-card in-data-[slot=collapsible-section]:surface-card";

/** The quiet tile a few facts sit on. Framed and tiled DescriptionLists use it; give it padding for a
 * tile of figures, such as I&R's pay tiles. */
export const panelClassName = `rounded-lg ${tileSurfaceClassName}`;
