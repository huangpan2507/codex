# Runtime Governance Consumption Order

This reference captures a concrete implementation pattern for a schema-driven graph runtime after the upstream governance model and exporter already exist.

## Proven implementation order

1. **Upstream governance first**
   - strengthen `relation_type_registry`
   - add explicit `entity_type_registry`
   - define alias sources
   - define conflict-policy sources
2. **Exporter second**
   - write a versioned bundle with schema, relation registry, entity registry, alias maps, and conflict policies
3. **Runtime loader third**
   - prove the bundle parses and alias lookups work
4. **Resolution-time governance fourth**
   - canonicalize entity types first
   - then relation labels
   - then use `source_class` / `target_class` to validate or rewrite the relation
   - if multiple candidate relations match, prefer a unique candidate within the same `relation_family`
5. **Update-time governance fifth**
   - use `relation_family` + `conflict_policies` to classify facts as `NEW`, `DUPLICATE`, `COEXIST`, or `CONTRADICTION`
   - on contradiction, set `invalid_at` on prior facts instead of deleting them

## Concrete resolution lesson

If an extracted relation label survives canonicalization but does not fit the canonicalized entity types, do not stop at string normalization. Re-run the decision against the registry's typed relation candidates.

Example:
- entity types canonicalize to `Rule -> State`
- extracted relation label canonicalizes to `USES`
- `USES` has signature `Rule -> Object`
- `TARGETS` has signature `Rule -> State`
- both live in family `INTERVENTION`

Preferred behavior: rewrite to `TARGETS`.

## Concrete update lesson

Conflict policy should not live only in exported JSON. A useful first runtime behavior is:

- same fact, still valid -> `DUPLICATE`
- same source/target/relation and family policy `contradict` -> `CONTRADICTION`
- invalidate prior matching facts by stamping `invalid_at`
- otherwise -> `COEXIST` or `NEW`

## Verification pattern

When no canonical suite target exists yet, use a focused temp verifier under `/tmp/hermes-verify-*.py` to prove:

- alias-to-canonical relation mapping works
- entity type canonicalization works
- relation rewrite by signature/family works
- contradiction policy actually produces `invalid_at`
