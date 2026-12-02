"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type CopyButtonProps = {
  value: string;
  label?: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
  className?: string;
  disabled?: boolean;
};

export function CopyButton({
  value,
  label = "Copiar",
  variant = "outline",
  className,
  disabled,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copiado");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("No pudimos copiar. Selecciona el texto a mano.");
    }
  }

  return (
    <Button
      type="button"
      size="sm"
      variant={variant}
      className={className}
      onClick={handleCopy}
      disabled={disabled}
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copiado" : label}
    </Button>
  );
}
