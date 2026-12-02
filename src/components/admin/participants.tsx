"use client";

import { useActionState, useState } from "react";
import { Eye, RefreshCw, UserMinus } from "lucide-react";
import {
  removeParticipantAction,
  regenerateLinkAction,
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AdminDashboard, RoomStatus } from "@/server/types";
import { LinkRow } from "./link-row";
import { Section } from "./section";

type Participant = AdminDashboard["participants"][number];

function initials(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return letters || "?";
}

function RegenerateLinkDialog({
  slug,
  participant,
}: {
  slug: string;
  participant: Participant;
}) {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={<Button variant="outline" size="sm" />}
      >
        <RefreshCw className="size-3.5" />
        Regenerar link
      </AlertDialogTrigger>
      <AlertDialogContent>
        <RegenerateLinkBody
          slug={slug}
          participantId={participant.id}
          participantName={participant.displayName}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}

function RegenerateLinkBody({
  slug,
  participantId,
  participantName,
}: {
  slug: string;
  participantId: string;
  participantName: string;
}) {
  const [state, formAction, pending] = useActionState(
    regenerateLinkAction,
    null,
  );
  const token = state?.ok ? state.token : undefined;
  const error = state && !state.ok ? state.message : undefined;

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>
          {token ? "Link nuevo" : "Regenerar link"}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {token
            ? `Este link reemplaza al de ${participantName}. El anterior ya no funciona.`
            : `El link actual de ${participantName} dejará de funcionar en cuanto generes uno nuevo. Después tendrás que mandarle el nuevo.`}
        </AlertDialogDescription>
      </AlertDialogHeader>

      {token ? (
        <div className="space-y-2">
          <LinkRow path={`/entrar/${token}`} />
          <p className="text-xs leading-relaxed text-muted-foreground">
            Cópialo ahora. Este link no se vuelve a mostrar; si lo pierdes,
            tendrás que regenerarlo otra vez.
          </p>
        </div>
      ) : (
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="slug" value={slug} />
          <input
            type="hidden"
            name="participantId"
            value={participantId}
          />
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={pending}>
            <RefreshCw className="size-4" />
            {pending ? "Generando…" : "Sí, generar link nuevo"}
          </Button>
        </form>
      )}

      <AlertDialogFooter>
        <AlertDialogCancel>{token ? "Cerrar" : "Cancelar"}</AlertDialogCancel>
      </AlertDialogFooter>
    </>
  );
}

function RemoveParticipantDialog({
  slug,
  participant,
}: {
  slug: string;
  participant: Participant;
}) {
  const [open, setOpen] = useState(false);

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <UserMinus className="size-3.5" />
        Quitar
      </AlertDialogTrigger>
      <AlertDialogContent>
        <RemoveParticipantBody
          slug={slug}
          participantId={participant.id}
          participantName={participant.displayName}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}

function RemoveParticipantBody({
  slug,
  participantId,
  participantName,
}: {
  slug: string;
  participantId: string;
  participantName: string;
}) {
  const [state, formAction, pending] = useActionState(
    removeParticipantAction,
    null,
  );
  const error = state && !state.ok ? state.message : undefined;
  const done = state?.ok === true;

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>
          {done ? "Listo" : "Quitar de la lista"}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {done
            ? `${participantName} salió de la sala y su link personal dejó de funcionar.`
            : `Esto quita a ${participantName} de la lista. Su link personal dejará de funcionar y no podrá volver a entrar con él.`}
        </AlertDialogDescription>
      </AlertDialogHeader>

      {done ? (
        <AlertDialogFooter>
          <AlertDialogCancel>Cerrar</AlertDialogCancel>
        </AlertDialogFooter>
      ) : (
        <form action={formAction}>
          <input type="hidden" name="slug" value={slug} />
          <input
            type="hidden"
            name="participantId"
            value={participantId}
          />
          {error ? (
            <p role="alert" className="mb-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              <UserMinus className="size-4" />
              {pending ? "Quitando…" : "Quitar de la lista"}
            </Button>
          </AlertDialogFooter>
        </form>
      )}
    </>
  );
}

function ParticipantRow({
  slug,
  participant,
  status,
}: {
  slug: string;
  participant: Participant;
  status: RoomStatus;
}) {
  const canRemove = !participant.isOrganizer && status !== "drawn";

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-background/60 p-3 sm:flex-row sm:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
          {initials(participant.displayName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {participant.displayName}
          </p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {participant.isOrganizer ? (
              <Badge variant="secondary">Organizador</Badge>
            ) : null}
            {!participant.claimed ? (
              <Badge
                variant="outline"
                className="border-gold/50 bg-gold/10 text-gold-foreground"
              >
                Sin reclamar
              </Badge>
            ) : null}
            {participant.viewed ? (
              <Badge variant="outline" className="gap-1">
                <Eye className="size-3" />
                Ya vio su papel
              </Badge>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
        <RegenerateLinkDialog slug={slug} participant={participant} />
        {canRemove ? (
          <RemoveParticipantDialog slug={slug} participant={participant} />
        ) : null}
      </div>
    </li>
  );
}

export function ParticipantsSection({
  slug,
  participants,
  status,
}: {
  slug: string;
  participants: AdminDashboard["participants"];
  status: RoomStatus;
}) {
  return (
    <Section
      title="Personas"
      description="Aquí no se ve qué papel tiene cada persona. Regenerar un link anula el anterior."
      action={<Badge variant="secondary">{participants.length}</Badge>}
    >
      <ul className="space-y-2">
        {participants.map((participant) => (
          <ParticipantRow
            key={participant.id}
            slug={slug}
            participant={participant}
            status={status}
          />
        ))}
      </ul>
    </Section>
  );
}
