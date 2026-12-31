#!/usr/bin/env bash
# Start/stop the Q-A1 PostgreSQL 16 and PgBouncer. Only touches processes it started.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/../config/env.sh"
case "${1:-}" in
  start)
    mkdir -p "$LOCAL"
    for p in $PG_PORT $BOUNCER_PORT; do
      if lsof -nP -iTCP:$p -sTCP:LISTEN >/dev/null; then echo "port $p busy; abort" >&2; exit 1; fi
    done
    if [ ! -d "$LOCAL/pgdata" ]; then
      "$PGBIN/initdb" -D "$LOCAL/pgdata" -U postgres --auth=trust --encoding=UTF8 --no-locale >"$LOCAL/initdb.log"
    fi
    cp "$QA1/config/postgresql.conf" "$LOCAL/pgdata/postgresql.conf"
    "$PGBIN/pg_ctl" -D "$LOCAL/pgdata" -l "$LOCAL/postgres.log" -w start >/dev/null
    printf '"postgres" "postgres"\n' >"$LOCAL/userlist.txt"
    sed "s#@LOCAL@#$LOCAL#g" "$QA1/config/pgbouncer.ini.template" >"$LOCAL/pgbouncer.ini"
    "$LOCAL/pgbouncer/bin/pgbouncer" -d "$LOCAL/pgbouncer.ini"
    sleep 1
    echo "postgres pid $(head -1 "$LOCAL/pgdata/postmaster.pid"); pgbouncer pid $(cat "$LOCAL/pgbouncer.pid")"
    ;;
  stop)
    [ -f "$LOCAL/pgbouncer.pid" ] && kill "$(cat "$LOCAL/pgbouncer.pid")" 2>/dev/null || true
    [ -f "$LOCAL/pgdata/postmaster.pid" ] && "$PGBIN/pg_ctl" -D "$LOCAL/pgdata" -m fast -w stop >/dev/null || true
    echo stopped
    ;;
  *) echo "usage: stack.sh start|stop" >&2; exit 2 ;;
esac
