"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

type PlainSubmitButtonProps = ComponentProps<typeof Button> & {
  pendingLabel?: string;
};

export function PlainSubmitButton({
  children,
  pendingLabel = "Guardando…",
  disabled,
  ...props
}: PlainSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending || disabled} {...props}>
      {pending ? pendingLabel : children}
    </Button>
  );
}
