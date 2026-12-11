# Design-system freeze and tier policy

The design-system catalog is frozen against the enumeration in
[catalog-manifest.txt](catalog-manifest.txt). A component is added by growing that manifest in
review, not by editing the list elsewhere.

## Tiers

| Check                                          | Fast loop (`make check`, per push) | Battery `--full` and nightly |
| ---------------------------------------------- | ---------------------------------- | ---------------------------- |
| Design-system typecheck and unit tests         | yes                                | yes                          |
| Coverage audit (`audit_component_coverage.py`) | local only                         | local only                   |
| Storybook static build (`storybook:build`)     | **no**                             | **yes**                      |

The Storybook static build is slow across the 209-component catalog, so it leaves the per-push path.
It runs nightly in `.github/workflows/nightly.yml` and under `scripts/verify_all.sh --full`. A
broken MDX or indexing change therefore surfaces the next morning, not on every push.

[Back to the documentation hub](../README.md)
