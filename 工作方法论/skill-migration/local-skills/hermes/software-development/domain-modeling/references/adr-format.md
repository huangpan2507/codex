# ADR Format

## Purpose

ADRs record architectural decisions that are hard to reverse, surprising without context, and the result of real trade-offs. Keep them short unless more detail genuinely helps.

## Location and Naming

ADRs live in `docs/adr/` and use sequential numbering:

- `0001-slug.md`
- `0002-slug.md`
- `0003-slug.md`

Create `docs/adr/` lazily — only when the first ADR is actually needed.

## Minimal Template

```md
# {Short title of the decision}

{1-3 sentences: what's the context, what did we decide, and why.}
```

That is enough. An ADR can be a single paragraph. The value is in recording that a decision was made and why — not in filling out sections.

## Optional Sections

Only add these when they provide real value:

- **Status** frontmatter: `proposed | accepted | deprecated | superseded by ADR-NNNN`
- **Considered Options**: only when rejected alternatives are worth remembering
- **Consequences**: only when non-obvious downstream effects need to be called out

Most ADRs do not need all of these.

## Numbering Rule

Scan `docs/adr/` for the highest existing number and increment by one.

## ADR Threshold

Offer an ADR only when all three are true:

1. **Hard to reverse** — the cost of changing your mind later is meaningful
2. **Surprising without context** — a future reader will look at the code and wonder why this path was chosen
3. **The result of a real trade-off** — there were genuine alternatives and one was chosen for specific reasons

If a decision is easy to reverse, skip it. If it is not surprising, nobody will wonder why. If there was no real alternative, there is little to record beyond "we did the obvious thing."

## What Qualifies

### Architectural shape
Examples:
- "We're using a monorepo."
- "The write model is event-sourced; the read model is projected into Postgres."

### Integration patterns between contexts
Example:
- "Ordering and Billing communicate via domain events, not synchronous HTTP."

### Technology choices with real lock-in
Examples:
- database choice
- message bus choice
- auth provider choice
- deployment target

Not every library qualifies — only choices that would be materially expensive to swap.

### Boundary and scope decisions
Example:
- "Customer data is owned by the Customer context; other contexts reference it by ID only."

The explicit "no" decisions are as valuable as the "yes" decisions.

### Deliberate deviations from the obvious path
Example:
- "We're using manual SQL instead of an ORM because X."

These prevent future engineers from "fixing" a deliberate choice.

### Constraints not visible in code
Examples:
- "We can't use AWS because of compliance requirements."
- "Response times must stay under 200ms because of the partner API contract."

### Rejected alternatives when the rejection is non-obvious
Example:
- GraphQL was considered but REST was chosen for subtle operational reasons.

## Usually Not Worth an ADR

- local naming tweaks
- helper placement
- ordinary endpoint field changes
- straightforward implementation details with no meaningful alternative
- choices that are easy to reverse and unlikely to confuse future readers

## Good Minimal ADR Example

```md
# Use domain events between Ordering and Billing

Ordering publishes domain events and Billing consumes them asynchronously. We chose this over synchronous HTTP because ownership boundaries are explicit, failure handling is more robust, and the systems must evolve independently.
```

## Hermes Guidance

When the skill decides an ADR is warranted:

1. Check whether `docs/adr/` exists.
2. If it exists, scan for the highest number.
3. If it does not exist, ask the user before creating it unless the user already asked for ADR persistence.
4. Keep the first draft minimal unless the trade-off or consequences genuinely need more structure.
