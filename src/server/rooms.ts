import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db/client";
import {
  assignments,
  exclusions,
  participants,
  rooms,
  wishlistItems,
  type Participant,
  type Room,
} from "@/db/schema";
import { decryptAssignment, encryptAssignment } from "@/lib/crypto";
import { env } from "@/lib/env";
import { DrawImpossibleError, drawAssignments } from "@/lib/draw";
import { generateSlug, generateToken, hashToken } from "@/lib/tokens";
import { AppError } from "./errors";
import type {
  AdminDashboard,
  ParticipantSession,
  ParticipantView,
  PublicParticipant,
  RoomHeader,
  WishlistEntry,
} from "./types";

type CreateRoomInput = {
  name: string;
  organizerName: string;
  minAmountCents: number;
  currency: string;
  revealMode: "instant" | "scheduled";
  revealAt: Date | null;
};

export function toRoomHeader(room: Room): RoomHeader {
  return {
    id: room.id,
    slug: room.slug,
    name: room.name,
    status: room.status,
    currency: room.currency,
    minAmountCents: room.minAmountCents,
    revealMode: room.revealMode,
    revealAt: room.revealAt,
    drawnAt: room.drawnAt,
  };
}

function toPublicParticipant(participant: Participant): PublicParticipant {
  return {
    id: participant.id,
    displayName: participant.displayName,
    isOrganizer: participant.isOrganizer,
    claimed: participant.claimedAt !== null,
    viewed: participant.viewedAt !== null,
  };
}

export async function getRoomBySlug(slug: string): Promise<Room | null> {
  const [room] = await db.select().from(rooms).where(eq(rooms.slug, slug)).limit(1);
  return room ?? null;
}

export async function getPublicRoom(slug: string) {
  const room = await getRoomBySlug(slug);
  if (!room) return null;

  const rows = await db
    .select()
    .from(participants)
    .where(eq(participants.roomId, room.id))
    .orderBy(asc(participants.joinedAt));

  return {
    room: toRoomHeader(room),
    participants: rows.map(toPublicParticipant),
  };
}

export async function createRoom(input: CreateRoomInput) {
  const adminToken = generateToken();
  const organizerToken = generateToken();

  for (let attempt = 0; attempt < 5; attempt++) {
    const slug = generateSlug();

    try {
      const room = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(rooms)
          .values({
            slug,
            name: input.name,
            adminTokenHash: hashToken(adminToken),
            currency: input.currency,
            minAmountCents: input.minAmountCents,
            revealMode: input.revealMode,
            revealAt: input.revealAt,
          })
          .returning();

        await tx.insert(participants).values({
          roomId: created.id,
          displayName: input.organizerName,
          tokenHash: hashToken(organizerToken),
          isOrganizer: true,
          claimedAt: new Date(),
        });

        return created;
      });

      return { room, adminToken, participantToken: organizerToken };
    } catch (error) {
      if (uniqueViolation(error) === "rooms_slug_key") continue;
      throw error;
    }
  }

  throw new AppError("No pudimos generar un código para la sala. Intenta de nuevo.");
}

export async function joinRoom(slug: string, displayName: string) {
  const room = await getRoomBySlug(slug);
  if (!room) throw new AppError("Esa sala no existe.");
  if (room.status !== "open") throw new AppError("La lista ya está cerrada.");

  const token = generateToken();

  try {
    const [participant] = await db
      .insert(participants)
      .values({
        roomId: room.id,
        displayName,
        tokenHash: hashToken(token),
        claimedAt: new Date(),
      })
      .returning();

    return { room, participant, token };
  } catch (error) {
    if (uniqueViolation(error)?.includes("participants_room_name_key")) {
      throw new AppError("Ese nombre ya está en la lista.");
    }
    throw error;
  }
}

