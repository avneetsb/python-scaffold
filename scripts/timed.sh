#!/usr/bin/env bash
# Run a command inside a time budget (scaffold-ogp.7.3.1).
# Usage: scripts/timed.sh <budget-seconds> <command...>
# Prints elapsed seconds. Exits with the command's status if it failed; exits 1 when it succeeded
# but ran over budget; exits 2 on bad arguments.
set -u

if [ "$#" -lt 2 ]; then
  echo "usage: timed.sh <budget-seconds> <command...>" >&2
  exit 2
fi
budget="$1"
shift
case "$budget" in
'' | *[!0-9]*)
  echo "timed: budget must be whole seconds, got '$budget'" >&2; exit 2
  ;;
esac

start=$(date +%s)
"$@"
rc=$?
elapsed=$(($(date +%s) - start))
echo "timed: ${elapsed}s (budget ${budget}s): $*"
if [ "$rc" -ne 0 ]; then
  exit "$rc"
fi
if [ "$elapsed" -gt "$budget" ]; then
  echo "timed: over budget by $((elapsed - budget))s" >&2
  exit 1
fi
exit 0
