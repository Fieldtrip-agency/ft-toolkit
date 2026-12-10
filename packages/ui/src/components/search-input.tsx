"use client";

import { Search, X } from "lucide-react";
import * as React from "react";
import { IconButton } from "./icon-button";
import { Input } from "./input";
import { Spinner } from "./spinner";
import { cn } from "../lib/utils";

interface SearchInputProps extends Omit<React.ComponentProps<typeof Input>, "onChange" | "value"> {
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
  /** Below `sm`, collapses to a round search button that expands over its `PageToolbar` row on tap. */
  expandable?: boolean;
}

export function SearchInput({
  value,
  onChange,
  isLoading,
  expandable = false,
  placeholder = "Search…",
  size = "default",
  className,
  onKeyDown,
  ...props
}: SearchInputProps) {
  const [expanded, setExpanded] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const isExpandedOnPhone = expanded || value.length > 0;
  const showClear = value.length > 0 || (expandable && expanded);
  const iconClassName = cn(
    "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-subtle-foreground",
    size === "sm" ? "left-3" : "left-3.5",
  );

  const openSearch = () => {
    setExpanded(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const clearOrClose = () => {
    if (value.length > 0) {
      onChange("");
      if (expandable) setExpanded(false);
    } else if (expandable) {
      setExpanded(false);
    }
  };

  return (
    <>
      {expandable && !isExpandedOnPhone ? (
        <IconButton
          label={props["aria-label"] ?? "Search"}
          size={size === "sm" ? "icon-sm" : "icon"}
          onClick={openSearch}
          className="sm:hidden"
        >
          <Search aria-hidden />
        </IconButton>
      ) : null}
      <div
        data-slot="search-input"
        className={cn(
          "relative w-80 min-w-56 max-w-full",
          expandable &&
            (isExpandedOnPhone
              ? "max-sm:absolute max-sm:inset-x-0 max-sm:top-0 max-sm:z-20 max-sm:w-full max-sm:min-w-0 max-sm:bg-background"
              : "max-sm:hidden"),
          className,
        )}
      >
        {isLoading ? (
          <Spinner className={iconClassName} />
        ) : (
          <Search className={iconClassName} aria-hidden />
        )}
        <Input
          ref={inputRef}
          {...props}
          type="search"
          size={size}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.key !== "Escape" || !showClear) return;
            event.preventDefault();
            clearOrClose();
          }}
          placeholder={placeholder}
          className={cn(
            "pl-10 data-[size=sm]:pl-9 [&::-webkit-search-cancel-button]:appearance-none",
            showClear && "pr-10 data-[size=sm]:pr-9",
          )}
        />
        {showClear && (
          <IconButton
            label={value.length > 0 ? "Clear search" : "Close search"}
            variant="ghost"
            size="icon-xs"
            onClick={clearOrClose}
            className={cn(
              "absolute top-1/2 -translate-y-1/2 text-subtle-foreground",
              size === "sm" ? "right-0.5" : "right-1",
              value.length === 0 && "sm:hidden",
            )}
          >
            <X aria-hidden strokeWidth={3} />
          </IconButton>
        )}
      </div>
    </>
  );
}
