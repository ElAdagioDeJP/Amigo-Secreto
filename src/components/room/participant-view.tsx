import { CalendarClock, Coins, Hourglass, Lock } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { RevealCountdown } from "@/components/room/reveal-countdown";
import { RevealCard } from "@/components/room/reveal-card";
import { RoomStatusBadge } from "@/components/room/room-status-badge";
import { WishlistEditor } from "@/components/room/wishlist-editor";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { ParticipantSession, RoomHeader } from "@/server/types";

export function ParticipantView({ session }: { session: ParticipantSession }) {
  const { participant, room, view, myWishlist } = session;

  return (
    <PageShell
      className="max-w-3xl"
      right={
        <Badge variant="secondary" className="max-w-44 truncate">
          {participant.displayName}
          {participant.isOrganizer ? " · organizador" : ""}
        </Badge>
      }
    >
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {participant.isOrganizer ? "Organizas esta sala" : "Tu sala"}
            </p>
            <h1 className="text-balance font-heading text-4xl leading-tight sm:text-5xl">
              {room.name}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Hola, {participant.displayName}. Este es tu rincón secreto.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <RoomStatusBadge status={room.status} />
            <Badge
              variant="outline"
              className="gap-1.5 border-gold/40 bg-gold/10 text-gold-foreground"
            >
              <Coins className="size-3" />
              Mínimo {formatMoney(room.minAmountCents, room.currency)}
            </Badge>
          </div>
        </header>

        {view.kind === "waiting" && <WaitingCard room={room} />}
        {view.kind === "scheduled" && (
          <ScheduledCard revealAt={view.revealAt} />
        )}
        {view.kind === "revealed" && (
          <RevealCard
            receiverName={view.receiverName}
            wishlist={view.wishlist}
          />
        )}

        {view.kind !== "revealed" && (
          <WishlistEditor initialItems={myWishlist} />
        )}

        <p className="flex items-center justify-center gap-2 pb-4 text-center text-xs text-muted-foreground">
          <Lock className="size-3.5" />
          Tu link es personal. Nadie más abre tu papel.
        </p>
      </div>
    </PageShell>
  );
}

function WaitingCard({ room }: { room: RoomHeader }) {
  return (
    <Card className="border-dashed bg-card/80">
      <CardContent className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <Hourglass className="size-5" />
        </span>
        <div>
          <h2 className="font-heading text-2xl">Todavía no hay papel</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {room.status === "open"
              ? "La lista sigue abierta. Cuando el organizador la cierre y haga el sorteo, aquí vas a ver a quién le regalas."
              : "La lista ya cerró. En cuanto el organizador haga el sorteo, aquí vas a ver a quién le regalas."}
          </p>
          {room.revealMode === "scheduled" && room.revealAt ? (
            <RevealCountdown revealAt={room.revealAt} />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

function ScheduledCard({ revealAt }: { revealAt: Date }) {
  return (
    <Card className="border-gold/40 bg-gold/5">
      <CardContent className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gold/20 text-gold-foreground">
          <CalendarClock className="size-5" />
        </span>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            El sobre se abre
          </p>
          <p className="mt-1 font-heading text-2xl leading-tight">
            {formatDateTime(revealAt)}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            El sorteo ya se hizo. Tu papel está guardado y sellado hasta esa
            fecha.
          </p>
          <RevealCountdown revealAt={revealAt} />
        </div>
      </CardContent>
    </Card>
  );
}
