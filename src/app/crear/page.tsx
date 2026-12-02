import type { Metadata } from "next";
import { CreateRoomForm } from "@/components/create-room/create-room-form";
import { LinkButton } from "@/components/link-button";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Crear sala",
};

export default function CreateRoomPage() {
  return (
    <PageShell className="flex items-center justify-center">
      <div className="w-full max-w-xl">
        <CreateRoomForm />
        <div className="mt-4 flex justify-center">
          <LinkButton href="/unirse" variant="ghost" size="lg">
            Ya me invitaron
          </LinkButton>
        </div>
      </div>
    </PageShell>
  );
}
