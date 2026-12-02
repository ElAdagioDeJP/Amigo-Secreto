import { existsSync } from "node:fs";
import assert from "node:assert/strict";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

async function main() {
  const { eq } = await import("drizzle-orm");
  const { db } = await import("../src/db/client");
  const { rooms, participants } = await import("../src/db/schema");
  const {
    createRoom,
    joinRoom,
    addParticipant,
    closeRoom,
    drawRoom,
    getParticipantSession,
    getAdminDashboard,
    addExclusion,
    regenerateParticipantToken,
  } = await import("../src/server/rooms");

  const created = await createRoom({
    name: "Sala de prueba",
    organizerName: "Organizador",
    minAmountCents: 50000,
    currency: "MXN",
    revealMode: "instant",
    revealAt: null,
  });

  const tokens = [created.participantToken];
  const names = ["Organizador"];

  for (const name of ["Ana", "Beto", "Carla"]) {
    const joined = await joinRoom(created.room.slug, name);
    tokens.push(joined.token);
    names.push(name);
  }

  const unclaimed = await addParticipant(created.room.id, "Dani");
  tokens.push(unclaimed.token);
  names.push("Dani");

  await closeRoom(created.room.id);

  try {
    await drawRoom(created.room.id, { force: false });
    assert.fail("El sorteo debió fallar: Dani no había reclamado su link");
  } catch (error) {
    assert.match(String(error), /no han abierto su link/);
  }

  await drawRoom(created.room.id, { force: true });

  const receivers = new Set<string>();

  for (let index = 0; index < tokens.length; index++) {
    const session = await getParticipantSession(tokens[index]);
    assert.ok(session, `sin sesión para ${names[index]}`);
    assert.equal(session.view.kind, "revealed");

    if (session.view.kind !== "revealed") continue;

    assert.notEqual(
      session.view.receiverName,
      names[index],
      `${names[index]} se regaló a sí mismo`,
    );

    receivers.add(session.view.receiverName);
  }

  assert.equal(receivers.size, names.length, "el sorteo no cubrió a todos");

  const dashboard = await getAdminDashboard(created.room.slug, created.adminToken);
  assert.ok(dashboard);
  assert.equal(dashboard.stats.total, 5);
  assert.equal(dashboard.stats.viewed, 5);

  try {
    await drawRoom(created.room.id, { force: true });
    assert.fail("El sorteo debió fallar: ya estaba sellado");
  } catch (error) {
    assert.match(String(error), /ya se hizo/);
  }

  const scheduled = await createRoom({
    name: "Sala programada",
    organizerName: "Jefa",
    minAmountCents: 30000,
    currency: "MXN",
    revealMode: "scheduled",
    revealAt: new Date(Date.now() + 60 * 60 * 1000),
  });

  for (const name of ["Dani", "Eva", "Fer"]) {
    await joinRoom(scheduled.room.slug, name);
  }

  await closeRoom(scheduled.room.id);
  await drawRoom(scheduled.room.id, { force: true });

  const scheduledSession = await getParticipantSession(scheduled.participantToken);
  assert.ok(scheduledSession);
  assert.equal(scheduledSession.view.kind, "scheduled");

  const exclusionRoom = await createRoom({
    name: "Sala con exclusiones",
    organizerName: "Pareja A",
    minAmountCents: 30000,
    currency: "MXN",
    revealMode: "instant",
    revealAt: null,
  });

  const couple = await joinRoom(exclusionRoom.room.slug, "Pareja B");
  await joinRoom(exclusionRoom.room.slug, "Solo C");
  await joinRoom(exclusionRoom.room.slug, "Solo D");

  const rows = await db
    .select()
    .from(participants)
    .where(eq(participants.roomId, exclusionRoom.room.id));

  const organizerRow = rows.find((row) => row.isOrganizer);
  assert.ok(organizerRow);

  await addExclusion(exclusionRoom.room.id, organizerRow.id, couple.participant.id);
  await closeRoom(exclusionRoom.room.id);
  await drawRoom(exclusionRoom.room.id, { force: true });

  const coupleSession = await getParticipantSession(couple.token);
  assert.ok(coupleSession);
  assert.equal(coupleSession.view.kind, "revealed");
  if (coupleSession.view.kind === "revealed") {
    assert.notEqual(coupleSession.view.receiverName, "Pareja B");
    assert.notEqual(coupleSession.view.receiverName, "Pareja A");
  }

  const regenerated = await regenerateParticipantToken(
    exclusionRoom.room.id,
    couple.participant.id,
  );
  const oldSession = await getParticipantSession(couple.token);
  assert.equal(oldSession, null, "el link viejo debió morir");
  const newSession = await getParticipantSession(regenerated);
  assert.ok(newSession);

  await db.delete(rooms).where(eq(rooms.id, created.room.id));
  await db.delete(rooms).where(eq(rooms.id, scheduled.room.id));
  await db.delete(rooms).where(eq(rooms.id, exclusionRoom.room.id));

  console.log(
    "flow-check -> sorteo, sellado, reveal programado, exclusiones y links OK",
  );
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("flow-check -> falló", error);
    process.exit(1);
  });
