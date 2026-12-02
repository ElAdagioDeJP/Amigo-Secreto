import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const LOCK_ID = 827641;
const url = process.env.DATABASE_URL;

if (!url) {
  console.error("db:migrate -> falta DATABASE_URL");
  process.exit(1);
}

const sql = postgres(url, { max: 1 });
const db = drizzle(sql);

async function appliedCount() {
  try {
    const rows = await sql`
      select count(*)::int as count from drizzle.__drizzle_migrations
    `;
    return rows[0]?.count ?? 0;
  } catch {
    return 0;
  }
}

try {
  await sql`select pg_advisory_lock(${LOCK_ID})`;

  const before = await appliedCount();
  await migrate(db, { migrationsFolder: "drizzle" });
  const after = await appliedCount();

  console.log(
    `db:migrate -> ${after - before} migraciones aplicadas (${after} en total)`,
  );
} catch (error) {
  console.error("db:migrate -> falló", error);
  process.exitCode = 1;
} finally {
  await sql`select pg_advisory_unlock(${LOCK_ID})`;
  await sql.end();
}
