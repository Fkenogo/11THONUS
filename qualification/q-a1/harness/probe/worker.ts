// Runtime-support probe for L3/L4: does the unmodified dependency chain run in workerd?
import { initializeApp, getApps } from "firebase-admin/app";
import { initializeFirestore } from "firebase-admin/firestore";
import { createPostgresPool } from "../../../../functions/src/infrastructure/postgres/postgresPool";
import { recordPurchase } from "../../../../functions/src/domains/purchase/services/recordPurchaseCommand";

export default {
  async fetch(request: Request): Promise<Response> {
    const out: Record<string, string> = { engineImport: typeof recordPurchase };
    const step = async (name: string, fn: () => Promise<unknown>) => {
      try {
        out[name] = String(
          await Promise.race([
            fn(),
            new Promise((_, r) => setTimeout(() => r(new Error("timeout 15s")), 15000)),
          ]),
        );
      } catch (e) {
        out[name] = "ERROR " + ((e as Error).stack ?? String(e)).slice(0, 900);
      }
    };
    await step("pg", async () => {
      const pool = createPostgresPool({
        connectionString: new URL(request.url).searchParams.get("db")!,
        environment: "test",
        ssl: false,
        poolMax: 1,
        idleTimeoutMillis: 1000,
        connectionTimeoutMillis: 5000,
      });
      const r = await pool.query("select 1 as ok");
      await pool.end();
      return r.rows[0].ok;
    });
    await step("firestoreWriteRead", async () => {
      const app = getApps()[0] ?? initializeApp({ projectId: "demo-11thonus" });
      const db = initializeFirestore(app, { preferRest: true });
      await db.collection("probe").doc("a").set({ v: 1 });
      return (await db.collection("probe").doc("a").get()).data()?.v;
    });
    await step("firestoreTransactionQuery", async () => {
      const db = initializeFirestore(getApps()[0]!, { preferRest: true });
      return db.runTransaction(
        async (tx) => (await tx.get(db.collection("probe").where("v", "==", 1))).size,
      );
    });
    return Response.json(out);
  },
};
