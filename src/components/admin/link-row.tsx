"use client";

import { useSyncExternalStore } from "react";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

function getOrigin() {
  return window.location.origin;
}

function getServerOrigin() {
  return "";
}

export function useAbsoluteUrl(path: string) {
  const origin = useSyncExternalStore(subscribe, getOrigin, getServerOrigin);
  return origin ? `${origin}${path}` : path;
}

type LinkRowProps = {
  path: string;
  label?: string;
  className?: string;
};

export function LinkRow({ path, label = "Copiar", className }: LinkRowProps) {
  const url = useAbsoluteUrl(path);

  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-lg border bg-background/70 p-2 sm:flex-row sm:items-center",
        className,
      )}
    >
      <code className="min-w-0 flex-1 break-all font-mono text-xs leading-relaxed text-muted-foreground">
        {url}
      </code>
      <CopyButton
        value={url}
        label={label}
        className="shrink-0 self-start sm:self-auto"
      />
    </div>
  );
}