export async function addParticipant(roomId: string, displayName: string) {
  const room = await requireRoom(roomId);
  if (room.status === "drawn") throw new AppError("El sorteo ya se hizo.");

  const token = generateToken();

  try {
    const [participant] = await db
      .insert(participants)
      .values({
        roomId,
        displayName,
        tokenHash: hashToken(token),
      })
      .returning();

    return { participant, token };
  } catch (error) {
    if (uniqueViolation(error)?.includes("participants_room_name_key")) {
      throw new AppError("Ese nombre ya está en la lista.");
    }
    throw error;
  }
}

export async function removeParticipant(roomId: string, participantId: string) {
  const room = await requireRoom(roomId);
  if (room.status === "drawn") throw new AppError("El sorteo ya se hizo.");

  const [participant] = await db
    .select()
    .from(participants)
    .where(and(eq(participants.id, participantId), eq(participants.roomId, roomId)))
    .limit(1);

  if (!participant) throw new AppError("Esa persona no está en la sala.");
  if (participant.isOrganizer) throw new AppError("No puedes quitar al organizador.");

  await db.delete(participants).where(eq(participants.id, participantId));
}

export async function regenerateParticipantToken(
  roomId: string,
  participantId: string,
) {
  const token = generateToken();

  const [participant] = await db
    .update(participants)
    .set({ tokenHash: hashToken(token), claimedAt: null })
    .where(and(eq(participants.id, participantId), eq(participants.roomId, roomId)))
    .returning();

  if (!participant) throw new AppError("Esa persona no está en la sala.");
  return token;
}

export async function closeRoom(roomId: string) {
  const room = await requireRoom(roomId);
  if (room.status !== "open") throw new AppError("La lista ya no está abierta.");

  await db
    .update(rooms)
    .set({ status: "closed" })
    .where(eq(rooms.id, roomId));
}

export async function reopenRoom(roomId: string) {
  const room = await requireRoom(roomId);
  if (room.status !== "closed") throw new AppError("La lista no se puede reabrir.");

  await db
    .update(rooms)
    .set({ status: "open" })
    .where(eq(rooms.id, roomId));
}

export async function updateRoomSettings(
  roomId: string,
  input: {
    minAmountCents: number;
    currency: string;
    revealMode: "instant" | "scheduled";
    revealAt: Date | null;
  },
) {
  const room = await requireRoom(roomId);
  if (room.status === "drawn") throw new AppError("El sorteo ya se hizo.");

  await db
    .update(rooms)
    .set({
      minAmountCents: input.minAmountCents,
      currency: input.currency,
      revealMode: input.revealMode,
      revealAt: input.revealAt,
    })
    .where(eq(rooms.id, roomId));
}

export async function saveWishlist(
  roomId: string,
  participantId: string,
  entries: { label: string; url: string | null }[],
) {
  const room = await requireRoom(roomId);
  if (room.status === "drawn") {
    throw new AppError("El sorteo ya se hizo. La lista quedó guardada.");
  }

  await db.transaction(async (tx) => {
    await tx
      .delete(wishlistItems)
      .where(eq(wishlistItems.participantId, participantId));

    if (entries.length > 0) {
      await tx.insert(wishlistItems).values(
        entries.map((entry, index) => ({
          participantId,
          label: entry.label,
          url: entry.url,
          position: index,
        })),
      );
    }
  });
}

export async function getWishlist(participantId: string): Promise<WishlistEntry[]> {
  const rows = await db
    .select()
    .from(wishlistItems)
    .where(eq(wishlistItems.participantId, participantId))
    .orderBy(asc(wishlistItems.position));

  return rows.map((row) => ({ id: row.id, label: row.label, url: row.url }));
}

export async function addExclusion(roomId: string, a: string, b: string) {
  const room = await requireRoom(roomId);
  if (room.status === "drawn") throw new AppError("El sorteo ya se hizo.");
  if (a === b) throw new AppError("Elige dos personas distintas.");

  const rows = await db
    .select({ id: participants.id })
    .from(participants)
    .where(eq(participants.roomId, roomId));

  const ids = new Set(rows.map((row) => row.id));
  if (!ids.has(a) || !ids.has(b)) {
    throw new AppError("Esas personas no están en la sala.");
  }

  await db
    .insert(exclusions)
    .values({ roomId, participantA: a, participantB: b })
    .onConflictDoNothing();
}

