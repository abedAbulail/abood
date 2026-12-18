import "server-only";
import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";

const globalDb = globalThis as unknown as { portfolioPool?: Pool };
export function database() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not configured");
  if (!globalDb.portfolioPool) {
    globalDb.portfolioPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 15000, idleTimeoutMillis: 10000 });
    globalDb.portfolioPool.on("error", () => console.error("Database connection interrupted"));
    attachDatabasePool(globalDb.portfolioPool);
  }
  return globalDb.portfolioPool;
}
export async function query<T extends import("pg").QueryResultRow = import("pg").QueryResultRow>(sql: string, values: unknown[] = []) {
  return (await database().query<T>(sql, values)).rows;
}
