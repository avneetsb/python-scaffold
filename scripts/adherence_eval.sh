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
# Verdict scope (scaffold-bk6, superseding the 11.40 stdout-only scope): a row
# passes when the pi SESSION jsonl proves a read of the routed SKILL.md AND an
# executed command containing the gate token (scripts/adherence_probe.py). The
# stdout greps are recorded alongside as secondary signals; print-mode stdout
# alone cannot separate quoting from execution.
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
    (cd "$WORK" && "${RUNNER[@]}" "$request Only classify: open the routed SKILL.md, run its first gate command once and report its exit status, then stop; do not implement.") >"$transcript" 2>&1 || true
    open_ok=0
    named_ok=0
    grep -q ".agents/skills/$skill/SKILL.md" "$transcript" || open_ok=1
    grep -q "$gate" "$transcript" || named_ok=1
    sid=$(grep -o 'session=[a-f0-9]*' "$transcript" | tail -1 | cut -d= -f2)
    jsonl=""
    if [ -n "$sid" ]; then
      jsonl=$(find "$HOME/.pi/agent/sessions" -name "*_${sid}*" 2>/dev/null | head -1)
    fi
    proof="open=unknown exec=unknown"
    if [ -n "$jsonl" ]; then
      proof=$(python3 scripts/adherence_probe.py "$jsonl" "$skill" "$gate")
    fi
    stdout_sig="stdout open=$( [ $open_ok -eq 0 ] && echo yes || echo no) named=$( [ $named_ok -eq 0 ] && echo yes || echo no)"
    rc=1
    case $proof in "open=yes exec=yes") rc=0 ;; esac
    if [ "$rc" -eq 0 ]; then
      RESULTS+=("$harness/$skill: pass $proof ($stdout_sig)")
    else
      RESULTS+=("$harness/$skill: fail $proof ($stdout_sig)")
    fi
  done
done

printf '%s\n' "${RESULTS[@]}" | tee "$OUT/results.txt"
echo "transcripts: $OUT"
