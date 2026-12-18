# Runtime Governance, Schema Versioning, and Replay/Diff

Use this reference when turning a schema-driven graph runtime from a scaffold into a governed experimental platform.

## Proven rollout order

1. **Upstream ontology repo**
   - strengthen `relation_type_registry`
   - add `entity_type_registry`
   - add `relation_aliases`, `entity_aliases`, `conflict_policies`
2. **Upstream exporter**
   - generate versioned schema bundles from the ontology repo
3. **Downstream runtime**
   - load versioned bundles
   - use relation family and conflict policy in update logic
   - use source/target signature plus entity type canonicalization in resolution logic
4. **Schema-version propagation**
   - store `schema_version` on episode records
   - store `schema_version` on fact records
   - include `schema_version` in artifact payloads and artifact paths
5. **Replay/diff**
   - replay the same episode batch against two schema versions
   - compare entity/fact counts, contradiction counts, relation rewrites, and artifact-path segregation

## Runtime behaviors worth standardizing

### Resolution layer
Use registry-driven rewriting, not just relation-name canonicalization:

- canonicalize entity types first (`Policy -> Rule`, `Place -> Location`)
- read `source_class` / `target_class`
- if a relation name matches but the signature does not, search for registry candidates with the correct signature
- when multiple candidates exist, prefer the same `relation_family`
- only fall back to normalized relation text when signature/family logic cannot disambiguate

### Update layer
Use registry-driven conflict handling:

- derive `relation_family` from the registry definition
- derive default policy from `conflict_policies[relation_family].default`
- distinguish:
  - `NEW`
  - `DUPLICATE`
  - `COEXIST`
  - `CONTRADICTION`
- on contradiction, soft-invalidate prior facts (`invalid_at`) instead of deleting them

### Artifact layout
A practical pattern is:

```text
schemas/<schema_version>/episodes/<episode_id>/process_result.json
```

This makes versioned replay output auditable even before introducing a full experiment tracker.

## Replay/diff output fields that proved useful

For two schema versions (for example `v1` vs `v2`), summarize:

- `episode_count`
- `entity_count`
- `fact_count`
- `contradiction_count`
- `duplicate_count`
- `coexist_count`
- `relation_counts`
- `artifact_paths`

Then compute a diff with at least:

- `entity_count_delta`
- `fact_count_delta`
- `contradiction_count_delta`
- `duplicate_count_delta`
- `coexist_count_delta`
- `relation_rewrite_diff`
- version-scoped artifact paths

## Verification pattern

When adding replay/diff or schema-version plumbing before a canonical project suite exists:

1. add focused unit tests
2. run the targeted unittest/pytest command
3. create an ad-hoc `/tmp/hermes-verify-*.py` script for the changed path
4. verify:
   - schema-specific artifact paths
   - relation rewrite differences between versions
   - schema version on episode/fact metadata
5. report that evidence explicitly as **ad-hoc verification**
