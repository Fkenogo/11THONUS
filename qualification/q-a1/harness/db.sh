#!/usr/bin/env bash
# (Re)create a Q-A1 database. Refuses anything not named qa1_* on the Q-A1 server.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
name="$1"; [[ "$name" =~ ^qa1_[a-z0-9_]+$ ]] || { echo "refusing database $name" >&2; exit 1; }
node "$QA1/harness/db.mjs" recreate "$name"
