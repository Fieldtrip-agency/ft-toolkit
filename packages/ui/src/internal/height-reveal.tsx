"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { DURATION_SECONDS, EASING_FUNCTION } from "../lib/easing";
import { cn } from "../lib/utils";

type HeightRevealProps = {
  open: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
  "data-slot"?: string;
};

/** Content that grows open from zero height and folds away again; instant under reduced motion. */
export function HeightReveal({
  open,
  id,
  className,
  children,
  "data-slot": slot,
}: HeightRevealProps) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={id}
          data-slot={slot}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : DURATION_SECONDS.slow,
            ease: EASING_FUNCTION.exponential,
          }}
          className={cn("overflow-hidden", className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
