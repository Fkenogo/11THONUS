// Minimal reproduction: the unmodified engine transaction helper, one server-side termination mid-query.
// Expected if the finding holds: the process dies with an unhandled 'error' event and never prints "survived".
import { createPostgresPool } from "../../../functions/src/infrastructure/postgres/postgresPool";
import { loadPostgresConfig } from "../../../functions/src/infrastructure/postgres/postgresConfig";
import { withPlatformTransaction } from "../../../functions/src/infrastructure/postgres/postgresTransaction";

const url = process.env.PLATFORM_POSTGRES_URL!;
const pool = createPostgresPool(loadPostgresConfig());
const killer = createPostgresPool(
  loadPostgresConfig({
    PLATFORM_ENV: "test",
    PLATFORM_POSTGRES_URL: url.replace(":55432/", ":55431/"),
  }),
);
setTimeout(async () => {
  await killer.query(
    "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE query LIKE 'SELECT pg_sleep%' AND pid <> pg_backend_pid()",
  );
}, 500);
try {
  await withPlatformTransaction(pool, (tx) => tx.query("SELECT pg_sleep(5)"));
} catch (e) {
  console.log("query rejected:", (e as Error).message);
}
setTimeout(async () => {
  console.log("survived");
  await pool.end();
  await killer.end();
}, 500);
