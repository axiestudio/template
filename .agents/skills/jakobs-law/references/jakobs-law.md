# Jakob's Law — source summary

Source: <https://lawsofux.com/jakobs-law/> (Theory · usability, mental model)

## Definition

Users spend most of their time on other sites. This means that users prefer
your site to work the same way as all the other sites they already know.

## Takeaways

1. Users transfer expectations built around one familiar product to another
   that appears similar.
2. Leveraging existing mental models lets users focus on their task instead
   of learning a new model.
3. When making changes, minimize discord by empowering users to continue
   using a familiar version for a limited time.

## Examples from the source

- **Form controls** — toggles, radio inputs, and buttons descend from their
  tactile counterparts; users arrive already knowing them.
- **YouTube redesign (2017)** — after years of one design, YouTube let
  desktop users preview the new Material Design UI, give feedback, and
  revert to the old version. Discord was avoided by letting users switch
  when ready, rather than forcing the new mental model.

## Origins

Coined by Jakob Nielsen (User Advocate, principal of the Nielsen Norman
Group, co-founded with Dr. Donald A. Norman). Nielsen established the
“discount usability engineering” movement and methods including heuristic
evaluation.

Key further reading linked by the source:

- Nielsen Norman Group — *Jakob's Law of Internet User Experience*
- Nielsen Norman Group — *The Power Law of Learning: Consistency vs.
  Innovation in User Interfaces*
- Jon Yablonski — *Familiar vs Novel*
- Nielsen Norman Group — *Top 10 Mistakes in Web Design*

## What it means for Corbi

- **Mental models are borrowed, not built.** A Corbi dashboard competes
  with every dashboard the user opened this week. Layout, labels, icons,
  API shapes, and folder names are either free (already learned) or cost
  relearning effort on every screen.
- **Familiar ≠ dated.** Copy the *conventions* (where things live, what
  they are called, how they behave), not the visual styling of a specific
  product.
- **Change needs a bridge.** Redesigns and breaking API/layout changes
  ship behind preview/opt-in, dual labels, redirects, or a deprecation
  window — never as a cold switch. (Source takeaway from
  lawsofux.com/jakobs-law; apply it as a design principle, not as an
  invented pipeline statistic.)
- **The pipelines are the evidence.** `node tools/bin/run-pipeline.mjs`
  measures which conventions top-starred open-source dashboards actually
  converge on (UI, API, organization), and
  `node tools/bin/run-ui-behavior-pipeline.mjs` measures Laws of UX
  behavior in their real source files — so “familiar” and “expected” are
  observed, not assumed. Every rule states its evidence class: `default`
  (≥50% live adoption), `common` (25–49%, state the trade-off),
  `deviation` (<25% or unmeasured — decision record), or `hard` (Corbi
  hard constraint with reason). Offline synthetic samples are never
  evidence.
