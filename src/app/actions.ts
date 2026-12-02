"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { AppError, errorMessage } from "@/server/errors";
import {
  addExclusion,
  addParticipant,
  closeRoom,
  createRoom,
  drawRoom,
  getParticipantSession,
  getRoomForAdmin,
  joinRoom,
  regenerateParticipantToken,
  removeExclusion,
  removeParticipant,
  reopenRoom,
  saveWishlist,
  updateRoomSettings,
} from "@/server/rooms";
import {
  getAdminToken,
  getParticipantToken,
  setAdminSession,
  setParticipantSession,
} from "@/server/session";
import type { FormState } from "@/server/types";

const CURRENCIES = ["MXN", "USD", "EUR"] as const;
const REVEAL_MODES = ["instant", "scheduled"] as const;

async function clientIp() {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for");

  return (
    forwarded?.split(",")[0]?.trim() ||
    store.get("x-real-ip") ||
    "local"
  );
}

async function requireAdminRoom(slug: string) {
  const token = await getAdminToken();

  if (!token) {
    throw new AppError("Abre tu link de organizador para continuar.");
  }

  const room = await getRoomForAdmin(slug, token);

  if (!room) {
    throw new AppError("Ese link no es de esta sala.");
  }

  return room;
}

function parseRevealAt(raw: string | undefined): Date | null {
  if (!raw) return null;

  const value = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)
    ? new Date(`${raw}:00-06:00`)
    : new Date(raw);

  return Number.isNaN(value.getTime()) ? null : value;
}

function extractSlug(raw: string) {
  const trimmed = raw.trim();
  const fromUrl = trimmed.match(/\/sala\/([a-z0-9]+)/i);
  if (fromUrl) return fromUrl[1];

  const bare = trimmed.match(/^([a-z0-9]{6,32})$/i);
  return bare ? bare[1].toLowerCase() : "";
}

const createSchema = z.object({
  name: z.string().trim().min(2, "Ponle nombre a la sala.").max(80),
  organizerName: z.string().trim().min(2, "Escribe tu nombre.").max(60),
  minAmount: z.coerce
    .number()
    .min(1, "El monto mínimo debe ser mayor a cero.")
    .max(1_000_000, "Ese monto es demasiado alto."),
  currency: z.enum(CURRENCIES),
  revealMode: z.enum(REVEAL_MODES),
  revealAt: z.string().optional(),
});

export async function createRoomAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const ip = await clientIp();

  if (
    !(await rateLimit({
      key: `create:${ip}`,
      limit: 8,
      windowSeconds: 60 * 60,
    }))
  ) {
    return { ok: false, message: "Demasiadas salas desde aquí. Espera un rato." };
  }

  const parsed = createSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const data = parsed.data;
  const revealAt = parseRevealAt(data.revealAt);

  if (data.revealMode === "scheduled" && !revealAt) {
    return { ok: false, message: "Elige la fecha y hora del reveal." };
  }

  let result;

  try {
    result = await createRoom({
      name: data.name,
      organizerName: data.organizerName,
      minAmountCents: Math.round(data.minAmount * 100),
      currency: data.currency,
      revealMode: data.revealMode,
      revealAt: data.revealMode === "scheduled" ? revealAt : null,
    });
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }

  await setParticipantSession(result.participantToken);
  await setAdminSession(result.adminToken);

  redirect(`/admin/${result.room.slug}`);
}

const joinSchema = z.object({
  code: z.string().trim().min(1, "Pega el link o el código de la sala."),
  displayName: z.string().trim().min(2, "Escribe tu nombre.").max(60),
});

export async function joinRoomAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const ip = await clientIp();

  if (
    !(await rateLimit({
      key: `join:${ip}`,
      limit: 20,
      windowSeconds: 60 * 60,
    }))
  ) {
    return { ok: false, message: "Demasiados intentos. Espera un rato." };
  }

  const parsed = joinSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const slug = extractSlug(parsed.data.code);

  if (!slug) {
    return { ok: false, message: "Ese link no parece de una sala." };
  }

  let result;

  try {
    result = await joinRoom(slug, parsed.data.displayName);
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }

  await setParticipantSession(result.token);
  redirect(`/sala/${result.room.slug}`);
}

