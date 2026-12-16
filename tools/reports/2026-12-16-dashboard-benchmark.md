# Corbi dashboard benchmark — top open-source dashboards

> Generated 2026-12-16T15:12:21.314Z by `tools/bin/run-pipeline.mjs`.
> Jakob's Law: *users spend most of their time on other sites, so they prefer yours to work the same way as the ones they already know.*
> Patterns below are **observed** in top-starred dashboards, not assumed. Majority patterns are Corbi defaults; rarer ones need a decision record (see `.agents/skills/jakobs-law/`).

## Method

- Source: curated; limit: 10; candidates: grafana/grafana, metabase/metabase, apache/superset, getredash/redash, elastic/kibana, marmelab/react-admin, refinedev/refine, appsmithorg/appsmith, budibase/budibase, ToolJet/ToolJet.
- Live GitHub API: repo metadata, recursive tree, root (+ nested) manifests, README. Detectors are heuristic and evidence-citing.

## Shortlist

| Repo | ★ | Lang | License | Pushed | Org score | Why sampled |
| --- | --- | --- | --- | --- | --- | --- |
| [grafana/grafana](https://github.com/grafana/grafana) | 78567 | Go | AGPL-3.0 | 2026-12-16 | 95/100 | curated:observability dashboards |
| [metabase/metabase](https://github.com/metabase/metabase) | 50967 | Clojure | NOASSERTION | 2026-12-16 | 89/100 | curated:BI / analytics dashboards |
| [apache/superset](https://github.com/apache/superset) | 75966 | Python | Apache-2.0 | 2026-12-16 | 92/100 | curated:BI dashboards |
| [getredash/redash](https://github.com/getredash/redash) | 28924 | TypeScript | BSD-2-Clause | 2026-12-06 | 93/100 | curated:BI dashboards |
| [elastic/kibana](https://github.com/elastic/kibana) | 21428 | TypeScript | NOASSERTION | 2026-12-16 | 95/100 | curated:observability / analytics dashboards (very large monorepo) |
| [marmelab/react-admin](https://github.com/marmelab/react-admin) | 27030 | TypeScript | MIT | 2026-12-16 | 97/100 | curated:admin framework |
| [refinedev/refine](https://github.com/refinedev/refine) | 36142 | TypeScript | MIT | 2026-09-10 | 94/100 | curated:admin framework |
| [appsmithorg/appsmith](https://github.com/appsmithorg/appsmith) | 41379 | TypeScript | Apache-2.0 | 2026-12-16 | 91/100 | curated:low-code dashboards / internal apps |
| [Budibase/budibase](https://github.com/Budibase/budibase) | 28475 | TypeScript | NOASSERTION | 2026-12-16 | 95/100 | curated:low-code dashboards / internal apps |
| [ToolJet/ToolJet](https://github.com/ToolJet/ToolJet) | 41390 | HTML | AGPL-3.0 | 2026-12-16 | 93/100 | curated:low-code dashboards / internal apps |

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

### getredash/redash

Tree: 1976 files. Top level: .ci, .github, .oss-scanner, bin, client, docs, migrations, redash, scripts, setup, tests, viz-lib.

**UI:** **React** — react · **TypeScript** — client/tsconfig.json · **Django** — manage.py
**UI libraries:** **Ant Design** — antd · **Bootstrap** — bootstrap
**Charts:** **D3.js** — dep: d3 · **Plotly** — dep: plotly.js
**Styling:** **Sass/SCSS** — website/src/styles/scss/_components/_alert.scss
**Data/state:** **Axios (HTTP client)** — dep: axios
**Layout:** **Left sidebar navigation** — client/app/components/groups/DetailsPageSidebar.jsx · **Top bar / header shell** — client/app/components/ApplicationArea/ApplicationLayout/DesktopNavbar.jsx · **Dashboard route / page** — client/app/components/dashboards/dashboard-widget/index.js · **Settings pages** — client/app/pages/settings/components/AuthSettings/index.jsx · **Auth pages (login/signup)** — client/app/pages/settings/components/AuthSettings/index.jsx
**API:** **REST** — redash/handlers/__init__.py
**Organization (93/100):** Monorepo (pnpm workspace) · Package manager: pnpm · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 16/20, tooling 18/20, quality 25/25, docs 19/20, hygiene 15/15
_Endpoint-ish paths:_ `redash/handlers/__init__.py`, `redash/handlers/admin.py`, `redash/handlers/alerts.py`, `redash/handlers/api.py`, `redash/handlers/authentication.py`

### elastic/kibana

Tree: 43361 files (GitHub tree truncated — very large repo). Top level: .agents, .buildkite, .claude, .codex, .cursor, .devcontainer, .github, .libra, .moon, .oxlint, .river, config.

**UI:** **React** — react · **TypeScript** — .buildkite/tsconfig.json
**Charts:** **D3.js** — dep: d3
**Styling:** **styled-components** — dep: styled-components · **Emotion** — @emotion/cache · **Sass/SCSS** — src/core/packages/core/public/index.scss
**Data/state:** **TanStack Query** — dep: @tanstack/react-query · **Redux Toolkit** — dep: @reduxjs/toolkit · **Axios (HTTP client)** — dep: axios
**Layout:** **Left sidebar navigation** — src/core/packages/chrome/browser-components/src/sidebar/sidebar.tsx · **Top bar / header shell** — src/core/packages/apps/browser-internal/src/status/components/version_header.tsx · **Dashboard route / page** — src/platform/packages/private/dashboard/dashboard-navigation-options-common/index.ts · **Settings pages** — packages/kbn-check-kibana-settings-cli/index.ts · **Auth pages (login/signup)** — src/core/packages/security/common/src/authentication/index.ts
**API:** **REST** — packages/kbn-plugin-generator/template/classic/server/routes/index.ts.ejs · **GraphQL** — src/platform/packages/shared/kbn-connector-specs/src/specs/cato/vendor_api/snapshots/cato.graphql
**Auth:** **Stateless JWT (jsonwebtoken / jose)** — dep: jsonwebtoken
**Realtime:** **WebSocket (Socket.IO)** — src/core/packages/elasticsearch/client-server-internal/src/get_agents_sockets_stats.ts
**Contracts:** **OpenAPI / Swagger** — .buildkite/scripts/steps/openapi_bundling/final_merge.sh
**Organization (95/100):** Monorepo (pnpm workspace) · Package manager: npm · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 18/20, tooling 17/20, quality 25/25, docs 20/20, hygiene 15/15
_Endpoint-ish paths:_ `src/core/packages/capabilities/server-internal/src/routes/index.ts`, `src/core/packages/capabilities/server-internal/src/routes/resolve_capabilities.ts`, `src/core/packages/core/server/integration_tests/saved_objects/routes/routes_test_utils.ts`, `src/core/packages/core/test/scout/api/playwright.config.ts`, `src/core/packages/core/test/scout_user_storage/api/playwright.config.ts`

### marmelab/react-admin

Tree: 3231 files. Top level: .agents, .github, .storybook, .yarn, __mocks__, cypress, docs, docs_headless, examples, packages, scripts.

**UI:** **React** — react · **TypeScript** — cypress/tsconfig.json
**UI libraries:** **Material UI** — @mui/material · **React Admin** — react-admin
**Charts:** **ECharts** — dep: echarts · **Nivo** — dep: @nivo/core
**Styling:** **Tailwind CSS** — @tailwindcss/vite
**Data/state:** **Apollo Client** — dep: @apollo/client
**Layout:** **Left sidebar navigation** — packages/ra-ui-materialui/src/layout/Sidebar.tsx · **Top bar / header shell** — packages/ra-ui-materialui/src/form/FormTabHeader.tsx · **Auth pages (login/signup)** — packages/ra-core/src/auth/index.ts
**API:** **REST** — express · **GraphQL** — packages/ra-data-graphql/README.md
**Auth:** **Auth/session layer (path evidence)** — packages/ra-core/src/auth/AuthContext.tsx
**Organization (97/100):** Monorepo (Lerna) · Package manager: yarn · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 20/20, tooling 18/20, quality 25/25, docs 19/20, hygiene 15/15

### refinedev/refine

Tree: 11521 files. Top level: .biome, .changeset, .codesandbox, .github, .husky, .vscode, cypress, documentation, examples, hackathon, packages, patches.

**UI:** **Next.js** — packages/live-previews/next.config.js · **React** — react · **TypeScript** — cypress/tsconfig.json
**UI libraries:** **shadcn/ui** — packages/refine-ui/components.json · **Radix UI** — @radix-ui/react-icons · **Material UI** — @mui/material · **Refine** — @refinedev/core
**Styling:** **Tailwind CSS** — @tailwindcss/line-clamp · **Emotion** — @emotion/react · **CSS Modules** — documentation/src/components/browser-window/styles.module.css
**Layout:** **Left sidebar navigation** — documentation/src/components/banner/banner-sidebar.tsx · **Top bar / header shell** — documentation/src/refine-theme/blog-header.tsx · **Auth pages (login/signup)** — documentation/src/components/blog/author-card/index.js
**API:** **GraphQL** — documentation/versioned_docs/version-4.xx.xx/data/packages/graphql/index.md
**Auth:** **Auth/session layer (path evidence)** — documentation/versioned_docs/version-3.xx.xx/advanced-tutorials/auth/auth0.md
**Realtime:** **WebSocket (Socket.IO)** — documentation/blog/2024-08-15-react-web-socket.md · **Hosted pub/sub (Pusher/Ably)** — ably
**Organization (94/100):** Monorepo (pnpm workspace) · Package manager: pnpm · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 20/20, tooling 20/20, quality 25/25, docs 14/20, hygiene 15/15

### appsmithorg/appsmith

Tree: 14235 files. Top level: .agents, .cursor, .github, .hacktron, app, contributions, deploy, docs, scripts, static.

**UI:** **React** — react · **TypeScript** — app/client/cypress/tsconfig.json
**Charts:** **ECharts** — dep: echarts
**Styling:** **Tailwind CSS** — tailwindcss · **styled-components** — dep: styled-components · **CSS Modules** — app/client/packages/design-system/ads-old/src/Tooltip/styles.module.css
**Data/state:** **Redux Toolkit** — dep: @reduxjs/toolkit · **Axios (HTTP client)** — dep: axios
**Layout:** **Left sidebar navigation** — app/client/packages/design-system/ads/src/Templates/Sidebar/Sidebar.stories.tsx · **Top bar / header shell** — app/client/packages/design-system/ads/src/Templates/EntityExplorer/ListWithHeader.tsx · **Dashboard route / page** — app/client/packages/design-system/ads-old/src/DisplayImageUpload/Dashboard.tsx · **Settings pages** — app/client/src/PluginActionEditor/components/PluginActionSettings/index.tsx · **Auth pages (login/signup)** — app/client/src/pages/UserAuth/index.tsx
**API:** **REST** — app/client/packages/rts/src/controllers/Ast/AstController.ts · **GraphQL** — dep: graphql
**Realtime:** **WebSocket (Socket.IO)** — app/client/cypress/patches/17288-check-socket-open.patch
**Organization (91/100):** Package manager: yarn · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 16/20, tooling 16/20, quality 25/25, docs 19/20, hygiene 15/15
_Endpoint-ish paths:_ `app/client/packages/rts/src/controllers/Ast/AstController.ts`, `app/client/packages/rts/src/controllers/BaseController.ts`, `app/client/packages/rts/src/controllers/Dsl/DslController.ts`, `app/client/packages/rts/src/controllers/healthCheck/HealthCheckController.ts`, `app/client/packages/rts/src/routes/ast_routes.ts`

### Budibase/budibase

Tree: 4815 files. Top level: .agents, .codex, .github, .husky, .oss-scanner, .vscode, charts, docs, eslint-local-rules, examples, hosting, i18n.

**UI:** **Nuxt** — packages/builder/nuxt.config.js · **Svelte** — svelte · **TypeScript** — packages/backend-core/tsconfig.build.json
**Charts:** **Custom chart components** — charts/budibase/.helmignore
**Layout:** **Left sidebar navigation** — packages/builder/src/components/settings/ModalSideBar.svelte · **Top bar / header shell** — packages/builder/src/components/automation/SetupPanel/BlockHeader.svelte · **Auth pages (login/signup)** — packages/backend-core/src/auth/index.ts
**API:** **REST** — packages/client/src/api/api.ts
**Auth:** **Stateless JWT (jsonwebtoken / jose)** — dep: jsonwebtoken
**Realtime:** **WebSocket (Socket.IO)** — packages/builder/src/stores/builder/websocket.ts
**Contracts:** **OpenAPI / Swagger** — packages/server/specs/openapi.json
**Organization (95/100):** Monorepo (Nx) · Package manager: yarn · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 18/20, tooling 18/20, quality 25/25, docs 19/20, hygiene 15/15
_Endpoint-ish paths:_ `packages/client/src/api/api.ts`, `packages/client/src/api/index.ts`, `packages/client/src/api/patches.ts`, `packages/frontend-core/src/api/agentLogs.ts`, `packages/frontend-core/src/api/agentRequests.ts`

### ToolJet/ToolJet

Tree: 14443 files. Top level: .agents, .claude, .do, .githooks, .github, .husky, .vscode, cli, cypress-tests, deploy, docker, docs.

**UI:** **React** — react · **TypeScript** — cli/test/tsconfig.json
**UI libraries:** **shadcn/ui** — frontend/src/components/ui/Avatar/avatar.jsx
**Charts:** **Custom chart components** — packs/antd/src/lib/ui2/charts/mapLayers.ts
**Styling:** **Tailwind CSS** — tailwindcss · **Sass/SCSS** — frontend/.storybook/preview.scss · **CSS Modules** — frontend/src/_ui/SortableTree/TreeItem.module.css
**Layout:** **Left sidebar navigation** — frontend/src/AppBuilder/AppCanvas/Hooks/userRightSidebarMargin.jsx · **Top bar / header shell** — frontend/src/AppBuilder/AppCanvas/PageCanvasHeader.jsx · **Dashboard route / page** — frontend/src/modules/dashboard/index.js · **Settings pages** — frontend/src/AppBuilder/LeftSidebar/GlobalSettings/index.jsx · **Auth pages (login/signup)** — frontend/src/Oauth/index.js
**API:** **REST** — frontend/src/AppBuilder/RightSideBar/Inspector/Components/Form/handlers/columnMappingHandlers.js · **GraphQL** — frontend/src/AppBuilder/QueryManager/QueryEditors/Graphql/GraphqlKeyValueTabs.css
**Auth:** **Auth/session layer (path evidence)** — cli/src/commands/auth/login.ts
**Realtime:** **WebSocket (Socket.IO)** — socket.io-client
**Organization (93/100):** Package manager: npm · Tests present (10+ files) · Highly organized (score ≥75) — breakdown: layout 18/20, tooling 16/20, quality 25/25, docs 19/20, hygiene 15/15
_Endpoint-ish paths:_ `frontend/src/AppBuilder/RightSideBar/Inspector/Components/Form/handlers/columnMappingHandlers.js`, `frontend/src/AppBuilder/RightSideBar/Inspector/Components/Form/handlers/index.js`, `frontend/src/AppBuilder/RightSideBar/Inspector/Components/Form/handlers/jsonDataHandlers.js`, `frontend/src/AppBuilder/RightSideBar/Inspector/Components/Form/handlers/parameterHandlers.js`, `frontend/src/test/msw/handlers/index.js`

## Jakob's Law synthesis — what to copy

Sample size N=10. Frequencies are across the shortlist above.

### UI framework

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| TypeScript | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash |
| React | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash |
| Django | 1/10 (10%) | Deviation — needs a decision record | getredash/redash |
| Flask | 1/10 (10%) | Deviation — needs a decision record | apache/superset |
| Next.js | 1/10 (10%) | Deviation — needs a decision record | refinedev/refine |
| Nuxt | 1/10 (10%) | Deviation — needs a decision record | Budibase/budibase |
| Svelte | 1/10 (10%) | Deviation — needs a decision record | Budibase/budibase |

### UI library

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Ant Design | 2/10 (20%) | Deviation — needs a decision record | apache/superset, getredash/redash |
| Material UI | 2/10 (20%) | Deviation — needs a decision record | marmelab/react-admin, refinedev/refine |
| shadcn/ui | 2/10 (20%) | Deviation — needs a decision record | refinedev/refine, ToolJet/ToolJet |
| Bootstrap | 1/10 (10%) | Deviation — needs a decision record | getredash/redash |
| Mantine | 1/10 (10%) | Deviation — needs a decision record | metabase/metabase |
| Radix UI | 1/10 (10%) | Deviation — needs a decision record | refinedev/refine |
| React Admin | 1/10 (10%) | Deviation — needs a decision record | marmelab/react-admin |
| Refine | 1/10 (10%) | Deviation — needs a decision record | refinedev/refine |

### Chart library

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| D3.js | 4/10 (40%) | Common — strongly prefer | grafana/grafana, metabase/metabase, getredash/redash, elastic/kibana |
| ECharts | 4/10 (40%) | Common — strongly prefer | metabase/metabase, apache/superset, marmelab/react-admin, appsmithorg/appsmith |
| Visx | 3/10 (30%) | Common — strongly prefer | grafana/grafana, metabase/metabase, apache/superset |
| Custom chart components | 2/10 (20%) | Deviation — needs a decision record | Budibase/budibase, ToolJet/ToolJet |
| Nivo | 1/10 (10%) | Deviation — needs a decision record | marmelab/react-admin |
| Plotly | 1/10 (10%) | Deviation — needs a decision record | getredash/redash |

### Styling

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| CSS Modules | 4/10 (40%) | Common — strongly prefer | metabase/metabase, refinedev/refine, appsmithorg/appsmith, ToolJet/ToolJet |
| Emotion | 4/10 (40%) | Common — strongly prefer | grafana/grafana, apache/superset, elastic/kibana, refinedev/refine |
| Sass/SCSS | 4/10 (40%) | Common — strongly prefer | grafana/grafana, getredash/redash, elastic/kibana, ToolJet/ToolJet |
| Tailwind CSS | 4/10 (40%) | Common — strongly prefer | marmelab/react-admin, refinedev/refine, appsmithorg/appsmith, ToolJet/ToolJet |
| styled-components | 2/10 (20%) | Deviation — needs a decision record | elastic/kibana, appsmithorg/appsmith |

### Data fetching / state

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Redux Toolkit | 5/10 (50%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, elastic/kibana |
| Axios (HTTP client) | 3/10 (30%) | Common — strongly prefer | getredash/redash, elastic/kibana, appsmithorg/appsmith |
| Apollo Client | 1/10 (10%) | Deviation — needs a decision record | marmelab/react-admin |
| TanStack Query | 1/10 (10%) | Deviation — needs a decision record | elastic/kibana |

### Forms

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Zod (schema validation) | 5/10 (50%) | Adopt as Corbi default | grafana/grafana, elastic/kibana, appsmithorg/appsmith, Budibase/budibase |
| React Hook Form | 4/10 (40%) | Common — strongly prefer | grafana/grafana, elastic/kibana, refinedev/refine, appsmithorg/appsmith |
| Formik | 2/10 (20%) | Deviation — needs a decision record | metabase/metabase, elastic/kibana |

### Layout pattern

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Auth pages (login/signup) | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash |
| Left sidebar navigation | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash |
| Top bar / header shell | 10/10 (100%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash |
| Settings pages | 7/10 (70%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash |
| Dashboard route / page | 6/10 (60%) | Adopt as Corbi default | metabase/metabase, apache/superset, getredash/redash, elastic/kibana |

### API style

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| REST | 9/10 (90%) | Adopt as Corbi default | grafana/grafana, metabase/metabase, apache/superset, getredash/redash |
| GraphQL | 5/10 (50%) | Adopt as Corbi default | elastic/kibana, marmelab/react-admin, refinedev/refine, appsmithorg/appsmith |
| gRPC / Protobuf | 1/10 (10%) | Deviation — needs a decision record | grafana/grafana |

### Auth approach

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Auth/session layer (path evidence) | 4/10 (40%) | Common — strongly prefer | grafana/grafana, marmelab/react-admin, refinedev/refine, ToolJet/ToolJet |
| Stateless JWT (jsonwebtoken / jose) | 4/10 (40%) | Common — strongly prefer | metabase/metabase, apache/superset, elastic/kibana, Budibase/budibase |

### Realtime

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| WebSocket (Socket.IO) | 7/10 (70%) | Adopt as Corbi default | grafana/grafana, apache/superset, elastic/kibana, refinedev/refine |
| Hosted pub/sub (Pusher/Ably) | 1/10 (10%) | Deviation — needs a decision record | refinedev/refine |

### API contract

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| OpenAPI / Swagger | 4/10 (40%) | Common — strongly prefer | grafana/grafana, apache/superset, elastic/kibana, Budibase/budibase |
| 15 .proto files | 1/10 (10%) | Deviation — needs a decision record | grafana/grafana |

### Validation

| Pattern | Adoption | Verdict | Example repos |
| --- | --- | --- | --- |
| Zod | 5/10 (50%) | Adopt as Corbi default | grafana/grafana, elastic/kibana, appsmithorg/appsmith, Budibase/budibase |
| Joi | 2/10 (20%) | Deviation — needs a decision record | elastic/kibana, ToolJet/ToolJet |
| Pydantic | 1/10 (10%) | Deviation — needs a decision record | apache/superset |
| Yup | 1/10 (10%) | Deviation — needs a decision record | metabase/metabase |

### Organization

Median organization score: **94/100**. Signals:

- Tests present (10+ files) — 10/10 (100%)
- Highly organized (score ≥75) — 10/10 (100%)
- Monorepo (pnpm workspace) — 4/10 (40%)
- Package manager: pnpm — 3/10 (30%)
- Package manager: npm — 3/10 (30%)
- Package manager: yarn — 3/10 (30%)
- Package manager: bun — 1/10 (10%)
- Monorepo (Lerna) — 1/10 (10%)
- Monorepo (Nx) — 1/10 (10%)

## Corbi starter defaults (majority patterns only)

- **UI framework: TypeScript** (100% of dashboards)
- **Layout pattern: Auth pages (login/signup)** (100% of dashboards)
- **Layout pattern: Left sidebar navigation** (100% of dashboards)
- **Layout pattern: Top bar / header shell** (100% of dashboards)
- **UI framework: React** (90% of dashboards)
- **API style: REST** (90% of dashboards)
- **Layout pattern: Settings pages** (70% of dashboards)
- **Realtime: WebSocket (Socket.IO)** (70% of dashboards)
- **Layout pattern: Dashboard route / page** (60% of dashboards)
- **Data fetching / state: Redux Toolkit** (50% of dashboards)
- **Forms: Zod (schema validation)** (50% of dashboards)
- **API style: GraphQL** (50% of dashboards)
- **Validation: Zod** (50% of dashboards)

## Recommended Corbi layout (from the evidence)

1. Adopt every ≥50% pattern above as the default; record anything else in `.agents/skills/jakobs-law/templates/decision-record.md`.
2. Before finalizing any screen, open the live demo/homepage of the top 2–3 most similar repos in the shortlist — frequencies say *what* is common, demos show *how it feels*.
3. Keep root manifests + README explaining stack/run in one pass, tests + CI committed — the organization patterns above are what top repos converge on.

## Limitations

- Heuristics read the file tree, manifests, and README only — no screenshots, no interaction testing. Visual parity still needs a human/demo pass.
- Very large monorepos may have truncated trees (noted per repo); framework/library detection then relies on root manifests.
- Star counts reward age and marketing as well as design quality; that is the point for Jakob's Law (what users have *seen* most), but re-check with your own product judgement.
