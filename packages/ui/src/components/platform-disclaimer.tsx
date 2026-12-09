"use client";

import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useState } from "react";
import { DURATION_SECONDS, EASING_FUNCTION } from "../lib/easing";
import { Button } from "./button";

const DISMISS_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const ENTER_DELAY_SECONDS = 2;

function isDismissed(cookieName: string): boolean {
  return document.cookie.split("; ").includes(`${cookieName}=1`);
}

function persistDismissed(cookieName: string) {
  // biome-ignore lint/suspicious/noDocumentCookie: CookieStore API lacks Safari support
  document.cookie = `${cookieName}=1; path=/; max-age=${DISMISS_MAX_AGE_SECONDS}; SameSite=Lax`;
}

type PlatformDisclaimerProps = {
  title: string;
  description: string;
  cookieName: string;
};

function PlatformDisclaimer({ title, description, cookieName }: PlatformDisclaimerProps) {
  const [dismissed, setDismissed] = useState<boolean | null>(null);
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    setDismissed(isDismissed(cookieName));
  }, [cookieName]);

  if (dismissed !== false) return null;

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-40 sm:inset-x-auto sm:right-6 sm:bottom-6">
      <motion.div
        className="pointer-events-auto sm:max-w-lg"
        initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: DURATION_SECONDS.slow,
          delay: ENTER_DELAY_SECONDS,
          ease: EASING_FUNCTION.exponential,
        }}
      >
        <div
          role="status"
          data-slot="platform-disclaimer"
          className="flex items-center justify-between gap-6 rounded-2xl surface-solid py-4 pr-4 pl-6 shadow-floating"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-base font-medium">{title}</p>
            <p className="text-sm text-pretty opacity-70">{description}</p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="shrink-0"
            onClick={() => {
              persistDismissed(cookieName);
              setDismissed(true);
            }}
          >
            Got it
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export { PlatformDisclaimer };
