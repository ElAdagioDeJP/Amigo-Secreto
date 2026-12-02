import Link from "next/link";
import type { ReactNode } from "react";
import { Gift } from "lucide-react";
import { cn } from "@/lib/utils";

type PageShellProps = {
  children: ReactNode;
  right?: ReactNode;
  className?: string;
  widthClassName?: string;
};

export function PageShell({
  children,
  right,
  className,
  widthClassName = "max-w-6xl",
}: PageShellProps) {
  return (
    <div className="grain flex min-h-screen flex-col">
      <header className="border-b bg-card/50">
        <div
          className={cn(
            "mx-auto flex w-full items-center justify-between gap-4 px-6 py-4",
            widthClassName,
          )}
        >
          <Link href="/" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
              <Gift className="size-4" />
            </span>
            <span className="font-heading text-base font-semibold">
              Amigo Secreto
            </span>
          </Link>
          {right}
        </div>
      </header>
      <main
        className={cn(
          "mx-auto w-full flex-1 px-6 py-10",
          widthClassName,
          className,
        )}
      >
        {children}
      </main>
    </div>
  );
}
