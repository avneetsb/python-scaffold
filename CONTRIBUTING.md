# Contributing

Thanks for helping improve python-scaffold. This guide covers how to propose a
change, set up a development environment, run the quality gates, and get a pull
request reviewed. Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).

## Before you start

- **Bugs and small fixes:** open an issue with the [bug report form](.github/ISSUE_TEMPLATE/bug_report.yml),
  or go straight to a pull request for a typo or a clear one-line fix.
- **Features:** open a [feature request](.github/ISSUE_TEMPLATE/feature_request.yml) first. Changes
  that alter the architecture, the stack, or a rule in
  [Architecture](docs/architecture/ARCHITECTURE.md) need an [ADR](docs/adr/ADR.md); large
  proposals start as an [RFC](docs/rfc/RFC.md).
- **Security issues:** never open a public issue. Follow [SECURITY.md](SECURITY.md).

## Ground rules

- **One component per function.** Exactly one database, cache, queue, gateway, secrets
  store, and logging stack. Never introduce a second of any.
- **Shared code lives in `libs/`.** Services never duplicate helper logic.
- **Open-source tools only.** No proprietary dependency.
- **Docs before code.** A change that deviates from the documented rules needs an accepted ADR.

## Development setup

```bash
cp .env.example .env   # review the values; defaults work locally
make up                # the whole stack via Docker Compose
make ps                # confirm every service is healthy
uv sync                # Python workspace dependencies
pnpm install           # frontend workspace dependencies
```

The full setup is in [Installation](docs/guides/INSTALLATION.md) and the daily loop is in
[Development](docs/guides/DEVELOPMENT.md).

## Before you open a pull request

Run the gates for every component you touch:

```bash
make check       # lint, format check, typecheck, unit tests (the CI gate)
make test        # Python and frontend test suites
make docs-check  # when documentation changed
```

Paste the relevant output into the pull request. Claims without output are not
accepted. Use the [pull request template](.github/PULL_REQUEST_TEMPLATE.md).

## Pull request expectations

- Keep each pull request to one concern. Split unrelated changes.
- Add a test that fails without your change.
- Update the documentation and add a `CHANGELOG.md` entry under _Unreleased_ for any
  user-visible change.
- Link the ADR when the change alters architecture, stack, or a rule.
- Never commit secrets, personal data, or machine-specific paths. `make check` and CI run
  gitleaks over the repository.

## Code style

- **Python:** ruff for lint and format, 100-character lines, type hints on every public
  function. See [Coding standards](docs/guides/CODING_STANDARDS.md).
- **Frontend:** ESLint and Prettier, TypeScript in strict mode. See the
  [Style guide](docs/guides/STYLE_GUIDE.md).

## Licensing of contributions

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
