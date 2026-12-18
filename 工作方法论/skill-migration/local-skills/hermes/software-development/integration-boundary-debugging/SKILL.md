---
name: integration-boundary-debugging
description: Debug contract mismatches at provider, SDK, gateway, and wrapper boundaries before changing business logic.
version: 1.0.0
author: Hermes Agent
license: MIT
platforms: [linux, macos, windows]
---

# Integration Boundary Debugging

Use this skill when a failure sits between your app and an external compatibility layer: OpenAI-compatible providers, SDK wrappers, LangChain adapters, MCP gateways, API proxies, or text-wrapped transport shims.

## Triggers

- Stack traces end inside SDK/parser code rather than your app logic.
- Raw provider calls and framework-wrapped calls behave differently.
- An MCP server exposes generic wrapper tools instead of domain tools.
- The service returns text blocks containing JSON, markdown-wrapped JSON, or empty content where structured data was expected.
- Your app assumes one request shape, but the remote schema expects another.

## Workflow

1. Reproduce the exact user-facing command first.
2. Extract the live integration config from the app environment.
3. Probe the remote boundary directly with the thinnest client available.
4. Compare that result with the framework-wrapped path.
5. Enumerate the actual remote schemas and tool names.
6. Normalize the boundary format before touching app logic.
7. Only then patch the app with the smallest durable fallback.

## OpenAI-Compatible Providers

When LangChain or another framework promises structured output but the provider is only OpenAI-compatible in a looser sense:

1. Reproduce the app failure.
2. Send a minimal raw OpenAI client request with the same model/base URL.
3. Check whether raw client success diverges from framework failure.
4. If structured-output helpers are unstable, fall back to:
   - plain model invocation,
   - explicit "return JSON only" instruction,
   - code-fence stripping / outer-object extraction,
   - schema validation in your app,
   - narrow retries for empty or non-JSON responses.

Do not record the lesson as "provider X is broken". The durable lesson is to add an app-side raw-JSON fallback when the compatibility contract is weak.

## MCP Gateway Wrappers

Some MCP servers expose wrapper tools like `search_tools` and `call_tool` instead of direct domain tools.

In that case:

1. Enumerate exposed tools first.
2. If only wrappers are present, use discovery to obtain the real domain tool names.
3. Read the discovered input schema instead of assuming field names.
4. Route domain calls through the wrapper with the exact required envelope.
5. Normalize wrapper responses, especially text blocks that contain JSON.

Common mismatch class:
- app expects direct tool `list_datasets(keyword=...)`
- server actually expects `call_tool(name='list_datasets', arguments={'request': {'search': ...}})`

## Pitfalls

- Do not patch downstream business logic before proving the boundary mismatch.
- Do not assume OpenAI-compatible means LangChain-structured-output-compatible.
- Do not assume MCP tool names exposed by the client are the domain tool names.
- Do not trust wrapper responses to already be parsed objects.
- If a search term returns no remote results, verify whether the problem is the search semantics before treating it as missing data.

## Evidence to Capture

- exact provider/base URL/model settings,
- raw minimal request/response outcome,
- whether Responses API and Chat Completions differ,
- discovered tool names and schemas,
- one confirmed-good wrapped call,
- the app-side normalization/fallback you used.

## References

- `references/openai-compatible-structured-output-and-mcp-gateway.md` — concrete patterns and examples from a real debug session.

## Verification

- Re-run the exact user command.
- Confirm the app now reaches the next boundary instead of failing in the parser.
- Confirm at least one real wrapped tool call succeeds with the discovered schema.
- Confirm the final user-facing command produces a grounded result, not just a cleaner stack trace.