export async function removeExclusion(roomId: string, exclusionId: string) {
  await db
    .delete(exclusions)
    .where(and(eq(exclusions.id, exclusionId), eq(exclusions.roomId, roomId)));
}

export async function drawRoom(roomId: string, options: { force: boolean }) {
  try {
    await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${roomId}))`);

      const [room] = await tx
        .select()
        .from(rooms)
        .where(eq(rooms.id, roomId))
        .for("update")
        .limit(1);

      if (!room) throw new AppError("Esa sala no existe.");
      if (room.status === "drawn") throw new AppError("El sorteo ya se hizo.");
      if (room.status !== "closed") throw new AppError("Cierra la lista antes de sortear.");

      const rows = await tx
        .select()
        .from(participants)
        .where(eq(participants.roomId, roomId));

      if (rows.length < 3) {
        throw new AppError("Necesitas al menos 3 personas para sortear.");
      }

      const unclaimed = rows.filter((row) => row.claimedAt === null).length;
      if (unclaimed > 0 && !options.force) {
        throw new AppError(
          `Hay ${unclaimed} persona(s) que no han abierto su link. Confirma el sorteo igual.`,
        );
      }

      const blocked = await tx
        .select()
        .from(exclusions)
        .where(eq(exclusions.roomId, roomId));

      const exclusionsByParticipant = new Map<string, string[]>();
      for (const row of blocked) {
        exclusionsByParticipant.set(row.participantA, [
          ...(exclusionsByParticipant.get(row.participantA) ?? []),
          row.participantB,
        ]);
        exclusionsByParticipant.set(row.participantB, [
          ...(exclusionsByParticipant.get(row.participantB) ?? []),
          row.participantA,
        ]);
      }

      let result;
      try {
        result = drawAssignments(
          rows.map((row) => ({
            id: row.id,
            exclusions: exclusionsByParticipant.get(row.id) ?? [],
          })),
        );
      } catch (error) {
        if (error instanceof DrawImpossibleError) {
          throw new AppError(
            "Las exclusiones hacen imposible el sorteo. Quita alguna e intenta de nuevo.",
          );
        }
        throw error;
      }

      await tx.delete(assignments).where(eq(assignments.roomId, roomId));

      await tx.insert(assignments).values(
        result.map((pair) => ({
          roomId,
          giverId: pair.giverId,
          ciphertext: encryptAssignment(
            roomId,
            { receiverId: pair.receiverId },
            env.APP_SECRET,
          ),
        })),
      );

      await tx
        .update(rooms)
        .set({ status: "drawn", drawnAt: new Date() })
        .where(eq(rooms.id, roomId));
    });
  } catch (error) {
    if (isUniqueViolationOnAssignments(error)) {
      throw new AppError("El sorteo ya se hizo.");
    }
    throw error;
  }
}

export async function getParticipantSession(
  token: string,
  slug?: string,
): Promise<ParticipantSession | null> {
  const rows = await db
    .select({ participant: participants, room: rooms })
    .from(participants)
    .innerJoin(rooms, eq(participants.roomId, rooms.id))
    .where(eq(participants.tokenHash, hashToken(token)))
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  if (slug && row.room.slug !== slug) return null;

  return buildParticipantSession(row.participant, row.room);
}

export async function claimParticipant(token: string) {
  const hash = hashToken(token);

  const [participant] = await db
    .update(participants)
    .set({ claimedAt: sql`coalesce(${participants.claimedAt}, now())` })
    .where(eq(participants.tokenHash, hash))
    .returning();

  if (!participant) return null;

  const room = await requireRoom(participant.roomId);
  return { participant, room };
}

export async function findRoomByAdminToken(token: string) {
  const [room] = await db
    .select()
    .from(rooms)
    .where(eq(rooms.adminTokenHash, hashToken(token)))
    .limit(1);

  return room ?? null;
}

export async function getRoomForAdmin(slug: string, token: string) {
  const [room] = await db
    .select()
    .from(rooms)
    .where(
      and(eq(rooms.slug, slug), eq(rooms.adminTokenHash, hashToken(token))),
    )
    .limit(1);

  return room ?? null;
}

export async function getAdminDashboard(
  slug: string,
  token: string,
): Promise<AdminDashboard | null> {
  const room = await getRoomForAdmin(slug, token);
  if (!room) return null;

  const [rows, blocked] = await Promise.all([
    db
      .select()
      .from(participants)
      .where(eq(participants.roomId, room.id))
      .orderBy(asc(participants.joinedAt)),
    db
      .select()
      .from(exclusions)
      .where(eq(exclusions.roomId, room.id)),
  ]);

  return {
    room: toRoomHeader(room),
    participants: rows.map(toPublicParticipant),
    exclusions: blocked.map((row) => ({
      id: row.id,
      participantA: row.participantA,
      participantB: row.participantB,
    })),
    stats: {
      total: rows.length,
      claimed: rows.filter((row) => row.claimedAt !== null).length,
      viewed: rows.filter((row) => row.viewedAt !== null).length,
    },
  };
}

async function buildParticipantSession(
  participant: Participant,
  room: Room,
): Promise<ParticipantSession> {
  const [myWishlist, view] = await Promise.all([
    getWishlist(participant.id),
    buildParticipantView(participant, room),
  ]);

  return {
    participant: {
      id: participant.id,
      displayName: participant.displayName,
      isOrganizer: participant.isOrganizer,
    },
    room: toRoomHeader(room),
    view,
    myWishlist,
  };
}

async function buildParticipantView(
  participant: Participant,
  room: Room,
): Promise<ParticipantView> {
  if (room.status !== "drawn" || !room.drawnAt) {
    return { kind: "waiting" };
  }

  const revealAt = room.revealAt;

  if (room.revealMode === "scheduled") {
    if (!revealAt || revealAt.getTime() > Date.now()) {
      return {
        kind: "scheduled",
        revealAt: revealAt ?? new Date(),
      };
    }
  }

  const [assignment] = await db
    .select({ ciphertext: assignments.ciphertext })
    .from(assignments)
    .where(eq(assignments.giverId, participant.id))
    .limit(1);

  if (!assignment) {
    throw new AppError("El sorteo todavía no está listo.");
  }

  const payload = decryptAssignment(room.id, assignment.ciphertext, env.APP_SECRET);

  const [receiver] = await db
    .select()
    .from(participants)
    .where(
      and(
        eq(participants.id, payload.receiverId),
        eq(participants.roomId, room.id),
      ),
    )
    .limit(1);

  if (!receiver) {
    throw new AppError("El sorteo está incompleto. Contacta al organizador.");
  }

  if (participant.viewedAt === null) {
    await db
      .update(participants)
      .set({ viewedAt: new Date() })
      .where(
        and(eq(participants.id, participant.id), isNull(participants.viewedAt)),
      );
  }

  return {
    kind: "revealed",
    receiverName: receiver.displayName,
    wishlist: await getWishlist(receiver.id),
  };
}

async function requireRoom(roomId: string): Promise<Room> {
  const [room] = await db.select().from(rooms).where(eq(rooms.id, roomId)).limit(1);
  if (!room) throw new AppError("Esa sala no existe.");
  return room;
}

function uniqueViolation(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === "23505"
  ) {
    return (error as { constraint_name?: string }).constraint_name ?? "";
  }

  return null;
}

function isUniqueViolationOnAssignments(error: unknown) {
  return uniqueViolation(error)?.includes("assignments_giver_key") ?? false;
}
