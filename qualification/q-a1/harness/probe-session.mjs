/* global process, console, URL */
// Opens many concurrent pooled transactions and reports session_replication_role on the servers reached.
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../functions/package.json", import.meta.url));
const { Client } = require("pg");
const url = process.argv[2];
const clients = await Promise.all(
  Array.from({ length: 30 }, async () => {
    const c = new Client({ connectionString: url });
    await c.connect();
    await c.query("BEGIN");
    return c;
  }),
);
const roles = await Promise.all(
  clients.map(
    async (c) => (await c.query("SHOW session_replication_role")).rows[0].session_replication_role,
  ),
);
await Promise.all(
  clients.map(async (c) => {
    await c.query("COMMIT");
    await c.end();
  }),
);
const counts = {};
for (const r of roles) counts[r] = (counts[r] ?? 0) + 1;
console.log("server session_replication_role " + JSON.stringify(counts));
