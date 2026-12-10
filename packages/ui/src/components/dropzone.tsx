"use client";

import { Check, CircleAlert, FileText, ImageIcon, Plus, RotateCw, Upload, Video, X } from "lucide-react";
import { Progress as ProgressPrimitive } from "radix-ui";
import { type ChangeEvent, type DragEvent, type ReactNode, useId, useRef, useState } from "react";
import { toneColorClassName } from "../internal/tone-styles";
import { tileSurfaceClassName } from "../lib/surface";
import { cn } from "../lib/utils";
import { FileName, splitFileName } from "./file-name";
import { IconButton } from "./icon-button";

const UNITS = ["B", "KB", "MB", "GB"] as const;

/** "2.4 MB" from a byte count. */
export function formatFileSize(bytes: number): string {
  const exponent = Math.min(UNITS.length - 1, Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)));
  const size = bytes / 1024 ** exponent;
  return `${exponent === 0 ? size : size.toFixed(1).replace(/\.0$/, "")} ${UNITS[exponent]}`;
}

/** Whether a file matches an `accept` string: extensions (".pdf"), exact types ("image/png") or wildcards ("image/*"). */
export function fileMatchesAccept(file: Pick<File, "name" | "type">, accept?: string): boolean {
  if (!accept) return true;
  const fileName = file.name.toLowerCase();
  const fileType = file.type.toLowerCase();
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) =>
      token.startsWith(".")
        ? fileName.endsWith(token)
        : token.endsWith("/*")
          ? fileType.startsWith(token.slice(0, -1))
          : fileType === token,
    );
}

const DROPZONE_VARIANT = {
  default: {
    zone: "rounded-2xl px-6 py-8",
    mark: "mb-2 size-12 bg-primary text-primary-foreground [&_svg]:size-5",
    title: "text-heading",
    Icon: Upload,
  },
  slot: {
    zone: "rounded-lg p-3",
    mark: "mb-1 size-10 bg-card text-foreground group-hover/dropzone:bg-primary group-hover/dropzone:text-primary-foreground group-has-[input:focus-visible]/dropzone:bg-primary group-has-[input:focus-visible]/dropzone:text-primary-foreground [&_svg]:size-4.5",
    title: "text-sm font-medium",
    Icon: Plus,
  },
} as const;

type DropzoneProps = {
  /** Called with the files that pass `accept` and `maxSize`, and those that don't, so the app can say why. */
  onFiles: (accepted: File[], rejected: File[]) => void;
  accept?: string;
  multiple?: boolean;
  /** Largest file in bytes. */
  maxSize?: number;
  disabled?: boolean;
  title?: ReactNode;
  /** The rules, such as "PDF or PNG, up to 10 MB". */
  description?: ReactNode;
  /** Turns the frame red and replaces the description, announced to screen readers. */
  error?: ReactNode;
  /** `slot` is the next free place in a grid of what was picked, once there is something: a plus and
   * a short title, without the rules. Its cell sizes it, so give it the tiles' aspect (`aspect-9/16`). */
  variant?: keyof typeof DROPZONE_VARIANT;
  name?: string;
  id?: string;
  className?: string;
};

/** A drop area around a native file input: click or Enter/Space to browse, or drop files on it. Show what was picked as DropzoneFile rows under it. */
function Dropzone({
  onFiles,
  accept,
  multiple = false,
  maxSize,
  disabled = false,
  title = "Drop files here",
  description,
  error,
  variant = "default",
  name,
  id,
  className,
}: DropzoneProps) {
  const { Icon, ...variantClassName } = DROPZONE_VARIANT[variant];
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  // dragenter and dragleave fire for every child crossed, so count them instead of toggling.
  const dragDepth = useRef(0);
  const [dragging, setDragging] = useState(false);

  const submit = (fileList: FileList | null) => {
    const allFiles = Array.from(fileList ?? []);
    if (allFiles.length === 0) return;
    const [files, extraFiles] = multiple ? [allFiles, []] : [allFiles.slice(0, 1), allFiles.slice(1)];
    const isAccepted = (file: File) =>
      fileMatchesAccept(file, accept) && (maxSize === undefined || file.size <= maxSize);
    onFiles(files.filter(isAccepted), [...files.filter((file) => !isAccepted(file)), ...extraFiles]);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    submit(event.target.files);
    event.target.value = "";
  };

  const handleDragEnter = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (disabled) return;
    dragDepth.current += 1;
    setDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (!disabled) submit(event.dataTransfer.files);
  };

  const message = error ?? description;

  return (
    <label
      htmlFor={inputId}
      data-slot="dropzone"
      data-dragging={dragging || undefined}
      data-invalid={error ? true : undefined}
      data-disabled={disabled || undefined}
      onDragEnter={handleDragEnter}
      onDragOver={(event) => {
        event.preventDefault();
        if (disabled) event.dataTransfer.dropEffect = "none";
      }}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "group/dropzone flex w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-1.5 bg-control text-center",
        variantClassName.zone,
        "transition-[box-shadow,background-color] duration-(--duration-fast) ease-out-expo",
        "hover:control-edge",
        "has-[input:focus-visible]:focus-ring",
        "data-dragging:bg-primary",
        "data-invalid:field-invalid",
        "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:shadow-none",
        className,
      )}
    >
      <input
        id={inputId}
        name={name}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        onChange={handleChange}
        className="sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full",
          variantClassName.mark,
          "transition-[color,background-color] duration-(--duration-base) ease-out-expo group-data-dragging/dropzone:bg-card group-data-dragging/dropzone:text-foreground",
        )}
      >
        <Icon />
      </span>
      <span
        className={cn(
          "text-foreground group-data-dragging/dropzone:text-primary-foreground",
          variantClassName.title,
        )}
      >
        {dragging ? "Drop to upload" : title}
      </span>
      {message ? (
        <span
          id={messageId}
          role={error ? "alert" : undefined}
          className={cn(
            "text-sm",
            error
              ? "text-destructive-foreground"
              : "text-muted-foreground group-data-dragging/dropzone:text-primary-foreground/75",
          )}
        >
          {message}
        </span>
      ) : null}
    </label>
  );
}

