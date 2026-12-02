"use client";

import { ExternalLink, Lock, PartyPopper, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Confetti } from "@/components/ui/confetti";
import type { WishlistEntry } from "@/server/types";

export function RevealCard({
  receiverName,
  wishlist,
}: {
  receiverName: string;
  wishlist: WishlistEntry[];
}) {
  return (
    <>
      <Confetti
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />
      <Card className="animate-in fade-in zoom-in-95 overflow-hidden border-gold/50 bg-linear-to-b from-card via-card to-gold/5 duration-500">
        <CardContent className="flex flex-col items-center gap-7 py-8 text-center sm:py-12">
          <Badge
            variant="outline"
            className="gap-1.5 border-gold/50 bg-gold/10 text-gold-foreground"
          >
            <PartyPopper className="size-3.5" />
            Tu papel
          </Badge>

          <div>
            <h2 className="font-heading text-3xl leading-tight sm:text-4xl">
              Le regalas a
            </h2>
            <p
              data-testid="receiver-name"
              className="mt-2 break-words font-heading text-5xl leading-tight tracking-tight text-primary sm:text-6xl"
            >
              {receiverName}
            </p>
          </div>

          {wishlist.length > 0 ? (
            <section className="w-full max-w-xl text-left">
              <h3 className="flex items-center gap-2 text-sm font-medium">
                <Sparkles className="size-4 text-gold-foreground" />
                Su lista de ideas
              </h3>
              <ul className="mt-3 grid gap-2">
                {wishlist.map((item) => (
                  <li key={item.id}>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-3 rounded-xl border bg-background/70 px-4 py-3 text-sm transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        <span className="break-words">{item.label}</span>
                        <ExternalLink className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                      </a>
                    ) : (
                      <div className="rounded-xl border border-dashed px-4 py-3 text-sm break-words">
                        {item.label}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              No dejó ideas todavía. Puedes preguntarle al organizador o
              improvisar con algo lindo.
            </p>
          )}

          <div className="flex w-full max-w-md flex-col items-center gap-1 rounded-2xl border border-primary/10 bg-primary/5 px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <Lock className="size-4" />
              No le cuentes a nadie
            </p>
            <p className="text-center text-xs text-muted-foreground">
              Este papel es solo para ti. Guárdalo bien.
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
