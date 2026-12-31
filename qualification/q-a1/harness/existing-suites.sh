#!/usr/bin/env bash
# Run the unmodified functions/ PostgreSQL suites on lane L1 (direct) or L2 (PgBouncer).
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
lane="$1"; [[ "$lane" == L1 || "$lane" == L2 ]] || { echo "L1|L2" >&2; exit 2; }
db="suites_$(echo "$lane" | tr A-Z a-z)"
"$QA1/harness/db.sh" "qa1_$db" || exit 1
url="$(url_for "$lane" "$db")"
[[ "$url" == *"@127.0.0.1:5543"*"/qa1_"* ]] || { echo "guard: unexpected target $url" >&2; exit 1; }
out="$QA1/evidence/$lane"; mkdir -p "$out"
cd "$ROOT"
PLATFORM_POSTGRES_URL="$url" "$ROOT/node_modules/.bin/firebase" emulators:exec --only firestore \
  --project demo-11thonus --config "$QA1/config/firebase.json" \
  "cd functions && node_modules/.bin/vitest run --config vitest.postgres.config.ts --reporter=verbose --reporter=json --outputFile.json=$out/existing-suites.json" \
  >"$out/existing-suites.log" 2>&1
rc=$?
echo "exit $rc"; grep -E '^ +(Test Files|Tests|Duration)|FAIL|✗| × ' "$out/existing-suites.log" | head -40
exit $rc
