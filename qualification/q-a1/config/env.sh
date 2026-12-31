# Sourced by every Q-A1 command. Loopback-only, throwaway values.
QA1="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ROOT="$(cd "$QA1/../.." && pwd)"
LOCAL="$QA1/.local"
PGBIN="$QA1/node_modules/@embedded-postgres/darwin-arm64/native/bin"
NODE20_BIN="${NODE20_BIN:-$HOME/.nvm/versions/node/v20.20.0/bin}"
NODE22_BIN="${NODE22_BIN:-$HOME/.nvm/versions/node/v22.23.2/bin}"
PG_PORT=55431; BOUNCER_PORT=55432; PROXY_PORT=55437
export PLATFORM_ENV=test HUSKY=0
export FIREBASE_CLI_DISABLE_UPDATE_CHECK=1 DO_NOT_TRACK=1 WRANGLER_SEND_METRICS=false CI=true NO_UPDATE_NOTIFIER=1
export PATH="$NODE20_BIN:$PATH"
url_for() { case "$1" in
  L1|L3) echo "postgres://postgres:postgres@127.0.0.1:$PG_PORT/qa1_$2" ;;
  L2|L4) echo "postgres://postgres:postgres@127.0.0.1:$BOUNCER_PORT/qa1_$2" ;;
esac; }
