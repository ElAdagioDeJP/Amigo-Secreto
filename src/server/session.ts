import { cookies } from "next/headers";

export const PARTICIPANT_COOKIE = "as_participant";
export const ADMIN_COOKIE = "as_admin";

const MAX_AGE = 60 * 60 * 24 * 60;

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  };
}

export async function setParticipantSession(token: string) {
  const store = await cookies();
  store.set(PARTICIPANT_COOKIE, token, cookieOptions());
}

export async function setAdminSession(token: string) {
  const store = await cookies();
  store.set(ADMIN_COOKIE, token, cookieOptions());
}

export async function getParticipantToken() {
  const store = await cookies();
  return store.get(PARTICIPANT_COOKIE)?.value ?? null;
}

export async function getAdminToken() {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value ?? null;
}
