"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { Button } from "./button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./dialog";
import { Field } from "./field";
import { Input } from "./input";
import { Label } from "./label";

const TONE = {
  default: { button: "default", confirmLabel: "Confirm", pendingLabel: "Working…" },
  destructive: { button: "destructive", confirmLabel: "Delete", pendingLabel: "Deleting…" },
} as const;

interface ActionDialogBaseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  onConfirm: () => void;
  /** `destructive` for an action that cannot be undone: the confirm button turns red and reads "Delete". */
  tone?: keyof typeof TONE;
  isPending?: boolean;
  cancelLabel?: string;
  confirmLabel?: string;
  pendingLabel?: string;
  /** Fields the action needs, such as a required reason, between the description and the buttons. */
  children?: ReactNode;
  confirmDisabled?: boolean;
}

export type ActionDialogProps =
  | (ActionDialogBaseProps & {
      variant?: "simple";
      resourceName?: never;
    })
  | (ActionDialogBaseProps & {
      variant: "typed";
      resourceName: string;
    });

/**
 * One question and its answer: a title, what will happen, Cancel and the action. The confirm button does not close the dialog: the caller closes it through `onOpenChange`
 * once the action succeeds, so a pending or failed action keeps it open.
 */
export function ActionDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  tone = "default",
  isPending = false,
  cancelLabel = "Cancel",
  confirmLabel = TONE[tone].confirmLabel,
  pendingLabel = TONE[tone].pendingLabel,
  children,
  confirmDisabled = false,
  variant = "simple",
  resourceName,
}: ActionDialogProps) {
  const typedInputId = useId();
  const [typed, setTyped] = useState("");
  const requiredPhrase = variant === "typed" ? `DELETE ${resourceName}` : "";
  const canConfirm =
    !isPending && !confirmDisabled && (variant === "simple" || typed === requiredPhrase);

  function handleOpenChange(next: boolean) {
    if (!next && isPending) return;
    if (!next) setTyped("");
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        role="alertdialog"
        size="sm"
        showCloseButton={!isPending}
        dismissible={false}
        onOpenAutoFocus={(event) => {
          if (variant === "typed") return;
          // Focus the dialog panel rather than Cancel so opening a confirmation modal never paints
          // a stark focus ring around Cancel; Tab still moves straight into the buttons.
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
        {variant === "typed" ? (
          <Field>
            <Label htmlFor={typedInputId} className="text-muted-foreground">
              {/* One text run: Label is a flex row, and loose words beside the phrase would each become a column. */}
              <span>
                Type{" "}
                <span className="font-mono font-medium tracking-wide text-foreground">
                  {requiredPhrase}
                </span>{" "}
                to confirm
              </span>
            </Label>
            <Input
              id={typedInputId}
              autoCapitalize="off"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="text-foreground"
              onPointerDown={(e) => e.stopPropagation()}
            />
          </Field>
        ) : null}
        <DialogFooter className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <DialogClose asChild>
            <Button variant="secondary" disabled={isPending} className="w-full">
              {cancelLabel}
            </Button>
          </DialogClose>
          <Button
            variant={TONE[tone].button}
            loading={isPending}
            disabled={!canConfirm}
            onClick={onConfirm}
            className="w-full"
          >
            {isPending ? pendingLabel : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
