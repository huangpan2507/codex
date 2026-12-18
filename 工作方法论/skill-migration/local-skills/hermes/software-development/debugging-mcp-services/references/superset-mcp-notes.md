# Apache Superset MCP debugging notes

Session notes for debugging the Superset MCP service in Docker dev mode.

## Observed startup / transport facts

- Docker dev compose can expose MCP via a dedicated `superset-mcp` service using `/app/docker/docker-bootstrap.sh mcp`.
- A healthy streamable HTTP MCP endpoint may respond like this:
  - `GET /mcp` -> `405 Method Not Allowed`
  - malformed `POST /mcp` -> `400` JSON-RPC validation error
- These are positive transport signals, not startup failures.

## Inspector CLI usage that worked

Correct CLI form:

```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/call --tool-name health_check
```

Wrong pattern that failed:
- invoking `--cli` without the positional target URL
- assuming `--server-url` alone is enough in CLI mode

## Inspector web UI usage that worked

```bash
npx -y @modelcontextprotocol/inspector --transport http --server-url http://localhost:5008/mcp
```

Observed UI ports / outputs in this session:
- proxy: `localhost:6277`
- UI: `localhost:6274`
- query token required in UI URL

## Why only 4 tools appeared initially

Initial `tools/list` showed only:
- `get_instance_info`
- `health_check`
- `search_tools`
- `call_tool`

Reason found in code:
- `MCP_TOOL_SEARCH_CONFIG.enabled = True`
- pinned tools: `health_check`, `get_instance_info`
- synthetic tools: `search_tools`, `call_tool`

This is discovery compression, not proof that other tools were not registered.

## Hidden-tool discovery results

Using `search_tools` with no query surfaced additional hidden tools, including:
- `get_chart_type_schema`
- `find_users`
- `generate_bug_report`
- `get_schema`

Keyword search was incomplete / lossy. Empty results for some queries did not prove tool absence.

## Auth findings

Important finding from code + live tests:
- Superset web login session cookie did **not** authenticate MCP requests in this setup.
- Logging into Superset with `admin/admin`, capturing the `session` cookie, and passing `Cookie: session=...` to Inspector still left:
  - `tools/list` unchanged
  - `health_check` returning `Authentication required. No valid credentials provided.`

Code reading showed `get_user_from_request()` prioritizes:
1. JWT context
2. API key
3. `MCP_DEV_USERNAME`
4. `g.user`

Browser session cookie auth was not part of the tested working chain.

## Superset Docker admin account in this session

From `docker/docker-init.sh` and live DB inspection:
- username: `admin`
- password: `admin`
- email: `admin@superset.com`

Cypress mode would use `general`, but that was not the active mode here.

## Practical takeaway

When comparing anonymous vs authenticated MCP behavior for Superset:
- do not assume browser login helps
- prefer API key, JWT, or configured dev username
- if only four tools appear, inspect tool search transform before blaming RBAC
