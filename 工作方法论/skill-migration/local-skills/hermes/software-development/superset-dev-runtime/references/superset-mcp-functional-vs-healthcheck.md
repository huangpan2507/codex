# Superset MCP local-dev notes from session

## Functional MCP can coexist with unhealthy Docker status

Observed pattern in local Superset dev compose:
- `superset-mcp` listened successfully on `http://localhost:5008/mcp`
- bare `GET /mcp` returned `405 Method Not Allowed`
- Inspector `search_tools` succeeded
- Inspector `call_tool` with `list_dashboards` succeeded
- yet `docker compose ps` showed the service as `unhealthy`

Root cause of the unhealthy status:
- container healthcheck was still probing `localhost:8088`
- that target makes sense for the web container, not the MCP-only container
- therefore the healthcheck failed even though the MCP endpoint itself worked

Lesson:
- separate orchestration health from protocol usability
- after any MCP compose change, verify both layers explicitly

## Inspector smoke-test sequence that gave high confidence

1. Reachability/protocol hint:
   - `GET http://localhost:5008/mcp` -> `405`
2. Discovery path:
   - Inspector `search_tools query=dashboard`
3. Safe execution path:
   - Inspector `call_tool name=list_dashboards`

Why this sequence matters:
- proves listener is up
- proves MCP method handling works
- proves discovery transform works
- proves at least one read-only tool executes end-to-end

## Discoverable subset vs code-defined total

In this session:
- code inspection showed more MCP tool modules in the repo than the tools returned by `search_tools`
- `search_tools` enumeration produced 47 currently discoverable tools

Interpretation:
- `search_tools` reflects active-user visibility plus current discovery configuration
- do not equate its result with "all tools in source"

Use both views when documenting capability:
- code-defined inventory for implementation scope
- discoverable inventory for real user-facing capability
