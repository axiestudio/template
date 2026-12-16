# Spec — {{title}}

| Field | Value |
| --- | --- |
| Date | {{YYYY-MM-DD}} |
| Folder | `docs/{{YYYY-MM-DD}}-{{focus}}/` |
| Request | [`request.md`](request.md) |
| Progress | [`progress/00-index.md`](progress/00-index.md) |
| Status | draft / approved / in-progress / done-verified / superseded |

## 1. Summary

<!-- One paragraph: what will exist when this is done, and why. -->

## 2. Problem and evidence

<!-- What is broken/missing today, with evidence (files, errors, metrics,
     user words). No evidence → state that explicitly. -->

## 3. Goals and non-goals

**Goals**

- {{goal}}

**Non-goals**

- {{explicitly out of scope — prevents scope creep}}

## 4. Users and mental models

<!-- Who uses this; what they already know from other products/tools.
     For user-facing work, cite the jakobs-law skill / tools/ report. -->

## 5. Scope

| In scope | Out of scope |
| --- | --- |
| {{item}} | {{item}} |

## 6. Requirements

| ID | Requirement | Source (user-stated / derived) |
| --- | --- | --- |
| REQ-1 | {{requirement}} | {{request.md / derived — label assumptions}} |

## 7. Non-functional requirements

<!-- Performance, security, reliability, maintainability, compatibility.
     Quantify where possible ("loads < 2s", "no new dependencies"). -->

## 8. Design

### 8.1 Architecture overview

<!-- Diagram in text/mermaid or numbered flow. -->

### 8.2 File and folder plan

| Path | Purpose |
| --- | --- |
| `{{path}}` | {{why it exists}} |

### 8.3 Key decisions

<!-- Link the decision log in section 15; summarize the load-bearing ones. -->

## 9. Interface contracts

<!-- APIs, schemas, CLI flags, file formats: names, shapes, errors,
     versioning/compatibility. "N/A" with a reason is a valid answer. -->

## 10. UI/UX conventions

<!-- Only if user-facing. Which familiar patterns (jakobs-law) apply,
     and any recorded deviations. "N/A" otherwise. -->

## 11. Milestones

<!-- Keep in sync with progress/00-index.md. Each milestone must be
     independently verifiable. -->

- [ ] M1 — {{milestone}} (spec §{{n}})
- [ ] M2 — {{milestone}} (spec §{{n}})

## 12. Testing and verification plan

| ID | Acceptance criterion | How verified | Evidence goes to |
| --- | --- | --- | --- |
| AC-1 | {{measurable done-condition}} | {{test / command / check}} | progress entry |

## 13. Risks, tradeoffs, and alternatives

| Risk / tradeoff | Impact | Mitigation or alternative considered |
| --- | --- | --- |
| {{risk}} | {{}} | {{}} |

## 14. Rollout and compatibility

<!-- Migration, deprecation, feature flags, revert path. "N/A" if none. -->

## 15. Open questions and decision log

**Open questions**

- {{question — owner + needed by}}

**Decision log**

| Date | Decision | Rationale | Source |
| --- | --- | --- | --- |
| {{YYYY-MM-DD}} | {{decision}} | {{why, incl. alternative rejected}} | {{user / spec / evidence link}} |

## 16. Definition of done

- [ ] Every AC verified with evidence recorded in `progress/`
- [ ] All milestones `done-verified` (or `accepted-risk` with a log row)
- [ ] Code, docs, and this spec agree with each other
- [ ] Closing progress entry written; handoff summary sent to the user
