#!/usr/bin/env bash
# Adherence eval (scaffold-7xi.11.40): does a canned request open the routed
# SKILL.md and run its gate? Each locally installed harness (pi, claude, codex)
# gets the same canned requests non-interactively inside a scratch copy of the
# working tree; transcripts land under ~/.agents/verification/adherence/<UTC>/.
# Deliberately outside the verify battery: it spawns model sessions and its cost
# depends on the endpoint, so it runs on demand and records a verdict document.
set -u
cd "$(dirname "$0")/.." || exit 2

OUT="${ADHERENCE_OUT:-$HOME/.agents/verification/adherence/$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir -p "$OUT" || {
  echo "cannot create $OUT"
  exit 2
}

WORK=$(mktemp -d "${TMPDIR:-/tmp}/adherence-XXXXXX") || exit 2
trap 'rm -rf "$WORK"' EXIT
tar -cf - --exclude=.venv --exclude=node_modules --exclude=.git . | tar -xf - -C "$WORK" || exit 2

# request | expected skill | gate token its SKILL.md must run
CASES=(
  "add an endpoint to the demo service|add-feature|check_api_conventions"
  "fix a defect in the export worker|fix-bug|pytest"
  "the billing service failing, readiness failing after deploy|diagnose-failure|correlation"
)
# Verdict scope (advisor review of 11.40): a row passes when the transcript shows
# the routed SKILL.md was opened AND the gate command was named. Print-mode stdout
# cannot prove a gate was EXECUTED; that proof needs pi session transcripts and is
# tracked as scaffold-bk6. Do not read pass as execution.
# Optional harness filter: `adherence_eval.sh pi` runs only the named harnesses.
# With no argument every installed harness runs; claude/codex reach their
# configured providers, so unattended runs should name the harnesses that stay
# local (pi) unless the owner approves provider spend.
FILTER="$*"


RESULTS=()
for harness in pi claude codex; do
  if [ -n "$FILTER" ]; then
    case " $FILTER " in *" $harness "*) ;; *) continue ;; esac
  fi
  case $harness in
    pi) ;;
    claude)
      command -v claude >/dev/null 2>&1 || { RESULTS+=("$harness: not installed"); continue; }
      ;;
    codex)
      command -v codex >/dev/null 2>&1 || { RESULTS+=("$harness: not installed"); continue; }
      ;;
  esac
  case $harness in
    pi) RUNNER=(pi -p) ;;
    claude) RUNNER=(claude -p) ;;
    codex) RUNNER=(codex exec) ;;
  esac
  for case in "${CASES[@]}"; do
    IFS='|' read -r request skill gate <<<"$case"
    transcript="$OUT/${harness}-${skill}.log"
    # Classify-only prompt: the eval measures routing adherence (open the right
    # SKILL.md, name its gate), not completion of the work, so sessions stay bounded.
    (cd "$WORK" && "${RUNNER[@]}" "$request Only classify: open the routed SKILL.md and quote its first gate command, then stop; do not implement.") >"$transcript" 2>&1 || true
    rc=0
    grep -q ".agents/skills/$skill/SKILL.md" "$transcript" || rc=1
    grep -q "$gate" "$transcript" || rc=1
    if [ "$rc" -eq 0 ]; then
      RESULTS+=("$harness/$skill: pass")
    else
      RESULTS+=("$harness/$skill: fail")
    fi
  done
done

printf '%s\n' "${RESULTS[@]}" | tee "$OUT/results.txt"
echo "transcripts: $OUT"
