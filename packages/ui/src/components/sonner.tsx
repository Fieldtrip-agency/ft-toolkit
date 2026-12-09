"use client";

import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { Spinner } from "./spinner";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-fieldtrip-green" />,
        info: <InfoIcon className="size-4 text-fieldtrip-cyan" />,
        warning: <TriangleAlertIcon className="size-4 text-fieldtrip-yellow" />,
        // The kit's red holds only 3:1 on ink; the brand's pink reads as the alarm there.
        error: <OctagonXIcon className="size-4 text-fieldtrip-pink" />,
        loading: <Spinner className="size-4 text-primary-foreground/70" />,
      }}
      style={
        {
          "--normal-bg": "var(--primary)",
          "--normal-text": "var(--primary-foreground)",
          "--normal-border": "transparent",
          // Half a one-line toast's height, so it is a pill and a two-line toast keeps the same corner.
          "--border-radius": "1.75rem",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "!items-center !gap-3 !px-5 !py-4 !font-sans !shadow-none",
          // Sonner pulls the icon 3px left for its own 16px padding; on ours it broke the even inset.
          icon: "!mt-0.5 !ml-0 !size-4 !self-start",
          content: "!gap-0.5",
          title: "!text-sm !leading-5 !font-medium",
          description: "!text-sm !text-primary-foreground/70",
          actionButton:
            "!h-8 !self-center !rounded-full !bg-primary-foreground !px-3.5 !text-sm !font-medium !text-primary hover:!bg-primary-foreground/90",
          cancelButton:
            "!h-8 !self-center !rounded-full !bg-primary-foreground/15 !px-3.5 !text-sm !font-medium !text-primary-foreground hover:!bg-primary-foreground/25",
          closeButton:
            "!border-transparent !bg-primary-foreground !text-primary hover:!bg-primary-foreground/90",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
