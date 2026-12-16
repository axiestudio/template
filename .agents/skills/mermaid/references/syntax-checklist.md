# Mermaid syntax & anti-slop checklist

## Syntax (GitHub renderer)

- Fence is exactly ` ```mermaid `; first line is the diagram type
  (`flowchart LR`, `sequenceDiagram`, `erDiagram`, `stateDiagram-v2`).
- Flowchart nodes: `ID["Quoted label"]`, `ID[Label]`, databases
  `ID[("Database")]`, decisions `ID{"Valid?"}` — diamonds only for
  real branches, max ~3 per diagram.
- Quote any label with spaces or punctuation. Unquoted `;` ends a
  statement early; `:` and `#` break parsers in several contexts.
- Sequence: declare `participant` aliases first; messages are
  `A->>B: text` (sync) / `A-->>B: text` (return); keep ≤8 lifelines.
- ER: entity names are nouns (`USER ||--o{ ORDER : places`); ≤8
  entities per diagram.
- State: `[*]` start/end; label transitions with short verbs.

## Anti-slop patterns (banned)

- Everything-boxes: org charts of folders/files, all-endpoints maps
- Rainbow `classDef`s, emoji in labels, "🚀"-style decoration
- Arrows with verbs on every edge ("sends data to", "uses", "goes to")
- Diamond spam: every other node a decision
- Diagram + paragraph repeating the same content twice
- Smart-quote or unicode arrows (`→`) inside the fence
- Links inside labels; HTML (`<br/>`) unless truly needed for a
  two-line label (prefer splitting the node)

## Pre-ship check

- [ ] Renders mentally: every statement parses, IDs consistent
- [ ] Takeaway sentence exists as caption
- [ ] Node count ≤12, labels ≤5 words
- [ ] Would a table say this faster? If yes, replace the diagram