const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".webm", ".m4v", ".avi"]);
const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".avif"]);

function FileKindIcon({ name, className }: { name: string; className?: string }) {
  const extension = splitFileName(name).extension.toLowerCase();
  if (VIDEO_EXTENSIONS.has(extension)) return <Video className={className} />;
  if (IMAGE_EXTENSIONS.has(extension)) return <ImageIcon className={className} />;
  return <FileText className={className} />;
}

type DropzoneFileStatus = "waiting" | "uploading" | "uploaded" | "failed";

type DropzoneFileProps = {
  name: string;
  /** Bytes. */
  size: number;
  /** Where its upload stands. Leave it out for a file that is only picked, such as one a form
   * uploads on save: the row then reports its size and nothing else. */
  status?: DropzoneFileStatus;
  /** 0 to 100 while `uploading`. */
  progress?: number;
  /** Why it `failed`, in place of "Upload failed"; offer `onRetry` with it. */
  error?: string;
  onRemove?: () => void;
  onRetry?: () => void;
  className?: string;
};

/** One file to upload, as a tile: a mark for its kind, its name with the format kept in view, its
 * size and where its upload stands, and remove or retry. The mark carries the status: a check once
 * uploaded, an alert once failed; a ring fills around it while uploading. */
function DropzoneFile({
  name,
  size,
  status,
  progress = 0,
  error,
  onRemove,
  onRetry,
  className,
}: DropzoneFileProps) {
  const statusText = {
    waiting: "Waiting",
    uploading: `Uploading ${Math.round(progress)}%`,
    uploaded: "Uploaded",
    failed: error ?? "Upload failed",
  };
  return (
    <div
      data-slot="dropzone-file"
      data-status={status}
      className={cn(
        "flex min-w-0 items-center gap-3 rounded-xl px-4 py-3.5",
        tileSurfaceClassName,
        className,
      )}
    >
        {status === "uploading" ? (
          <UploadRing name={name} progress={progress} />
        ) : (
          <span
            aria-hidden
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-md [&_svg]:size-4",
              status === "uploaded"
                ? cn(toneColorClassName.success, "bg-(--tone-light) text-success-foreground")
                : status === "failed"
                  ? "bg-destructive-light text-destructive-foreground"
                  : "bg-chip text-foreground",
            )}
          >
            {status === "uploaded" ? (
              <Check strokeWidth={2.5} />
            ) : status === "failed" ? (
              <CircleAlert />
            ) : (
              <FileKindIcon name={name} />
            )}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <FileName
            name={name}
            className={cn(
              "text-sm font-medium",
              status === "waiting" ? "text-muted-foreground" : "text-foreground",
            )}
          />
          <p
            className={cn(
              "truncate text-sm tabular-nums",
              status === "failed" ? "text-destructive-foreground" : "text-subtle-foreground",
            )}
          >
            {formatFileSize(size)}
            {status ? ` · ${statusText[status]}` : ""}
          </p>
        </div>
        {onRetry || onRemove ? (
          <div className="flex shrink-0 items-center gap-1">
            {status === "failed" && onRetry ? (
              <IconButton label="Retry upload" variant="ghost" size="icon-sm" onClick={onRetry}>
                <RotateCw />
              </IconButton>
            ) : null}
            {onRemove ? (
              <IconButton
                label={status === "uploading" ? "Cancel upload" : "Remove file"}
                variant="ghost"
                size="icon-sm"
                onClick={onRemove}
              >
                <X />
              </IconButton>
            ) : null}
          </div>
        ) : null}
    </div>
  );
}

const RING_RADIUS = 18.5;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

// A ring in the mark, not a bar under the row: a bar made the uploading row taller, so a list of
// files jumped each time one finished.
function UploadRing({ name, progress }: { name: string; progress: number }) {
  return (
    <ProgressPrimitive.Root
      value={progress}
      aria-label={`Uploading ${name}`}
      className="relative flex size-10 shrink-0 items-center justify-center text-foreground"
    >
      <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 size-full -rotate-90">
        <circle cx="20" cy="20" r={RING_RADIUS} fill="none" strokeWidth="3" className="stroke-track" />
        <circle
          cx="20"
          cy="20"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={RING_CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, progress)) / 100)}
          className="stroke-primary transition-[stroke-dashoffset] duration-(--duration-slow) ease-out-expo"
        />
      </svg>
      <FileKindIcon name={name} className="size-4" />
    </ProgressPrimitive.Root>
  );
}

export { Dropzone, DropzoneFile };
