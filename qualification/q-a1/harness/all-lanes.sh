#!/usr/bin/env bash
# Full runs, sequential (lanes share ports). Fresh stack per lane so no pooled session state carries over.
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
for l in L1 L2 L3 L4; do
  "$QA1/harness/stack.sh" stop >/dev/null 2>&1; "$QA1/harness/stack.sh" start >/dev/null
  mkdir -p "$QA1/evidence/$l"
  start=$(date -u +%FT%TZ)
  "$QA1/harness/lane.sh" "$l" > "$QA1/evidence/$l/lane.log" 2>&1
  echo "$l exit=$? start=$start end=$(date -u +%FT%TZ)" | tee -a "$QA1/evidence/lane-runs.txt"
done
