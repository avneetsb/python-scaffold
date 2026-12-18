# python-scaffold — developer task runner.
# `make help` lists targets. Python tooling is ruff; frontend tooling is eslint + prettier.

.PHONY: help lint format format-check lint-py format-py check test verify verify-full up down logs ps clean storybook-serve load-test new-service eval accept hooks template-canary template-canary-e2e fault-drill

help:
	@echo "Targets:"
	@echo "  make lint         Run all linters (ruff + eslint)"
	@echo "  make format       Auto-format all code (ruff + prettier)"
	@echo "  make format-check Check formatting without writing"
	@echo "  make check        lint + format-check + typecheck (CI gate)"
	@echo "  make test         Run Python + frontend tests"
	@echo "  make verify       Full gate battery -> raw artifact in ~/.agents/verification/battery/"
	@echo "  make verify-full  verify + RUN_INTEGRATION=1 pytest (needs live stack)"
	@echo "  make storybook-serve Serve design-system Storybook on http://localhost:6006"
	@echo "  make load-test     Opt-in locust load profile vs live stack (needs: make up)"
	@echo "  make fault-drill   Redis/NATS outage drill against a rendered canary stack"
	@echo "  make new-service name=<x>  Generate a service from templates/service and register it in the workspace"
	@echo "  make template-canary  Render an all-features throwaway service in a temp tree copy and verify it end-to-end"
	@echo "  make template-canary-e2e  Build the canary image, run it on the stack, probe health/list/agent-run, tear down"
	@echo "  make up           docker compose up -d (whole stack)"
	@echo "  make down         docker compose down"
	@echo "  make logs         Tail stack logs"
	@echo "  make ps           Show compose service status"
	@echo "  make clean        Remove caches/build artifacts"

lint: lint-py lint-js

lint-py:
	ruff check .
	ruff format --check .

lint-js:
	pnpm lint

format:
	ruff format .
	pnpm format

format-check:
	ruff format --check .
	pnpm format:check

# Fast tier (scaffold-ogp.7.3.1): lint, format, types, unit tests. Heavy stages (integration,
# storybook build, docker) live in verify and nightly.
check: lint format-check typecheck test-unit

# Typed API clients generated from the committed OpenAPI snapshots (scaffold-ogp.8.2.1).
gen-api:
	bash scripts/gen_api.sh

# Stale clients fail the gate (scaffold-ogp.8.2.2).
gen-api-check:
	bash scripts/gen_api_check.sh

# Record a decision: append the next ADR section and index row (scaffold-ogp.6.4.6).
adr:
	@[ -n "$(TITLE)" ] || (echo 'usage: make adr TITLE="..."' >&2; exit 2)
	python3 scripts/new_adr.py "$(TITLE)"

# Docs gate on its own, for changed-path selection (scaffold-ogp.6.4.4).
docs-check:
	python3 scripts/verify_docs.py

# Print or run the smallest gate set for changed paths: CHANGED="a b" make changed-gates [RUN=1].
changed-gates:
	@if [ -n "$(RUN)" ]; then mode=--run; else mode=--print; fi; python3 scripts/changed_gates.py $$mode $(CHANGED)

typecheck:
	SERVICES_SRC=$$(ls -d services/*/src 2>/dev/null); uv run mypy libs/*/src $$SERVICES_SRC
	pnpm --filter @scaffold/design-system typecheck
	pnpm --filter @scaffold/ui-app typecheck

test-unit:
	uv run pytest

test:
	uv run pytest
	pnpm --recursive test --if-present

up:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

ps:
	docker compose ps

metrics:
	@echo "Prometheus UI:   http://localhost:9090/graph"
	@echo "Grafana dashboards: http://localhost:3000/d/scaffold-service-red"
	@echo "Raw scrape:      docker compose exec prometheus wget -qO- http://localhost:9090/api/v1/targets | head -20"

fault-drill:
	@bash scripts/fault_drill.sh

load-test:
	bash scripts/load-test.sh

new-service:
	@[ -n "$(name)" ] || (echo 'usage: make new-service name=<service>' >&2; exit 2)
	python3 scripts/new_service.py $(name) $(if $(features),--features $(features))
template-canary:
	@bash scripts/template_canary.sh

template-canary-e2e:
	@bash scripts/template_canary.sh --e2e
storybook-serve:
	pnpm --filter @scaffold/design-system storybook:serve
clean:
	find . -type d -name __pycache__ -not -path './.git/*' -exec rm -rf {} + 2>/dev/null || true
	rm -rf .pytest_cache .mypy_cache .ruff_cache htmlcov .coverage
	rm -rf frontend/*/dist frontend/*/node_modules


# Alert rules (scaffold-7xi.5.1): syntax check, then unit tests with fixed series.
rules-test:
	promtool check rules infra/prometheus/rules.yml
	promtool test rules infra/prometheus/tests/rules_test.yml

verify:
	@bash scripts/verify_all.sh

verify-full:
	@bash scripts/verify_all.sh --full

eval:
	uv run python tests/evals/run_evals.py

# Live-LLM smoke (scaffold-ogp.4.7.3): runs the same cases against a real model.
# Defaults target the owner's local endpoint (no paid key); the key placeholder is only
# required by the client's settings check, so set LLM_API_KEY to any non-empty value from the
# environment. Override LLM_BASE_URL / LLM_MODEL there too.
eval-live:
	LLM_LIVE=1 LLM_BASE_URL=$${LLM_BASE_URL:-http://127.0.0.1:1234/v1} LLM_MODEL=$${LLM_MODEL:-Qwen4-35B-A3B-UD-Q8_K_XL} LLM_API_KEY="$${LLM_API_KEY:?set LLM_API_KEY (any non-empty value; the local endpoint does not check it)}" uv run python tests/evals/run_evals.py

# Deploy the prod profile; the real run is human gate H1 and refuses without DEPLOY_CONFIRM=H1 (scaffold-ogp.9.3.2).
deploy:
	bash scripts/deploy.sh

agent-context:
	python3 scripts/agent_context.py

hooks:
	@git config core.hooksPath scripts/hooks && chmod +x scripts/hooks/* && echo 'hooks: core.hooksPath=scripts/hooks'

accept:
	@[ -n "$(SPEC)" ] || (echo 'usage: make accept SPEC=<slug>' >&2; exit 2)
	uv run python scripts/accept_runner.py $(SPEC)
