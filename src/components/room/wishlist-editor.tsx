"use client";

import { useActionState, useRef, useState } from "react";
import { Check, Plus, Trash } from "lucide-react";
import { saveWishlistAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { WishlistEntry } from "@/server/types";

const MAX_ITEMS = 10;

type Row = {
  key: string;
  label: string;
  url: string;
};

export function WishlistEditor({
  initialItems,
}: {
  initialItems: WishlistEntry[];
}) {
  const [state, formAction, pending] = useActionState(saveWishlistAction, null);
  const [rows, setRows] = useState<Row[]>(() => toRows(initialItems));
  const nextKey = useRef(initialItems.length || 1);

  function addRow() {
    const key = `new-${nextKey.current}`;
    nextKey.current += 1;

    setRows((current) =>
      current.length >= MAX_ITEMS
        ? current
        : [...current, { key, label: "", url: "" }],
    );
  }

  function removeRow(key: string) {
    setRows((current) => current.filter((row) => row.key !== key));
  }

  function updateRow(key: string, field: "label" | "url", value: string) {
    setRows((current) =>
      current.map((row) =>
        row.key === key ? { ...row, [field]: value } : row,
      ),
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-2xl">Tus ideas de regalo</CardTitle>
        <CardDescription>
          Anota lo que te gustaría recibir.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {rows.length === 0 && (
            <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
              No hay ideas todavía. Agrega la primera.
            </p>
          )}

          {rows.map((row, index) => (
            <div
              key={row.key}
              className="grid gap-3 rounded-xl border bg-background/60 p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto] sm:items-end"
            >
              <div className="space-y-1.5">
                <Label
                  htmlFor={`label-${row.key}`}
                  className="text-xs text-muted-foreground"
                >
                  Idea {index + 1}
                </Label>
                <Input
                  id={`label-${row.key}`}
                  name="label"
                  value={row.label}
                  onChange={(event) =>
                    updateRow(row.key, "label", event.target.value)
                  }
                  placeholder="Un libro de cocina"
                  maxLength={120}
                  autoComplete="off"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor={`url-${row.key}`}
                  className="text-xs text-muted-foreground"
                >
                  Link (opcional)
                </Label>
                <Input
                  id={`url-${row.key}`}
                  name="url"
                  type="url"
                  inputMode="url"
                  value={row.url}
                  onChange={(event) =>
                    updateRow(row.key, "url", event.target.value)
                  }
                  placeholder="https://..."
                  maxLength={500}
                  autoComplete="off"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="justify-self-end text-muted-foreground hover:text-destructive"
                aria-label={`Quitar idea ${index + 1}`}
                onClick={() => removeRow(row.key)}
              >
                <Trash className="size-4" />
              </Button>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={addRow}
              disabled={rows.length >= MAX_ITEMS}
            >
              <Plus className="size-4" />
              Agregar idea
            </Button>
            <span className="text-xs text-muted-foreground">
              {rows.length} de {MAX_ITEMS}
            </span>
          </div>

          {state?.message && (
            <p
              role={state.ok ? "status" : "alert"}
              className={cn(
                "flex items-center gap-2 text-sm",
                state.ok ? "text-primary" : "text-destructive",
              )}
            >
              {state.ok && <Check className="size-4" />}
              {state.message}
            </p>
          )}

          <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Solo quien te regala ve esta lista.
            </p>
            <Button
              type="submit"
              disabled={pending}
              className="sm:min-w-36"
            >
              {pending ? "Guardando..." : "Guardar lista"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function toRows(items: WishlistEntry[]): Row[] {
  if (items.length === 0) {
    return [{ key: "new-0", label: "", url: "" }];
  }

  return items.map((item) => ({
    key: item.id,
    label: item.label,
    url: item.url ?? "",
  }));
}
