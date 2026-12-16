---
name: Skill Creator
description: Create a new agent skill - choose its location and ID, write SKILL.md frontmatter and workflow, add supporting files, and verify OpenCode discovers it
---

Create skills that an agent can discover and load on demand. A skill is a
Markdown file, or a directory containing `SKILL.md`, that holds reusable
instructions for one task.

If the user gives only an idea, draft the skill first and confirm the name and
scope before writing files.

## 1. Define the skill

Clarify:

- What task should this skill make repeatable?
- When should an agent load it? That sentence becomes the `description`.
- Does it need scripts, references, or templates, or is prose enough?

Keep one skill focused on one job. Split unrelated workflows into separate
skills.

## 2. Choose location and ID

Project skills live in one of:

- `.opencode/skills/<id>/SKILL.md` - native location, highest precedence
- `.agents/skills/<id>/SKILL.md` - compatibility location
- `.claude/skills/<id>/SKILL.md` - compatibility location

Global skills live in `~/.config/opencode/skills`, `~/.agents/skills`, or
`~/.claude/skills`.

The directory name becomes the skill ID: lowercase kebab-case, 1-64
characters, matching `^[a-z0-9]+(-[a-z0-9]+)*$`. IDs are case-sensitive and
must be unique per source.

## 3. Write SKILL.md

Use this template:

```markdown
---
name: Human Readable Name
description: One sentence on when the agent should use this skill
---

# Instructions

1. First step.
2. Second step.

Read `references/details.md` when you need the full rules.
```

Frontmatter rules:

- `name` is a display label only; the path determines the ID.
- `description` is what the model sees when deciding to load the skill. A
  skill without one is never advertised.
- `metadata.opencode/autoinvoke: false` (or `disable-model-invocation: true`)
  hides the skill from the model but keeps it loadable by ID.

Body guidance:

- Write imperative, numbered steps the agent can follow directly.
- Reference supporting files by relative path, such as
  `references/api.md`; paths resolve from the directory containing
  `SKILL.md`.
- Include commands, templates, or checklists where they remove ambiguity.
- Never put secrets or machine-specific paths in a skill.

## 4. Add supporting files (optional)

```text
.agents/skills/<id>/
├── SKILL.md
├── references/   # policies, schemas, long docs read on demand
├── scripts/      # runnable helpers
├── templates/    # starting files to copy
└── assets/       # images, fixtures
```

A directory containing `SKILL.md` is one skill; OpenCode does not search
inside it for more skills.

## 5. Verify discovery

- The file is either a root-level `*.md` in a skills source or named exactly
  `SKILL.md`.
- The skill is at most six directories below the source root; hidden
  directories and `node_modules` are skipped.
- `description` exists if the model should discover it.
- No other source defines the same ID (later sources win).
- Load it with `@<id>` or ask the agent to use it. Config reloads live, but
  `/reload` forces a full refresh if it does not appear.

## Checklist

- [ ] ID is lowercase kebab-case and matches its directory
- [ ] `description` says when to use the skill
- [ ] Steps are actionable without extra context
- [ ] Supporting files are referenced by relative path
- [ ] No secrets or user-specific paths
