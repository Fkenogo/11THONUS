/* global process, console */
// Hosts the worker bundle in local workerd on 127.0.0.1:55438 (Node 22, required by wrangler/miniflare).
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
const mf = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    scriptPath: process.argv[2],
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    bindings: { PLATFORM_ENV: "test" },
    host: "127.0.0.1",
    port: 55438,
  }),
);
await mf.ready;
console.log("ready");
