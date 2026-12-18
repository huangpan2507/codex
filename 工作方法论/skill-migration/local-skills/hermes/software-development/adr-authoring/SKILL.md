---
name: adr-authoring
description: "Use when an architectural decision has already crossed the ADR threshold and you need to draft, number, place, or update an ADR in a Hermes-native, minimal style."
version: 1.0.0
author: Hermes Agent
license: MIT
metadata:
  hermes:
    tags: [adr, architecture, documentation, decision-records, design]
    related_skills: [domain-modeling, architecture-patterns, plan, api-design-principles]
---

# ADR Authoring

## Overview

Use this skill after the decision to write an ADR has effectively already been made. This skill is not primarily about deciding whether an ADR is warranted — `domain-modeling` owns that threshold judgment. This skill is about turning an ADR-worthy decision into a clean artifact in the repo: minimal, correctly placed, sequentially numbered, and appropriately scoped.

The Hermes style for ADRs is intentionally lightweight:
- keep the first draft short
- record the decision and why it was made
- add extra sections only when they carry real value
- do not turn ADRs into bloated templates

This skill complements `domain-modeling` instead of competing with it:
- `domain-modeling` decides **whether** an ADR is warranted
- `adr-authoring` handles **how** to author, number, place, and refine the ADR

## When to Use

Use this skill when:
- a decision already meets the ADR threshold
- the user explicitly asks to create or update an ADR
- `domain-modeling` concluded that an ADR should be suggested and the user agreed
- a repo already has `docs/adr/` and you need to add the next record
- an existing ADR should be revised, superseded, or marked deprecated

Do not use this skill when:
- the decision is still too fuzzy or contested
- you are still clarifying domain language rather than recording a decision
- the choice is a local implementation detail, not an architectural decision
- a glossary, design note, PR description, or inline comment would be enough

## Preconditions

Before writing an ADR, confirm all of the following:
1. The decision is specific enough to state in one sentence.
2. The reason for the decision can be explained in one to three short paragraphs.
3. The choice is not merely conventional or trivial.
4. The user wants the decision persisted, or the repo clearly uses ADRs already.

Completion criterion: you can state the decision, why it was chosen, and where it belongs.

## Default Workflow

1. Confirm the decision is ADR-worthy or has already been approved for ADR recording.
2. Inspect the repo for existing ADR conventions.
3. Determine whether to create a new ADR or update an existing one.
4. Find the correct numbering.
5. Draft the minimal ADR first.
6. Add optional sections only if they add genuine value.
7. Write the file and verify naming, numbering, and scope.

Completion criterion: the ADR exists in the correct location, uses the correct number, matches repo conventions, and explains the decision without unnecessary ceremony.

## Repo Inspection Order

Before drafting, inspect in this order:
1. existing files under `docs/adr/`
2. project docs mentioning ADR conventions
3. existing architecture docs that may already capture the same decision
4. `domain-modeling` outputs or glossary entries if the decision depends on precise vocabulary

If the repo already has an ADR style, follow it unless the user asks to standardize or modernize it.

Completion criterion: you know whether you are following an existing ADR house style or establishing the first ADR in the repo.

## New ADR vs Update Existing ADR

Prefer updating or superseding an existing ADR when:
- the same decision was already recorded and now needs status change
- a previous ADR is being replaced by a new one
- the new decision is really a refinement of a prior ADR, not a separate architectural move

Prefer creating a new ADR when:
- this is a distinct architectural decision
- the rationale stands on its own
- future readers would benefit from seeing this decision as a separate entry

If unsure, compare the title sentence. If the new title would be meaningfully different from the prior ADR's title, that usually favors a new ADR.

Completion criterion: you can justify why this is a new record, an update, or a superseding record.

## Minimal ADR Standard

The default ADR should be as short as possible while still useful.

Minimum acceptable form:
- title
- one to three sentences of context + decision + why

Do not add sections by reflex. Add them only when they help future readers.

Useful optional sections:
- status frontmatter
- considered options
- consequences
- superseded by / supersedes links

Completion criterion: removing any section would make the ADR materially worse; otherwise that section should not be there.

## Numbering and Placement

Default Hermes convention:
- directory: `docs/adr/`
- filenames: `0001-slug.md`, `0002-slug.md`, `0003-slug.md`

Rules:
1. If `docs/adr/` exists, scan it for the highest numeric prefix and increment by one.
2. If it does not exist, do not silently create it unless the user has already asked for ADR persistence or the repo clearly expects ADRs.
3. Preserve existing numbering width and filename style when a repo already uses a different but consistent convention.
4. Prefer a short, stable slug based on the decision title.

Completion criterion: the target filename is justified by repo convention or by the default Hermes convention.

## Writing Guidance

A good ADR answers three questions fast:
1. What was the decision?
2. Why was this path chosen?
3. What alternative expectation should a future reader not assume?

Write for a future engineer who sees the code first and the ADR second.

Good ADR traits:
- specific title
- clear statement of the chosen path
- reason tied to trade-offs or constraints
- minimal length
- avoids generic filler

Bad ADR traits:
- long restatement of obvious context
- implementation walkthroughs better suited for design docs
- fake optional sections with no real content
- vague titles like "architecture decision" or "tech choice"

Completion criterion: a future engineer can read the ADR in under a minute and understand why the decision exists.

## Interaction with Domain Modeling

Use `domain-modeling` first when any of these are true:
- terms are still ambiguous
- ownership boundaries are unclear
- state meanings are still under debate
- you are unsure whether the decision is ADR-worthy at all

Use `adr-authoring` directly when:
- the threshold is already clear
- the repo already uses ADRs and the task is straightforward
- the user explicitly says "write an ADR"

If the decision relies on canonical domain language, read `domain-modeling` references before drafting so the ADR uses the right terms.

Completion criterion: `adr-authoring` is not making threshold decisions that belong to `domain-modeling` unless the user explicitly bypassed that step.

## Reference Files

Read these on demand:
- `references/adr-template-and-numbering.md` — minimal template, numbering rules, and worked examples
- `references/status-and-supersession.md` — when to update status, supersede, or deprecate an ADR
- `references/examples.md` — worked examples for new ADRs, updates, supersession, minimal vs expanded drafts, and non-ADR cases

Use the main skill body for authoring flow. Use the references for exact artifact shape and edge cases.

## Common Pitfalls

1. **Writing an ADR before the decision is stable.**
   If the choice is still being debated, clarify first.

2. **Using ADRs for local implementation details.**
   Not every technical choice deserves durable decision-record overhead.

3. **Over-templating the ADR.**
   Most ADRs can stay extremely short.

4. **Ignoring existing repo conventions.**
   Follow the repo's established ADR style when one exists.

5. **Creating `docs/adr/` silently in a repo with no ADR practice.**
   Ask the user first unless they already explicitly requested ADR persistence.

6. **Duplicating an existing ADR instead of updating or superseding it.**
   Check whether the decision was already recorded.

## Verification Checklist

- [ ] The decision is stable enough to record.
- [ ] The ADR threshold was already satisfied or explicitly accepted by the user.
- [ ] Existing ADR conventions in the repo were inspected first.
- [ ] The file path and numbering are correct.
- [ ] The title states the decision clearly.
- [ ] The body explains context, decision, and why with minimal necessary detail.
- [ ] Optional sections were included only when they add value.
- [ ] The ADR does not duplicate an existing record unnecessarily.
