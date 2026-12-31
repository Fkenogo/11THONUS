#!/usr/bin/env bash
# harness/repro.sh L1|L2
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
"$QA1/harness/db.sh" qa1_repro
node "$QA1/harness/build.mjs" "$QA1/harness/repro-client-error.ts" "$QA1/.local/build/repro.mjs" node
PLATFORM_POSTGRES_URL="$(url_for "$1" repro)" node "$QA1/.local/build/repro.mjs" 2>&1 | grep -E "query rejected|survived|Unhandled|^Error|Connection terminated|terminating" | head -8
echo "exit ${PIPESTATUS[0]}"
