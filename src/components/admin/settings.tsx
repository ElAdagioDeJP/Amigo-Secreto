"use client";

import { useActionState, useState } from "react";
import { Save } from "lucide-react";
import { updateRoomAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { RevealMode, RoomHeader } from "@/server/types";
import { Section } from "./section";

const CURRENCIES = [
  { value: "MXN", label: "MXN · Peso mexicano" },
  { value: "USD", label: "USD · Dólar" },
  { value: "EUR", label: "EUR · Euro" },
];

const REVEAL_MODES = [
  { value: "instant", label: "Al instante" },
  { value: "scheduled", label: "A la fecha que elija" },
];

function toDateTimeLocal(date: Date | null) {
  if (!date) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

function revealSummary(room: RoomHeader) {
  if (room.revealMode === "instant") {
    return "Al instante";
  }

  return room.revealAt
    ? formatDateTime(room.revealAt)
    : "Programada, sin fecha";
}

export function SettingsSection({ room }: { room: RoomHeader }) {
  const [state, formAction, pending] = useActionState(
    updateRoomAction,
    null,
  );
  const [revealMode, setRevealMode] = useState<RevealMode>(room.revealMode);
  const error = state && !state.ok ? state.message : undefined;

  if (room.status === "drawn") {
    return (
      <Section
        title="Ajustes"
        description="El sorteo ya se hizo. La configuración quedó fija."
      >
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg border bg-background/60 p-3">
            <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Monto mínimo
            </dt>
            <dd className="mt-1 font-medium">
              {formatMoney(room.minAmountCents, room.currency)}
            </dd>
          </div>
          <div className="rounded-lg border bg-background/60 p-3">
            <dt className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Revelación
            </dt>
            <dd className="mt-1 font-medium">{revealSummary(room)}</dd>
          </div>
        </dl>
      </Section>
    );
  }

  return (
    <Section
      title="Ajustes"
      description="El monto, la moneda y la revelación se pueden cambiar hasta que se haga el sorteo."
    >
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="slug" value={room.slug} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="minAmount">Monto mínimo</Label>
            <Input
              id="minAmount"
              name="minAmount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="1"
              max="1000000"
              required
              defaultValue={(room.minAmountCents / 100).toFixed(2)}
            />
            <p className="text-xs text-muted-foreground">
              El monto sugerido para cada regalo.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="currency">Moneda</Label>
            <Select
              name="currency"
              defaultValue={room.currency}
              items={CURRENCIES}
            >
              <SelectTrigger id="currency" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CURRENCIES.map((currency) => (
                  <SelectItem key={currency.value} value={currency.value}>
                    {currency.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="revealMode">Revelación</Label>
            <Select
              name="revealMode"
              defaultValue={room.revealMode}
              items={REVEAL_MODES}
              onValueChange={(value) =>
                setRevealMode(value === "scheduled" ? "scheduled" : "instant")
              }
            >
              <SelectTrigger id="revealMode" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REVEAL_MODES.map((mode) => (
                  <SelectItem key={mode.value} value={mode.value}>
                    {mode.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="revealAt">Fecha y hora del reveal</Label>
            <Input
              id="revealAt"
              name="revealAt"
              type="datetime-local"
              defaultValue={toDateTimeLocal(room.revealAt)}
              disabled={revealMode !== "scheduled"}
              required={revealMode === "scheduled"}
            />
            <p className="text-xs text-muted-foreground">
              Hora de Ciudad de México.
            </p>
          </div>
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {state?.ok ? (
          <p
            role="status"
            className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary"
          >
            {state.message ?? "Ajustes guardados."}
          </p>
        ) : null}

        <Button type="submit" disabled={pending}>
          <Save className="size-4" />
          {pending ? "Guardando…" : "Guardar ajustes"}
        </Button>
      </form>
    </Section>
  );
}
