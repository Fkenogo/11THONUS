#!/usr/bin/env bash
# Run a command inside the Q-A1 Firestore emulator.
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
exec "$ROOT/node_modules/.bin/firebase" emulators:exec --only firestore --project demo-11thonus \
  --config "$QA1/config/firebase.json" "$1"
