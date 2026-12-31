#!/usr/bin/env bash
# workerd runtime-support probe (driver/runtime evidence, not an engine result): harness/probe.sh L3|L4
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
"$QA1/harness/db.sh" qa1_probe
"$QA1/harness/with-emulator.sh" "cd '$QA1' && '$NODE22_BIN/node' harness/probe/run.mjs '$(url_for "$1" probe)'"
