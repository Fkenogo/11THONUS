#!/usr/bin/env bash
# One command per lane: harness/lane.sh L1|L2|L3|L4 [--reps N] [--only C1,C5] [--skip-load]
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
lane="$1"
for p in 55433 55437 55438; do
  if lsof -nP -iTCP:$p -sTCP:LISTEN >/dev/null; then echo "port $p busy; abort" >&2; exit 1; fi
done
"$QA1/harness/db.sh" "qa1_cases_$(echo "$lane" | tr A-Z a-z)"
B="$QA1/.local/build"
node "$QA1/harness/build.mjs" "$QA1/harness/run/main.ts" "$B/orchestrator.mjs" node
node "$QA1/harness/build.mjs" "$QA1/harness/executor/node.ts" "$B/node-executor.mjs" node
node "$QA1/harness/build.mjs" "$QA1/harness/executor/worker.ts" "$B/worker.mjs" worker
export QA1 NODE20_BIN NODE22_BIN
"$QA1/harness/with-emulator.sh" "cd '$QA1' && node .local/build/orchestrator.mjs $*"
