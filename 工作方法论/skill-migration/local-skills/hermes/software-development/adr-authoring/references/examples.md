# ADR Authoring Examples

This file gives concrete examples for when to create a new ADR, when to update an existing one, when to supersede an older ADR, and when not to write an ADR at all.

## Example 1 — Create a new ADR

### Situation
The team decides that Ordering and Billing will communicate via domain events instead of synchronous HTTP.

The decision is already stable, the alternatives were real, and the repo already uses `docs/adr/`.

### Good move
Create a new ADR with the next sequential number.

Example filename:
- `0008-use-domain-events-between-ordering-and-billing.md`

### Why
This is a distinct architectural choice with meaningful trade-offs and future-reader value.

---

## Example 2 — Do not write an ADR yet because the decision is still unstable

### Situation
The team is debating whether to use PostgreSQL row-level security, app-layer authorization, or a hybrid model. No decision has been made.

### Good move
Do **not** draft the ADR yet. First clarify the decision.

### Why
An ADR records a decision. It should not become a scratchpad for an unresolved argument.

---

## Example 3 — User explicitly asks for an ADR in a repo with no `docs/adr/`

### Situation
The repo has no ADR directory, but the user says: "Please write an ADR for using soft delete instead of hard delete."

### Good move
Create `docs/adr/` and draft the first ADR, because the user explicitly asked for ADR persistence.

Example filename:
- `0001-use-soft-delete-for-auditability.md`

### Why
The explicit user request removes the need to pause on whether the repo already has an ADR habit.

---

## Example 4 — Repo has no ADR practice and user did not ask for persistence

### Situation
A decision seems ADR-worthy, but the repo has no `docs/adr/`, no prior ADRs, and the user has not asked for decision documentation.

### Good move
Ask before creating `docs/adr/`.

### Good agent move
"This looks ADR-worthy. There isn't an existing `docs/adr/` directory here. If you want, I can create one and write the first ADR."

### Why
Starting a new durable documentation practice should not happen silently.

---

## Example 5 — Update an existing ADR in place

### Situation
ADR `0003-use-postgres-for-read-model.md` already exists. You discover it contains a stale sentence and a broken internal link, but the actual architectural decision remains correct.

### Good move
Edit the existing ADR in place.

### Why
The core decision did not change. This is maintenance, not a new architectural turn.

---

## Example 6 — Supersede an older ADR

### Situation
The repo previously adopted synchronous HTTP between two contexts in ADR `0004-use-sync-http-between-ordering-and-billing.md`. The architecture has now changed to domain events.

### Good move
Create a new ADR for the new direction and mark the old ADR as superseded if the repo uses statuses.

Example new filename:
- `0009-use-domain-events-between-ordering-and-billing.md`

### Why
The old ADR is still historically valid. The new ADR records the directional change rather than erasing history.

---

## Example 7 — Do not create a separate ADR when this is really the same decision

### Situation
An existing ADR says the write model is event-sourced. A follow-up discussion adds a small clarification about snapshot frequency, but the core decision has not changed.

### Good move
Update the existing ADR or document the operational detail elsewhere. Do **not** create a separate ADR unless the change meaningfully alters the architectural decision.

### Why
ADR sprawl makes the record harder to use.

---

## Example 8 — Minimal ADR is enough

### Situation
The decision is simple but important: Customer data is owned only by the Customer context, and other contexts reference it by ID.

### Good move
Write a minimal ADR.

### Good example
```md
# Customer data is owned only by the Customer context

Customer profile data is owned by the Customer context, and other contexts reference customers only by ID. We chose this to prevent cross-context schema leakage and to keep write ownership unambiguous.
```

### Why
Nothing more is needed. Extra sections would add ceremony but not value.

---

## Example 9 — Expanded ADR is justified

### Situation
The team chooses manual SQL over an ORM for a performance-critical reporting path. Several plausible alternatives were considered, and the consequences are subtle.

### Good move
Write the ADR with optional sections like `Considered Options` and `Consequences`.

### Why
Future engineers are likely to revisit this decision, and the rejected alternatives matter.

---

## Example 10 — Not ADR-worthy: ordinary code organization

### Situation
The team moves validation helpers into a dedicated module so files are cleaner.

### Good move
Do **not** write an ADR.

### Why
This is an implementation cleanup, not an architectural decision record.

---

## Example 11 — Constraint not visible in code

### Situation
The team chooses a self-hosted message broker instead of a managed cloud service because of data residency requirements in a customer contract.

### Good move
Write a new ADR.

### Why
The key constraint is not visible in the code. Without the ADR, future engineers may wrongly "simplify" the system.

---

## Example 12 — Good title vs weak title

### Weak title
- `Architecture Decision`

### Better title
- `Use domain events between Ordering and Billing`

### Why
The title should state the decision itself, not merely the artifact type.

---

## Example 13 — When to keep status metadata out

### Situation
The repo has a simple ADR style with plain markdown files and no frontmatter. The new ADR is straightforward and stable.

### Good move
Match the repo style and omit status frontmatter.

### Why
Consistency with the repo matters more than adding metadata for its own sake.

---

## Example 14 — When status metadata helps

### Situation
A decision is being introduced for review and may not yet be final. The repo already uses frontmatter.

### Good move
Mark the ADR as `proposed`.

### Why
The lifecycle of the decision matters, and the repo already has a convention for expressing it.

---

## Example 15 — Domain-modeling first, ADR-authoring second

### Situation
The team keeps using `Account`, `Workspace`, and `Tenant` inconsistently, and now wants to write an ADR about ownership boundaries.

### Good move
Use `domain-modeling` first to stabilize the vocabulary, then use `adr-authoring` to write the ADR using canonical terms.

### Why
An ADR written with unstable or ambiguous language becomes harder to trust and easier to misread.
