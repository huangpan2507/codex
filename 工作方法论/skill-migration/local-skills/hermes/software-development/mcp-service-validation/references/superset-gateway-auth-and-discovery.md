# Superset gateway discovery and auth notes

Use this when a Superset MCP endpoint exposes only gateway tools such as `search_tools` and `call_tool`.

## Discovery pattern
- `tools/list` may show only `get_instance_info`, `health_check`, `search_tools`, and `call_tool`.
- An empty `search_tools` query may return only a narrow subset of business tools.
- Targeted natural-language queries can reveal more tools. Useful probes:
  - `dataset sql chart dashboard`
  - `list datasets`
  - `generate chart`
  - `dashboard`

## Validation pattern
1. Prove transport with a direct `tools/call` to `search_tools`.
2. If direct private-IP access times out, compare proxy-disabled and default-proxy paths.
3. If the shell path works only with proxy variables, expect Hermes/Inspector tests to need the same proxy environment.
4. Treat `call_tool` as an optimistic forwarder: a tool name may work even if it was not surfaced by the first discovery query.

## Auth interpretation
If `call_tool(name='list_datasets', ...)` returns an error like:
- `No authenticated user found`
- `g.user was not set by JWT middleware`
- `Either pass a valid JWT bearer token or configure MCP_DEV_USERNAME for development`

then:
- transport is working
- MCP gateway forwarding is working
- the blocker is remote auth/user context, not MCP mechanics

## Practical takeaway
A bare username such as `admin` is not a JWT bearer token. For a working client test, obtain one of:
- a real `Authorization: Bearer <token>` value
- confirmation that the server has `MCP_DEV_USERNAME` configured and active
