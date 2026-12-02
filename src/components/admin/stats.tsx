import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { AdminDashboard } from "@/server/types";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <Card size="sm">
      <CardContent>
        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 font-heading text-2xl tabular-nums sm:text-3xl">
          {value}
        </p>
      </CardContent>
    </Card>
  );
}

export function StatsSection({ stats }: { stats: AdminDashboard["stats"] }) {
  const percent =
    stats.total > 0 ? Math.round((stats.viewed / stats.total) * 100) : 0;

  const pending = stats.total - stats.viewed;

  return (
    <section aria-label="Resumen de la sala" className="space-y-3">
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard label="En la lista" value={stats.total} />
        <StatCard label="Reclamaron" value={stats.claimed} />
        <StatCard label="Vieron papel" value={stats.viewed} />
      </div>

      <Card size="sm">
        <CardContent className="space-y-2">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">Sobres abiertos</span>
            <span className="tabular-nums text-muted-foreground">
              {stats.viewed} de {stats.total}
            </span>
          </div>
          <Progress
            value={percent}
            aria-label={`${stats.viewed} de ${stats.total} personas ya vieron su papel`}
          />
          <p className="text-xs text-muted-foreground">
            {stats.total === 0
              ? "Todavía no hay personas en la sala."
              : pending === 0
                ? "Todos ya vieron su papel."
                : `${pending} ${pending === 1 ? "persona" : "personas"} todavía no ${pending === 1 ? "ha" : "han"} abierto su papel.`}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
