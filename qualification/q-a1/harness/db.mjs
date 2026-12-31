/* global process, URL */
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../functions/package.json", import.meta.url));
const { Client } = require("pg");
const [cmd, name] = process.argv.slice(2);
if (cmd !== "recreate" || !/^qa1_[a-z0-9_]+$/.test(name)) throw new Error("refusing");
const c = new Client({ connectionString: "postgres://postgres:postgres@127.0.0.1:55431/postgres" });
await c.connect();
await c.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
await c.query(`CREATE DATABASE ${name}`);
await c.end();
