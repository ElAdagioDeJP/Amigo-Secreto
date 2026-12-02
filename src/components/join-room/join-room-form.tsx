"use client";

import { useActionState } from "react";
import { KeyRound, LoaderCircle, Users } from "lucide-react";
import { joinRoomAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { FormState } from "@/server/types";

export function JoinRoomForm({ defaultCode = "" }: { defaultCode?: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    joinRoomAction,
    null,
  );

  return (
    <form action={formAction} className="w-full">
      <Card className="w-full shadow-lg shadow-foreground/5">
        <CardHeader className="gap-2">
          <div className="mb-1 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
              <Users aria-hidden="true" className="size-5" />
            </span>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Invitación
            </p>
          </div>
          <CardTitle className="text-3xl leading-tight tracking-tight sm:text-4xl">
            <h1 className="text-balance">Entra a la sala</h1>
          </CardTitle>
          <CardDescription className="text-base leading-relaxed">
            Pega el link que te compartieron y escribe tu nombre. En un momento
            estás dentro.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {state?.ok === false ? (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-destructive"
            >
              {state.message ??
                "Algo no salió. Revisa los datos e inténtalo otra vez."}
            </p>
          ) : null}

          <div className="flex gap-3 rounded-xl border border-gold/50 bg-gold/10 p-4">
            <KeyRound
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-gold-foreground dark:text-gold"
            />
            <div className="space-y-1">
              <p className="text-sm font-medium">¿Ya tienes tu link personal?</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ábrelo directo. Ese link es el que te muestra tu papel; este
                formulario solo te agrega a la lista.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="room-code">Link o código de la sala</Label>
            <Input
              id="room-code"
              name="code"
              required
              defaultValue={defaultCode}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="Pega aquí el link o el código"
              aria-describedby="room-code-help"
              className="h-11 bg-background"
            />
            <p id="room-code-help" className="text-xs text-muted-foreground">
              {defaultCode
                ? "Ya lo llenamos. Solo falta tu nombre."
                : "Acepta el link completo o solo el código."}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="display-name">Tu nombre</Label>
            <Input
              id="display-name"
              name="displayName"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
              placeholder="Ana Ruiz"
              aria-describedby="display-name-help"
              className="h-11 bg-background"
            />
            <p id="display-name-help" className="text-xs text-muted-foreground">
              Es el nombre que verá quien te saque.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex-col items-stretch gap-3">
          <Button
            type="submit"
            size="lg"
            disabled={pending}
            className="h-12 w-full text-base"
          >
            {pending ? (
              <>
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin"
                />
                Entrando...
              </>
            ) : (
              "Entrar a la sala"
            )}
          </Button>
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            Entrar no crea una cuenta. Solo te suma a la lista.
          </p>
        </CardFooter>
      </Card>
    </form>
  );
}
