// L3/L4 executor: the unmodified PostgreSQL engine paths inside local workerd.
// Operations that require firebase-admin Firestore (record, redeem, processor wiring) are not offered:
// firestore-probe evidence shows Firestore cannot run in workerd (dynamic code generation).
import { createPostgresPool } from "../../../../functions/src/infrastructure/postgres/postgresPool";
import { describeError, pgOp, type Op } from "./pgOps";

export default {
  async fetch(request: Request): Promise<Response> {
    const op = (await request.json()) as Op;
    if (op.op === "runtime")
      return Response.json({ ok: true, result: { userAgent: navigator.userAgent } });
    const pool = createPostgresPool({
      connectionString: op.dbUrl,
      environment: "test",
      ssl: false,
      poolMax: 1,
      idleTimeoutMillis: 1000,
      connectionTimeoutMillis: 5000,
    });
    try {
      return Response.json({ ok: true, result: await pgOp(pool, op) });
    } catch (e) {
      return Response.json({ ok: false, error: describeError(e) });
    } finally {
      await pool.end().catch(() => {});
    }
  },
};
