## Summary

<!-- What changes, and why. Link the issue this closes (for example: Closes #123). -->

## Verification

<!-- Paste the output of the checks you ran. Claims without output are not accepted. -->

- [ ] `make check` passes
- [ ] `make test` passes (or the relevant subset, with the reason for skipping the rest)
- [ ] `make docs-check` passes when documentation changed
- [ ] New behavior has a test that fails without the change

## Checklist

- [ ] The change keeps one component per function (see docs/architecture/ARCHITECTURE.md)
- [ ] Documentation is updated for any user-visible change
- [ ] CHANGELOG.md has an entry under Unreleased for any user-visible change
- [ ] An ADR is linked when the change alters architecture, stack, or a rule
- [ ] No secrets, personal data, or local machine paths are included
