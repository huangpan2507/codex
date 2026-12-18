# ADR Template and Numbering

## Default Location

Store ADRs in:

```text
docs/adr/
```

## Default Filename Convention

Use sequential numeric prefixes and a short slug:

```text
0001-use-domain-events-between-ordering-and-billing.md
0002-customer-data-owned-by-customer-context.md
0003-use-soft-delete-for-auditability.md
```

## Numbering Procedure

1. Inspect `docs/adr/`.
2. Find the highest numeric prefix among existing ADR files.
3. Increment by one.
4. Preserve the repo's existing width and style if it already uses something consistent.

Examples:
- highest existing file is `0007-foo.md` → next is `0008-bar.md`
- no ADR files exist yet → first is `0001-your-slug.md`

## Minimal Template

```md
# {Short decision title}

{1-3 sentences covering the context, the decision, and why this option was chosen.}
```

This is the default. Start here unless you have a good reason to add more.

## Slightly Expanded Template

Use this only when more structure genuinely helps.

```md
---
status: accepted
---

# {Short decision title}

{1-3 sentence summary of the context, the decision, and why.}

## Considered Options

- Option A — rejected because ...
- Option B — chosen because ...

## Consequences

- Non-obvious upside or downside
```

## Good Titles

- Use domain events between Ordering and Billing
- Customer data is owned only by the Customer context
- Use soft delete for compliance auditability
- Keep the write model event-sourced and project reads into Postgres

## Weak Titles

- Architecture decision
- Tech choice
- Billing design
- Refactor notes

## Good Minimal Example

```md
# Use domain events between Ordering and Billing

Ordering publishes domain events and Billing consumes them asynchronously. We chose this over synchronous HTTP because ownership boundaries stay explicit, retries are easier to manage, and the two contexts must evolve independently.
```

## Another Good Minimal Example

```md
# Customer data is owned only by the Customer context

Customer profile data is owned by the Customer context, and other contexts reference customers only by ID. We chose this to prevent cross-context schema leakage and to keep write ownership unambiguous.
```

## When to Stay Minimal

Stay with the minimal template when:
- the trade-off is easy to summarize
- alternatives are obvious and unimportant to preserve
- downstream consequences are straightforward

## When to Expand

Add optional structure when:
- rejected alternatives are likely to be proposed again
- a status field will matter later
- the decision has subtle downstream consequences
- the ADR supersedes or is superseded by another record
