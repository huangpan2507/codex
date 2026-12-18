---
name: domain-modeling
description: "Use when clarifying business concepts, aligning ubiquitous language, checking whether code matches the stated model, or deciding whether to persist domain vocabulary and architectural decisions."
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [domain-modeling, ddd, ubiquitous-language, glossary, adr, architecture]
    related_skills: [architecture-patterns, api-design-principles, postgresql-table-design, plan]
---

# Domain Modeling

## Overview

Use this skill to sharpen a project's domain model while staying lightweight by default. The goal is not to force a documentation system onto every repo. The goal is to make domain language precise, detect contradictions between business language and code, and only persist terminology or decisions when the repository and the user actually need that durability.

This skill treats domain modeling as an active discipline:
- challenge fuzzy terms
- stress-test concepts with concrete scenarios
- compare spoken rules with real code
- persist vocabulary only when there is clear value
- suggest an ADR only when the decision crosses the threshold for one

This skill complements `architecture-patterns` instead of replacing it:
- `architecture-patterns` is for structural design choices
- `domain-modeling` is for language, meaning, boundaries, and decision capture thresholds

## When to Use

Use this skill when:
- the user is defining or refining business terminology
- different names may refer to different concepts (`account`, `user`, `customer`, `tenant`, `workspace`)
- a feature depends on clear state transitions, lifecycle rules, ownership, or boundaries
- the user is describing how the business works and you need to check whether code agrees
- a bounded context or aggregate boundary is being discussed
- the team wants a glossary, domain note, or ADR only if justified

Do not use this skill when:
- the task is a trivial implementation with no domain ambiguity
- the problem is purely technical and unrelated to business meaning
- the user only wants code formatting, lint fixes, or mechanical refactors

## Default Operating Mode

Start light. Do not create files by default.

When loaded, follow this order:
1. Inspect existing repo materials for domain language.
2. Use conversation + code to clarify terms.
3. Persist vocabulary only if the trigger standard is met.
4. Suggest an ADR only if the ADR threshold is met.

Completion criterion: you can state the current canonical terms, the main unresolved ambiguities, whether persistence is warranted, and whether an ADR is warranted.

## Source Priority for Domain Language

Use the first reliable source that exists; do not assume `CONTEXT.md` must exist.

Priority order:
1. `CONTEXT.md`
2. `docs/domain.md`
3. `docs/context.md`
4. architecture / design docs already in the repo
5. ADRs already in the repo
6. code itself: entity names, enums, state machines, API schemas, database schema, tests
7. current conversation with the user

If several sources conflict, surface the conflict explicitly instead of normalizing it away.

Completion criterion: you know which source currently anchors the terminology, or you have explicitly stated that no durable source exists yet.

## Core Behavior

### 1. Challenge fuzzy language

When the user uses an overloaded term, stop and disambiguate it.

Examples:
- "account" → customer, login identity, billing record, or tenant?
- "cancel" → full termination, partial reversal, refund, or deactivation?
- "project" → workspace container, billing unit, or deployable app?

Completion criterion: every important domain noun in the current task has one intended meaning.

### 2. Stress-test with concrete scenarios

Use edge-case scenarios to force precision.

Good probes:
- partial vs full action
- ownership transfer
- historical vs current state
- deletion vs archival vs disablement
- one-to-many vs many-to-many relationships
- cross-boundary actions between contexts

Completion criterion: the proposed model survives at least one concrete edge case without hand-waving.

### 3. Cross-check with code

When the user states how the domain works, verify it against the repo before treating it as fact.

Check:
- model/entity/type names
- enum/status values
- validation rules
- API contracts
- table/column names
- tests describing intended behavior

If code and user statements disagree, surface the contradiction directly.

Completion criterion: each important claim is either verified in code, explicitly marked as a desired future model, or marked unresolved.

### 4. Separate vocabulary from implementation

Persistent domain vocabulary documents are glossary artifacts, not specs.

If you create or update a domain vocabulary file:
- define terms and distinctions
- record project-specific meaning
- avoid file-path-level implementation detail unless the user explicitly wants design documentation instead of glossary documentation
- do not turn the glossary into a scratchpad or implementation plan

Completion criterion: a reader can understand what a term means without reading code, but the document is not bloated with implementation trivia.

## Persistence Standard — When to Create or Update a Domain Vocabulary File

By default, do **not** create `CONTEXT.md`, `docs/domain.md`, or `docs/context.md` automatically.

Create or update a domain vocabulary document only when **at least one** of the following is true:

1. The user explicitly asks to document terms, create a glossary, create `CONTEXT.md`, or persist the clarified model.
2. The same ambiguity has already caused confusion more than once in the current task or repo area.
3. The clarified terms will clearly affect multiple files, modules, APIs, or collaborators.
4. The current task is architectural or cross-cutting enough that losing the vocabulary would likely recreate confusion later.

And **none** of the following blockers is true:
- the user is only asking for one-off advice
- the clarified language is still too unstable to record
- the repo already has a better-established place for this information and that place should be updated instead

