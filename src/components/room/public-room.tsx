import { ArrowRight, Coins, KeyRound, Lock, Users } from "lucide-react";
import { LinkButton } from "@/components/link-button";
import { PageShell } from "@/components/page-shell";
import { RoomStatusBadge } from "@/components/room/room-status-badge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatMoney } from "@/lib/format";
import type { PublicParticipant, RoomHeader } from "@/server/types";

type PublicRoomProps = {
  room: RoomHeader;
  participants: PublicParticipant[];
};

export function PublicRoom({ room, participants }: PublicRoomProps) {
  return (
    <PageShell
      className="max-w-3xl"
      right={
        <Badge variant="outline" className="hidden sm:inline-flex">
          Vista pública
        </Badge>
      }
    >
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Sala de amigo secreto
            </p>
            <h1 className="text-balance font-heading text-4xl leading-tight sm:text-5xl">
              {room.name}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Esta es la vista pública de la sala. Los papeles del sorteo son
              privados.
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

        <Card>
          <CardHeader>
            <CardTitle className="font-heading text-2xl">Quiénes están</CardTitle>
            <CardDescription>
              {participants.length === 1
                ? "1 persona en la lista."
                : `${participants.length} personas en la lista.`}
            </CardDescription>
            <CardAction>
              <Badge variant="secondary" className="gap-1">
                <Users className="size-3" />
                {participants.length}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            {participants.length === 0 ? (
              <p className="py-4 text-sm text-muted-foreground">
                Todavía no hay nadie en la lista.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {participants.map((participant) => (
                  <li
                    key={participant.id}
                    className="flex items-center gap-3 py-3"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {initials(participant.displayName)}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="truncate font-medium">
                        {participant.displayName}
                      </span>
                      {participant.isOrganizer && (
                        <span className="text-xs text-muted-foreground">
                          (organizador)
                        </span>
                      )}
                      {!participant.claimed && (
                        <Badge
                          variant="outline"
                          className="border-gold/50 bg-gold/10 text-gold-foreground"
                        >
                          sin reclamar
                        </Badge>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <RoomNotice room={room} />
      </div>
    </PageShell>
  );
}

function RoomNotice({ room }: { room: RoomHeader }) {
  if (room.status === "open") {
    return (
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl leading-tight">
              ¿Falta alguien?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Comparte este link o entra con tu nombre. La lista sigue abierta.
            </p>
          </div>
          <LinkButton
            href={`/unirse?code=${room.slug}`}
            size="lg"
            className="shrink-0"
          >
            Unirme a la sala
            <ArrowRight className="size-4" />
          </LinkButton>
        </CardContent>
      </Card>
    );
  }

  if (room.status === "closed") {
    return (
      <Card className="border-gold/40 bg-gold/5">
        <CardContent className="flex items-start gap-3 py-5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold/20 text-gold-foreground">
            <Lock className="size-4" />
          </span>
          <div>
            <h2 className="font-heading text-xl leading-tight">
              La lista está cerrada
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Ya no se pueden sumar más personas. El organizador está
              preparando el sorteo.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="flex items-start gap-3 py-5">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
          <KeyRound className="size-4" />
        </span>
        <div>
          <h2 className="font-heading text-xl leading-tight">
            El sorteo ya se hizo
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Abre tu link personal para ver a quién le regalas. Si no lo
            encuentras, pídeselo al organizador.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}
