---
name: project-blueprints
description: Create implementation-neutral but execution-ready project blueprints for new systems, spin-out services, or companion runtimes derived from an existing codebase.
---

# Project Blueprints

Use this skill when the user wants a **new project defined before code exists**: a system blueprint, architecture note, spin-out service plan, or companion runtime that must relate cleanly to an existing repository.

This skill is especially useful when:
- The user asks whether a new capability should be added to the current repo or split into a separate project.
- You need to define **upstream/downstream boundaries** between an existing system and a new runtime/service.
- The user wants an **Obsidian-friendly markdown blueprint** rather than immediate implementation.
- The design mixes an existing internal project with an external framework or reference architecture (for example, borrowing runtime ideas from Graphiti while preserving a separate schema/governance system).

## Core outcome

Produce a blueprint document that answers:
1. **Why this should be a separate project** (or not).
2. **What each project owns**.
3. **What interfaces connect them**.
4. **What the new system's layered architecture is**.
5. **What the MVP is**.
6. **What is explicitly out of scope for MVP**.
7. **What the phased implementation path is**.

## Default structure for the blueprint

When writing the document, include these sections in roughly this order:

1. **Why separate project / why not merge**
2. **Boundary between existing repo and new project**
3. **Goal definition**
4. **Inputs / outputs**
5. **Design principles**
6. **Layered architecture**
7. **Per-layer responsibilities**
8. **Data model sketch**
9. **Interfaces with the existing repo**
10. **MVP scope**
11. **Phased roadmap**
12. **Tech choices**
13. **Risks / tradeoffs**
14. **Next recommended artifact**

## Architecture guidance

For spin-out systems, explicitly separate:

- **Upstream design/governance system**
  - schema, ontology, registries, prompt/contract experiments, evaluation
- **Downstream runtime/production system**
  - ingestion, extraction, dedupe, normalization, updates, persistence, retrieval

State clearly that the runtime should **consume versioned exported artifacts** from the upstream system instead of importing its internal modules directly.

## Mandatory diagrams

Prefer Mermaid diagrams for blueprint docs. Include at least:

1. **Project boundary diagram** (existing repo → exported artifacts → new runtime)
2. **Layered architecture diagram**

Good default project-boundary diagram:

```mermaid
flowchart LR
    A[Existing repo / design system] --> B[Exported schema + registries]
    B --> C[New runtime project]
    D[Live input streams] --> C
    C --> E[Storage / retrieval / serving]
```

## MVP discipline

Always distinguish:

### Must include now
- The smallest set needed to prove the architecture works end-to-end

### Explicitly defer
- High-complexity features that are attractive but not required for first value

For online graph/runtime systems, defer by default unless the user insists:
- community discovery
- saga chains
- advanced UI
- multi-hop reasoning
- autonomous schema self-growth

## When the new project is inspired by an external system

If borrowing ideas from another framework/library:
- Separate **what to adopt directly** from **what to reinterpret**.
- Say explicitly which parts are runtime mechanics versus product boundary.
- Avoid writing as if the external project should be copied wholesale.

A useful framing:
- "Borrow the runtime mechanics"
- "Keep local governance / schema control in the existing project"

## Obsidian authoring notes

When the user wants markdown documentation, write in Obsidian-friendly style:
- frontmatter with title, aliases, tags, status, created
- callouts for summary / warning / important / todo
- Mermaid diagrams for boundaries and architecture
- concise section headings that can later become linked notes

## Common follow-up after the blueprint

For greenfield or sibling-runtime projects, the user often wants the *next* artifact immediately after the blueprint. When that happens, move in this order:

1. Create the new project as a **sibling directory** of the current repo when the user explicitly wants separation.
2. Add a first-pass repository skeleton with:
   - `README.md`
   - `docs/architecture.md`
   - `pyproject.toml`
   - `configs/`
   - `schemas/`
   - `src/<package>/`
   - `tests/`
3. Prefer a clean layered split for the initial package:
   - `domain/`
   - `application/`
   - `ports/`
   - `adapters/`
   - `utils/`
4. Make the README explain **upstream/downstream ownership**, not just local setup.
5. Treat exported schema/registry artifacts as the integration boundary; do not design the new runtime to import internals from the upstream repo directly.

See `references/schema-driven-online-graph-runtime.md` for a concrete pattern distilled from a schema-governed online instance-graph runtime design.

## Pitfalls

### Pitfall: turning a blueprint into implementation too early
Do not jump straight to files, classes, and code before the project boundary and MVP are settled.

### Pitfall: mixing upstream schema governance with downstream runtime concerns
If one document confuses ontology design, prompt experimentation, ingestion, graph persistence, and retrieval into a single codebase without boundaries, step back and split responsibilities.

### Pitfall: copying an external framework wholesale
Use external systems as a source of mechanisms and patterns, not as an unquestioned product template.

### Pitfall: vague MVP
If the MVP is "build the full system," it is not an MVP. Force a smaller first slice with clear in-scope and deferred capabilities.

## Deliverable checklist

Before finishing, verify the blueprint includes:
- A clear reason for separate-project treatment
- Ownership boundaries
- Interface artifacts between projects
- At least one architecture diagram
- MVP and non-MVP lists
- Phased roadmap
- Concrete next step for the very next document or implementation artifact
