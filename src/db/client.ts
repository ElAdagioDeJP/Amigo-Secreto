import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Client = PostgresJsDatabase<typeof schema>;

const globalForDb = globalThis as unknown as {
  sqlClient?: ReturnType<typeof postgres>;
  db?: Client;
};

function createClient(): Client {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Falta la variable de entorno DATABASE_URL");
  }

  const sqlClient = postgres(connectionString, { max: 10 });
  globalForDb.sqlClient = sqlClient;

  return drizzle(sqlClient, { schema });
}

function getClient(): Client {
  if (!globalForDb.db) {
    globalForDb.db = createClient();
  }

  return globalForDb.db;
}

export const db = new Proxy({} as Client, {
  get(_target, property) {
    const client = getClient();
    const value = Reflect.get(client, property, client);

    return typeof value === "function" ? value.bind(client) : value;
  },
}) as Client;
