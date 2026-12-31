/* eslint-disable @typescript-eslint/no-explicit-any -- qualification harness: untyped wire payloads */
// PostgreSQL-only engine operations. Calls the unmodified modules; nothing is stubbed.
// verifyPurchase declares its Firestore argument as `_db` and never reads it, so none is supplied.
import type { PlatformPostgresPool } from "../../../../functions/src/infrastructure/postgres/postgresPool";
import { verifyPurchase } from "../../../../functions/src/domains/purchase/services/verifyPurchaseCommand";
import { reevaluatePendingAdmissions } from "../../../../functions/src/domains/purchase/services/reevaluatePendingAdmissions";
import { reconcileCommercialConsumption } from "../../../../functions/src/domains/commercial/services/reconcileCommercialConsumption";
import {
  admissionEarmarkResolver,
  createCommercialAdmissionPort,
} from "../../../../functions/src/composition/commercialAdmissionBinding";

export type Op = { op: string; args: any; dbUrl: string };

export async function pgOp(pool: PlatformPostgresPool, op: Op): Promise<any> {
  const a = op.args;
  if (op.op === "verify") {
    const r: any = await verifyPurchase(undefined as never, pool, {
      customerIdentityId: a.customerId,
      request: { purchaseRecordId: a.purchaseId },
      idempotencyKey: a.key,
      correlationId: a.corr,
      admissionGateMode: "enforce",
      commercialAdmission: createCommercialAdmissionPort(),
    });
    return {
      outcome: r.outcome ?? "admitted",
      purchaseId: r.purchase.id,
      verifiedUnitId: r.verifiedUnit?.id ?? null,
    };
  }
  if (op.op === "processHeldCore") {
    const r = await reevaluatePendingAdmissions(pool, {
      businessId: a.businessId,
      port: createCommercialAdmissionPort(),
      correlationId: a.corr,
    });
    return {
      admitted: r.admittedCount,
      held: r.heldCount,
      failed: r.failedCount,
      notPending: r.notPendingCount,
    };
  }
  if (op.op === "reconcile") {
    const r = await reconcileCommercialConsumption(pool, {
      correlationId: a.corr,
      businessId: a.businessId,
      limit: 500,
      earmarkResolver: admissionEarmarkResolver,
    });
    return { ...r, metrics: { ...r.metrics, asOf: undefined } };
  }
  throw Object.assign(new Error(`unsupported op ${op.op}`), { code: "QA1_UNSUPPORTED" });
}

export function describeError(e: any) {
  return {
    code: e?.category ? `${e.name}:${e.category}` : String(e?.code ?? e?.name ?? "Error"),
    message: String(e?.message ?? e).slice(0, 300),
  };
}
