/* global process */
// Bundles harness + unmodified engine sources for workerd (L3/L4). Resolution only; no aliasing or stubbing.
import * as esbuild from "esbuild";
import path from "node:path";
import { fileURLToPath } from "node:url";
const qa1 = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const fnModules = path.join(qa1, "../../functions/node_modules");
export async function bundle(entry, outfile, platform) {
  const banner =
    platform === "worker"
      ? "import { createRequire as __cr } from 'node:module'; const require = __cr('/'); const __filename = '/worker.js'; const __dirname = '/';"
      : "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url); import { fileURLToPath as __f } from 'node:url'; import { dirname as __d } from 'node:path'; const __filename = __f(import.meta.url); const __dirname = __d(__filename);";
  await esbuild.build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    target: "es2022",
    nodePaths: [fnModules],
    external: ["cloudflare:*", "pg-native", ...(platform === "node" ? ["miniflare"] : [])],
    conditions: platform === "worker" ? ["workerd"] : [],
    banner: { js: banner },
    logLevel: "error",
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [entry, outfile, platform] = process.argv.slice(2);
  await bundle(path.resolve(entry), path.resolve(outfile), platform);
}
