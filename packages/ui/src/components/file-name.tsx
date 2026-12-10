import type { ComponentProps } from "react";
import { cn } from "../lib/utils";

// A longer tail is part of the name ("cut.final-version"), not a format worth keeping in view.
const MAX_EXTENSION_LENGTH = 5;

/** Splits a file name before its extension; a dotfile (".env") or a long tail has none. */
function splitFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const extensionLength = name.length - dot - 1;
  if (dot <= 0 || extensionLength === 0 || extensionLength > MAX_EXTENSION_LENGTH)
    return { base: name, extension: "" };
  return { base: name.slice(0, dot), extension: name.slice(dot) };
}

type FileNameProps = Omit<ComponentProps<"span">, "children"> & {
  name: string;
};

/** A file's name on one line. A long name is cut before its extension so the format stays in view
 * ("Glossier - Balm Dot….mp4"); the whole name shows on hover. */
function FileName({ name, className, ...props }: FileNameProps) {
  const { base, extension } = splitFileName(name);
  return (
    <span data-slot="file-name" title={name} className={cn("flex min-w-0", className)} {...props}>
      <span className="truncate">{base}</span>
      {extension ? <span className="shrink-0">{extension}</span> : null}
    </span>
  );
}

export { FileName, splitFileName };
