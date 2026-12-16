# Decision record — deliberate deviation from an evidence-backed UX convention

Copy this file per deviation. Keep it next to the change (PR, ADR folder,
or feature folder) and link it from the work that introduced it.

## Title

<!-- e.g. Use bottom navigation instead of left sidebar on mobile -->

## The convention and its evidence class

What users already learned elsewhere (Jakob's Law) or how top products
behave over time (Laws of UX), with:

- Law / convention name and URL (e.g. <https://lawsofux.com/hicks-law/>)
- Live pipeline report path + row: `tools/reports/YYYY-MM-DD-*.md`,
  adoption count/total + %, sample size N
- At least one cited file path or dependency from the report
- Class: `deviation` (<25% adoption) or `common` (25–49%) or `manual`
  (dated demo observation, never given a pipeline percentage)

Offline synthetic samples (`*-offline-sample.*`) are never evidence.

## Corbi's deviation

What we do instead, in one or two sentences.

## Why

The user or product reason that outweighs relearning cost. “Preference”
is not sufficient — cite evidence, metrics, or a hard constraint
(accessibility, brand kit, performance target, explicit user decision).

## Cost to users

What they must relearn, what breaks, and who is affected.

## Softening the change

Preview/opt-in, dual labels, redirects, deprecation window, revert path,
in-app hint, or release-note explanation.

## Review trigger

When we will re-check this decision (date, metric, or user-feedback
threshold) and who owns it.
