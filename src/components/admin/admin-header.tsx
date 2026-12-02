import { CalendarClock, Gift, Link as LinkIcon, PartyPopper } from "lucide-react";
import { LinkButton } from "@/components/link-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { RoomHeader, RoomStatus } from "@/server/types";
import { LinkRow } from "./link-row";

const STATUS_LABEL: Record<RoomStatus, string> = {
  open: "Lista abierta",
  closed: "Lista cerrada",
  drawn: "Sorteo sellado",
};

const STATUS_CLASS: Record<RoomStatus, string> = {
  open: "border-primary/20 bg-primary/10 text-primary",
  closed: "border-gold/50 bg-gold/10 text-gold-foreground",
  drawn: "border-foreground/15 bg-secondary text-secondary-foreground",
};

function revealLabel(room: RoomHeader) {
  if (room.revealMode === "instant") {
    return "Revelación al instante";
  }

  return room.revealAt
    ? `Revelación ${formatDateTime(room.revealAt)}`
    : "Revelación programada";
}

export function RoomStatusBadge({ status }: { status: RoomStatus }) {
  return (
    <Badge variant="outline" className={STATUS_CLASS[status]}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}

export function AdminHeader({ room }: { room: RoomHeader }) {
  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Panel de organizador
            </p>
            <h1 className="mt-1 text-balance font-heading text-3xl leading-tight sm:text-4xl">
              {room.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <RoomStatusBadge status={room.status} />
              <Badge variant="outline" className="gap-1 bg-background">
                <Gift className="size-3" />
                Mínimo {formatMoney(room.minAmountCents, room.currency)}
              </Badge>
              <Badge variant="outline" className="gap-1 bg-background">
                {room.revealMode === "scheduled" ? (
                  <CalendarClock className="size-3" />
                ) : null}
                {revealLabel(room)}
              </Badge>
            </div>
          </div>
          <LinkButton href={`/sala/${room.slug}`} className="shrink-0 gap-2">
            <PartyPopper className="size-4" />
            Ver mi papel
          </LinkButton>
        </div>

        <div className="rounded-xl border bg-background/60 p-3">
          <div className="flex items-center gap-2">
            <LinkIcon className="size-4 text-muted-foreground" />
            <p className="text-sm font-medium">Link público de la sala</p>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {room.status === "open"
              ? "Compártelo con quien falte. Quien lo abra puede entrar a la lista mientras siga abierta."
              : "Este es el link que compartiste con el grupo para entrar a la sala."}
          </p>
          <LinkRow
            path={`/sala/${room.slug}`}
            label="Copiar link"
            className="mt-2 bg-card"
          />
        </div>
      </CardContent>
    </Card>
  );
}
