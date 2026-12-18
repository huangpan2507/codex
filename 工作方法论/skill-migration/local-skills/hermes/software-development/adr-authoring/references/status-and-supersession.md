# Status and Supersession

## When to Add Status

Add a status field when the lifecycle of the decision matters.

Common values:
- `proposed`
- `accepted`
- `deprecated`
- `superseded by ADR-0007`

If the repo does not use status metadata and the ADR is simple, you may omit it.

## When to Supersede Instead of Edit In Place

Create a new ADR that supersedes an older one when:
- the original decision was real and historically valid
- the new decision meaningfully changes direction
- future readers benefit from seeing both the old and new reasoning

Typical pattern:
- old ADR stays in place
- old ADR gains a superseded marker if the repo uses status
- new ADR explains the new path and references the old ADR

## When to Edit In Place

Edit an existing ADR in place when:
- you are fixing wording, clarity, or broken links
- the core decision did not change
- you are adding useful context that does not alter the historical decision

## Supersession Example

Old ADR:
- `0004-use-sync-http-between-ordering-and-billing.md`

New ADR:
- `0009-use-domain-events-between-ordering-and-billing.md`

Good handling:
- leave `0004` intact as historical record
- mark it as superseded if the repo uses statuses
- in `0009`, mention that it supersedes `0004`

## Deprecation vs Supersession

Use **deprecated** when the decision should no longer guide new work, but there is no single replacement ADR.

Use **superseded** when a newer ADR explicitly replaces an older one.

## Practical Rule

If the architectural direction changed, prefer a new ADR.
If only the wording improved, prefer editing the existing ADR.
