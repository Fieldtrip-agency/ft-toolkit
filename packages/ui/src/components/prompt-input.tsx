"use client";

import { ArrowUp, Square } from "lucide-react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { cn } from "../lib/utils";
import { Button } from "./button";
import { IconButton } from "./icon-button";

/** Where a person asks an agent for something: what they attached, what they typed, the tools to add
 * more, and the one button that sends it. It floats over the conversation it feeds, so it is white
 * with the floating shadow; focus inside draws the ink edge a focused field takes. */
function PromptInput({ className, ...props }: ComponentProps<"form">) {
  return (
    <form
      data-slot="prompt-input"
      className={cn(
        "flex w-full min-w-0 flex-col gap-1 rounded-3xl bg-background p-2 shadow-floating transition-shadow duration-(--duration-fast) ease-out-expo",
        "has-[[data-slot=prompt-input-textarea]:focus-visible]:shadow-[inset_0_0_0_1.5px_var(--ring),var(--shadow-floating)]",
        className,
      )}
      {...props}
    />
  );
}

/** What is attached so far, as Chips: staged files, a picked brief. */
function PromptInputAttachments({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-attachments"
      className={cn("flex min-w-0 flex-wrap gap-1.5 p-1", className)}
      {...props}
    />
  );
}

/** Grows with what is typed up to about eight lines, then scrolls. Enter sends; Shift+Enter breaks
 * the line, and Enter that ends an IME composition never sends. */
function PromptInputTextarea({ className, onKeyDown, ...props }: ComponentProps<"textarea">) {
  const sendOnEnter = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };
  return (
    <textarea
      data-slot="prompt-input-textarea"
      rows={1}
      onKeyDown={sendOnEnter}
      className={cn(
        "field-sizing-content max-h-52 min-h-control-default w-full resize-none bg-transparent px-3 py-2.5 text-base text-foreground outline-none placeholder:text-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** The bottom row: tools at the start, the send button at the end. */
function PromptInputFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-footer"
      className={cn("flex min-w-0 items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

/** Icon buttons that add to the prompt: attach a file, pick from Drive, add text. */
function PromptInputTools({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="prompt-input-tools"
      className={cn("flex min-w-0 flex-wrap items-center gap-1", className)}
      {...props}
    />
  );
}

type PromptInputSubmitProps = Omit<ComponentProps<typeof Button>, "type" | "children"> & {
  /** `running` turns the button into Stop while the agent works. */
  status?: "ready" | "running";
  onStop?: () => void;
  /** A label for a send that names its job ("Analyse"); without it the button is a round arrow. */
  children?: ReactNode;
};

/** The one ink button: sends, or stops what is running. */
function PromptInputSubmit({
  status = "ready",
  onStop,
  children,
  className,
  disabled,
  ...props
}: PromptInputSubmitProps) {
  if (status === "running") {
    return (
      <IconButton label="Stop" variant="default" onClick={onStop} className={className}>
        <Square className="fill-current" />
      </IconButton>
    );
  }
  if (children == null) {
    return (
      <IconButton
        label="Send"
        type="submit"
        variant="default"
        disabled={disabled}
        className={className}
      >
        <ArrowUp />
      </IconButton>
    );
  }
  return (
    <Button type="submit" disabled={disabled} className={className} {...props}>
      {children}
    </Button>
  );
}

export {
  PromptInput,
  PromptInputAttachments,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
};
