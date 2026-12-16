# Compare/contrast — {{surface name}}

| Field | Value |
| --- | --- |
| Date | {{YYYY-MM-DD}} |
| Surface | {{screen / component / flow / API area}} |
| Dashboard report | `tools/reports/{{YYYY-MM-DD}}-dashboard-benchmark.md` (N={{sample size}}) |
| Behavior report | `tools/reports/{{YYYY-MM-DD}}-ui-behavior-benchmark.md` (N={{sample size}}) |
| Brand kit | `docs/brand/brand-kit.md` (Step 0 checked: {{yes/no}}) |

Evidence classes: `default` (≥50% live adoption) · `common` (25–49%) ·
`deviation` (<25% or unmeasured — decision record required) · `hard`
(Corbi hard constraint + reason) · `manual` (dated live-demo observation,
no pipeline frequency). Offline synthetic samples are never evidence.

## UI patterns

| Reference product | Pattern observed (layout / color / type / components / states) | Report row / adoption or demo date | Class | Corbi adopts | Corbi differs (+ why) |
| --- | --- | --- | --- | --- | --- |
| {{grafana/grafana}} | {{concrete observation}} | {{row + N/N (%) or demo YYYY-MM-DD}} | {{default/common/manual/hard}} | {{adopted as-is}} | {{deviation + reason, or —}} |
| {{metabase/metabase}} | {{}} | {{}} | {{}} | {{}} | {{}} |
| {{apache/superset}} | {{}} | {{}} | {{}} | {{}} | {{}} |

## Behavior patterns (Laws of UX)

Detailed table: `ui-behavior/templates/compare-contrast.md`. Summarize
every behavior/moment this surface touches:

| Law (URL) | Behavior observed | Reference products | Report adoption / demo date | Class | Corbi adopts / differs + why |
| --- | --- | --- | --- | --- | --- |
| {{Doherty Threshold — https://lawsofux.com/doherty-threshold/}} | {{skeleton/spinner/optimistic state}} | {{}} | {{N/N (%) or demo}} | {{}} | {{}} |
| {{Peak-End Rule — https://lawsofux.com/peak-end-rule/}} | {{toast / empty state / inline validation / undo}} | {{}} | {{}} | {{}} | {{}} |
| {{}} | {{}} | {{}} | {{}} | {{}} | {{}} |

## API patterns

| Reference product | Convention observed (URLs / verbs / errors / pagination / auth) | Report row / adoption | Class | Corbi adopts | Corbi differs (+ why) |
| --- | --- | --- | --- | --- | --- |
| {{}} | {{}} | {{}} | {{}} | {{}} | {{}} |

## Heading outline for this surface (TOC test)

Hard constraint (`hard`): one H1, then H2/H3 in document order. Fail if:
H2 before H1, second H1, H1→H3 skip, repeated decorative headings.
Full rule: `corbi-ui/references/typography-hierarchy.md`.

```text
H1  {{page title}}
H2  {{section}}
H3  {{subsection / panel group}}
```

## Verdict

- Reports read: {{dashboard report path + N}}, {{behavior report path + N}}
- Measured defaults adopted: {{list with adoption %}}
- Common preferences adopted: {{list + trade-off}}
- Hard constraints applied: {{list + reason}}
- Manual audit findings: {{dated observations}}
- Deviations (decision records): {{links or "none"}}
- Manual-audit gaps not yet verified: {{laws + re-check date or "none"}}
