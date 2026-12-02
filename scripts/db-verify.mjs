import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const journalPath = join("drizzle", "meta", "_journal.json");
const url = process.env.DATABASE_URL;

if (!url) {
  console.error("db:verify -> falta DATABASE_URL");
  process.exit(1);
}

if (!existsSync(journalPath)) {
  console.error(`db:verify -> falta ${journalPath}`);
  process.exit(1);
}

const journal = JSON.parse(readFileSync(journalPath, "utf8"));
const files = journal.entries.map((entry) => {
  const file = join("drizzle", `${entry.tag}.sql`);

  if (!existsSync(file)) {
    console.error(
      `db:verify -> ${entry.tag} está en el journal pero falta el .sql`,
    );
    process.exit(1);
  }

  return {
    tag: entry.tag,
    hash: createHash("sha256").update(readFileSync(file, "utf8")).digest("hex"),
  };
});

const sql = postgres(url, { max: 1 });

try {
  let applied;

  try {
    const rows = await sql`
      select hash from drizzle.__drizzle_migrations order by id
    `;
    applied = rows.map((row) => row.hash);
  } catch {
    console.error(
      "db:verify -> no existe drizzle.__drizzle_migrations. Corre db:migrate antes.",
    );
    process.exit(1);
  }

  const appliedSet = new Set(applied);
  const journalSet = new Set(files.map((file) => file.hash));

  const missing = files.filter((file) => !appliedSet.has(file.hash));
  const orphaned = applied.filter((hash) => !journalSet.has(hash));

  if (missing.length > 0) {
    console.error(
      `db:verify -> migraciones sin aplicar: ${missing.map((file) => file.tag).join(", ")}`,
    );
  }

  if (orphaned.length > 0) {
    console.error(
      `db:verify -> la base tiene ${orphaned.length} migración(es) que no existen en el repo`,
    );
  }

  if (missing.length > 0 || orphaned.length > 0) {
    process.exitCode = 1;
  } else {
    console.log(`db:verify -> ${files.length} migraciones aplicadas, sin huecos`);
  }
} catch (error) {
  console.error("db:verify -> falló", error);
  process.exitCode = 1;
} finally {
  await sql.end();
}
