"use client";

import { useActionState, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  CalendarClock,
  Check,
  ChevronDown,
  Gift,
  LoaderCircle,
  Zap,
} from "lucide-react";
import { createRoomAction } from "@/app/actions";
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
import { cn } from "@/lib/utils";
import type { FormState } from "@/server/types";

type RevealMode = "instant" | "scheduled";

function RevealOption({
  value,
  title,
  description,
  icon: Icon,
  selected,
  onSelect,
}: {
  value: RevealMode;
  title: string;
  description: string;
  icon: LucideIcon;
  selected: boolean;
  onSelect: (value: RevealMode) => void;
}) {
  return (
    <label
      className={cn(
        "flex min-h-24 cursor-pointer flex-col gap-2 rounded-xl border bg-background p-4 transition-colors",
        "has-[:checked]:border-primary has-[:checked]:bg-primary/5",
        "has-[:focus-visible]:border-ring has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
      )}
    >
      <input
        type="radio"
        name="revealMode"
        value={value}
        checked={selected}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      <span className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Icon
            aria-hidden="true"
            className={cn(
              "size-4",
              selected ? "text-primary" : "text-muted-foreground",
            )}
          />
          {title}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            "grid size-4 shrink-0 place-items-center rounded-full border transition-colors",
            selected
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border",
          )}
        >
          {selected ? <Check className="size-2.5" strokeWidth={3} /> : null}
        </span>
      </span>
      <span className="text-xs leading-relaxed text-muted-foreground">
        {description}
      </span>
    </label>
  );
}

export function CreateRoomForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    createRoomAction,
    null,
  );
  const [revealMode, setRevealMode] = useState<RevealMode>("instant");

  return (
    <form action={formAction} className="w-full">
      <Card className="w-full shadow-lg shadow-foreground/5">
        <CardHeader className="gap-2">
          <div className="mb-1 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary">
              <Gift aria-hidden="true" className="size-5" />
            </span>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Nueva sala
            </p>
          </div>
          <CardTitle className="text-3xl leading-tight tracking-tight sm:text-4xl">
            <h1 className="text-balance">Crea tu amigo secreto</h1>
          </CardTitle>
          <CardDescription className="text-base leading-relaxed">
            Arma la lista, comparte un solo link y deja que el sorteo haga lo
            suyo. Tú también participas.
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

          <div className="space-y-2">
            <Label htmlFor="room-name">Nombre de la sala</Label>
            <Input
              id="room-name"
              name="name"
              required
              minLength={2}
              maxLength={80}
              autoComplete="off"
              placeholder="Amigo Secreto CGM"
              aria-describedby="room-name-help"
              className="h-11 bg-background"
            />
            <p id="room-name-help" className="text-xs text-muted-foreground">
              El nombre que verá tu grupo.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="organizer-name">Tu nombre</Label>
            <Input
              id="organizer-name"
              name="organizerName"
              required
              minLength={2}
              maxLength={60}
              autoComplete="name"
              placeholder="Ana Ruiz"
              aria-describedby="organizer-name-help"
              className="h-11 bg-background"
            />
            <p
              id="organizer-name-help"
              className="text-xs text-muted-foreground"
            >
              Así apareces en la lista.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="min-amount">Monto mínimo por persona</Label>
            <div className="flex gap-2">
              <Input
                id="min-amount"
                name="minAmount"
                type="number"
                inputMode="numeric"
                min={1}
                max={1_000_000}
                step={1}
                required
                placeholder="500"
                aria-describedby="min-amount-help"
                className="h-11 min-w-0 flex-1 bg-background"
              />
              <div className="relative">
                <select
                  id="currency"
                  name="currency"
                  defaultValue="USD"
                  aria-label="Moneda"
                  className="h-11 w-24 appearance-none rounded-lg border border-input bg-background px-3 pr-8 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                >
                  <option value="USD">USD</option>
                  <option value="MXN">MXN</option>
                  <option value="EUR">EUR</option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
              </div>
            </div>
            <p id="min-amount-help" className="text-xs text-muted-foreground">
              Una referencia para que nadie se estire de más.
            </p>
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium">
              ¿Cuándo se abre el papel?
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <RevealOption
                value="instant"
                title="Instantáneo"
                description="Cada quien ve su papel en cuanto se hace el sorteo."
                icon={Zap}
                selected={revealMode === "instant"}
                onSelect={setRevealMode}
              />
              <RevealOption
                value="scheduled"
                title="Programado"
                description="Nadie ve su papel hasta la fecha que elijas."
                icon={CalendarClock}
                selected={revealMode === "scheduled"}
                onSelect={setRevealMode}
              />
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Con el modo programado, el papel queda sellado hasta esa fecha y
              hora. Ni tú puedes ver el tuyo antes.
            </p>
          </fieldset>

          {revealMode === "scheduled" ? (
            <div className="space-y-2">
              <Label htmlFor="reveal-at">Fecha y hora del reveal</Label>
              <Input
                id="reveal-at"
                name="revealAt"
                type="datetime-local"
                required
                aria-describedby="reveal-at-help"
                className="h-11 bg-background"
              />
              <p id="reveal-at-help" className="text-xs text-muted-foreground">
                Hora de la Ciudad de México.
              </p>
            </div>
          ) : null}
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
                Creando sala...
              </>
            ) : (
              "Crear sala"
            )}
          </Button>
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            Sin cuentas ni correos. Al crear la sala entras directo a tu panel.
          </p>
        </CardFooter>
      </Card>
    </form>
  );
}
