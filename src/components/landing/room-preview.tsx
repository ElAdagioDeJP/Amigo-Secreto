import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Lock, Users } from "lucide-react";

const people = [
  { name: "Ana Ruiz", initials: "AR" },
  { name: "Beto Salas", initials: "BS" },
  { name: "Carla Mena", initials: "CM" },
  { name: "Diego Ponce", initials: "DP" },
  { name: "Elena Vargas", initials: "EV" },
];

export function RoomPreview() {
  return (
    <div className="w-full max-w-sm rounded-3xl border bg-card p-5 shadow-[0_24px_60px_-30px_oklch(0.235_0.028_150/0.45)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Sala
          </p>
          <h2 className="font-heading text-2xl leading-tight">
            Amigo Secreto CGM
          </h2>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Users className="size-3" />
          5
        </Badge>
      </div>

      <Separator className="my-4" />

      <div className="flex flex-col items-stretch gap-2">
        {people.map((person, index) => (
          <div
            key={person.name}
            className="flex w-full animate-in items-center gap-3 rounded-xl border bg-background/60 px-3 py-2 fade-in slide-in-from-bottom-1 duration-500"
            style={{
              animationDelay: `${index * 70}ms`,
              animationFillMode: "both",
            }}
          >
            <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {person.initials}
            </span>
            <span className="text-sm">{person.name}</span>
            <span className="ml-auto text-[11px] text-muted-foreground">
              listo
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between rounded-xl bg-secondary/70 px-3 py-2">
        <span className="text-xs text-muted-foreground">Mínimo</span>
        <span className="text-sm font-semibold">500 USD</span>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <Lock className="size-3.5" />
        Nadie ve la lista completa
      </div>
    </div>
  );
}
