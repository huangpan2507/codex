---
name: schema-driven-instance-graph-runtime
description: Design and bootstrap a schema-driven online instance graph runtime that consumes ontology/schema exports from a separate upstream lab, with Graphiti-inspired extraction, resolution, and temporal update layers.
---

# Schema-Driven Instance Graph Runtime

Use this skill when the user wants to design or scaffold a **separate online instance graph production system** that works downstream of an ontology/prompt/schema lab.

## When to use
- The user wants a new project for **continuous online graph construction** rather than extending a schema-design repo.
- The system should consume upstream outputs such as:
  - `ontology_schema.json`
  - `relation_type_registry.json`
  - `entity_type_registry.json`
  - alias / conflict policy files
- The user wants **Graphiti-like runtime behavior**: episode ingestion, entity extraction, relation extraction, normalization, dedupe, contradiction handling, and temporal fact updates.

## Core design rule
Keep **two projects** with a strict boundary:

1. **Upstream ontology/prompt lab**
   - owns schema, registries, prompt workflows, evaluation
2. **Downstream instance graph runtime**
   - owns ingestion, extraction, resolution, update, persistence, serving

Do **not** collapse both into one repo unless the user explicitly wants that tradeoff.

## Recommended architecture
Use a clean/hexagonal split:

- `domain/` — framework-light models and registry definitions
- `application/` — orchestration and use-case services
- `ports/` — abstract interfaces for LLM, embeddings, graph store, vector store, artifact store
- `adapters/` — concrete implementations (HTTP, Neo4j, Qdrant, OpenAI-compatible client, filesystem schema loader)
- `utils/` — normalization helpers
- `tests/` — unit and integration tests

## Recommended pipeline shape
`process_episode()` should orchestrate:

1. ingest / normalize episode
2. extract entities and facts
3. resolve entity identity
4. canonicalize relation names
5. apply update decisions
6. persist artifacts and graph changes
7. return a structured result object

## First implementation tranche
Start with these before any heavy graph features:

1. **Upstream governance first**
   - strengthen `relation_type_registry`
   - split out `entity_type_registry`
   - define `relation_aliases`, `entity_aliases`, and `conflict_policies`
   - write the export contract before writing the exporter
2. `RegistryBundle` and relation/entity type definitions in the runtime
3. schema bundle file loader
4. normalization helpers:
   - exact string normalization
   - relation label normalization to `SCREAMING_SNAKE_CASE`
   - alias canonicalization
   - short-name protection
5. pipeline skeleton with service injection
6. minimal domain models:
   - episode
   - extracted entity/fact
   - canonical entity/fact
   - resolution/update decisions
7. schema-version plumbing end-to-end:
   - carry `schema_version` on episodes
   - carry `schema_version` on facts
   - include `schema_version` in artifact payloads and artifact paths
8. unit tests and ad-hoc verification for the changed behavior

## Upstream/downstream delivery sequence
Use this order when the user wants a real runtime, not just a blueprint:

1. Write the project blueprint and freeze boundaries.
2. In the upstream ontology repo, strengthen governance objects:
   - `relation_type_registry`
   - `entity_type_registry`
   - alias policy
   - conflict policy
3. In the upstream repo, implement an exporter that emits a versioned schema bundle.
4. In the downstream runtime, load the bundle and consume those rules in:
   - resolution
   - update
   - API/bootstrap schema selection
5. Only after schema versioning is plumbed through episode/fact/artifact metadata should you build replay/diff.

## Graphiti ideas worth borrowing early
- Episode-driven ingestion
- Separation of extraction, resolution, and update
- Hybrid governance: rules first, LLM where uncertainty remains
- Temporal fact model (`valid_at`, `invalid_at`)
- Preserve history; do not hard-delete contradicted facts by default

## Graphiti ideas to defer
Unless explicitly needed, defer:
- community clustering
- saga chains
- advanced graph analytics
- UI-first graph productization

## Verification pattern
When changing early-stage runtime code and no project-standard suite exists yet:

1. add/extend focused unit tests
2. run the targeted test command
3. create an ad-hoc verification script under `/tmp` with prefix `hermes-verify-`
4. run it against the changed behavior
5. report it explicitly as **ad-hoc verification**, not full suite green

## Common pitfalls
- Letting the runtime invent schema instead of consuming exported registries
- Letting relation names drift without canonicalization
- Mixing domain logic directly into adapters
- Claiming full verification when only targeted/ad-hoc verification exists

## References
- See `references/project-blueprint.md` for a concrete two-project blueprint, recommended module layout, and MVP boundaries.
- See `references/runtime-governance-and-replay.md` for the upstream-governance → exporter → runtime-consumption → schema-version plumbing → replay/diff rollout pattern.
