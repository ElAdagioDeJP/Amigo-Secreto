import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db/client";
import { getRedis } from "@/lib/redis";

export async function GET() {
  await connection();

  try {
    await db.execute(sql`select 1`);
    await getRedis().ping();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
