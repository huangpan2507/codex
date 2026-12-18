# Domain Modeling Examples

This file gives concrete examples for applying the skill's persistence and ADR thresholds.

## Example 1 — Clarify only, do not create `CONTEXT.md`

### Situation
The user says: "We need to cancel a subscription."

In discussion, `cancel` might mean:
- stop renewal at period end
- revoke access immediately
- refund and terminate

You clarify the intended meaning for the current change, verify the relevant code path, and the ambiguity is local to one feature.

### Checklist A
- Explicit ask to persist terminology? **No**
- Non-trivial clarification? **Yes**
- Affects multiple modules/APIs/collaborators? **No**
- Likely repeated confusion later? **No**
- Existing glossary file? **No**
- Stable enough to write down? **Yes**

### Result
Do **not** create `CONTEXT.md`. Keep the clarified meaning in-session and proceed.

### Why
This is useful clarification, but the persistence threshold is not met.

---

## Example 2 — Ask before creating a new `CONTEXT.md`

### Situation
The repo has no glossary file. The team keeps mixing up:
- `Workspace`
- `Project`
- `Account`
- `Tenant`

The distinctions affect API naming, database tables, billing logic, and permission checks.

### Checklist A
- Explicit ask to persist terminology? **No**
- Non-trivial clarification? **Yes**
- Affects multiple modules/APIs/collaborators? **Yes**
- Likely repeated confusion later? **Yes**
- Existing glossary file? **No**
- Stable enough to write down? **Yes**

### Result
The threshold passes. Since no glossary file exists, **ask the user before creating** a root `CONTEXT.md`.

### Good agent move
"We have stable distinctions among Workspace, Project, Account, and Tenant, and they affect several parts of the system. There isn't an existing glossary file. If you want, I can create a root `CONTEXT.md` to make these canonical."

---

## Example 3 — Update an existing `CONTEXT.md`

### Situation
A root `CONTEXT.md` already exists. During a redesign, the team clarifies that `Customer` means the billing relationship, while `User` means an individual login identity.

### Checklist A
- Explicit ask to persist terminology? **Maybe, but not required**
- Non-trivial clarification? **Yes**
- Affects multiple modules/APIs/collaborators? **Yes**
- Likely repeated confusion later? **Yes**
- Existing glossary file? **Yes**
- Stable enough to write down? **Yes**

### Result
Update the existing `CONTEXT.md`.

### Why
This is exactly the kind of cross-cutting vocabulary decision a glossary should hold.

---

## Example 4 — Do not persist because the model is not stable yet

### Situation
The team is debating whether `Order` and `Quote` are separate entities or lifecycle states of one entity. The conversation is still exploratory and no consensus exists.

### Checklist A
- Explicit ask to persist terminology? **No**
- Non-trivial clarification? **Yes**
- Affects multiple modules/APIs/collaborators? **Yes**
- Likely repeated confusion later? **Yes**
- Existing glossary file? **Either**
- Stable enough to write down? **No**

### Result
Do **not** update or create a glossary document yet.

### Why
Unstable language should not be prematurely canonized.

---

## Example 5 — Multiple contexts, use `CONTEXT-MAP.md`

### Situation
The repo has:
- `src/ordering/CONTEXT.md`
- `src/billing/CONTEXT.md`
- `src/fulfillment/CONTEXT.md`
- root `CONTEXT-MAP.md`

The current discussion is about who owns customer credit limits.

### Good move
Read `CONTEXT-MAP.md` first, identify whether the topic belongs primarily to Billing or is a relationship between Billing and Ordering, then update the relevant context artifact rather than inventing new terminology at the root.

### Why
In multi-context repos, the map determines where vocabulary belongs and how context relationships are expressed.

---

## Example 6 — Suggest an ADR

### Situation
The team decides that Ordering and Billing will communicate via domain events instead of synchronous HTTP.

### Checklist B
- Expensive to change later? **Yes**
- Surprising without context? **Yes**
- Real alternatives existed? **Yes**
- Broader than one local implementation detail? **Yes**

### Result
Suggest an ADR.

### Good agent move
"This looks ADR-worthy: it's hard to reverse, a future reader may wonder why direct HTTP wasn't used, and there are real trade-offs. If you want, I can draft an ADR in `docs/adr/`."

---

## Example 7 — Do not suggest an ADR for a local detail

### Situation
The team moves a helper function from `utils.py` to `pricing.py` so pricing logic stays together.

### Checklist B
- Expensive to change later? **No**
- Surprising without context? **No**
- Real alternatives existed? **Weak/no**
- Broader than one local implementation detail? **No**

### Result
Do **not** suggest an ADR.

### Why
This is normal code organization, not an architectural decision.

---

## Example 8 — Borderline case: state model may deserve both glossary and ADR treatment

### Situation
A platform formalizes a shared lifecycle:
- `Draft`
- `PendingApproval`
- `Active`
- `Suspended`
- `Archived`

These states appear in multiple services and APIs, and they replace several inconsistent local enums.

### Checklist A
- Explicit ask to persist terminology? **Not necessary**
- Non-trivial clarification? **Yes**
- Affects multiple modules/APIs/collaborators? **Yes**
- Likely repeated confusion later? **Yes**
- Existing glossary file? **Maybe**
- Stable enough to write down? **Yes**

### Checklist B
- Expensive to change later? **Yes**
- Surprising without context? **Possibly yes**
- Real alternatives existed? **Yes**
- Broader than one local detail? **Yes**

### Result
Often both are warranted:
- glossary update for the meaning of each status
- ADR if the shared lifecycle model itself was a real architectural trade-off

### Why
The glossary explains the vocabulary. The ADR explains why this shared model was chosen.

---

## Example 9 — Constraint not visible in code: good ADR candidate

### Situation
The team chooses self-hosted object storage instead of S3 because a customer contract forbids storing files in public cloud regions.

### Checklist B
- Expensive to change later? **Yes**
- Surprising without context? **Yes**
- Real alternatives existed? **Yes**
- Broader than one local detail? **Yes**

### Result
Suggest an ADR.

### Why
The key reason is a non-code constraint. Future engineers will not infer it from the code alone.

---

## Example 10 — What belongs in glossary vs what belongs in ADR

### Situation
The team agrees that:
- `Customer` is the billing relationship
- `User` is a login identity
- `Organization` is the owning business entity

They also decide that Customer data is owned only by the Customer context, and other contexts reference it by ID.

### Split the outputs
Use the glossary for:
- `Customer`
- `User`
- `Organization`

Use an ADR for:
- the ownership boundary rule across contexts

### Why
Glossary artifacts capture meaning. ADRs capture consequential design decisions.
