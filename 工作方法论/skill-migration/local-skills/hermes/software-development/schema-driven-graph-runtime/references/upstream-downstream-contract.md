# Upstream/Downstream Contract Pattern

This reference captures the durable pattern from a successful split between an upstream ontology lab and a downstream instance-graph runtime.

## Pattern summary

### Upstream does
- strengthen governance structures first
- formalize export contract second
- implement exporter third

### Downstream does
- load bundle
- canonicalize relation aliases
- canonicalize entity-type aliases
- use conflict policies during update logic

## Durable bundle file set

The runtime-facing bundle should contain exactly these governance artifacts unless a project has a strong reason to diverge:

- `ontology_schema.json`
- `relation_type_registry.json`
- `entity_type_registry.json`
- `relation_aliases.json`
- `entity_aliases.json`
- `conflict_policies.json`

## Practical implementation sequence

1. Add richer relation registry fields upstream.
2. Add explicit entity type registry upstream.
3. Add alias and conflict policy sources upstream.
4. Implement an export script that writes all bundle files in one directory.
5. Verify from the downstream runtime by loading the exported bundle, not just by inspecting JSON manually.

## Verification habit

When canonical tests are not yet established, create a focused temp script under `/tmp/hermes-verify-*.py` and use it to validate:

- relation alias canonicalization
- entity-type alias canonicalization
- bundle load success
- end-to-end export -> load loop

This is ad-hoc verification, not suite green.
