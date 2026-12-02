import { Suspense } from "react";
import type { Metadata } from "next";
import { JoinRoomForm } from "@/components/join-room/join-room-form";
import { LinkButton } from "@/components/link-button";
import { PageShell } from "@/components/page-shell";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Entrar a una sala",
};

type JoinPageProps = {
  searchParams: Promise<{ code?: string }>;
};

export default function JoinRoomPage({ searchParams }: JoinPageProps) {
  return (
    <PageShell className="flex items-center justify-center">
      <div className="w-full max-w-xl">
        <Suspense fallback={<JoinRoomFallback />}>
          <JoinRoomWithCode searchParams={searchParams} />
        </Suspense>
        <div className="mt-4 flex justify-center">
          <LinkButton href="/crear" variant="ghost" size="lg">
            Crear mi propia sala
          </LinkButton>
        </div>
      </div>
    </PageShell>
  );
}

async function JoinRoomWithCode({ searchParams }: JoinPageProps) {
  const { code } = await searchParams;

  return <JoinRoomForm defaultCode={typeof code === "string" ? code : ""} />;
}

function JoinRoomFallback() {
  return (
    <Card className="w-full shadow-lg shadow-foreground/5">
      <CardHeader className="gap-2">
        <Skeleton className="mb-1 size-10 rounded-full" />
        <Skeleton className="h-9 w-52 max-w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
      </CardHeader>
      <CardContent className="space-y-5">
        <Skeleton className="h-20 w-full rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-11 w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-11 w-full" />
        </div>
        <Skeleton className="h-12 w-full" />
      </CardContent>
    </Card>
  );
}