### File selection rule

If persistence is warranted, choose the target in this order:
1. update existing `CONTEXT.md`
2. else update existing `docs/domain.md`
3. else update existing `docs/context.md`
4. else ask the user whether they want a new glossary artifact, and suggest `CONTEXT.md` as the default root-level choice

Do not create a new file silently when no vocabulary document exists yet.

Completion criterion: either a justified target file is updated, or you have explicitly said why no file was created.

## ADR Standard — When to Suggest an ADR

Suggest an ADR only when **all three** conditions hold:

1. **Hard to reverse** — changing this later would have meaningful migration, coordination, or compatibility cost.
2. **Surprising without context** — a future reader would likely ask "why was it done this way instead of the obvious alternative?"
3. **Real trade-off** — there were plausible alternatives and the chosen option won for specific reasons, not by accident.

If any one of the three is missing, do not suggest an ADR. Use a glossary update, inline design note, code comment, PR explanation, or no persistence at all.

### Typical ADR-worthy decisions
- choosing event-driven coordination instead of direct synchronous calls
- selecting a bounded-context split that changes ownership lines
- choosing soft delete + audit trail over hard delete
- deciding on a canonical lifecycle/state model used across modules
- adopting a repository/domain-entity separation where the simpler ORM-first route was possible

### Usually not ADR-worthy
- local naming tweaks
- helper placement
- minor endpoint shape adjustments
- straightforward implementation details with no meaningful alternative

Completion criterion: you can state yes/no on ADR recommendation and point to the exact condition(s) that did or did not hold.

## Reference Files

Read these on demand when the current task needs the exact artifact shape rather than just the decision threshold:

- `references/context-format.md` — structure and rules for `CONTEXT.md` and `CONTEXT-MAP.md`
- `references/adr-format.md` — minimal ADR template, numbering, threshold, and examples
- `references/examples.md` — worked examples for when to clarify only, when to persist vocabulary, and when to suggest an ADR

Use the main skill body for deciding **whether** to persist. Use the reference files for **how** to format the artifact once that decision is made.

## Executable Checklists

### Checklist A — Should I create or update a domain vocabulary file?

Answer each item with yes or no.

1. Did the user explicitly ask to persist terminology or create a glossary file?
2. Did at least one key term require non-trivial clarification?
3. Did the ambiguity affect more than one file, module, API, or collaborator concern?
4. Would losing this clarification likely cause repeated confusion later?
5. Is there already an appropriate existing file for this information?
6. Is the terminology stable enough to write down now?

Decision rule:
- **Create/update** if `(1 OR 4 OR (2 AND 3)) AND 6` is true.
- Prefer **update existing** if 5 is yes.
- If no existing file and the decision rule passes, **ask the user before creating a new file**.
- Otherwise, keep the result in-session only.

### Checklist B — Should I suggest an ADR?

Answer each item with yes or no.

1. Would changing this decision later be materially expensive or disruptive?
2. Would a future engineer be surprised by this choice without background context?
3. Were there real alternatives that were considered or should clearly be considered?
4. Is this decision broader than one local implementation detail?

Decision rule:
- **Suggest ADR** only if `1 AND 2 AND 3 AND 4` are all yes.
- If 1-3 are yes but 4 is no, record locally or in a design note instead.
- If 2 is no, the choice is probably conventional and does not need an ADR.
- If 3 is no, this is probably just implementation, not architectural decision-making.

## Interaction Pattern

When using this skill in a live task:
1. Name the ambiguous terms.
2. Offer 1-3 precise interpretations.
3. Test them with a concrete scenario.
4. Verify against code where possible.
5. Decide whether persistence is warranted.
6. Decide whether an ADR is warranted.
7. Proceed with implementation or documentation accordingly.

Completion criterion: the task leaves behind either a clearer shared model or a justified decision not to persist one.

## Common Pitfalls

1. **Auto-creating `CONTEXT.md` too early.**
   Do not create a new vocabulary document just because a term was discussed once.

2. **Turning the glossary into a spec.**
   `CONTEXT.md` or equivalent should explain meaning, not become a full design dump.

3. **Treating user wording as truth without checking code.**
   The model in the repo may differ from the model in conversation.

4. **Suggesting ADRs for ordinary coding choices.**
   ADRs are for costly, non-obvious, trade-off-heavy decisions.

5. **Overlapping with `architecture-patterns`.**
   Use this skill to clarify language and thresholds; use `architecture-patterns` to shape the structure itself.

## Verification Checklist

- [ ] Important domain terms were explicitly disambiguated.
- [ ] At least one concrete scenario was used to test the model when ambiguity mattered.
- [ ] Code was checked before claiming the current model as fact.
- [ ] Persistence decision was made using Checklist A.
- [ ] ADR decision was made using Checklist B.
- [ ] No new glossary file was created silently when none existed.
- [ ] Any created or updated glossary artifact contains vocabulary, not implementation sprawl.
- [ ] The role split with `architecture-patterns` remained clear.
