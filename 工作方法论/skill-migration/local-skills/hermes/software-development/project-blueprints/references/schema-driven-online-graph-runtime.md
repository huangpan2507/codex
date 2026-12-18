# Schema-Driven Online Graph Runtime Pattern

Use this reference when a user wants a **new runtime project** that should stay separate from an existing design/governance repo while borrowing mechanisms from a framework like Graphiti.

## Best-fit scenario

- Existing repo already owns ontology/schema/registry design
- New project should do continuous ingestion and instance-graph updates
- User wants the runtime as a sibling project, not a submodule folded into the original repo

## Recommended boundary

### Upstream repo owns
- ontology schema
- relation type registry
- entity type registry
- prompt / contract experiments
- evaluation and governance

### Downstream runtime owns
- episode ingestion
- entity extraction
- relation extraction
- normalization and dedupe
- duplicate / contradiction / coexist decisions
- temporal edge updates (`valid_at` / `invalid_at`)
- graph / vector / artifact persistence
- query and serving APIs

## Do not couple them like this

Avoid designing the runtime to import Python internals directly from the upstream repo. Prefer exported versioned artifacts:

- `ontology_schema.json`
- `relation_type_registry.json`
- `entity_type_registry.json`
- `relation_aliases.json`
- `entity_aliases.json`
- `conflict_policies.json`

## Good first repository skeleton

```text
<new-runtime>/
├── README.md
├── pyproject.toml
├── docs/
│   └── architecture.md
├── configs/
├── schemas/
├── src/<package>/
│   ├── domain/
│   ├── application/
│   ├── ports/
│   ├── adapters/
│   └── utils/
└── tests/
```

## Good first package split

### `domain/`
- `models.py`
- `registry.py`

### `application/`
- `pipeline.py`
- `services/ingestion_service.py`
- `services/extraction_service.py`
- `services/resolution_service.py`
- `services/update_service.py`
- `services/query_service.py`

### `ports/`
- `llm.py`
- `embeddings.py`
- `graph_store.py`
- `vector_store.py`
- `artifact_store.py`

### `adapters/`
- `http/api.py`
- `schema/file_registry_loader.py`
- graph/vector/llm concrete adapters

## Runtime flow to preserve

```text
ingest episode
→ extract candidate entities
→ extract candidate facts
→ canonicalize entity and relation names
→ resolve duplicates / contradictions
→ update graph state
→ persist artifacts
→ expose queryable results
```

## High-value MVP

Include now:
- message / text / json ingestion
- registry loading
- relation canonicalization
- exact entity normalization
- vector candidate recall + LLM disambiguation
- temporal edge update model
- artifact logging
- minimal HTTP API

Defer by default:
- community detection
- saga chains
- advanced UI
- multi-hop reasoning
- autonomous schema growth

## Important lesson

When the user asks for both a blueprint and a real starter repo, the most useful sequence is:
1. blueprint doc
2. repo skeleton
3. domain models + ports
4. registry loader + normalization
5. pipeline skeleton
6. API skeleton
