# CONTEXT.md Format

## Purpose

`CONTEXT.md` is a glossary for project-specific domain language. It records what terms mean in this project's context so future discussion, code review, and design work use the same vocabulary.

Keep it lightweight. This is not a spec, an implementation plan, or a scratchpad.

## Structure

```md
# {Context Name}

{One or two sentence description of what this context is and why it exists.}

## Language

**Order**:
{A one or two sentence description of the term}
_Avoid_: Purchase, transaction

**Invoice**:
A request for payment sent to a customer after delivery.
_Avoid_: Bill, payment request

**Customer**:
A person or organization that places orders.
_Avoid_: Client, buyer, account
```

## Rules

### Be opinionated
When multiple words exist for the same concept, pick the best canonical term and list the others under `_Avoid_`.

### Keep definitions tight
One or two sentences max. Define what the term **is**, not what it does.

### Only include context-specific terms
Do not include general programming concepts just because the project uses them heavily. Before adding a term, ask:

- is this concept unique to this business/domain context?
- or is it a general engineering concept?

Only the former belongs in `CONTEXT.md`.

### Group terms when natural clusters emerge
If all terms belong to one cohesive area, a flat list is fine. If natural clusters appear, add subheadings.

## Single vs Multi-Context Repos

### Single context (most repos)
Use one `CONTEXT.md` at the repo root.

### Multiple contexts
Use a `CONTEXT-MAP.md` at the repo root to list the contexts, where they live, and how they relate.

Example:

```md
# Context Map

## Contexts

- [Ordering](./src/ordering/CONTEXT.md) — receives and tracks customer orders
- [Billing](./src/billing/CONTEXT.md) — generates invoices and processes payments
- [Fulfillment](./src/fulfillment/CONTEXT.md) — manages warehouse picking and shipping

## Relationships

- **Ordering → Fulfillment**: Ordering emits `OrderPlaced` events; Fulfillment consumes them to start picking
- **Fulfillment → Billing**: Fulfillment emits `ShipmentDispatched` events; Billing consumes them to generate invoices
- **Ordering ↔ Billing**: Shared types for `CustomerId` and `Money`
```

## Inference Rules for the Skill

Use this logic:

1. If `CONTEXT-MAP.md` exists, read it to find contexts.
2. Else if a root `CONTEXT.md` exists, treat the repo as single-context.
3. Else do not create a glossary file automatically. Only create one if the persistence standard in the skill passes and the user agrees.
4. When multiple contexts exist, infer which one the current topic belongs to. If unclear, ask.

## Creation Guidance for Hermes Version

The original workflow created a root `CONTEXT.md` lazily when the first term was resolved. The Hermes-adapted workflow is more conservative:

- prefer updating an existing glossary artifact
- if none exists, use the skill's persistence checklist first
- if the checklist passes, ask the user before creating a new file
- suggest root-level `CONTEXT.md` as the default unless the repo already has a better convention

## Good Entry Example

```md
**Workspace**:
The top-level customer-owned container that groups projects, members, and billing settings.
_Avoid_: Project, tenant, account
```

## Bad Entry Example

```md
**Retry**:
A utility helper that retries failed HTTP requests three times using exponential backoff.
```

Why bad: this is implementation detail and a general engineering concept, not project-specific domain language.
