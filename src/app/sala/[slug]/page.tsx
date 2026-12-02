import { notFound } from "next/navigation";
import { ParticipantView } from "@/components/room/participant-view";
import { PublicRoom } from "@/components/room/public-room";
import { getParticipantSession, getPublicRoom } from "@/server/rooms";
import { getParticipantToken } from "@/server/session";

export default async function Page({ params }: PageProps<"/sala/[slug]">) {
  const { slug } = await params;
  const token = await getParticipantToken();
  const session = token ? await getParticipantSession(token, slug) : null;

  if (session) {
    return <ParticipantView session={session} />;
  }

  const publicRoom = await getPublicRoom(slug);

  if (!publicRoom) {
    notFound();
  }

  return (
    <PublicRoom room={publicRoom.room} participants={publicRoom.participants} />
  );
}
