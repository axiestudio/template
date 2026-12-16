---
name: Mermaid
description: Write professional, low-slop Mermaid diagrams inside Markdown (architecture, flow, sequence, ER, state) - one idea per diagram, minimal nodes, short labels, validated syntax; use whenever a Corbi doc needs a diagram instead of ASCII art or a wall of text
---

# Mermaid

Diagrams in Corbi docs are evidence, not decoration. A good diagram
replaces a paragraph; a sloppy one (30 boxes, emoji, rainbow fills,
arrows everywhere) is worse than the paragraph. GitHub renders
` ```mermaid ` fences natively — write for that renderer.

## When to use

| Need | Diagram |
| --- | --- |
| Layers, components, who-talks-to-whom | `flowchart` with subgraphs per boundary |
| A process with decisions | `flowchart` (top-down) |
| Request/response over time (UI → API → DB) | `sequenceDiagram` |
| Entities and relations | `erDiagram` |
| Lifecycle with states | `stateDiagram-v2` |

If a short table or list says it clearer, use the table or list. No
diagram is a valid, professional answer.

## Hard rules (anti-slop)

1. **One takeaway per diagram.** Write the one-sentence takeaway first;
   the diagram must prove exactly that sentence. Two ideas = two
   diagrams, or one diagram plus prose.
2. **≤12 nodes.** More than that, split by boundary or level. A folder
   tree dump is not a diagram.
3. **Labels are short nouns** (≤5 words). Verbs go on arrows only when
   they carry meaning (`reads`, `validates`). No sentences in boxes.
4. **No decoration:** no emoji, no icons-as-text, no rainbow `classDef`
   fills, no gradients. Default styling only; at most one accent for
   the element the takeaway is about.
5. **Structure shows meaning:** direction is semantics (TD = hierarchy/
   process down, LR = pipeline across). `subgraph` only for real
   boundaries (e.g. Frontend | Backend | Domain).
6. **Syntax hygiene:** quote labels containing spaces/punctuation:
   `FE["Frontend (presentation)"]`. Node IDs are short ASCII
   (`FE`, `API`, `DB`). Avoid `;`, `:`, `#`, `()` unquoted in labels.
   Arrows: `-->` solid flow, `-.->` optional/async, `==>` strong —
   pick per meaning, don't mix randomly.
7. **Caption it:** one line before or after the fence stating the
   takeaway. The diagram never stands unexplained in a professional doc.
8. **Keep it maintainable:** if the diagram would rot in a month (lists
   every file, every endpoint), it doesn't belong — diagram the
   boundary, link the details.

## Workflow

1. Write the takeaway sentence.
2. Pick the type from the table above.
3. List only the nodes the takeaway needs; cut ruthlessly.
4. Write the fence; run the checklist in
   `references/syntax-checklist.md`.
5. Add the caption line; place the diagram under the heading it serves
   (headings are structure — one H1 outline rules still apply).
6. If a render preview is available (GitHub, local mermaid CLI),
   eyeball it; fix label overflow by shortening, never by shrinking
   the diagram's scope creep.

## Canonical patterns

Layered architecture:

```mermaid
flowchart LR
  FE["Frontend"] --> API["Backend API"]
  API --> DOM["Domain logic"]
  DOM --> DB[("Database")]
```

Request sequence:

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Frontend
  participant API as Backend
  U->>FE: Submit form
  FE->>API: POST /items
  API-->>FE: 201 + item
  FE-->>U: Show item
```

Start from `templates/diagram.md`. Full syntax rules and banned
patterns: `references/syntax-checklist.md`.

## Checklist

- [ ] Takeaway sentence written; diagram proves only that
- [ ] ≤12 nodes; short noun labels; no emoji/decoration
- [ ] Quoted labels, ASCII IDs, consistent direction/arrows
- [ ] Caption present; diagram under its governing heading
