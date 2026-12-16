# UI behavior compare/contrast — {{surface name}}

| Field | Value |
| --- | --- |
| Date | {{YYYY-MM-DD}} |
| Surface | {{screen / flow / component / API-facing interaction}} |
| Dashboard report | `tools/reports/{{YYYY-MM-DD}}-dashboard-benchmark.md` (N={{sample size}}) |
| Behavior report | `tools/reports/{{YYYY-MM-DD}}-ui-behavior-benchmark.md` (N={{sample size}}) |
| Brand kit | `docs/brand/brand-kit.md` (checked: {{yes/no — Step 0 status}}) |
| Reviewer | {{name/agent}} |

## Laws of UX behavior table

Evidence classes: `default` (≥50% live adoption), `common` (25–49%),
`deviation` (<25% or unmeasured — decision record required), `hard`
(Corbi hard constraint with reason), `manual` (dated live-demo
observation; no pipeline frequency).

| Law (URL) | Behavior observed | Reference products | Report adoption | Class | Corbi adopts / differs + why |
| --- | --- | --- | --- | --- | --- |
| {{Doherty Threshold — https://lawsofux.com/doherty-threshold/}} | {{skeleton on table load}} | {{grafana, superset}} | {{N/N (100%)}} | {{default}} | {{adopt}} |
| {{Peak-End Rule — https://lawsofux.com/peak-end-rule/}} | {{toast after save}} | {{}} | {{}} | {{}} | {{}} |
| {{Law of Proximity — https://lawsofux.com/law-of-proximity/}} | {{}} | {{}} | manual — {{demo observation}} | {{manual}} | {{}} |

## Live product pass (dated)

| Reference product | Flow exercised | What happened (observed, not assumed) | Evidence class | Corbi response |
| --- | --- | --- | --- | --- |
| {{grafana/grafana}} | {{loading, empty, error, destructive, command palette}} | {{}} | {{manual}} | {{}} |
| {{metabase/metabase}} | {{}} | {{}} | {{}} | {{}} |
| {{apache/superset}} | {{}} | {{}} | {{}} | {{}} |

## States and interactions covered

| State / moment | Law(s) applied | Cited report row or law URL | Decision |
| --- | --- | --- | --- |
| Loading / async | {{Doherty Threshold}} | {{}} | {{}} |
| Empty | {{Peak-End Rule}} | {{}} | {{}} |
| Error / validation | {{Peak-End Rule, Postel's Law}} | {{}} | {{}} |
| Success / ending | {{Peak-End Rule, Von Restorff}} | {{}} | {{}} |
| Destructive action | {{Mental Model, Peak-End Rule}} | {{}} | {{}} |
| Multi-step / onboarding | {{Goal-Gradient, Zeigarnik, Paradox of the Active User}} | {{}} | {{}} |
| Keyboard / focus | {{Selective Attention, Working Memory}} | {{}} | {{}} |
| Motion | {{Doherty Threshold}} | {{}} | {{}} |

## Visual rules touched (from `corbi-ui`)

| Rule | Class (measured / hard constraint) | Evidence or reason |
| --- | --- | --- |
| {{one H1 per view}} | {{hard}} | {{screen-reader/scanning; corbi-ui typography-hierarchy.md}} |
| {{density / tabular numerals / type scale}} | {{measured}} | {{report row or dated demo observation}} |
| {{color roles / fonts}} | {{hard — brand kit}} | `docs/brand/brand-kit.md` |

## Heading outline for this surface (TOC test)

```text
H1  {{page title}}
H2  {{section}}
H3  {{subsection / panel group}}
```

## Verdict

- Measured defaults adopted: {{list with adoption %}
- Common preferences adopted: {{list + trade-off}}
- Manual audit findings: {{dated observations}}
- Deviations (decision records): {{links or "none"}}
- Manual-audit gaps not yet verified: {{laws + re-check date or "none"}}
