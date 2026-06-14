import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import postgres from "postgres";

const __dirname = dirname(fileURLToPath(import.meta.url));

export async function runMigrations() {
  const sql = postgres(process.env.DATABASE_URL!);
  try {
    const migration = readFileSync(join(__dirname, "migrations/001_init.sql"), "utf-8");
    await sql.unsafe(migration);
    console.log("[product-service] Migrations applied");
  } finally {
    await sql.end();
  }
}
