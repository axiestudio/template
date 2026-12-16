# Corbi dashboard benchmark — top open-source dashboards

> Generated 2026-12-16T13:23:32.397Z by `tools/bin/run-pipeline.mjs`.
> Jakob's Law: *users spend most of their time on other sites, so they prefer yours to work the same way as the ones they already know.*
> Patterns below are **observed** in top-starred dashboards, not assumed. Majority patterns are Corbi defaults; rarer ones need a decision record (see `.agents/skills/jakobs-law/`).

## Method

- Source: curated; limit: 3; candidates: grafana/grafana, metabase/metabase, apache/superset.
- Live GitHub API: repo metadata, recursive tree, root (+ nested) manifests, README. Detectors are heuristic and evidence-citing.

## Shortlist

| Repo | ★ | Lang | License | Pushed | Org score | Why sampled |
| --- | --- | --- | --- | --- | --- | --- |
| [grafana/grafana](https://github.com/grafana/grafana) | 78567 | Go | AGPL-3.0 | 2026-12-16 | 95/100 | curated:observability dashboards |
| [metabase/metabase](https://github.com/metabase/metabase) | 50967 | Clojure | NOASSERTION | 2026-12-16 | 89/100 | curated:BI / analytics dashboards |
| [apache/superset](https://github.com/apache/superset) | 75966 | Python | Apache-2.0 | 2026-12-16 | 92/100 | curated:BI dashboards |

## Per-repo evidence

### grafana/grafana

Tree: 26038 files. Top level: .changelog-archive, .citools, .claude, .github, .vim, .vscode, .zed, apps, conf, contribute, cue.mod, devenv.

**UI:** **React** — react · **TypeScript** — packages/grafana-alerting/tsconfig.build.json
**Charts:** **D3.js** — dep: d3 · **Visx** — dep: @visx/shape
**Styling:** **Emotion** — @emotion/css · **Sass/SCSS** — public/sass/_angular.scss
**Data/state:** **Redux Toolkit** — dep: @reduxjs/toolkit
**Layout:** **Left sidebar navigation** — packages/grafana-ui/src/components/Sidebar/Sidebar.story.tsx · **Top bar / header shell** — packages/grafana-flamegraph/src/FlameGraphHeader.tsx · **Settings pages** — public/app/features/admin/ldap/LdapSettingsPage.tsx · **Auth pages (login/signup)** — public/app/core/components/Login/LoginPage.tsx
**API:** **REST** — packages/grafana-alerting/src/convert/api/client.ts · **gRPC / Protobuf** — apps/secret/consolidate/v1beta1/consolidate.proto
**Auth:** **Auth/session layer (path evidence)** — apps/provisioning/pkg/apis/auth/access_checker.go
**Realtime:** **WebSocket (Socket.IO)** — apps/live/pkg/app/websocket.go
**Contracts:** **15 .proto files** — apps/secret/decrypt/v1beta1/decrypt.proto · **OpenAPI / Swagger** — .citools/src/swagger/go.mod
**Organization (95/100):** Monorepo (pnpm workspace) · Package manager: pnpm · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 18/20, tooling 18/20, quality 25/25, docs 19/20, hygiene 15/15
_Endpoint-ish paths:_ `packages/grafana-alerting/src/convert/api/client.ts`, `packages/grafana-alerting/src/convert/api/headers.ts`, `packages/grafana-alerting/src/convert/api/types.ts`, `packages/grafana-alerting/src/grafana/api/notifications/index.ts`, `packages/grafana-alerting/src/grafana/api/notifications/v1beta1/mocks/fakes/Receivers.ts`

### metabase/metabase

Tree: 24635 files. Top level: .babel_cache, .claude, .clj-kondo, .devcontainer, .github, .husky, .loki, .lsp, .lychee, .storybook, .typedoc, .vscode.

**UI:** **React** — react · **TypeScript** — .typedoc/tsconfig.eajs-docs.json
**UI libraries:** **Mantine** — @mantine/core
**Charts:** **ECharts** — dep: echarts · **D3.js** — dep: d3 · **Visx** — dep: @visx/shape
**Styling:** **CSS Modules** — enterprise/frontend/src/embedding-sdk-ee/metabot/MetabotQuestion.module.css
**Data/state:** **Redux Toolkit** — dep: @reduxjs/toolkit
**Layout:** **Left sidebar navigation** — enterprise/frontend/src/embedding-sdk-ee/metabot/SidebarHeader.tsx · **Top bar / header shell** — enterprise/frontend/src/embedding-sdk-ee/metabot/SidebarHeader.tsx · **Dashboard route / page** — frontend/src/embedding-sdk-bundle/components/public/dashboard/index.ts · **Settings pages** — enterprise/frontend/src/metabase-enterprise/ai-controls/pages/MetabotUsageLimitsPage/GroupLimitsSettingsSection/index.ts · **Auth pages (login/signup)** — enterprise/frontend/src/embedding-sdk-ee/auth/index.ts
**API:** **REST** — dev/src/dev/api/preview.clj
**Auth:** **Stateless JWT (jsonwebtoken / jose)** — dep: jsonwebtoken
**Organization (89/100):** Package manager: bun · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 14/20, tooling 16/20, quality 25/25, docs 19/20, hygiene 15/15
_Endpoint-ish paths:_ `dev/src/dev/api/preview.clj`, `dev/src/dev/api/prototype.clj`, `dev/src/dev/api/routes.clj`, `enterprise/backend/src/metabase_enterprise/advanced_config/api/logs.clj`, `enterprise/backend/src/metabase_enterprise/advanced_permissions/api/application.clj`

### apache/superset

Tree: 12517 files. Top level: .claude, .cursor, .devcontainer, .github, ASF, CHANGELOG, RELEASING, RESOURCES, docker, docs, examples, helm.

**UI:** **React** — react · **TypeScript** — superset-embedded-sdk/tsconfig.json · **Flask** — keyword: flask
**UI libraries:** **Ant Design** — antd
**Charts:** **ECharts** — dep: echarts · **Visx** — dep: @visx/axis
**Styling:** **Emotion** — @emotion/core
**Data/state:** **Redux Toolkit** — dep: @reduxjs/toolkit
**Layout:** **Left sidebar navigation** — superset-frontend/src/dashboard/components/nativeFilters/FiltersConfigModal/ConfigModalSidebar/ConfigModalSidebar.tsx · **Top bar / header shell** — superset-frontend/packages/superset-ui-chart-controls/src/components/ControlHeader.tsx · **Dashboard route / page** — superset-frontend/packages/superset-core/src/dashboard/index.ts · **Settings pages** — superset-frontend/src/dashboard/components/nativeFilters/FilterBar/FilterBarSettings/index.tsx · **Auth pages (login/signup)** — superset-frontend/packages/superset-core/src/authentication/index.ts
**API:** **REST** — superset-frontend/packages/superset-ui-core/src/query/api/legacy/getDatasourceMetadata.ts
**Auth:** **Stateless JWT (jsonwebtoken / jose)** — dep: jsonwebtoken
**Realtime:** **WebSocket (Socket.IO)** — docker/entrypoints/run-websocket.sh
**Contracts:** **OpenAPI / Swagger** — .github/workflows/check-openapi-spec-drift.yml
**Organization (92/100):** Package manager: npm · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 18/20, tooling 14/20, quality 25/25, docs 20/20, hygiene 15/15
_Endpoint-ish paths:_ `superset-frontend/packages/superset-ui-core/src/query/api/legacy/getDatasourceMetadata.ts`, `superset-frontend/packages/superset-ui-core/src/query/api/legacy/getFormData.ts`, `superset-frontend/packages/superset-ui-core/src/query/api/legacy/index.ts`, `superset-frontend/packages/superset-ui-core/src/query/api/legacy/types.ts`, `superset-frontend/packages/superset-ui-core/src/query/api/types.ts`

## Jakob's Law synthesis — what to copy

Sample size N=3. Frequencies are across the shortlist above.

### UI framework

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| React | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| TypeScript | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| Flask | 1/3 (33%) | Common — strongly prefer | apache/superset |

### UI library

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Ant Design | 1/3 (33%) | Common — strongly prefer | apache/superset |
| Mantine | 1/3 (33%) | Common — strongly prefer | metabase/metabase |

### Chart library

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Visx | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| D3.js | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, metabase/metabase |
| ECharts | 2/3 (67%) | Adopt as Corbi default | metabase/metabase, apache/superset |

### Styling

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Emotion | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, apache/superset |
| CSS Modules | 1/3 (33%) | Common — strongly prefer | metabase/metabase |
| Sass/SCSS | 1/3 (33%) | Common — strongly prefer | grafana/grafana |

### Data fetching / state

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Redux Toolkit | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |

### Forms

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Formik | 1/3 (33%) | Common — strongly prefer | metabase/metabase |
| React Hook Form | 1/3 (33%) | Common — strongly prefer | grafana/grafana |
| Zod (schema validation) | 1/3 (33%) | Common — strongly prefer | grafana/grafana |

### Layout pattern

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Auth pages (login/signup) | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| Left sidebar navigation | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| Settings pages | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| Top bar / header shell | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| Dashboard route / page | 2/3 (67%) | Adopt as Corbi default | metabase/metabase, apache/superset |

### API style

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| REST | 3/3 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset |
| gRPC / Protobuf | 1/3 (33%) | Common — strongly prefer | grafana/grafana |

### Auth approach

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Stateless JWT (jsonwebtoken / jose) | 2/3 (67%) | Adopt as Corbi default | metabase/metabase, apache/superset |
| Auth/session layer (path evidence) | 1/3 (33%) | Common — strongly prefer | grafana/grafana |

### Realtime

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| WebSocket (Socket.IO) | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, apache/superset |

### API contract

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| OpenAPI / Swagger | 2/3 (67%) | Adopt as Corbi default | grafana/grafana, apache/superset |
| 15 .proto files | 1/3 (33%) | Common — strongly prefer | grafana/grafana |

### Validation

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Pydantic | 1/3 (33%) | Common — strongly prefer | apache/superset |
| Yup | 1/3 (33%) | Common — strongly prefer | metabase/metabase |
| Zod | 1/3 (33%) | Common — strongly prefer | grafana/grafana |

### Organization

Median organization score: **92/100**. Signals:

- Tests present (10+ files) — 3/3 (100%)
- Highly organized (score ≥75) — 3/3 (100%)
- Monorepo (pnpm workspace) — 1/3 (33%)
- Package manager: pnpm — 1/3 (33%)
- Package manager: bun — 1/3 (33%)
- Package manager: npm — 1/3 (33%)

## Corbi starter defaults (majority patterns only)

- **UI framework: React** (100% of dashboards)
- **UI framework: TypeScript** (100% of dashboards)
- **Chart library: Visx** (100% of dashboards)
- **Data fetching / state: Redux Toolkit** (100% of dashboards)
- **Layout pattern: Auth pages (login/signup)** (100% of dashboards)
- **Layout pattern: Left sidebar navigation** (100% of dashboards)
- **Layout pattern: Settings pages** (100% of dashboards)
- **Layout pattern: Top bar / header shell** (100% of dashboards)
- **API style: REST** (100% of dashboards)
- **Chart library: D3.js** (67% of dashboards)
- **Chart library: ECharts** (67% of dashboards)
- **Styling: Emotion** (67% of dashboards)
- **Layout pattern: Dashboard route / page** (67% of dashboards)
- **Auth approach: Stateless JWT (jsonwebtoken / jose)** (67% of dashboards)
- **Realtime: WebSocket (Socket.IO)** (67% of dashboards)
- **API contract: OpenAPI / Swagger** (67% of dashboards)

## Recommended Corbi layout (from the evidence)

1. Adopt every ≥50% pattern above as the default; record anything else in `.agents/skills/jakobs-law/templates/decision-record.md`.
2. Before finalizing any screen, open the live demo/homepage of the top 2–3 most similar repos in the shortlist — frequencies say *what* is common, demos show *how it feels*.
3. Keep root manifests + README explaining stack/run in one pass, tests + CI committed — the organization patterns above are what top repos converge on.

## Limitations

- Heuristics read the file tree, manifests, and README only — no screenshots, no interaction testing. Visual parity still needs a human/demo pass.
- Very large monorepos may have truncated trees (noted per repo); framework/library detection then relies on root manifests.
- Star counts reward age and marketing as well as design quality; that is the point for Jakob's Law (what users have *seen* most), but re-check with your own product judgement.
