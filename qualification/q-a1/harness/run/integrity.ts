/* eslint-disable @typescript-eslint/no-explicit-any -- qualification harness: untyped wire payloads */
// Reconciliation from records (not command responses). Every query returns violating rows.
export const CHECKS: Record<string, { sql: string; label?: string }> = {
  U1_verified_purchase_without_exactly_one_matching_credit: {
    sql: `
    SELECT p.id FROM purchase_records p LEFT JOIN verified_units u ON u.purchase_record_id = p.id AND u.entry_type = 'credit'
     WHERE p.status = 'verified' GROUP BY p.id, p.quantity HAVING count(u.id) <> 1 OR sum(u.quantity) IS DISTINCT FROM p.quantity`,
  },
  U2_unit_quantity_not_fully_positioned_once: {
    sql: `
    SELECT u.id FROM verified_units u LEFT JOIN verified_unit_allocations a ON a.verified_unit_id = u.id
     WHERE u.entry_type = 'credit' GROUP BY u.id, u.quantity HAVING coalesce(sum(a.allocated_quantity),0) <> u.quantity`,
  },
  U3_unit_without_verified_source: {
    sql: `
    SELECT u.id FROM verified_units u LEFT JOIN purchase_records p ON p.id = u.purchase_record_id WHERE p.id IS NULL OR p.status <> 'verified'`,
  },
  U4_cycle_total_differs_from_positions_or_overfilled: {
    sql: `
    SELECT c.id FROM loyalty_cycles c LEFT JOIN verified_unit_allocations a ON a.loyalty_cycle_id = c.id AND a.state = 'allocated'
     GROUP BY c.id, c.allocated_units HAVING c.allocated_units <> coalesce(sum(a.allocated_quantity),0) OR c.allocated_units > 10`,
  },
  R1_reward_count_wrong_for_cycle_state: {
    sql: `
    SELECT c.id FROM loyalty_cycles c LEFT JOIN rewards r ON r.loyalty_cycle_id = c.id GROUP BY c.id, c.state, c.allocated_units
     HAVING count(r.id) <> CASE WHEN c.state IN ('reward_available','reward_redeemed') THEN 1 ELSE 0 END
         OR (c.state <> 'closed' AND (c.allocated_units = 10) <> (c.state <> 'active'))`,
  },
  R2_redemption_count_wrong_for_reward: {
    sql: `
    SELECT r.id FROM rewards r LEFT JOIN redemptions d ON d.reward_id = r.id GROUP BY r.id, r.state
     HAVING count(d.id) <> CASE WHEN r.state = 'redeemed' THEN 1 ELSE 0 END`,
  },
  L1_more_than_one_current_cycle: {
    label:
      "LEGACY (DEC-LOY-019): existing behaviour is one current cycle per customer and programme",
    sql: `
    SELECT customer_identity_id, reward_program_id FROM loyalty_cycles WHERE state IN ('active','reward_available') GROUP BY 1,2 HAVING count(*) > 1`,
  },
  C1_completed_circle_without_exactly_one_claim_and_unit: {
    sql: `
    SELECT r.id FROM rewards r LEFT JOIN commercial_consumption_claims k ON k.source_loyalty_cycle_id = r.loyalty_cycle_id
      LEFT JOIN commercial_consumption_events e ON e.claim_id = k.id
     GROUP BY r.id HAVING count(DISTINCT k.id) <> 1 OR count(e.id) <> 1 OR coalesce(sum(e.unit_count),0) <> 1`,
  },
  C2_claim_without_reward_or_event: {
    sql: `
    SELECT k.id FROM commercial_consumption_claims k LEFT JOIN rewards r ON r.id = k.source_reward_id
      LEFT JOIN commercial_consumption_events e ON e.claim_id = k.id WHERE r.id IS NULL OR e.id IS NULL`,
  },
  C3_account_counters_differ_from_ledger: {
    sql: `
    SELECT a.business_id FROM commercial_accounts a LEFT JOIN (
      SELECT business_id,
        coalesce(sum(units_delta) FILTER (WHERE bucket='paid' AND entry_type NOT IN ('capacity_reserved')),0) AS paid_delta
      FROM commercial_ledger_entries GROUP BY 1) l USING (business_id)
     WHERE a.paid_balance_units < 0 OR a.paid_reserved_units < 0 OR a.paid_reserved_units <> (
        SELECT count(*) FROM commercial_admission_blocks b WHERE b.business_id = a.business_id AND b.funding_bucket = 'paid'
          AND NOT EXISTS (SELECT 1 FROM commercial_consumption_events e WHERE e.earmark_id = b.id))`,
  },
  C4_balance_differs_from_grants_less_consumption: {
    sql: `
    SELECT a.business_id FROM commercial_accounts a WHERE a.paid_balance_units <>
      (SELECT coalesce(sum(units_delta),0) FROM commercial_ledger_entries l WHERE l.business_id=a.business_id AND l.entry_type='credit_grant')
      - (SELECT count(*) FROM commercial_consumption_events e WHERE e.business_id=a.business_id AND e.bucket='paid')`,
  },
  I1_idempotency_left_processing: {
    sql: `SELECT idempotency_key FROM idempotency_keys WHERE status <> 'completed'`,
  },
  I2_duplicate_outbox_event: {
    sql: `SELECT aggregate_id, event_type FROM purchase_outbox GROUP BY 1,2 HAVING count(*) > 1`,
  },
  I3_verified_purchase_missing_outbox_or_record_event: {
    sql: `
    SELECT p.id FROM purchase_records p WHERE p.status='verified' AND (
      NOT EXISTS (SELECT 1 FROM purchase_outbox o WHERE o.aggregate_id::text = p.id::text AND o.event_type='purchase_verified')
      OR (SELECT count(*) FROM purchase_record_events e WHERE e.purchase_record_id=p.id AND e.to_status='verified') <> 1)`,
  },
};

export async function runChecks(q: (sql: string) => Promise<any[]>) {
  const out: Record<string, { violations: number; sample?: any[]; label?: string }> = {};
  for (const [name, c] of Object.entries(CHECKS)) {
    const rows = await q(c.sql);
    out[name] = {
      violations: rows.length,
      ...(rows.length ? { sample: rows.slice(0, 3) } : {}),
      ...(c.label ? { label: c.label } : {}),
    };
  }
  return out;
}
