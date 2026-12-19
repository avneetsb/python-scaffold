# Support

python-scaffold is maintained on a best-effort basis. Please use the channel that
matches your request so it reaches the right place.

| You want to...                  | Use                                                                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Report a reproducible bug       | [Bug report form](https://github.com/avneetsb/python-scaffold/issues/new?template=bug_report.yml)                                |
| Propose a feature               | [Feature request form](https://github.com/avneetsb/python-scaffold/issues/new?template=feature_request.yml)                      |
| Fix or improve documentation    | [Documentation form](https://github.com/avneetsb/python-scaffold/issues/new?template=docs.yml)                                   |
| Ask a usage question            | [GitHub Discussions](https://github.com/avneetsb/python-scaffold/discussions) if enabled, otherwise an issue labelled `question` |
| Report a security vulnerability | Do **not** open a public issue. Follow [SECURITY.md](SECURITY.md)                                                                |
| Report a conduct concern        | Follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)                                                                                  |

## Before you ask

1. Read the [installation guide](docs/guides/INSTALLATION.md) and the
   [troubleshooting guide](docs/guides/TROUBLESHOOTING.md).
2. Run `make ps` and `make check` and note the output.
3. Search existing issues and closed issues for your error message.

A useful report includes your operating system, Docker and Compose versions,
`uv --version`, `pnpm --version`, the exact command, and the full error output.
Redact any secret values before pasting logs.

## Response expectations

- Bug reports and security reports are triaged as time allows; security reports
  are prioritized over everything else.
- Pull requests are reviewed by the [maintainers](MAINTAINERS.md).
- The scaffold is for local development. Questions about production deployment
  are out of scope; see the [security policy](SECURITY.md).
