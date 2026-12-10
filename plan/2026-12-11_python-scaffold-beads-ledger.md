# Beads ledger: python-scaffold

Generated 2026-12-11 from `.beads/seed-key2id.json` + `.beads/issues.jsonl` (source of truth).
**324 beads.** Hard deps = `blocks` edges (parent-child containment omitted);
deps shown as bead keys where known. Query live edges with `bd dep list <id>`.

| Key | Bead ID | Type | P | Title | Hard deps | Status |
|-----|---------|------|---|-------|-----------|--------|
| root | scaffold-xjx | epic | 0 | python-scaffold: domain-agnostic microservice platform | none | open |
| infra | scaffold-xjx.1 | epic | 1 | Infra: Docker Compose stack | none | open |
| infra-skeleton | scaffold-xjx.1.1 | task | 2 | Create docker-compose.yml skeleton (networks, volumes, service stubs) | none | open |
| infra-db | scaffold-xjx.1.2 | task | 2 | Add PostgreSQL+TimescaleDB service with healthcheck | infra-skeleton | open |
| infra-redis | scaffold-xjx.1.3 | task | 2 | Add Redis service with healthcheck | infra-skeleton | open |
| infra-nats | scaffold-xjx.1.4 | task | 2 | Add NATS JetStream service with healthcheck | infra-skeleton | open |
| infra-traefik | scaffold-xjx.1.5 | task | 2 | Add Traefik with static+dynamic config and entrypoints | infra-skeleton | open |
| infra-openbao | scaffold-xjx.1.6 | task | 2 | Add OpenBao with scripted init/unseal (dev) and dev secrets | infra-skeleton | open |
| infra-loki | scaffold-xjx.1.7 | task | 2 | Add Grafana Loki with config | infra-skeleton | open |
| infra-grafana | scaffold-xjx.1.8 | task | 2 | Add Grafana with provisioned Loki datasource + dashboards | infra-skeleton, infra-loki | open |
| infra-mlflow | scaffold-xjx.1.9 | task | 2 | Add MLflow service with healthcheck and tracking store | infra-skeleton | open |
| infra-env | scaffold-xjx.1.10 | task | 2 | Wire .env into compose environment for all services | infra-db, infra-redis, infra-nats, infra-traefik, infra-openbao, infra-loki, infra-grafana, infra-mlflow | open |
| infra-routes | scaffold-xjx.1.11 | task | 2 | Wire Traefik routes/labels for services | infra-env, infra-traefik | open |
| infra-verify | scaffold-xjx.1.12 | task | 2 | Verify: docker compose up -d, all services healthy | infra-routes | open |
| libs | scaffold-xjx.2 | epic | 1 | Libs: shared Python helper libraries | none | open |
| libs-core-scaffold | scaffold-xjx.2.1 | task | 2 | Scaffold scaffold-core package | none | open |
| libs-core-impl | scaffold-xjx.2.2 | task | 2 | Implement scaffold-core: shared primitives: errors, types, pooling enforcement helpers | libs-core-scaffold | open |
| libs-core-test | scaffold-xjx.2.3 | task | 2 | Unit tests for scaffold-core | libs-core-impl | open |
| libs-config-scaffold | scaffold-xjx.2.4 | task | 2 | Scaffold scaffold-config package | none | open |
| libs-config-impl | scaffold-xjx.2.5 | task | 2 | Implement scaffold-config: OpenBao-backed config/secrets client | libs-config-scaffold | open |
| libs-config-test | scaffold-xjx.2.6 | task | 2 | Unit tests for scaffold-config | libs-config-impl | open |
| libs-db-scaffold | scaffold-xjx.2.7 | task | 2 | Scaffold scaffold-db package | none | open |
| libs-db-impl | scaffold-xjx.2.8 | task | 2 | Implement scaffold-db: pooled SQLAlchemy async engine + Alembic base | libs-db-scaffold | open |
| libs-db-test | scaffold-xjx.2.9 | task | 2 | Unit tests for scaffold-db | libs-db-impl | open |
| libs-cache-scaffold | scaffold-xjx.2.10 | task | 2 | Scaffold scaffold-cache package | none | open |
| libs-cache-impl | scaffold-xjx.2.11 | task | 2 | Implement scaffold-cache: pooled Redis client | libs-cache-scaffold | open |
| libs-cache-test | scaffold-xjx.2.12 | task | 2 | Unit tests for scaffold-cache | libs-cache-impl | open |
| libs-queue-scaffold | scaffold-xjx.2.13 | task | 2 | Scaffold scaffold-queue package | none | open |
| libs-queue-impl | scaffold-xjx.2.14 | task | 2 | Implement scaffold-queue: NATS JetStream producer/consumer helpers | libs-queue-scaffold | open |
| libs-queue-test | scaffold-xjx.2.15 | task | 2 | Unit tests for scaffold-queue | libs-queue-impl | open |
| libs-logging-scaffold | scaffold-xjx.2.16 | task | 2 | Scaffold scaffold-logging package | none | open |
| libs-logging-impl | scaffold-xjx.2.17 | task | 2 | Implement scaffold-logging: async Loki logging handler | libs-logging-scaffold | open |
| libs-logging-test | scaffold-xjx.2.18 | task | 2 | Unit tests for scaffold-logging | libs-logging-impl | open |
| libs-http-scaffold | scaffold-xjx.2.19 | task | 2 | Scaffold scaffold-http package | none | open |
| libs-http-impl | scaffold-xjx.2.20 | task | 2 | Implement scaffold-http: pooled httpx client | libs-http-scaffold | open |
| libs-http-test | scaffold-xjx.2.21 | task | 2 | Unit tests for scaffold-http | libs-http-impl | open |
| libs-pooling | scaffold-xjx.2.22 | task | 1 | Enforce connection pooling across libs | libs-cache-impl, libs-core-impl, libs-http-impl, libs-db-impl | open |
| example-service | scaffold-xjx.3 | epic | 1 | Example service: FastAPI boilerplate | infra, libs | open |
| example-scaffold | scaffold-xjx.3.1 | task | 2 | Scaffold example-service (pyproject, app factory, OpenBao config) | none | open |
| example-models | scaffold-xjx.3.2 | task | 2 | Define SQLAlchemy models | example-scaffold | open |
| example-migrations | scaffold-xjx.3.3 | task | 2 | Alembic init + baseline migration | example-models | open |
| example-cache | scaffold-xjx.3.4 | task | 2 | Redis cache integration (pooled) | libs-cache-impl, example-scaffold | open |
| example-producer | scaffold-xjx.3.5 | task | 2 | NATS JetStream producer | libs-queue-impl, example-scaffold | open |
| example-consumer | scaffold-xjx.3.6 | task | 2 | NATS JetStream consumer | example-producer | open |
| example-logging | scaffold-xjx.3.7 | task | 2 | Async Loki logging wiring | libs-logging-impl, example-scaffold | open |
| example-ep-health | scaffold-xjx.3.8 | task | 2 | Endpoint: /health | example-scaffold | open |
| example-ep-items | scaffold-xjx.3.9 | task | 2 | Endpoint: items CRUD | example-migrations | open |
| example-ep-events | scaffold-xjx.3.10 | task | 2 | Endpoint: event ingestion | example-producer | open |
| example-ep-metrics | scaffold-xjx.3.11 | task | 2 | Endpoint: time-series metrics | example-migrations | open |
| example-errors | scaffold-xjx.3.12 | task | 2 | Error handling + edge cases | example-ep-items | open |
| example-openapi | scaffold-xjx.3.13 | task | 2 | OpenAPI metadata + schema validation | example-ep-events, example-ep-metrics, example-ep-health, example-ep-items | open |
| example-tests-unit | scaffold-xjx.3.14 | task | 2 | Unit tests for example-service | example-errors | open |
| example-tests-integration | scaffold-xjx.3.15 | task | 2 | Integration tests for example-service | infra-verify, example-tests-unit | open |
| example-dockerfile | scaffold-xjx.3.16 | task | 2 | Dockerfile for example-service | example-tests-unit | open |
| example-compose | scaffold-xjx.3.17 | task | 2 | Wire example-service into compose + Traefik | infra-routes, example-dockerfile | open |
| ml-service | scaffold-xjx.4 | epic | 1 | ML service: training/inference skeleton | infra, libs | open |
| ml-scaffold | scaffold-xjx.4.1 | task | 2 | Scaffold ml-service (pyproject, app, config) | none | open |
| ml-mlflow | scaffold-xjx.4.2 | task | 2 | Wire MLflow tracking + registry | infra-mlflow, ml-scaffold | open |
| ml-training | scaffold-xjx.4.3 | task | 2 | Training pipeline skeleton (no real data) | ml-mlflow | open |
| ml-inference | scaffold-xjx.4.4 | task | 2 | Inference pipeline skeleton | ml-training | open |
| ml-endpoints | scaffold-xjx.4.5 | task | 2 | Train/infer API endpoints | ml-inference | open |
| ml-tests | scaffold-xjx.4.6 | task | 2 | Tests for ml-service | ml-endpoints | open |
| ml-dockerfile | scaffold-xjx.4.7 | task | 2 | Dockerfile for ml-service | ml-tests | open |
| ml-compose | scaffold-xjx.4.8 | task | 2 | Wire ml-service into compose | infra-routes, ml-dockerfile | open |
| design-system | scaffold-xjx.5 | epic | 1 | Design system: React component library | none | open |
| ds-scaffold | scaffold-xjx.5.1 | task | 2 | Scaffold design-system package (package.json, tsconfig, Vite/Storybook) | none | open |
| ds-tokens | scaffold-xjx.5.2 | task | 2 | Define design tokens (colors, spacing, typography) | ds-scaffold | open |
| ds-theme | scaffold-xjx.5.3 | task | 2 | Theme/style language + color guidelines doc | ds-tokens | open |
| ds-primitives | scaffold-xjx.5.4 | task | 2 | Primitive components (base Button, Input, Text, etc.) | ds-theme | open |
| ds-storybook-docs | scaffold-xjx.5.5 | task | 2 | Storybook docs setup | ds-primitives | open |
| ds-dockerfile | scaffold-xjx.5.6 | task | 2 | Dockerfile for design-system | ds-storybook-docs | open |
| ds-comp-buttons | scaffold-xjx.5.7 | task | 3 | Component: Buttons | ds-primitives | open |
| ds-comp-floating-action-buttons-fab | scaffold-xjx.5.8 | task | 3 | Component: Floating Action Buttons (FAB) | ds-primitives | open |
| ds-comp-icon-buttons | scaffold-xjx.5.9 | task | 3 | Component: Icon buttons | ds-primitives | open |
| ds-comp-ghost-buttons | scaffold-xjx.5.10 | task | 3 | Component: Ghost buttons | ds-primitives | open |
| ds-comp-split-buttons | scaffold-xjx.5.11 | task | 3 | Component: Split buttons | ds-primitives | open |
| ds-comp-toggle-buttons | scaffold-xjx.5.12 | task | 3 | Component: Toggle buttons | ds-primitives | open |
| ds-comp-button-groups | scaffold-xjx.5.13 | task | 3 | Component: Button groups | ds-primitives | open |
| ds-comp-single-line-text-inputs | scaffold-xjx.5.14 | task | 3 | Component: Single-line text inputs | ds-primitives | open |
| ds-comp-multi-line-text-areas | scaffold-xjx.5.15 | task | 3 | Component: Multi-line text areas | ds-primitives | open |
| ds-comp-rich-text-editors-wysiwyg | scaffold-xjx.5.16 | task | 3 | Component: Rich text editors (WYSIWYG) | ds-primitives | open |
| ds-comp-markdown-editors | scaffold-xjx.5.17 | task | 3 | Component: Markdown editors | ds-primitives | open |
| ds-comp-code-editors | scaffold-xjx.5.18 | task | 3 | Component: Code editors | ds-primitives | open |
| ds-comp-search-bars | scaffold-xjx.5.19 | task | 3 | Component: Search bars | ds-primitives | open |
| ds-comp-autocomplete-inputs | scaffold-xjx.5.20 | task | 3 | Component: Autocomplete inputs | ds-primitives | open |
| ds-comp-password-fields | scaffold-xjx.5.21 | task | 3 | Component: Password fields | ds-primitives | open |
| ds-comp-pin-otp-inputs | scaffold-xjx.5.22 | task | 3 | Component: PIN/OTP inputs | ds-primitives | open |
| ds-comp-masked-inputs | scaffold-xjx.5.23 | task | 3 | Component: Masked inputs | ds-primitives | open |
| ds-comp-currency-inputs | scaffold-xjx.5.24 | task | 3 | Component: Currency inputs | ds-primitives | open |
| ds-comp-percentage-inputs | scaffold-xjx.5.25 | task | 3 | Component: Percentage inputs | ds-primitives | open |
| ds-comp-phone-number-inputs | scaffold-xjx.5.26 | task | 3 | Component: Phone number inputs | ds-primitives | open |
| ds-comp-email-inputs | scaffold-xjx.5.27 | task | 3 | Component: Email inputs | ds-primitives | open |
| ds-comp-url-inputs | scaffold-xjx.5.28 | task | 3 | Component: URL inputs | ds-primitives | open |
| ds-comp-checkboxes | scaffold-xjx.5.29 | task | 3 | Component: Checkboxes | ds-primitives | open |
| ds-comp-indeterminate-tri-state-checkboxes | scaffold-xjx.5.30 | task | 3 | Component: Indeterminate tri-state checkboxes | ds-primitives | open |
| ds-comp-checkbox-groups | scaffold-xjx.5.31 | task | 3 | Component: Checkbox groups | ds-primitives | open |
| ds-comp-radio-buttons | scaffold-xjx.5.32 | task | 3 | Component: Radio buttons | ds-primitives | open |
| ds-comp-radio-cards | scaffold-xjx.5.33 | task | 3 | Component: Radio cards | ds-primitives | open |
| ds-comp-toggle-switches | scaffold-xjx.5.34 | task | 3 | Component: Toggle switches | ds-primitives | open |
| ds-comp-date-pickers | scaffold-xjx.5.35 | task | 3 | Component: Date pickers | ds-primitives | open |
| ds-comp-date-range-pickers | scaffold-xjx.5.36 | task | 3 | Component: Date-range pickers | ds-primitives | open |
| ds-comp-time-pickers | scaffold-xjx.5.37 | task | 3 | Component: Time pickers | ds-primitives | open |
| ds-comp-datetime-pickers | scaffold-xjx.5.38 | task | 3 | Component: Datetime pickers | ds-primitives | open |
| ds-comp-month-year-pickers | scaffold-xjx.5.39 | task | 3 | Component: Month/Year pickers | ds-primitives | open |
| ds-comp-color-pickers | scaffold-xjx.5.40 | task | 3 | Component: Color pickers | ds-primitives | open |
| ds-comp-signature-pads | scaffold-xjx.5.41 | task | 3 | Component: Signature pads | ds-primitives | open |
| ds-comp-rating-stars | scaffold-xjx.5.42 | task | 3 | Component: Rating stars | ds-primitives | open |
| ds-comp-like-upvote-counters | scaffold-xjx.5.43 | task | 3 | Component: Like/Upvote counters | ds-primitives | open |
| ds-comp-file-uploaders | scaffold-xjx.5.44 | task | 3 | Component: File uploaders | ds-primitives | open |
| ds-comp-drag-and-drop-dropzones | scaffold-xjx.5.45 | task | 3 | Component: Drag-and-drop dropzones | ds-primitives | open |
| ds-comp-dropdown-menus | scaffold-xjx.5.46 | task | 3 | Component: Dropdown menus | ds-primitives | open |
| ds-comp-cascading-dropdowns | scaffold-xjx.5.47 | task | 3 | Component: Cascading dropdowns | ds-primitives | open |
| ds-comp-combo-boxes | scaffold-xjx.5.48 | task | 3 | Component: Combo boxes | ds-primitives | open |
| ds-comp-multi-select-dropdowns | scaffold-xjx.5.49 | task | 3 | Component: Multi-select dropdowns | ds-primitives | open |
| ds-comp-multi-select-chips | scaffold-xjx.5.50 | task | 3 | Component: Multi-select chips | ds-primitives | open |
| ds-comp-tag-inputs | scaffold-xjx.5.51 | task | 3 | Component: Tag inputs | ds-primitives | open |
| ds-comp-dual-list-transfer-boxes | scaffold-xjx.5.52 | task | 3 | Component: Dual-list transfer boxes | ds-primitives | open |
| ds-comp-range-sliders | scaffold-xjx.5.53 | task | 3 | Component: Range sliders | ds-primitives | open |
| ds-comp-dual-thumb-range-sliders | scaffold-xjx.5.54 | task | 3 | Component: Dual-thumb range sliders | ds-primitives | open |
| ds-comp-numeric-steppers | scaffold-xjx.5.55 | task | 3 | Component: Numeric steppers | ds-primitives | open |
| ds-comp-knob-dial-controls | scaffold-xjx.5.56 | task | 3 | Component: Knob/Dial controls | ds-primitives | open |
| ds-comp-top-navigation-bars-navbars | scaffold-xjx.5.57 | task | 3 | Component: Top navigation bars (navbars) | ds-primitives | open |
| ds-comp-mega-menus | scaffold-xjx.5.58 | task | 3 | Component: Mega menus | ds-primitives | open |
| ds-comp-context-menus | scaffold-xjx.5.59 | task | 3 | Component: Context menus | ds-primitives | open |
| ds-comp-action-menus-kebab-meatball | scaffold-xjx.5.60 | task | 3 | Component: Action menus (kebab/meatball) | ds-primitives | open |
| ds-comp-command-palettes-ctrl+k | scaffold-xjx.5.61 | task | 3 | Component: Command palettes (Ctrl+K) | ds-primitives | open |
| ds-comp-sidebars | scaffold-xjx.5.62 | task | 3 | Component: Sidebars | ds-primitives | open |
| ds-comp-collapsible-navigation-rails | scaffold-xjx.5.63 | task | 3 | Component: Collapsible navigation rails | ds-primitives | open |
| ds-comp-navigation-drawers | scaffold-xjx.5.64 | task | 3 | Component: Navigation drawers | ds-primitives | open |
| ds-comp-bottom-navigation-bars | scaffold-xjx.5.65 | task | 3 | Component: Bottom navigation bars | ds-primitives | open |
| ds-comp-hamburger-menus | scaffold-xjx.5.66 | task | 3 | Component: Hamburger menus | ds-primitives | open |
| ds-comp-horizontal-tabs | scaffold-xjx.5.67 | task | 3 | Component: Horizontal tabs | ds-primitives | open |
| ds-comp-vertical-tabs | scaffold-xjx.5.68 | task | 3 | Component: Vertical tabs | ds-primitives | open |
| ds-comp-scrollable-tabs | scaffold-xjx.5.69 | task | 3 | Component: Scrollable tabs | ds-primitives | open |
| ds-comp-segmented-controls | scaffold-xjx.5.70 | task | 3 | Component: Segmented controls | ds-primitives | open |
| ds-comp-breadcrumbs | scaffold-xjx.5.71 | task | 3 | Component: Breadcrumbs | ds-primitives | open |
| ds-comp-pagination | scaffold-xjx.5.72 | task | 3 | Component: Pagination | ds-primitives | open |
| ds-comp-infinite-scroll-triggers | scaffold-xjx.5.73 | task | 3 | Component: Infinite scroll triggers | ds-primitives | open |
| ds-comp-load-more-buttons | scaffold-xjx.5.74 | task | 3 | Component: Load more buttons | ds-primitives | open |
| ds-comp-progress-trackers | scaffold-xjx.5.75 | task | 3 | Component: Progress trackers | ds-primitives | open |
| ds-comp-stepper-wizards | scaffold-xjx.5.76 | task | 3 | Component: Stepper wizards | ds-primitives | open |
| ds-comp-table-of-contents-toc | scaffold-xjx.5.77 | task | 3 | Component: Table of contents (TOC) | ds-primitives | open |
| ds-comp-inline-text-links | scaffold-xjx.5.78 | task | 3 | Component: Inline text links | ds-primitives | open |
| ds-comp-anchor-links | scaffold-xjx.5.79 | task | 3 | Component: Anchor links | ds-primitives | open |
| ds-comp-skip-to-content-links | scaffold-xjx.5.80 | task | 3 | Component: Skip-to-content links | ds-primitives | open |
| ds-comp-back-to-top-buttons | scaffold-xjx.5.81 | task | 3 | Component: Back to top buttons | ds-primitives | open |
| ds-comp-toast-notifications | scaffold-xjx.5.82 | task | 3 | Component: Toast notifications | ds-primitives | open |
| ds-comp-snackbars | scaffold-xjx.5.83 | task | 3 | Component: Snackbars | ds-primitives | open |
| ds-comp-inline-alert-banners | scaffold-xjx.5.84 | task | 3 | Component: Inline alert banners | ds-primitives | open |
| ds-comp-global-announcement-bars | scaffold-xjx.5.85 | task | 3 | Component: Global announcement bars | ds-primitives | open |
| ds-comp-callout-boxes | scaffold-xjx.5.86 | task | 3 | Component: Callout boxes | ds-primitives | open |
| ds-comp-empty-states | scaffold-xjx.5.87 | task | 3 | Component: Empty states | ds-primitives | open |
| ds-comp-error-pages-404-500 | scaffold-xjx.5.88 | task | 3 | Component: Error pages (404/500) | ds-primitives | open |
| ds-comp-maintenance-banners | scaffold-xjx.5.89 | task | 3 | Component: Maintenance banners | ds-primitives | open |
| ds-comp-progress-bars | scaffold-xjx.5.90 | task | 3 | Component: Progress bars | ds-primitives | open |
| ds-comp-stepped-progress-bars | scaffold-xjx.5.91 | task | 3 | Component: Stepped progress bars | ds-primitives | open |
| ds-comp-loading-spinners | scaffold-xjx.5.92 | task | 3 | Component: Loading spinners | ds-primitives | open |
| ds-comp-skeleton-screens | scaffold-xjx.5.93 | task | 3 | Component: Skeleton screens | ds-primitives | open |
| ds-comp-shimmer-placeholders | scaffold-xjx.5.94 | task | 3 | Component: Shimmer placeholders | ds-primitives | open |
| ds-comp-modals | scaffold-xjx.5.95 | task | 3 | Component: Modals | ds-primitives | open |
| ds-comp-dialog-boxes | scaffold-xjx.5.96 | task | 3 | Component: Dialog boxes | ds-primitives | open |
| ds-comp-confirmation-dialogs | scaffold-xjx.5.97 | task | 3 | Component: Confirmation dialogs | ds-primitives | open |
| ds-comp-lightboxes | scaffold-xjx.5.98 | task | 3 | Component: Lightboxes | ds-primitives | open |
| ds-comp-popovers | scaffold-xjx.5.99 | task | 3 | Component: Popovers | ds-primitives | open |
| ds-comp-tooltips | scaffold-xjx.5.100 | task | 3 | Component: Tooltips | ds-primitives | open |
| ds-comp-rich-tooltips | scaffold-xjx.5.101 | task | 3 | Component: Rich tooltips | ds-primitives | open |
| ds-comp-bottom-sheets | scaffold-xjx.5.102 | task | 3 | Component: Bottom sheets | ds-primitives | open |
| ds-comp-action-sheets | scaffold-xjx.5.103 | task | 3 | Component: Action sheets | ds-primitives | open |
| ds-comp-side-sheets-slide-overs | scaffold-xjx.5.104 | task | 3 | Component: Side sheets/Slide-overs | ds-primitives | open |
| ds-comp-badges | scaffold-xjx.5.105 | task | 3 | Component: Badges | ds-primitives | open |
| ds-comp-notification-dots | scaffold-xjx.5.106 | task | 3 | Component: Notification dots | ds-primitives | open |
| ds-comp-status-indicators | scaffold-xjx.5.107 | task | 3 | Component: Status indicators | ds-primitives | open |
| ds-comp-tags | scaffold-xjx.5.108 | task | 3 | Component: Tags | ds-primitives | open |
| ds-comp-chips | scaffold-xjx.5.109 | task | 3 | Component: Chips | ds-primitives | open |
| ds-comp-pills | scaffold-xjx.5.110 | task | 3 | Component: Pills | ds-primitives | open |
| ds-comp-avatars | scaffold-xjx.5.111 | task | 3 | Component: Avatars | ds-primitives | open |
| ds-comp-avatar-groups | scaffold-xjx.5.112 | task | 3 | Component: Avatar groups | ds-primitives | open |
| ds-comp-key-value-lists | scaffold-xjx.5.113 | task | 3 | Component: Key-value lists | ds-primitives | open |
| ds-comp-definition-lists | scaffold-xjx.5.114 | task | 3 | Component: Definition lists | ds-primitives | open |
| ds-comp-footnotes | scaffold-xjx.5.115 | task | 3 | Component: Footnotes | ds-primitives | open |
| ds-comp-watermarks | scaffold-xjx.5.116 | task | 3 | Component: Watermarks | ds-primitives | open |
| ds-comp-cards | scaffold-xjx.5.117 | task | 3 | Component: Cards | ds-primitives | open |
| ds-comp-interactive-cards | scaffold-xjx.5.118 | task | 3 | Component: Interactive cards | ds-primitives | open |
| ds-comp-kpi-cards | scaffold-xjx.5.119 | task | 3 | Component: KPI cards | ds-primitives | open |
| ds-comp-metric-tiles | scaffold-xjx.5.120 | task | 3 | Component: Metric tiles | ds-primitives | open |
| ds-comp-stat-blocks | scaffold-xjx.5.121 | task | 3 | Component: Stat blocks | ds-primitives | open |
| ds-comp-pricing-cards | scaffold-xjx.5.122 | task | 3 | Component: Pricing cards | ds-primitives | open |
| ds-comp-profile-cards | scaffold-xjx.5.123 | task | 3 | Component: Profile cards | ds-primitives | open |
| ds-comp-vertical-lists | scaffold-xjx.5.124 | task | 3 | Component: Vertical lists | ds-primitives | open |
| ds-comp-horizontal-lists | scaffold-xjx.5.125 | task | 3 | Component: Horizontal lists | ds-primitives | open |
| ds-comp-action-lists | scaffold-xjx.5.126 | task | 3 | Component: Action lists | ds-primitives | open |
| ds-comp-draggable-sortable-lists | scaffold-xjx.5.127 | task | 3 | Component: Draggable/Sortable lists | ds-primitives | open |
| ds-comp-image-grids | scaffold-xjx.5.128 | task | 3 | Component: Image grids | ds-primitives | open |
| ds-comp-masonry-grids | scaffold-xjx.5.129 | task | 3 | Component: Masonry grids | ds-primitives | open |
| ds-comp-bento-grids | scaffold-xjx.5.130 | task | 3 | Component: Bento grids | ds-primitives | open |
| ds-comp-responsive-grid-systems | scaffold-xjx.5.131 | task | 3 | Component: Responsive grid systems | ds-primitives | open |
| ds-comp-flexbox-containers | scaffold-xjx.5.132 | task | 3 | Component: Flexbox containers | ds-primitives | open |
| ds-comp-split-panes | scaffold-xjx.5.133 | task | 3 | Component: Split panes | ds-primitives | open |
| ds-comp-resizable-panels | scaffold-xjx.5.134 | task | 3 | Component: Resizable panels | ds-primitives | open |
| ds-comp-scroll-areas-viewports | scaffold-xjx.5.135 | task | 3 | Component: Scroll areas/Viewports | ds-primitives | open |
| ds-comp-sticky-headers | scaffold-xjx.5.136 | task | 3 | Component: Sticky headers | ds-primitives | open |
| ds-comp-sticky-footers | scaffold-xjx.5.137 | task | 3 | Component: Sticky footers | ds-primitives | open |
| ds-comp-floating-toolbars | scaffold-xjx.5.138 | task | 3 | Component: Floating toolbars | ds-primitives | open |
| ds-comp-docked-toolbars | scaffold-xjx.5.139 | task | 3 | Component: Docked toolbars | ds-primitives | open |
| ds-comp-ribbon-toolbars | scaffold-xjx.5.140 | task | 3 | Component: Ribbon toolbars | ds-primitives | open |
| ds-comp-data-tables | scaffold-xjx.5.141 | task | 3 | Component: Data tables | ds-primitives | open |
| ds-comp-editable-data-grids | scaffold-xjx.5.142 | task | 3 | Component: Editable data grids | ds-primitives | open |
| ds-comp-pivot-tables | scaffold-xjx.5.143 | task | 3 | Component: Pivot tables | ds-primitives | open |
| ds-comp-tree-grids | scaffold-xjx.5.144 | task | 3 | Component: Tree grids | ds-primitives | open |
| ds-comp-expandable-nested-tables | scaffold-xjx.5.145 | task | 3 | Component: Expandable nested tables | ds-primitives | open |
| ds-comp-virtualized-tables | scaffold-xjx.5.146 | task | 3 | Component: Virtualized tables | ds-primitives | open |
| ds-comp-general-ledger-grids | scaffold-xjx.5.147 | task | 3 | Component: General ledger grids | ds-primitives | open |
| ds-comp-double-entry-journal-tables | scaffold-xjx.5.148 | task | 3 | Component: Double-entry journal tables | ds-primitives | open |
| ds-comp-trial-balance-tables | scaffold-xjx.5.149 | task | 3 | Component: Trial balance tables | ds-primitives | open |
| ds-comp-balance-sheet-trees | scaffold-xjx.5.150 | task | 3 | Component: Balance sheet trees | ds-primitives | open |
| ds-comp-income-statement-trees | scaffold-xjx.5.151 | task | 3 | Component: Income statement trees | ds-primitives | open |
| ds-comp-cash-flow-matrices | scaffold-xjx.5.152 | task | 3 | Component: Cash flow matrices | ds-primitives | open |
| ds-comp-reconciliation-split-views | scaffold-xjx.5.153 | task | 3 | Component: Reconciliation split-views | ds-primitives | open |
| ds-comp-order-books | scaffold-xjx.5.154 | task | 3 | Component: Order books | ds-primitives | open |
| ds-comp-depth-charts | scaffold-xjx.5.155 | task | 3 | Component: Depth charts | ds-primitives | open |
| ds-comp-line-charts | scaffold-xjx.5.156 | task | 3 | Component: Line charts | ds-primitives | open |
| ds-comp-multi-line-charts | scaffold-xjx.5.157 | task | 3 | Component: Multi-line charts | ds-primitives | open |
| ds-comp-bar-charts | scaffold-xjx.5.158 | task | 3 | Component: Bar charts | ds-primitives | open |
| ds-comp-column-charts | scaffold-xjx.5.159 | task | 3 | Component: Column charts | ds-primitives | open |
| ds-comp-stacked-bar-charts | scaffold-xjx.5.160 | task | 3 | Component: Stacked bar charts | ds-primitives | open |
| ds-comp-grouped-bar-charts | scaffold-xjx.5.161 | task | 3 | Component: Grouped bar charts | ds-primitives | open |
| ds-comp-area-charts | scaffold-xjx.5.162 | task | 3 | Component: Area charts | ds-primitives | open |
| ds-comp-stacked-area-charts | scaffold-xjx.5.163 | task | 3 | Component: Stacked area charts | ds-primitives | open |
| ds-comp-pie-charts | scaffold-xjx.5.164 | task | 3 | Component: Pie charts | ds-primitives | open |
| ds-comp-donut-charts | scaffold-xjx.5.165 | task | 3 | Component: Donut charts | ds-primitives | open |
| ds-comp-scatter-plots | scaffold-xjx.5.166 | task | 3 | Component: Scatter plots | ds-primitives | open |
| ds-comp-bubble-charts | scaffold-xjx.5.167 | task | 3 | Component: Bubble charts | ds-primitives | open |
| ds-comp-candlestick-charts | scaffold-xjx.5.168 | task | 3 | Component: Candlestick charts | ds-primitives | open |
| ds-comp-ohlc-charts | scaffold-xjx.5.169 | task | 3 | Component: OHLC charts | ds-primitives | open |
| ds-comp-sparklines | scaffold-xjx.5.170 | task | 3 | Component: Sparklines | ds-primitives | open |
| ds-comp-heatmaps | scaffold-xjx.5.171 | task | 3 | Component: Heatmaps | ds-primitives | open |
| ds-comp-calendar-heatmaps | scaffold-xjx.5.172 | task | 3 | Component: Calendar heatmaps | ds-primitives | open |
| ds-comp-choropleth-maps | scaffold-xjx.5.173 | task | 3 | Component: Choropleth maps | ds-primitives | open |
| ds-comp-geospatial-maps | scaffold-xjx.5.174 | task | 3 | Component: Geospatial maps | ds-primitives | open |
| ds-comp-treemaps | scaffold-xjx.5.175 | task | 3 | Component: Treemaps | ds-primitives | open |
| ds-comp-sunburst-charts | scaffold-xjx.5.176 | task | 3 | Component: Sunburst charts | ds-primitives | open |
| ds-comp-sankey-diagrams | scaffold-xjx.5.177 | task | 3 | Component: Sankey diagrams | ds-primitives | open |
| ds-comp-waterfall-charts | scaffold-xjx.5.178 | task | 3 | Component: Waterfall charts | ds-primitives | open |
| ds-comp-funnel-charts | scaffold-xjx.5.179 | task | 3 | Component: Funnel charts | ds-primitives | open |
| ds-comp-bullet-graphs | scaffold-xjx.5.180 | task | 3 | Component: Bullet graphs | ds-primitives | open |
| ds-comp-gauge-charts | scaffold-xjx.5.181 | task | 3 | Component: Gauge charts | ds-primitives | open |
| ds-comp-radial-progress-rings | scaffold-xjx.5.182 | task | 3 | Component: Radial progress rings | ds-primitives | open |
| ds-comp-radar-charts | scaffold-xjx.5.183 | task | 3 | Component: Radar charts | ds-primitives | open |
| ds-comp-box-plots | scaffold-xjx.5.184 | task | 3 | Component: Box plots | ds-primitives | open |
| ds-comp-violin-plots | scaffold-xjx.5.185 | task | 3 | Component: Violin plots | ds-primitives | open |
| ds-comp-histograms | scaffold-xjx.5.186 | task | 3 | Component: Histograms | ds-primitives | open |
| ds-comp-parallel-coordinates | scaffold-xjx.5.187 | task | 3 | Component: Parallel coordinates | ds-primitives | open |
| ds-comp-network-node-graphs | scaffold-xjx.5.188 | task | 3 | Component: Network/Node graphs | ds-primitives | open |
| ds-comp-flowcharts | scaffold-xjx.5.189 | task | 3 | Component: Flowcharts | ds-primitives | open |
| ds-comp-org-charts | scaffold-xjx.5.190 | task | 3 | Component: Org charts | ds-primitives | open |
| ds-comp-timelines | scaffold-xjx.5.191 | task | 3 | Component: Timelines | ds-primitives | open |
| ds-comp-gantt-charts | scaffold-xjx.5.192 | task | 3 | Component: Gantt charts | ds-primitives | open |
| ds-comp-calendars-schedulers | scaffold-xjx.5.193 | task | 3 | Component: Calendars/Schedulers | ds-primitives | open |
| ds-comp-kanban-boards | scaffold-xjx.5.194 | task | 3 | Component: Kanban boards | ds-primitives | open |
| ds-comp-accordions | scaffold-xjx.5.195 | task | 3 | Component: Accordions | ds-primitives | open |
| ds-comp-collapsible-sections | scaffold-xjx.5.196 | task | 3 | Component: Collapsible sections | ds-primitives | open |
| ds-comp-expandable-panels | scaffold-xjx.5.197 | task | 3 | Component: Expandable panels | ds-primitives | open |
| ds-comp-carousels | scaffold-xjx.5.198 | task | 3 | Component: Carousels | ds-primitives | open |
| ds-comp-image-sliders | scaffold-xjx.5.199 | task | 3 | Component: Image sliders | ds-primitives | open |
| ds-comp-hero-banners | scaffold-xjx.5.200 | task | 3 | Component: Hero banners | ds-primitives | open |
| ds-comp-dividers | scaffold-xjx.5.201 | task | 3 | Component: Dividers | ds-primitives | open |
| ds-comp-horizontal-rules | scaffold-xjx.5.202 | task | 3 | Component: Horizontal rules | ds-primitives | open |
| ds-comp-vertical-dividers | scaffold-xjx.5.203 | task | 3 | Component: Vertical dividers | ds-primitives | open |
| ds-comp-spacers | scaffold-xjx.5.204 | task | 3 | Component: Spacers | ds-primitives | open |
| ds-comp-aspect-ratio-boxes | scaffold-xjx.5.205 | task | 3 | Component: Aspect ratio boxes | ds-primitives | open |
| ds-comp-fieldsets | scaffold-xjx.5.206 | task | 3 | Component: Fieldsets | ds-primitives | open |
| ds-comp-form-sections | scaffold-xjx.5.207 | task | 3 | Component: Form sections | ds-primitives | open |
| ds-comp-financial-tickers | scaffold-xjx.5.208 | task | 3 | Component: Financial tickers | ds-primitives | open |
| ds-comp-stock-quote-banners | scaffold-xjx.5.209 | task | 3 | Component: Stock quote banners | ds-primitives | open |
| ds-comp-audit-trail-logs | scaffold-xjx.5.210 | task | 3 | Component: Audit trail logs | ds-primitives | open |
| ds-comp-activity-feeds | scaffold-xjx.5.211 | task | 3 | Component: Activity feeds | ds-primitives | open |
| ds-comp-transaction-feeds | scaffold-xjx.5.212 | task | 3 | Component: Transaction feeds | ds-primitives | open |
| ds-comp-receipt-viewers | scaffold-xjx.5.213 | task | 3 | Component: Receipt viewers | ds-primitives | open |
| ds-comp-invoice-previews | scaffold-xjx.5.214 | task | 3 | Component: Invoice previews | ds-primitives | open |
| ds-comp-pdf-viewers | scaffold-xjx.5.215 | task | 3 | Component: PDF viewers | ds-primitives | open |
| ui-app | scaffold-xjx.6 | epic | 1 | UI app: React+Vite+Tailwind | infra, design-system | open |
| ui-scaffold | scaffold-xjx.6.1 | task | 2 | Scaffold ui-app (Vite+React+TS+Tailwind) | none | open |
| ui-layout | scaffold-xjx.6.2 | task | 2 | App shell/layout | ui-scaffold | open |
| ui-routing | scaffold-xjx.6.3 | task | 2 | Routing | ui-layout | open |
| ui-api-client | scaffold-xjx.6.4 | task | 2 | API client via scaffold-http | libs-http-impl, ui-scaffold | open |
| ui-pages | scaffold-xjx.6.5 | task | 2 | Pages (home, items, events, ml) | ui-routing, ui-api-client | open |
| ui-ds | scaffold-xjx.6.6 | task | 2 | Consume design-system components | ds-primitives, ui-pages | open |
| ui-tests | scaffold-xjx.6.7 | task | 2 | Tests for ui-app | ui-ds | open |
| ui-dockerfile | scaffold-xjx.6.8 | task | 2 | Dockerfile for ui-app | ui-tests | open |
| ui-compose | scaffold-xjx.6.9 | task | 2 | Wire ui-app into compose + Traefik | infra-routes, ui-dockerfile | open |
| agents | scaffold-xjx.7 | epic | 1 | Agents: lifecycle configuration | none | open |
| agents-pi | scaffold-xjx.7.1 | task | 2 | pi agent configuration | none | open |
| agents-codex | scaffold-xjx.7.2 | task | 2 | Reconcile codex configuration | none | open |
| agents-claude | scaffold-xjx.7.3 | task | 2 | Reconcile claude configuration | none | open |
| agents-antigravity | scaffold-xjx.7.4 | task | 2 | antigravity agent configuration | none | open |
| agents-copilot | scaffold-xjx.7.5 | task | 2 | GitHub Copilot instructions | none | open |
| agents-md | scaffold-xjx.7.6 | task | 2 | Expand AGENTS.md/CLAUDE.md for the repo | agents-codex, agents-claude | open |
| docs | scaffold-xjx.8 | epic | 1 | Docs: full documentation suite | infra, libs, example-service, ml-service, design-system, ui-app, agents | open |
| docs-adr | scaffold-xjx.8.1 | task | 3 | ADR + ADR_TEMPLATE | none | open |
| docs-spec | scaffold-xjx.8.2 | task | 3 | SPEC | none | open |
| docs-wiki | scaffold-xjx.8.3 | task | 3 | WIKI + WIKI_TEMPLATE | none | open |
| docs-rfc | scaffold-xjx.8.4 | task | 3 | RFC + RFC_TEMPLATE | none | open |
| docs-contrib | scaffold-xjx.8.5 | task | 3 | CONTRIBUTION + PR/ISSUE templates + CODE_OF_CONDUCT | none | open |
| docs-install | scaffold-xjx.8.6 | task | 3 | INSTALLATION + USAGE + USER_GUIDE | none | open |
| docs-api | scaffold-xjx.8.7 | task | 3 | API + CONFIGURATION | none | open |
| docs-dev | scaffold-xjx.8.8 | task | 3 | DEVELOPMENT + TESTING + MIGRATION + TROUBLESHOOTING + EXTENDING + ADDING_NEW_FEATURES | none | open |
| docs-standards | scaffold-xjx.8.9 | task | 3 | STYLE_GUIDE + CODING_STANDARDS + GLOSSARY | none | open |
| docs-meta | scaffold-xjx.8.10 | task | 3 | CHANGELOG + ROADMAP + AUTHORS + LICENSE + CITATION + REFERENCES + RELEASE_PROCESS + CI_CD_SETUP + GIT_WORKFLOW | none | open |
| docs-tools | scaffold-xjx.8.11 | task | 3 | TOOLS_AND_TECH_STACK | none | open |
| docs-templates | scaffold-xjx.8.12 | task | 3 | BEAD_TEMPLATE + GENERAL_TEMPLATE | none | open |
| quality | scaffold-xjx.9 | epic | 1 | Quality: final gates | infra, libs, example-service, ml-service, design-system, ui-app, agents, docs | open |
| quality-lint | scaffold-xjx.9.1 | task | 2 | Lint gate: ruff + eslint across repo | none | open |
| quality-format | scaffold-xjx.9.2 | task | 2 | Format gate: prettier + ruff format | none | open |
| quality-tests | scaffold-xjx.9.3 | task | 2 | Test gate: pytest + vitest | none | open |
| quality-openapi | scaffold-xjx.9.4 | task | 2 | OpenAPI compliance check | none | open |
| quality-compose-e2e | scaffold-xjx.9.5 | task | 2 | Compose end-to-end run | none | open |
| quality-perf | scaffold-xjx.9.6 | task | 2 | Performance/accuracy review per task | none | open |
| quality-docs | scaffold-xjx.9.7 | task | 2 | Docs completeness check | none | open |
| quality-final | scaffold-xjx.9.8 | task | 2 | Final verification gate | quality-lint, quality-format, quality-tests, quality-openapi, quality-compose-e2e, quality-perf, quality-docs | open |
| report | scaffold-xjx.10 | epic | 1 | Report: final delivery report | quality | open |
| report-doc | scaffold-xjx.10.1 | task | 2 | Write final report | none | open |
| report-verify | scaffold-xjx.10.2 | task | 2 | Verify report claims | report-doc | open |
| report-handoff | scaffold-xjx.10.3 | task | 2 | Handoff summary | report-verify | open |
| decision-license | scaffold-xjx.11 | decision | 2 | Decision: license = MIT | none | open |
