import { redirect } from "next/navigation";
import {
  claimParticipant,
  findRoomByAdminToken,
} from "@/server/rooms";
import { setAdminSession, setParticipantSession } from "@/server/session";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/entrar/[token]">,
) {
  const { token } = await ctx.params;

  const claimed = await claimParticipant(token);

  if (claimed) {
    await setParticipantSession(token);
    redirect(`/sala/${claimed.room.slug}`);
  }

  const room = await findRoomByAdminToken(token);

  if (room) {
    await setAdminSession(token);
    redirect(`/admin/${room.slug}`);
  }

  redirect("/?error=link");
}
