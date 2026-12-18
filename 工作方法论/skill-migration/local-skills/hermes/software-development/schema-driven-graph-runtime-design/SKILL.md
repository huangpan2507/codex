---
name: schema-driven-graph-runtime-design
description: Design and scaffold a schema-driven online instance graph runtime that consumes ontology/registry exports from an upstream design lab.
---

# Schema-Driven Graph Runtime Design

Use this skill when the user wants to create a **separate online instance-graph runtime project** rather than overloading an ontology/schema design repository.

## When to use

- The current repo is an ontology/schema/prompt lab, but the user now wants **continuous online graph construction**
- The user wants to combine **Graphiti-style runtime mechanics** with a stricter schema/registry-governed system
- You need to design or scaffold a new project that ingests message/text/json episodes and updates an instance graph over time

## Core architecture decision

Split the system into **upstream design/governance** and **downstream runtime**.

### Upstream project owns
- ontology schema
- relation type registry
- entity type registry
- alias / normalization policy
- conflict policy
- prompt/workflow experiments
- offline evaluation

### Downstream runtime owns
- episode ingestion
- entity / relation extraction
- normalization and dedupe
- contradiction / coexist checks
- temporal edge updates (`valid_at` / `invalid_at`)
- graph persistence
- retrieval / serving API

> Do **not** merge both concerns into one repo unless the user explicitly wants a monolith. Keeping schema governance upstream prevents runtime drift.

## Recommended implementation order

### Phase 1 — Services first
Implement minimal runnable service stubs before API work:
1. `IngestionService`
2. `ExtractionService`
3. `ResolutionService`
4. `UpdateService`
5. `QueryService`

These should be simple, in-memory-friendly, and composable.

### Phase 2 — FastAPI skeleton
After service stubs exist, add:
- `GET /healthz`
- `POST /episodes`
- `GET /entities/{entity_id}`
- `GET /facts`

Prefer a lightweight in-memory container first; keep Neo4j/Qdrant/etc. behind ports.

### Phase 3 — Export contract integration
Only after phases 1 and 2 are stable, formalize the upstream/downstream contract:
- `ontology_schema.json`
- `relation_type_registry.json`
- `entity_type_registry.json`
- `relation_aliases.json`
- `entity_aliases.json`
- `conflict_policies.json`

## Recommended package layout

```text
src/<project>/
  domain/
  application/
    services/
  ports/
  adapters/
    http/
    schema/
    graph/
    vector/
    llm/
  utils/
```

## Runtime pipeline shape

```text
ingest
→ extract entities/facts
→ normalize / resolve entities
→ canonicalize / resolve relations
→ update graph state
→ persist artifacts
→ serve queries
```

## Design rules

### Keep Graphiti-inspired parts in the runtime layer
Borrow these ideas:
- episode-driven ingestion
- extraction → resolution → update pipeline
- mixed deterministic + model-based resolution
- temporal updates
- provenance retention

Do **not** let Graphiti-style runtime logic dictate ontology governance. The runtime should consume exported registries, not invent them.

### Favor thin, explicit stubs first
For first scaffolds:
- return empty extraction results if no LLM client exists
- use in-memory graph/artifact stores
- return warnings for missing optional services instead of crashing
- keep ports abstract and narrow

### Canonicalize before rejecting
For relation/entity names:
1. exact canonical match
2. alias map
3. normalized fallback
4. only then reject / mark unresolved

## Verification workflow

When there is no canonical test/build command yet:
1. add focused unit tests for new service and API behavior
2. create a temporary verification script under `/tmp` with a `hermes-verify-` prefix
3. run it against the changed behavior
4. report it explicitly as **ad-hoc verification**, not suite green

## Common pitfalls

### Pitfall: building HTTP before service boundaries
If the API is built first, domain and orchestration logic leak into routes. Build service stubs first.

### Pitfall: mixing schema governance with runtime mutation
Do not let the runtime silently invent new relation/entity types. It should consume exported registries.

### Pitfall: introducing real infrastructure too early
Delay real graph/vector/LLM integrations until the in-memory flow and contracts are stable.

### Pitfall: treating temporary verification as full validation
If only a targeted `/tmp/hermes-verify-*` script ran, describe it as ad-hoc verification.

## Minimal first deliverables

- project skeleton
- domain models
- registry bundle loader
- normalization helpers
- pipeline skeleton
- service stubs
- FastAPI skeleton
- unit tests for service and API stubs
- one ad-hoc verification script pattern
