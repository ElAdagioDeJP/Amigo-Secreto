import { Suspense } from "react";
import { LockKeyhole } from "lucide-react";
import { AddParticipantSection } from "@/components/admin/add-participant";
import { AdminHeader } from "@/components/admin/admin-header";
import { DrawSection } from "@/components/admin/draw";
import { ExclusionsSection } from "@/components/admin/exclusions";
import { ParticipantsSection } from "@/components/admin/participants";
import { SettingsSection } from "@/components/admin/settings";
import { StatsSection } from "@/components/admin/stats";
import { LinkButton } from "@/components/link-button";
import { PageShell } from "@/components/page-shell";
import { Badge } from "@/components/ui/badge";
import { getAdminDashboard } from "@/server/rooms";
import { getAdminToken } from "@/server/session";
import type { AdminDashboard } from "@/server/types";

export default function AdminRoomPage(props: PageProps<"/admin/[slug]">) {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminRoomContent params={props.params} />
    </Suspense>
  );
}

async function AdminRoomContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let dashboard: AdminDashboard | null = null;

  try {
    const token = await getAdminToken();

    if (token) {
      dashboard = await getAdminDashboard(slug, token);
    }
  } catch (error) {
    console.error("No se pudo cargar el panel de organizador", error);
  }

  if (!dashboard) {
    return <MissingAccess />;
  }

  const { room, participants, exclusions, stats } = dashboard;
  const sealed = room.status === "drawn";

  return (
    <PageShell
      widthClassName="max-w-7xl"
      right={
        <Badge variant="outline" className="hidden gap-1 sm:inline-flex">
          <LockKeyhole className="size-3" />
          Panel privado
        </Badge>
      }
    >
      <div className="space-y-4 sm:space-y-5">
        <AdminHeader room={room} />

        <div className="grid gap-4 sm:gap-5 lg:grid-cols-[1.55fr_1fr] lg:items-start">
          <div className="space-y-4 sm:space-y-5">
            <StatsSection stats={stats} />
            <ParticipantsSection
              slug={slug}
              participants={participants}
              status={room.status}
            />
            <AddParticipantSection slug={slug} sealed={sealed} />
          </div>

          <div className="space-y-4 sm:space-y-5">
            <DrawSection room={room} stats={stats} />
            <ExclusionsSection
              slug={slug}
              participants={participants}
              exclusions={exclusions}
              sealed={sealed}
            />
            <SettingsSection room={room} />
          </div>
        </div>

        <p className="px-1 pb-2 text-center text-xs leading-relaxed text-muted-foreground">
          Este panel nunca muestra quién le tocó a quién. Ni desde aquí se
          puede ver el mapa completo.
        </p>
      </div>
    </PageShell>
  );
}

function MissingAccess() {
  return (
    <PageShell className="max-w-2xl">
      <div className="rounded-3xl border bg-card p-6 sm:p-8">
        <Badge variant="outline" className="gap-1">
          <LockKeyhole className="size-3" />
          Solo para organizadores
        </Badge>
        <h1 className="mt-4 text-balance font-heading text-3xl leading-tight sm:text-4xl">
          Abre tu link de organizador
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Este panel necesita el link privado que recibiste al crear la sala. Si
          abriste esta página desde otro navegador o borraste las cookies, vuelve
          a entrar con ese link.
        </p>
        <div className="mt-6">
          <LinkButton href="/">Volver al inicio</LinkButton>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Por seguridad no decimos si esta sala existe. El panel nunca muestra
          quién le tocó a quién.
        </p>
      </div>
    </PageShell>
  );
}

function AdminFallback() {
  return (
    <PageShell widthClassName="max-w-7xl">
      <div
        className="animate-pulse space-y-4"
        aria-busy="true"
        aria-label="Cargando panel"
      >
        <div className="h-40 rounded-xl border bg-card" />
        <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="h-20 rounded-xl border bg-card" />
              <div className="h-20 rounded-xl border bg-card" />
              <div className="h-20 rounded-xl border bg-card" />
            </div>
            <div className="h-52 rounded-xl border bg-card" />
            <div className="h-40 rounded-xl border bg-card" />
          </div>
          <div className="space-y-4">
            <div className="h-32 rounded-xl border bg-card" />
            <div className="h-40 rounded-xl border bg-card" />
            <div className="h-36 rounded-xl border bg-card" />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
