import { useReducedMotion } from "motion/react";
import { DURATION_SECONDS, EASING_FUNCTION } from "../lib/easing";

export const overlayClassName = "fixed inset-0 z-50 bg-foreground/32";

export const overlayPanelClassName = "bg-popover text-popover-foreground shadow-floating";

// One width scale for Dialog, AlertDialog and DestructiveActionDialog. 28rem is the floor: narrower,
// a sentence of copy and a two-button footer wrap into a cramped column (shadcn's dialogs are 32rem).
export const dialogWidthClassName = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
} as const;

export function useOverlayMotion() {
  const reduceMotion = useReducedMotion();
  const hiddenScale = reduceMotion ? 1 : 0.98;
  const enter = { duration: DURATION_SECONDS.base, ease: EASING_FUNCTION.exponential };
  const exit = { duration: DURATION_SECONDS.fast, ease: EASING_FUNCTION.exponential };

  return {
    overlay: {
      initial: { opacity: 0 },
      animate: { opacity: 1, transition: enter },
      exit: { opacity: 0, transition: exit },
    },
    panel: {
      initial: { opacity: 0, scale: hiddenScale },
      animate: { opacity: 1, scale: 1, transition: enter },
      exit: { opacity: 0, scale: hiddenScale, transition: exit },
    },
  };
}
