#!/usr/bin/env bash
# scaffold verify battery — runs every repo gate and captures RAW, unfiltered
# output to a durable artifact dir. Never route this through an output-rewriting
# proxy: the artifact is the evidence (exact-value provenance policy).
#
# Usage:
#   scripts/verify_all.sh          offline gates (unit tests, linters, docs, audits)
#   scripts/verify_all.sh --full   also RUN_INTEGRATION=1 pytest (requires live stack)
#
# Artifact: ${VERIFY_BATTERY_OUT:-$HOME/.agents/verification/battery/<UTC-timestamp>}
# Exit 0 only when every stage passed; summary.txt lists stage -> rc.
set -u
cd "$(dirname "$0")/.." || exit 2

TS=$(date -u +%Y%m%dT%H%M%SZ)
OUT="${VERIFY_BATTERY_OUT:-$HOME/.agents/verification/battery/$TS}"
mkdir -p "$OUT" || {
  echo "cannot create artifact dir $OUT"; exit 2
}

FULL=0
if [ "${1:-}" = "--full" ]; then FULL=1; fi

NAMES=()
CMDS=()
add() {
  NAMES+=("$1")
  CMDS+=("$2")
}

add "ruff-check" "ruff check ."
add "ruff-format" "ruff format --check ."
add "pytest-unit" "uv run pytest"
# Architecture contracts from pyproject [tool.importlinter] (scaffold-ogp.7.1.3).
add "import-linter" "uv run lint-imports"
# Open beads carry every template field and a real DoD (scaffold-ogp.6.4.7).
add "bead-lint" "python3 scripts/bead_lint.py --open"
# Coverage ratchet: no package below its committed baseline (scaffold-ogp.7.1.2).
add "coverage-ratchet" "python3 scripts/check_coverage.py"
# Generated API clients are not stale against the committed snapshots (scaffold-ogp.8.2.2).
add "gen-api-check" "bash scripts/gen_api_check.sh"
# API reference docs match the OpenAPI snapshots (scaffold-ogp.10.2.1).
add "api-docs-check" "python3 scripts/gen_api_docs.py --check"
# API conventions (ADR-0017): bounded list limits and problem+json error media types
# (scaffold-7xi.7.1). An empty services/ passes with a note; the template canary stage
# proves the generated output.
add "api-conventions" "python3 scripts/check_api_conventions.py"
# Cross-package duplication (plan g_dup, scaffold-7xi.10.5): threshold from the
# measured baseline in docs/quality/duplication-baseline.md.
add "dup" "pnpm exec jscpd --config .jscpd.json"
# Workspace type check scoped to src trees: package-wide invocation collides
# on duplicate bare conftest module names across service test dirs.
add "mypy" "if ls -d services/*/src >/dev/null 2>&1; then uv run mypy libs/*/src services/*/src; else uv run mypy libs/*/src; fi"
# End-to-end generator proof: all-features throwaway service in a temp tree copy (scaffold-7xi.10.3).
add "template-canary" "bash scripts/template_canary.sh"
add "eslint" "pnpm lint"
add "prettier" "pnpm format:check"
add "tsc-design-system" "pnpm --filter @scaffold/design-system typecheck"
add "tsc-ui-app" "pnpm --filter @scaffold/ui-app typecheck"
add "vitest-design-system" "pnpm --filter @scaffold/design-system test"
add "vitest-ui-app" "pnpm --filter @scaffold/ui-app test"
# Per-lib API reference pages and the index match the code (scaffold-7xi.11.13).
add "libs-index" "python3 scripts/gen_libs_index.py --check"
add "docs-verifier" "python3 scripts/verify_docs.py"
add "doc-refs" "python3 -m scripts.check_doc_refs"
add "sync-services" "python3 scripts/sync_services.py --check"
add "sync-agent-files" "python3 scripts/sync_agent_files.py --check"
add "coverage-audit" "python3 scripts/audit_component_coverage.py"
# Extended authorities: every declared linter/gate in the repo must be covered
# by this battery (goal mxj7wzp8 item F). Tools installed via Homebrew locally
# and pinned-version in CI (.github/workflows/ci.yml runs the same stages).
add "yamllint" "yamllint ."
add "markdownlint" "pnpm exec markdownlint-cli2 \"**/*.md\""
add "actionlint" "actionlint"
add "zizmor" "zizmor ."
add "shellcheck" "shellcheck scripts/*.sh"
if [ "$FULL" = "1" ]; then
  add "pytest-integration" "env RUN_INTEGRATION=1 uv run pytest"
  # Storybook static build runs only under --full and nightly (scaffold-ogp.8.1.1).
  add "storybook-build" "pnpm --filter @scaffold/design-system storybook:build"
fi

echo "battery start: $(date -u +%FT%TZ)  repo=$PWD  full=$FULL" | tee "$OUT/summary.txt"
FAILURES=0

# Decision 4A (scaffold-7xi.8.6): stages whose target set is empty pass vacuously;
# mark them DORMANT in the summary instead of presenting a green no-op as proof.
DORMANT_LINES=$(python3 scripts/battery_dormant.py || true)
DORMANT_NAMES=$(printf '%s\n' "$DORMANT_LINES" | cut -d: -f1 | tr '\n' ' ')
for i in "${!NAMES[@]}"; do
  name="${NAMES[$i]}"
  cmd="${CMDS[$i]}"
  log="$OUT/$name.log"
  {
    echo "=== $name :: $cmd ==="
    date -u +%FT%TZ
  } >"$log"
  if [[ " $DORMANT_NAMES " == *" $name "* ]]; then
    reason=$(printf '%s\n' "$DORMANT_LINES" | sed -n "s/^$name: //p" | head -1)
    {
      echo "=== $name :: DORMANT ==="
      date -u +%FT%TZ
      echo "$reason"
    } >"$log"
    printf '%-24s %s\n' "$name" "DORMANT: $reason" | tee -a "$OUT/summary.txt"
    continue
  fi
  if eval "$cmd" >>"$log" 2>&1; then rc=0; else rc=$?; fi
  verdict="PASS"
  [ "$rc" != "0" ] && {
    verdict="FAIL(rc=$rc)"
    FAILURES=$((FAILURES + 1))
  }
  printf '%-24s %s\n' "$name" "$verdict" | tee -a "$OUT/summary.txt"
done

echo "----------------------------------------" | tee -a "$OUT/summary.txt"
if [ "$FAILURES" = "0" ]; then
  echo "RESULT: PASS ($((${#NAMES[@]})) stages)  artifacts: $OUT" | tee -a "$OUT/summary.txt"
else
  echo "RESULT: FAIL ($FAILURES of ${#NAMES[@]} stages)  artifacts: $OUT" | tee -a "$OUT/summary.txt"
fi
exit "$FAILURES"
