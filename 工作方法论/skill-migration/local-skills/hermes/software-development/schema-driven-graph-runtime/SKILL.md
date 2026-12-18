---
name: schema-driven-graph-runtime
description: Design and scaffold a schema-driven online instance graph runtime that consumes ontology-governance exports from an upstream modeling project.
---

# Schema-Driven Graph Runtime

Use this skill when a repository or product needs to split into:

1. an **upstream ontology / schema / prompt lab** that owns semantic governance, and
2. a **downstream runtime** that continuously ingests episodes and builds an instance graph.

This skill is for the class of work where Graphiti-style runtime mechanisms are desirable, but schema ownership must remain upstream.

## When to use

Trigger on requests like:

- "Should this graph runtime be a separate project?"
- "How do we combine ontology design with a continuous online graph system?"
- "How should an upstream schema project export governance to a downstream runtime?"
- "How do we structure a Graphiti-inspired runtime without letting it invent schema?"

## Core principle

**Do not merge schema design and runtime evolution into one codebase by default.**

Prefer a two-project architecture:

- **Upstream project** owns ontology schema, relation registry, entity-type registry, alias policy, conflict policy, and export contract.
- **Downstream runtime** owns ingestion, extraction, normalization, resolution, temporal updates, persistence, and serving.

A useful shorthand:

> Graphiti handles runtime mechanics; the upstream ontology lab handles semantic governance.

## Recommended architecture

### Upstream responsibilities

The upstream project should version and export:

- `ontology_schema.json`
- `relation_type_registry.json`
- `entity_type_registry.json`
- `relation_aliases.json`
- `entity_aliases.json`
- `conflict_policies.json`

Before implementing the exporter, strengthen the governance model itself:

1. Expand `relation_type_registry` beyond just name/source/target/cardinality.
2. Add an explicit `entity_type_registry` rather than relying only on contract enums.
3. Define where alias rules come from.
4. Define where conflict policies come from.

### Downstream responsibilities

Build the runtime in layers:

- `domain/` — core models and registry objects
- `application/services/` — ingestion, extraction, resolution, update, query
- `ports/` — LLM, embeddings, graph store, vector store, artifact store
- `adapters/` — HTTP, schema loaders, graph/vector/LLM adapters
- `application/pipeline.py` — episode orchestration

## Recommended execution order

1. **Write the blueprint and freeze boundaries.**
2. **Strengthen upstream governance structures.**
   - relation registry fields
   - entity type registry
   - alias rules
   - conflict policy rules
   - export contract
3. **Implement the upstream exporter.**
4. **Implement the downstream loader and runtime skeleton.**
5. **Run a real end-to-end loop:** upstream export -> downstream load -> runtime use.

## Minimum relation registry shape

A good runtime-facing relation definition usually needs:

- `type_name`
- `description`
- `source_class`
- `target_class`
- `cardinality`
- `aliases`
- `inverse_type`
- `symmetric`
- `temporal_sensitive`
- `conflict_policy`
- `allowed_entity_levels`
- `evidence_required`
- `relation_family`

Without these, the runtime can validate names but cannot do meaningful canonicalization, family-scoped contradiction handling, or temporal reasoning.

## Runtime patterns worth preserving

When building the runtime, prefer these Graphiti-inspired mechanics:

- episode-driven ingestion
- separate entity extraction and relation extraction
- normalization before persistence
- duplicate / contradiction / coexist distinction for facts
- `valid_at` / `invalid_at` support for facts
- provenance retention

### Runtime governance consumption order

Once the upstream bundle exists, make the downstream runtime consume it in this order:

1. **Loader / registry access**
   - prove the runtime can load `ontology_schema.json`, `relation_type_registry.json`, `entity_type_registry.json`, alias maps, and `conflict_policies.json`
2. **Resolution-time governance**
   - canonicalize entity types via `entity_type_registry` and type aliases
   - canonicalize relation names via relation aliases
   - if the extracted relation name does not fit the extracted source/target types, rewrite it using `source_class` / `target_class`
   - when several candidates share a `relation_family`, prefer the family-compatible relation whose signature matches the canonicalized entity types
3. **Update-time governance**
   - use `relation_family` and `conflict_policies` to decide whether existing facts should be treated as `duplicate`, `contradiction`, or `coexist`
   - when policy says `contradict`, invalidate prior facts instead of deleting them

This ordering matters: do not try to implement exporter automation or contradiction handling before the upstream relation/entity registries and conflict-policy sources are explicit and versioned.

## Resolution-specific guidance

Treat relation resolution as more than string cleanup.

A good resolution layer should:

- canonicalize entity types first (`Policy -> Rule`, `Place -> Location`)
- canonicalize the raw relation label second
- check whether the canonical relation's `source_class` / `target_class` fit the canonical entity types
- if the signature does not fit, search candidate relations with matching `source_class` / `target_class`
- when there is a unique candidate inside the same `relation_family`, rewrite to that relation instead of keeping the raw label

This prevents cases like an extracted `USES` relation surviving even though the canonicalized entity types imply a `TARGETS` relation in the same intervention family.

## Update-specific guidance

At the fact-update layer, family-level policy should be live runtime behavior, not just exported metadata.

A good first implementation:

- classify exact same still-valid fact as `DUPLICATE`
- if the same source/target/relation exists and the family's policy is `contradict`, classify the new fact as `CONTRADICTION`
- mark contradicted facts with `invalid_at`
- otherwise classify as `COEXIST` or `NEW`

## Pitfalls

### Pitfall 1: doing the exporter before defining the governance model

If you export too early, the bundle shape reflects today's incomplete structure and becomes legacy debt. Finalize the governance fields first.

### Pitfall 2: letting the runtime invent canonical relation types

The runtime may normalize or map aliases, but canonical relation ownership belongs upstream.

### Pitfall 3: treating alias files and entity-instance synonym stores as the same thing

Keep these separate:

- **type alias**: `Place -> Location`
- **instance alias**: `NYC -> New York City`

The first belongs in the schema bundle; the second usually belongs in runtime data or later resolution layers.

### Pitfall 4: stopping after scaffolding

If you create a runtime skeleton, also verify:

- upstream export command writes all bundle files
- downstream loader reads them
- canonical relation alias lookup works
- canonical entity type alias lookup works
- conflict policies are present in memory and reachable by runtime code

## Verification checklist

For upstream:

- export command writes six files
- relation registry contains canonical relation names and aliases
- entity type registry contains canonical types and aliases
- bundle version/path is explicit

For downstream:

- loader parses the bundle successfully
- runtime can resolve a relation alias like `HAPPENS_IN -> OCCURS_IN`
- runtime can resolve a type alias like `Place -> Location`
- tests cover the export -> load loop
- use an ad-hoc temp verification script under `/tmp/hermes-verify-*.py` when no canonical suite target exists yet

## Support files

See `references/upstream-downstream-contract.md` for a concise session-derived pattern covering governance strengthening, exporter shape, and runtime bundle validation.

See `references/runtime-governance-consumption-order.md` for a concrete pattern covering the order of loader -> resolution -> update policy consumption, including signature-aware relation rewriting and family-level contradiction handling.
