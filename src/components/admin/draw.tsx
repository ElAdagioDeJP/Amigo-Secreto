"use client";

import { useActionState, useState } from "react";
import {
  Lock,
  LockKeyhole,
  LockOpen,
  Shuffle,
  TriangleExclamationPoint,
} from "lucide-react";
import { toast } from "sonner";
import {
  closeRoomAction,
  drawRoomAction,
  reopenRoomAction,
} from "@/app/actions";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatDateTime } from "@/lib/format";
import type { AdminDashboard, RoomHeader } from "@/server/types";
import { PlainSubmitButton } from "./plain-submit-button";
import { Section } from "./section";

async function closeList(formData: FormData) {
  const state = await closeRoomAction(null, formData);

  if (state && !state.ok) {
    toast.error(state.message ?? "No pudimos cerrar la lista.");
  }
}

async function reopenList(formData: FormData) {
  const state = await reopenRoomAction(null, formData);

  if (state && !state.ok) {
    toast.error(state.message ?? "No pudimos reabrir la lista.");
  }
}

function DrawDialog({
  slug,
  unclaimed,
  disabled,
}: {
  slug: string;
  unclaimed: number;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button disabled={disabled} />}>
        <Shuffle className="size-4" />
        Sortear
      </AlertDialogTrigger>
      <AlertDialogContent>
        <DrawDialogBody slug={slug} unclaimed={unclaimed} />
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DrawDialogBody({
  slug,
  unclaimed,
}: {
  slug: string;
  unclaimed: number;
}) {
  const [state, formAction, pending] = useActionState(drawRoomAction, null);
  const [acknowledged, setAcknowledged] = useState(false);
  const needsForce = unclaimed > 0;
  const error = state && !state.ok ? state.message : undefined;
  const done = state?.ok === true;

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="slug" value={slug} />
      <input
        type="hidden"
        name="force"
        value={needsForce && acknowledged ? "1" : "0"}
      />

      <AlertDialogHeader>
        <AlertDialogTitle>
          {done ? "Sorteo hecho" : "Hacer el sorteo"}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {done
            ? "Los papeles quedaron sellados. Cada persona puede ver el suyo con su link personal."
            : "El sorteo se hace una sola vez. Después nadie desde este panel puede ver quién le tocó a quién."}
        </AlertDialogDescription>
      </AlertDialogHeader>

      {!done && needsForce ? (
        <div className="rounded-lg border border-gold/50 bg-gold/10 p-3 text-sm text-gold-foreground">
          <p className="flex items-start gap-2">
            <TriangleExclamationPoint className="mt-0.5 size-4 shrink-0" />
            <span>
              {unclaimed === 1
                ? "1 persona no ha abierto su link."
                : `${unclaimed} personas no han abierto su link.`}{" "}
              Sus papeles se generan igual, pero no los verán hasta que abran su
              link.
            </span>
          </p>
          <label className="mt-3 flex items-start gap-2 text-xs leading-relaxed">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(event) => setAcknowledged(event.target.checked)}
              className="mt-0.5 size-4 accent-primary"
            />
            Entiendo y quiero sortear de todos modos.
          </label>
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <AlertDialogFooter>
        <AlertDialogCancel>{done ? "Cerrar" : "Cancelar"}</AlertDialogCancel>
        {!done ? (
          <Button
            type="submit"
            variant={needsForce ? "destructive" : "default"}
            disabled={pending || (needsForce && !acknowledged)}
          >
            <Shuffle className="size-4" />
            {pending
              ? "Sorteando…"
              : needsForce
                ? "Sortear de todos modos"
                : "Hacer el sorteo"}
          </Button>
        ) : null}
      </AlertDialogFooter>
    </form>
  );
}

function SealedState({
  room,
  stats,
}: {
  room: RoomHeader;
  stats: AdminDashboard["stats"];
}) {
  const percent =
    stats.total > 0 ? Math.round((stats.viewed / stats.total) * 100) : 0;

  return (
    <Section
      title="Sorteo"
      description="El sorteo quedó sellado. No hay forma de repetirlo."
    >
      <div className="rounded-2xl border bg-background/60 p-4">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <LockKeyhole className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-balance font-heading text-lg leading-snug">
              Sorteo sellado
              {room.drawnAt ? ` el ${formatDateTime(room.drawnAt)}` : ""}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Nadie puede volver a sortear ni ver el mapa completo desde aquí.
              Cada persona ve su papel con su link personal.
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">Papeles abiertos</span>
            <span className="tabular-nums text-muted-foreground">
              {stats.viewed} de {stats.total}
            </span>
          </div>
          <Progress
            value={percent}
            aria-label={`${stats.viewed} de ${stats.total} personas ya vieron su papel`}
          />
        </div>

        {room.revealMode === "scheduled" && room.revealAt ? (
          <p className="mt-3 border-t pt-3 text-xs text-muted-foreground">
            La revelación está programada para {formatDateTime(room.revealAt)}.
          </p>
        ) : null}
      </div>
    </Section>
  );
}

export function DrawSection({
  room,
  stats,
}: {
  room: RoomHeader;
  stats: AdminDashboard["stats"];
}) {
  if (room.status === "drawn") {
    return <SealedState room={room} stats={stats} />;
  }

  if (room.status === "open") {
    return (
      <Section
        title="Sorteo"
        description="Cierra la lista cuando ya estén todos. Después podrás sortear."
      >
        <div className="flex flex-col gap-3 rounded-xl border bg-background/60 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-relaxed text-muted-foreground">
            La lista sigue abierta. Cerrarla detiene la entrada de personas
            nuevas.
          </p>
          <form action={closeList}>
            <input type="hidden" name="slug" value={room.slug} />
            <PlainSubmitButton pendingLabel="Cerrando…">
              <Lock className="size-4" />
              Cerrar lista
            </PlainSubmitButton>
          </form>
        </div>
      </Section>
    );
  }

  const unclaimed = stats.total - stats.claimed;
  const canDraw = stats.total >= 3;

  return (
    <Section
      title="Sorteo"
      description="La lista está cerrada. Revisa las exclusiones antes del sorteo."
    >
      <div className="space-y-3">
        <div className="rounded-xl border bg-background/60 p-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 text-sm">
              <p className="font-medium">{stats.total} personas en la lista.</p>
              <p className="text-muted-foreground">
                {unclaimed > 0
                  ? `${unclaimed} ${unclaimed === 1 ? "persona no ha" : "personas no han"} abierto su link. Aun así puedes sortear.`
                  : "Todos ya abrieron su link."}
              </p>
              {!canDraw ? (
                <p className="text-destructive">
                  Necesitas al menos 3 personas para sortear.
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <DrawDialog
                slug={room.slug}
                unclaimed={unclaimed}
                disabled={!canDraw}
              />
              <form action={reopenList}>
                <input type="hidden" name="slug" value={room.slug} />
                <PlainSubmitButton
                  variant="outline"
                  pendingLabel="Reabriendo…"
                >
                  <LockOpen className="size-4" />
                  Reabrir lista
                </PlainSubmitButton>
              </form>
            </div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          El sorteo se hace una sola vez. No hay botón para repetirlo.
        </p>
      </div>
    </Section>
  );
}
