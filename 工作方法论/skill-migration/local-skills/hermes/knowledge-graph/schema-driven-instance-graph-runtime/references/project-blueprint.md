# Concrete Blueprint: Schema Lab + Instance Graph Runtime

## Recommended repo split

### Upstream repo
Purpose:
- ontology/schema design
- relation/entity registry governance
- prompt and workflow experiments
- contract validation and reports

Outputs:
- `ontology_schema.json`
- `relation_type_registry.json`
- `entity_type_registry.json`
- `relation_aliases.json`
- `entity_aliases.json`
- `conflict_policies.json`

### Downstream repo
Purpose:
- online ingestion
- extraction
- normalization
- dedupe/disambiguation
- contradiction handling
- temporal updates
- graph persistence and serving

## Recommended directory layout

```text
instance-graph-runtime/
├── README.md
├── pyproject.toml
├── docs/
│   └── architecture.md
├── configs/
│   └── runtime.example.yaml
├── schemas/
│   └── README.md
├── src/
│   └── instance_graph_runtime/
│       ├── domain/
│       ├── application/
│       ├── ports/
│       ├── adapters/
│       └── utils/
└── tests/
    ├── unit/
    └── integration/
```

## Minimal domain objects
- `EpisodeRecord`
- `ExtractedEntity`
- `ExtractedFact`
- `EntityRecord`
- `FactRecord`
- `ResolutionDecision`
- `FactUpdateDecision`
- `ProcessEpisodeResult`
- `RegistryBundle`

## Minimal ports
- `LLMClient`
- `EmbeddingClient`
- `GraphStore`
- `VectorStore`
- `ArtifactStore`

## Minimal pipeline contract
`process_episode(episode, registry_bundle, services) -> ProcessEpisodeResult`

Expected orchestration:
1. ingestion
2. extraction
3. resolution
4. update
5. artifact persistence
6. result return

## Minimal normalization helpers
- exact text normalization
- relation label normalization
- alias canonicalization
- short-name guard

## MVP boundary
### In
- message/text/json ingestion
- relation canonicalization
- exact normalization
- alias support
- candidate recall hooks
- temporal edge fields
- artifact persistence hooks

### Out
- community detection
- saga chain
- advanced graph analytics
- UI-first delivery

## Verification lesson
When there is no canonical suite yet, always pair:
1. focused unit tests
2. a `/tmp/hermes-verify-*.py` ad-hoc verification script

Report that second step explicitly as ad-hoc verification only.
