/* global process, console */
import { Miniflare, convertV4MiniflareOptions } from "miniflare";
import { bundle } from "../build.mjs";
import path from "node:path";
const qa1 = path.resolve(import.meta.dirname, "../..");
const out = path.join(qa1, ".local/build/probe/worker.mjs");
await bundle(path.join(qa1, "harness/probe/worker.ts"), out, "worker");
const mf = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    scriptPath: out,
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    bindings: {
      FIRESTORE_EMULATOR_HOST: "127.0.0.1:55433",
      GCLOUD_PROJECT: "demo-11thonus",
      PLATFORM_ENV: "test",
    },
    host: "127.0.0.1",
  }),
);
const res = await mf.dispatchFetch("http://probe/?db=" + encodeURIComponent(process.argv[2]));
console.log(await res.text());
await mf.dispose();
