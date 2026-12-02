import { existsSync } from "node:fs";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const LOCK_ID = 827641;

async function main() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    console.error("db:migrate -> falta DATABASE_URL");
    process.exit(1);
  }

  const sql = postgres(url, { max: 1 });
  const db = drizzle(sql);

  try {
    await sql`select pg_advisory_lock(${LOCK_ID})`;

    const before = await appliedCount(sql);
    await migrate(db, { migrationsFolder: "drizzle" });
    const after = await appliedCount(sql);

    console.log(
      `db:migrate -> ${after - before} migraciones aplicadas (${after} en total)`,
    );
  } finally {
    await sql`select pg_advisory_unlock(${LOCK_ID})`;
    await sql.end();
  }
}

async function appliedCount(client: ReturnType<typeof postgres>) {
  try {
    const rows = await client<{ count: number }[]>`
      select count(*)::int as count from drizzle.__drizzle_migrations
    `;
    return rows[0]?.count ?? 0;
  } catch {
    return 0;
  }
}

main().catch((error) => {
  console.error("db:migrate -> falló", error);
  process.exit(1);
});