export async function closeRoomAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const slug = String(formData.get("slug") ?? "");
    const room = await requireAdminRoom(slug);
    await closeRoom(room.id);
    revalidatePath(`/admin/${slug}`);
    revalidatePath(`/sala/${slug}`);
    return { ok: true, message: "Lista cerrada." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function reopenRoomAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const slug = String(formData.get("slug") ?? "");
    const room = await requireAdminRoom(slug);
    await reopenRoom(room.id);
    revalidatePath(`/admin/${slug}`);
    revalidatePath(`/sala/${slug}`);
    return { ok: true, message: "Lista abierta otra vez." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function drawRoomAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const slug = String(formData.get("slug") ?? "");
    const force = formData.get("force") === "1";
    const room = await requireAdminRoom(slug);
    await drawRoom(room.id, { force });
    revalidatePath(`/admin/${slug}`);
    revalidatePath(`/sala/${slug}`);
    return { ok: true, message: "Sorteo hecho. Reparte los links." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

const addParticipantSchema = z.object({
  slug: z.string().min(1),
  displayName: z.string().trim().min(2, "Escribe el nombre.").max(60),
});

export async function addParticipantAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const parsed = addParticipantSchema.safeParse(Object.fromEntries(formData));

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa el nombre." };
    }

    const room = await requireAdminRoom(parsed.data.slug);
    const result = await addParticipant(room.id, parsed.data.displayName);

    revalidatePath(`/admin/${parsed.data.slug}`);
    revalidatePath(`/sala/${parsed.data.slug}`);

    return { ok: true, token: result.token };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function removeParticipantAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const slug = String(formData.get("slug") ?? "");
    const participantId = String(formData.get("participantId") ?? "");
    const room = await requireAdminRoom(slug);
    await removeParticipant(room.id, participantId);
    revalidatePath(`/admin/${slug}`);
    revalidatePath(`/sala/${slug}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function regenerateLinkAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const slug = String(formData.get("slug") ?? "");
    const participantId = String(formData.get("participantId") ?? "");
    const room = await requireAdminRoom(slug);
    const token = await regenerateParticipantToken(room.id, participantId);
    revalidatePath(`/admin/${slug}`);
    return { ok: true, token, message: "Link nuevo. El anterior ya no sirve." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

const settingsSchema = z.object({
  slug: z.string().min(1),
  minAmount: z.coerce.number().min(1).max(1_000_000),
  currency: z.enum(CURRENCIES),
  revealMode: z.enum(REVEAL_MODES),
  revealAt: z.string().optional(),
});

export async function updateRoomAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const parsed = settingsSchema.safeParse(Object.fromEntries(formData));

    if (!parsed.success) {
      return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa los datos." };
    }

    const room = await requireAdminRoom(parsed.data.slug);
    const revealAt = parseRevealAt(parsed.data.revealAt);

    if (parsed.data.revealMode === "scheduled" && !revealAt) {
      return { ok: false, message: "Elige la fecha y hora del reveal." };
    }

    await updateRoomSettings(room.id, {
      minAmountCents: Math.round(parsed.data.minAmount * 100),
      currency: parsed.data.currency,
      revealMode: parsed.data.revealMode,
      revealAt: parsed.data.revealMode === "scheduled" ? revealAt : null,
    });

    revalidatePath(`/admin/${parsed.data.slug}`);
    revalidatePath(`/sala/${parsed.data.slug}`);

    return { ok: true, message: "Ajustes guardados." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function addExclusionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const slug = String(formData.get("slug") ?? "");
    const participantA = String(formData.get("participantA") ?? "");
    const participantB = String(formData.get("participantB") ?? "");
    const room = await requireAdminRoom(slug);
    await addExclusion(room.id, participantA, participantB);
    revalidatePath(`/admin/${slug}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function removeExclusionAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const slug = String(formData.get("slug") ?? "");
    const exclusionId = String(formData.get("exclusionId") ?? "");
    const room = await requireAdminRoom(slug);
    await removeExclusion(room.id, exclusionId);
    revalidatePath(`/admin/${slug}`);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function saveWishlistAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  try {
    const token = await getParticipantToken();

    if (!token) {
      return { ok: false, message: "Abre tu link personal para editar la lista." };
    }

    const session = await getParticipantSession(token);

    if (!session) {
      return { ok: false, message: "Tu link ya no es válido. Pídele otro al organizador." };
    }

    if (
      !(await rateLimit({
        key: `wishlist:${session.participant.id}`,
        limit: 60,
        windowSeconds: 60 * 60,
      }))
    ) {
      return { ok: false, message: "Demasiados intentos. Espera un poco." };
    }

    const labels = formData.getAll("label").map(String);
    const urls = formData.getAll("url").map(String);
    const entries: { label: string; url: string | null }[] = [];

    for (let index = 0; index < labels.length; index++) {
      const label = labels[index].trim();
      const url = (urls[index] ?? "").trim();

      if (!label && !url) continue;

      if (!label) {
        return { ok: false, message: "Cada link necesita una descripción." };
      }

      if (label.length > 120) {
        return { ok: false, message: "Acorta la descripción a 120 caracteres." };
      }

      if (url) {
        if (!/^https?:\/\//i.test(url) || url.length > 500) {
          return { ok: false, message: "El link debe empezar con http:// o https://" };
        }
      }

      entries.push({ label, url: url || null });
    }

    if (entries.length > 10) {
      return { ok: false, message: "Máximo 10 ideas por persona." };
    }

    await saveWishlist(session.room.id, session.participant.id, entries);
    revalidatePath(`/sala/${session.room.slug}`);

    return { ok: true, message: "Lista guardada." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
