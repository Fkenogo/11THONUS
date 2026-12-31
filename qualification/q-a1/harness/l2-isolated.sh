#!/usr/bin/env bash
# Supplementary L2 evidence: same unmodified suites, one file at a time, each with a freshly
# restarted PgBouncer and a fresh database, to separate cross-file server-connection
# contamination from per-file behaviour. After each file, probes the pooled servers for leaked
# session state.
set -uo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
out="$QA1/evidence/L2/isolated"; mkdir -p "$out"; : >"$out/summary.txt"; mkdir -p "$LOCAL/tmp"
cd "$ROOT"
files=$(cd functions && find src -name '*.postgres.test.ts' | sort)
cat >"$LOCAL/tmp/l2iso.sh" <<EOS
set -u
cd "$ROOT"
for f in $(echo $files); do
  n=\$(basename "\$f" .postgres.test.ts)
  "$QA1/harness/db.sh" qa1_suites_l2 || exit 1
  kill "\$(cat "$LOCAL/pgbouncer.pid")"; sleep 0.5
  "$LOCAL/pgbouncer/bin/pgbouncer" -d "$LOCAL/pgbouncer.ini"; sleep 0.5
  ( cd functions && PLATFORM_POSTGRES_URL="$(url_for L2 suites_l2)" node_modules/.bin/vitest run --config vitest.postgres.config.ts "\$f" >"$out/\$n.log" 2>&1 ); rc=\$?
  leak=\$(node "$QA1/harness/probe-session.mjs" "$(url_for L2 suites_l2)")
  echo "\$n rc=\$rc | \$(grep -E '^ +Tests ' "$out/\$n.log" | tr -s ' ') | \$leak" >>"$out/summary.txt"
done
EOS
node_modules=0
"$ROOT/node_modules/.bin/firebase" emulators:exec --only firestore --project demo-11thonus \
  --config "$QA1/config/firebase.json" "bash $LOCAL/tmp/l2iso.sh" >"$out/emulator.log" 2>&1
cat "$out/summary.txt"
