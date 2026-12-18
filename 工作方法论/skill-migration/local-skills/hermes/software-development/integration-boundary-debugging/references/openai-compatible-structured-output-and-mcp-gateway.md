# OpenAI-Compatible Structured Output and MCP Gateway Examples

## Symptom Pattern

A CLI workflow failed deep inside LangChain/OpenAI parsing layers while talking to an OpenAI-compatible proxy.

Observed progression:

1. `with_structured_output(...)` on the Responses API path failed in response parsing because the parsed response had no iterable `output`.
2. Disabling the Responses API exposed the next mismatch: the model returned markdown-wrapped JSON or extra wrapper keys instead of strict schema JSON.
3. After replacing framework structured output with plain invocation + JSON cleanup + schema validation, the workflow progressed to MCP calls.
4. The MCP service did not expose domain tools directly. It exposed `search_tools` and `call_tool`, so the app's direct-tool assumptions failed.
5. After discovering the real schemas, the request envelopes had to be rewritten to use `request` and nested `config` objects.

## Minimal Debug Recipe

1. Re-run the exact failing CLI command.
2. Print the live model/base URL/feature flags used by the app.
3. Probe the provider with the raw OpenAI client using the same model and base URL.
4. Compare raw-client behavior with framework behavior.
5. Enumerate available MCP tools.
6. If wrappers are present, inspect the discovered schemas before editing payload builders.

## Useful Fixes

### Structured output fallback

Use this pattern when the provider returns plain text, code fences, or empty content:

- ordinary LLM call,
- prompt telling the model to return only JSON,
- strip fenced code blocks,
- extract the outer JSON object if needed,
- validate with Pydantic,
- retry a small number of times on empty/non-JSON output.

### MCP wrapper normalization

Normalize responses from wrapper tools because they may return:

- list of `{"type": "text", "text": "...json..."}` blocks,
- plain strings containing JSON,
- nested dicts under wrapper-specific keys.

Treat response normalization as adapter responsibility.

### Payload mismatch examples

Representative mismatch class:

- assumed: `list_datasets(keyword=...)`
- actual: `call_tool(name='list_datasets', arguments={'request': {'search': ..., 'page': 1, 'page_size': N}})`

Other examples from the same class:

- `get_dataset_info` needed `identifier`
- `execute_sql` needed `database_id`
- chart preview tools expected nested `config`

## Heuristic

When a user-facing workflow starts failing inside framework/parser code, first prove whether the framework contract is weaker than the app assumes. This often saves you from editing the wrong layer.
