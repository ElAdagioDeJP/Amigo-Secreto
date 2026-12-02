import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ParticipantView } from "@/components/room/participant-view";
import { PublicRoom } from "@/components/room/public-room";
import { formatMoney } from "@/lib/format";
import { getParticipantSession, getPublicRoom } from "@/server/rooms";
import { getParticipantToken } from "@/server/session";

export async function generateMetadata({
  params,
}: PageProps<"/sala/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicRoom(slug);

  if (!data) {
    return { title: "Sala no encontrada" };
  }

  const description = `${data.participants.length} personas en la lista. Mínimo ${formatMoney(
    data.room.minAmountCents,
    data.room.currency,
  )}. Sorteo cifrado, ni el organizador ve el mapa.`;

  return {
    title: data.room.name,
    description,
    openGraph: {
      title: data.room.name,
      description,
      url: `/sala/${slug}`,
    },
  };
}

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
