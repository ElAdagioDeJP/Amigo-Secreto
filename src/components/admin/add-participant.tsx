"use client";

import { useActionState, useEffect, useRef } from "react";
import { Ticket, UserPlus } from "lucide-react";
import { addParticipantAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LinkRow } from "./link-row";
import { Section } from "./section";

export function AddParticipantSection({
  slug,
  sealed,
}: {
  slug: string;
  sealed: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    addParticipantAction,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const token = state?.ok ? state.token : undefined;
  const error = state && !state.ok ? state.message : undefined;

  useEffect(() => {
    if (state?.ok) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <Section
      title="Agregar persona"
      description="El link personal se muestra una sola vez. Cópialo y mándaselo."
    >
      {sealed ? (
        <p className="text-sm text-muted-foreground">
          El sorteo ya se hizo. La lista quedó sellada y no se pueden agregar
          más personas.
        </p>
      ) : (
        <div className="space-y-3">
          <form
            ref={formRef}
            action={formAction}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input type="hidden" name="slug" value={slug} />
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="displayName" className="sr-only">
                Nombre de la persona
              </Label>
              <Input
                id="displayName"
                name="displayName"
                placeholder="Nombre de la persona"
                required
                minLength={2}
                maxLength={60}
                autoComplete="off"
              />
            </div>
            <Button type="submit" size="sm" disabled={pending}>
              <UserPlus className="size-4" />
              {pending ? "Agregando…" : "Agregar"}
            </Button>
          </form>

          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}

          {token ? (
            <div className="rounded-xl border border-gold/40 bg-gold/10 p-3">
              <p className="flex items-center gap-2 text-sm font-medium text-gold-foreground">
                <Ticket className="size-4" />
                Link nuevo. Guárdalo ahora.
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gold-foreground/80">
                Esta es la única vez que verás este link. Si lo pierdes, tendrás
                que regenerarlo desde la lista de personas.
              </p>
              <LinkRow
                path={`/entrar/${token}`}
                className="mt-2 bg-background"
              />
            </div>
          ) : null}
        </div>
      )}
    </Section>
  );
}
