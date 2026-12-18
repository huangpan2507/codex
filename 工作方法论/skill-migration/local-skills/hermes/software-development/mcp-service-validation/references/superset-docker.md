# Superset Docker MCP validation notes

This reference captures a concrete validation pattern for a Dockerized Superset MCP server.

## What was observed
- Superset repo had MCP code and FastMCP dependency support in Python extras.
- Docker image already contained `fastmcp`; the real problem was that `docker-compose.yml` lacked a dedicated `superset-mcp` service exposing port `5008`.
- Adding a `superset-mcp` service using:
  - `command: ["/app/docker/docker-bootstrap.sh", "mcp"]`
  - port mapping `5008:5008`
  made the service reachable from the host.

## Good evidence of a live MCP endpoint
- `GET /mcp` -> `405 Method Not Allowed`
- malformed `POST /mcp` -> `400 Bad Request` with JSON-RPC validation details
- Inspector CLI `tools/list` succeeds

## Inspector CLI usage that worked
```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list
```

Tool calls use the same ordering:
```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/call --tool-name health_check
```

## Inspector web UI usage that worked
```bash
npx -y @modelcontextprotocol/inspector --transport http --server-url http://localhost:5008/mcp
```

Expected startup output includes:
- proxy server on `localhost:6277`
- UI on `localhost:6274`
- tokenized URL with `MCP_PROXY_AUTH_TOKEN=...`

After opening the UI:
1. Click `Connect`
2. Click `List Resources`
3. Click `List Prompts`
4. Click `List Tools`

The lists did not fully populate until the explicit list buttons were pressed.

## What Inspector exposed in this session
### Tools
- `get_instance_info`
- `health_check`
- `search_tools`
- `call_tool`

### Prompts
- `create_chart_guided`
- `quickstart`

### Resources
- `get_chart_configs_resource`
- `get_instance_metadata_resource`
- `get_chart_schema_resource`
- `get_dataset_schema_resource`
- `get_dashboard_schema_resource`
- `get_all_schemas_resource`

## Important interpretation
Superset logs showed many MCP tools being registered, but Inspector only exposed a smaller set. Treat that as a visibility/auth question, not immediately as a registration failure.

Likely causes to check next:
- unauthenticated client context
- public vs protected tools
- tool visibility middleware
- role/capability filtering

## Docker pre-commit workaround
Inside the compose `superset` container:
- `pre-commit` may not be installed initially
- even after installation, `pre-commit` can fail because `/app` is not a full git worktree
- cache location may also need override

Working validation pattern:
```bash
docker run --rm \
  -v "$PWD":/src \
  -w /src \
  -e PRE_COMMIT_HOME=/tmp/pre-commit-cache \
  superset-superset-mcp \
  /bin/sh -lc 'mkdir -p /tmp/pre-commit-cache && /app/.venv/bin/pre-commit run check-yaml --files docker-compose.yml'
```

## Session-specific caution
The compose service health state may show `unhealthy` even when the MCP server is already responding correctly. Verify behavior with real HTTP / Inspector requests before concluding startup failed.
