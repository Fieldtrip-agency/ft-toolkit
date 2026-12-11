"use client";

import { type ComponentProps, useEffect, useState } from "react";
import { cn } from "../lib/utils";

const ROWS_SHOWN = 3;
// A row holds two lines in a narrow log and one from 28rem up, so the line at work is read whole on
// a phone instead of losing its quoted rule to an ellipsis.
const ROW_HEIGHT = "[--activity-row:3rem] @md/activity-log:[--activity-row:2rem]";
const ROW_CLASS_NAME =
  "flex h-(--activity-row) items-center justify-center px-4 @md/activity-log:px-6";
const LINE_CLASS_NAME = "line-clamp-2 text-pretty @md/activity-log:line-clamp-1";

type ActivityLogProps = Omit<ComponentProps<"div">, "children"> & {
  /** What the job is doing, in the app's words ("Looking for the disclaimer “…”"). From three
   * lines on they take turns in the middle row; fewer stand still there. */
  lines: readonly string[];
  /** How long each line holds the middle row, in milliseconds. */
  interval?: number;
};

function useTick(interval: number) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timerId = window.setInterval(() => setTick((current) => current + 1), interval);
    return () => window.clearInterval(timerId);
  }, [interval]);
  return tick;
}

const lineAt = (lines: readonly string[], position: number) =>
  lines[((position % lines.length) + lines.length) % lines.length];

/** What a long job is doing now: its lines take turns in the middle row, the one at work in ink
 * between the one just done and the next. The lines are hidden from screen readers, since they
 * change every few seconds; say the job's state beside it, such as a Progress with a label. */
function ActivityLog({ lines, interval = 1800, className, ...props }: ActivityLogProps) {
  const tick = useTick(interval);
  const turns = lines.length >= ROWS_SHOWN;
  // The row above the window stays mounted until it has slid out; the next one mounts below it.
  const positions = [tick - 2, tick - 1, tick, tick + 1];

  return (
    <div
      data-slot="activity-log"
      aria-hidden
      className={cn("@container/activity-log w-full text-base", className)}
      {...props}
    >
      <div
        className={cn(
          "relative h-[calc(var(--activity-row)*3)] overflow-hidden",
          ROW_HEIGHT,
          turns && "mask-[linear-gradient(to_bottom,transparent,black_35%,black_65%,transparent)]",
        )}
      >
        {turns ? (
          <div
            className="absolute inset-x-0 top-0 transition-transform duration-(--duration-slow) ease-out-expo motion-reduce:transition-none"
            style={{ transform: `translateY(calc(var(--activity-row) * ${1 - tick}))` }}
          >
            {positions.map((position) => (
              <p
                key={position}
                className={cn(
                  ROW_CLASS_NAME,
                  "absolute inset-x-0 transition-colors duration-(--duration-slow) ease-out-expo",
                  position === tick ? "text-foreground" : "text-subtle-foreground",
                )}
                style={{ top: `calc(var(--activity-row) * ${position})` }}
              >
                <span className={LINE_CLASS_NAME}>{lineAt(lines, position)}</span>
              </p>
            ))}
          </div>
        ) : (
          <div className="flex h-full flex-col justify-center text-foreground">
            {lines.map((line) => (
              <p key={line} className={ROW_CLASS_NAME}>
                <span className={LINE_CLASS_NAME}>{line}</span>
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export { ActivityLog };
