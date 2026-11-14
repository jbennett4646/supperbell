// Applies new files in supabase/migrations/ to the online database. Runs as
// part of every production build on Vercel, so the database always matches
// the code. Skips itself everywhere else (local development uses
// `npm run db:reset` instead).
//
// It records what it has applied in the same table the Supabase CLI uses
// (supabase_migrations.schema_migrations), so the two never disagree.
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const url = process.env.POSTGRES_URL;
if (process.env.VERCEL_ENV !== "production" || !url) {
  console.log("[migrate] Not a production build; skipping database changes.");
  process.exit(0);
}

// Supabase's pooler uses a certificate Node doesn't know, so connect over
// encrypted TLS without checking it against public authorities. (A local
// test database has no TLS at all.)
const parsed = new URL(url);
parsed.searchParams.delete("sslmode"); // We set TLS options ourselves below.
const connectionString = parsed.toString();
const local = ["localhost", "127.0.0.1"].includes(parsed.hostname);
const client = new pg.Client({
  connectionString,
  ssl: local ? false : { rejectUnauthorized: false },
});
await client.connect();

await client.query(`
  create schema if not exists supabase_migrations;
  create table if not exists supabase_migrations.schema_migrations (
    version text primary key, statements text[], name text
  );
`);

const dir = path.join(process.cwd(), "supabase", "migrations");
const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
const { rows } = await client.query("select version from supabase_migrations.schema_migrations");
const applied = new Set(rows.map((r) => r.version));

let count = 0;
for (const file of files) {
  const [version, ...rest] = path.basename(file, ".sql").split("_");
  if (applied.has(version)) continue;
  const sql = await readFile(path.join(dir, file), "utf8");
  console.log(`[migrate] Applying ${file}`);
  try {
    await client.query("begin");
    // Two builds at once take turns instead of both applying the same file.
    await client.query("select pg_advisory_xact_lock(4242)");
    const again = await client.query(
      "select 1 from supabase_migrations.schema_migrations where version = $1",
      [version],
    );
    if (again.rowCount === 0) {
      await client.query(sql);
      await client.query(
        "insert into supabase_migrations.schema_migrations (version, name) values ($1, $2)",
        [version, rest.join("_")],
      );
      count++;
    }
    await client.query("commit");
  } catch (err) {
    await client.query("rollback");
    console.error(`[migrate] ${file} failed; nothing from it was applied.`);
    throw err;
  }
}

console.log(`[migrate] Done. ${count} new, ${files.length - count} already applied.`);
await client.end();
