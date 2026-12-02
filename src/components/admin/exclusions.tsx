"use client";

import { useActionState, useState } from "react";
import { Ban, X } from "lucide-react";
import { addExclusionAction, removeExclusionAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AdminDashboard } from "@/server/types";
import { Section } from "./section";

function RemoveExclusionForm({
  slug,
  exclusionId,
  pairLabel,
}: {
  slug: string;
  exclusionId: string;
  pairLabel: string;
}) {
  const [state, formAction, pending] = useActionState(
    removeExclusionAction,
    null,
  );
  const error = state && !state.ok ? state.message : undefined;

  return (
    <div className="flex items-center gap-1.5">
      {error ? (
        <span
          role="alert"
          title={error}
          className="max-w-40 truncate text-xs text-destructive"
        >
          {error}
        </span>
      ) : null}
      <form action={formAction}>
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="exclusionId" value={exclusionId} />
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          disabled={pending}
          aria-label={`Quitar exclusión entre ${pairLabel}`}
          title="Quitar exclusión"
        >
          <X className="size-3.5" />
        </Button>
      </form>
    </div>
  );
}

function AddExclusionForm({
  slug,
  participants,
}: {
  slug: string;
  participants: AdminDashboard["participants"];
}) {
  const [state, formAction, pending] = useActionState(
    addExclusionAction,
    null,
  );
  const [participantA, setParticipantA] = useState("");
  const [participantB, setParticipantB] = useState("");

  const options = participants.map((participant) => ({
    value: participant.id,
    label: participant.displayName,
  }));

  const canSubmit =
    participants.length >= 2 &&
    participantA !== "" &&
    participantB !== "" &&
    participantA !== participantB;

  const error = state && !state.ok ? state.message : undefined;

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="slug" value={slug} />

      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="exclusion-a">Persona A</Label>
          <Select<string>
            name="participantA"
            value={participantA || null}
            onValueChange={(value) => setParticipantA(value ?? "")}
            items={options}
          >
            <SelectTrigger id="exclusion-a" className="w-full">
              <SelectValue placeholder="Elige a una persona" />
            </SelectTrigger>
            <SelectContent>
              {participants.map((participant) => (
                <SelectItem key={participant.id} value={participant.id}>
                  {participant.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="exclusion-b">Persona B</Label>
          <Select<string>
            name="participantB"
            value={participantB || null}
            onValueChange={(value) => setParticipantB(value ?? "")}
            items={options}
          >
            <SelectTrigger id="exclusion-b" className="w-full">
              <SelectValue placeholder="Elige a otra persona" />
            </SelectTrigger>
            <SelectContent>
              {participants.map((participant) => (
                <SelectItem key={participant.id} value={participant.id}>
                  {participant.displayName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="submit"
          size="sm"
          disabled={!canSubmit || pending}
        >
          <Ban className="size-4" />
          {pending ? "Agregando…" : "Agregar exclusión"}
        </Button>
      </div>

      {participantA !== "" &&
      participantB !== "" &&
      participantA === participantB ? (
        <p className="text-xs text-muted-foreground">
          Elige dos personas distintas.
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {state?.ok ? (
        <p role="status" className="text-sm text-primary">
          {state.message ?? "Exclusión agregada."}
        </p>
      ) : null}
    </form>
  );
}

export function ExclusionsSection({
  slug,
  participants,
  exclusions,
  sealed,
}: {
  slug: string;
  participants: AdminDashboard["participants"];
  exclusions: AdminDashboard["exclusions"];
  sealed: boolean;
}) {
  const names = new Map(
    participants.map((participant) => [
      participant.id,
      participant.displayName,
    ]),
  );

  return (
    <Section
      title="Exclusiones"
      description={
        sealed
          ? "El sorteo ya se hizo. Las exclusiones quedaron fijas."
          : "Estas parejas no se regalan entre sí. Útil para parejas, roommates o familiares."
      }
    >
      <div className="space-y-3">
        {!sealed && participants.length >= 2 ? (
          <AddExclusionForm slug={slug} participants={participants} />
        ) : null}

        {!sealed && participants.length < 2 ? (
          <p className="text-sm text-muted-foreground">
            Agrega al menos dos personas para crear una exclusión.
          </p>
        ) : null}

        {exclusions.length === 0 ? (
          <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
            Sin exclusiones. Cualquiera puede regalarle a cualquier otra
            persona.
          </p>
        ) : (
          <ul className="space-y-2">
            {exclusions.map((exclusion) => {
              const nameA =
                names.get(exclusion.participantA) ?? "Persona eliminada";
              const nameB =
                names.get(exclusion.participantB) ?? "Persona eliminada";
              const pairLabel = `${nameA} y ${nameB}`;

              return (
                <li
                  key={exclusion.id}
                  className="flex items-center gap-2 rounded-lg border bg-background/60 px-3 py-1.5"
                >
                  <Ban className="size-3.5 shrink-0 text-muted-foreground" />
                  <span
                    className="min-w-0 flex-1 truncate text-sm"
                    aria-label={`${pairLabel} no se regalan entre sí`}
                  >
                    {nameA}{" "}
                    <span className="text-muted-foreground">↔</span> {nameB}
                  </span>
                  {!sealed ? (
                    <RemoveExclusionForm
                      slug={slug}
                      exclusionId={exclusion.id}
                      pairLabel={pairLabel}
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Section>
  );
}
