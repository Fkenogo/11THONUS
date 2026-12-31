// Synthetic fixtures through the real repository and command functions (as the existing suites do).
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { createCustomerIdentity } from "../../../../functions/src/domains/identity/repositories/customerIdentityRepository";
import { issueLoyaltyNumberForIdentity } from "../../../../functions/src/domains/loyaltyNumber/repositories/loyaltyNumberRepository";
import { createRewardProgram } from "../../../../functions/src/domains/rewardProgram/services/createRewardProgramCommand";
import { publishRewardProgramVersion } from "../../../../functions/src/domains/rewardProgram/services/publishRewardProgramVersionCommand";
import { insertQualifyingItem } from "../../../../functions/src/domains/qualifyingItem/repositories/qualifyingItemRepository";
import { insertCommercialAccount } from "../../../../functions/src/domains/commercial/repositories/commercialAccountRepository";
import { postCommercialLedgerEntry } from "../../../../functions/src/domains/commercial/services/postCommercialLedgerEntry";
import { withPlatformTransaction } from "../../../../functions/src/infrastructure/postgres/postgresTransaction";
import type { PlatformPostgresPool } from "../../../../functions/src/infrastructure/postgres/postgresPool";

export const db = getFirestore(getApps()[0] ?? initializeApp({ projectId: "demo-11thonus" }));
export const RUN = Date.now().toString(36);
let seq = 0,
  customerSeq = 0;
export const id = (p: string) => `${p}_${RUN}_${seq++}`;

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
function loyaltyNumber(i: number) {
  const d = (n: number) => String(2 + (n % 8));
  const h = Math.floor(i / 512);
  return `${LETTERS[Math.floor(h / 576) % 24]}${LETTERS[Math.floor(h / 24) % 24]}${LETTERS[h % 24]}${d(i >> 6)}${d(i >> 3)}${d(i)}`;
}

export type Customer = { customerId: string; ln: string };
export async function seedCustomer(): Promise<Customer> {
  const s = id("s"),
    customerId = id("cust");
  const ln = loyaltyNumber(++customerSeq);
  const actor = { actorType: "system" as const, actorId: "system" };
  const at = new Date("2026-09-28T00:00:00.000Z");
  await createCustomerIdentity(db, {
    eventId: `evt_c_${s}`,
    correlationId: `corr_c_${s}`,
    actor,
    occurredAt: at.toISOString(),
    customerIdentityId: customerId,
    initialAuthenticationReference: {
      referenceId: `authuid_${customerId}`,
      referenceType: "phone_otp",
      createdAt: at,
      createdBy: customerId,
    },
    createdAt: at,
    createdBy: customerId,
    idempotencyKey: `create_${s}`,
    requestHash: `hash_create_${s}`,
  });
  await issueLoyaltyNumberForIdentity(db, {
    eventId: `evt_ln_${s}`,
    correlationId: `corr_ln_${s}`,
    actor,
    occurredAt: at.toISOString(),
    customerIdentityId: customerId,
    assignedAt: at,
    createdBy: customerId,
    generator: { generateCandidate: () => ln },
    idempotencyKey: `key_ln_${s}`,
    requestHash: `hash_ln_${s}`,
  });
  return { customerId, ln };
}

export type World = { businessId: string; owner: string; programId: string; itemId: string };
export async function seedWorld(pool: PlatformPostgresPool, paidCapacity: number): Promise<World> {
  const businessId = id("biz"),
    owner = `owner_of_${businessId}`;
  const now = new Date();
  await db.collection("businesses").doc(businessId).set({
    id: businessId,
    businessCode: "BIZ45678X",
    ownerUserId: owner,
    displayName: "QA1 Synthetic Cafe",
    status: "active",
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  });
  await db.collection("businessBranches").doc(`branch_${businessId}`).set({
    businessId,
    displayName: "Main",
    countryCode: "RW",
    city: "Kigali",
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
  });
  await db
    .collection("businessMemberships")
    .doc(id("mem"))
    .set({ userId: owner, businessId, role: "owner", status: "active", permissions: [] });
  const item = await withPlatformTransaction(pool, (tx) =>
    insertQualifyingItem(tx, {
      businessId,
      name: "QA1 item",
      knowledgeNodeId: null,
      actorId: "qa1-seed",
    }),
  );
  const created = await createRewardProgram(db, pool, {
    userId: owner,
    idempotencyKey: id("key_prog"),
    correlationId: id("corr"),
    request: {
      businessId,
      displayName: "QA1 Club",
      rewardProgramCategoryId: null,
      rewardDescription: "Free item",
      multipleUnitsAllowed: true,
      sharedLoyaltyNumberAllowed: true,
      effectiveFrom: new Date("2026-09-28T00:00:00.000Z"),
      qualifyingItemIds: [item.id],
    } as never,
  });
  await publishRewardProgramVersion(db, pool, {
    userId: owner,
    request: { businessId, rewardProgramId: created.program.id, versionId: created.version.id },
    idempotencyKey: id("key_pub"),
    correlationId: id("corr"),
  });
  await withPlatformTransaction(pool, async (tx) => {
    await insertCommercialAccount(tx, {
      businessId,
      settlementMarket: "RW",
      commercialEffectiveFrom: new Date("2026-01-01T00:00:00.000Z"),
      correlationId: id("corr"),
    });
  });
  if (paidCapacity > 0) await addCapacity(pool, businessId, paidCapacity);
  return { businessId, owner, programId: created.program.id, itemId: item.id };
}
export async function addCapacity(pool: PlatformPostgresPool, businessId: string, units: number) {
  await withPlatformTransaction(pool, (tx) =>
    postCommercialLedgerEntry(tx, {
      businessId,
      entryType: "credit_grant",
      bucket: "paid",
      unitsDelta: units,
      idempotencyScopeKey: id("qa1:credit"),
      createdBy: "qa1",
      correlationId: id("corr"),
    }),
  );
}
export function recordArgs(w: World, c: Customer, quantity: number, key = id("key")) {
  return {
    userId: w.owner,
    key,
    corr: id("corr"),
    request: {
      businessId: w.businessId,
      rewardProgramId: w.programId,
      loyaltyNumberValue: c.ln,
      quantity,
      qualifyingItemId: w.itemId,
      purchaseDate: "2026-09-28T10:00:00.000Z",
    },
  };
}
export const verifyArgs = (c: Customer, purchaseId: string, key = id("key")) => ({
  customerId: c.customerId,
  purchaseId,
  key,
  corr: id("corr"),
});
export const redeemArgs = (w: World, rewardId: string, key = id("key")) => ({
  userId: w.owner,
  businessId: w.businessId,
  rewardId,
  key,
  corr: id("corr"),
});
