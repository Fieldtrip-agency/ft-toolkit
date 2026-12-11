"use client";

import { Brain } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Trace, TraceStep } from "./trace";

type ReasoningProps = {
  /** The model's thinking, as it streams in. */
  children: ReactNode;
  /** `running` while the model thinks: the line sweeps and the thinking shows; `done` folds it away. */
  status?: "running" | "done";
  /** How long it thought, in seconds, for "Thought for 12s". */
  duration?: number;
  /** Open once done; it opens by itself while running. */
  defaultOpen?: boolean;
  className?: string;
};

function formatDuration(seconds: number) {
  const whole = Math.max(1, Math.round(seconds));
  return whole < 60 ? `${whole}s` : `${Math.floor(whole / 60)}m ${whole % 60}s`;
}

/** What a model thought before it answered: "Thinking…" that opens on its text while it streams, then
 * "Thought for 12s", folded, once the answer starts. Opening or closing it by hand sticks. */
function Reasoning({
  children,
  status = "done",
  duration,
  defaultOpen = false,
  className,
}: ReasoningProps) {
  const running = status === "running";
  const [open, setOpen] = useState(running || defaultOpen);
  const touched = useRef(false);
  const wasRunning = useRef(running);

  useEffect(() => {
    if (!touched.current && running !== wasRunning.current) setOpen(running);
    wasRunning.current = running;
  }, [running]);

  const title = running
    ? "Thinking…"
    : duration === undefined
      ? "Thought"
      : `Thought for ${formatDuration(duration)}`;

  return (
    <Trace size="sm" data-slot="reasoning" className={className}>
      <TraceStep
        status={running ? "running" : "done"}
        icon={<Brain aria-hidden />}
        title={title}
        open={open}
        onOpenChange={(next) => {
          touched.current = true;
          setOpen(next);
        }}
      >
        <div className="whitespace-pre-wrap text-muted-foreground">{children}</div>
      </TraceStep>
    </Trace>
  );
}

export { Reasoning };
