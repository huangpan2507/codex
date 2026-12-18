---
name: mcp-service-validation
description: Validate, inspect, and troubleshoot MCP servers via HTTP/stdio using the Inspector CLI and web UI, including Dockerized setups.
version: 1.0.0
author: Hermes Agent
license: MIT
---

# MCP Service Validation

Use this skill when you need to prove an MCP server is actually reachable, inspect what it exposes, or debug why a client can connect but sees only a subset of tools/resources/prompts.

## When to use
- Verifying a local or Dockerized MCP server is up
- Testing MCP over `http` / `streamable-http`
- Using `@modelcontextprotocol/inspector` from CLI or web UI
- Comparing "server logs say many tools registered" vs "Inspector only shows a few"
- Checking whether auth/visibility filtering is hiding tools

## Core workflow
1. **Verify transport reachability first**
   - For `/mcp` endpoints, a plain `GET` returning `405 Method Not Allowed` is usually a *good* sign: the server is listening, but that verb is not accepted.
   - A malformed JSON-RPC `POST` returning `400` is also useful evidence that the MCP endpoint is alive and parsing requests.

2. **Use Inspector CLI for a fast proof of life**
   - Correct pattern:
     ```bash
     npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list
     ```
   - Important pitfall: in CLI mode, the **target URL comes before `--method`**.
   - Calling `--cli` without `--method` exits with:
     `Method is required. Use --method to specify the method to invoke.`

3. **Prefer `tools/list` before `tools/call`**
   - First discover what the server exposes to the current client context.
   - Then call a lightweight tool such as `health_check` or other read-only tool from the returned list.

4. **Use the Inspector web UI to inspect categories**
   - Launch it against an HTTP MCP endpoint:
     ```bash
     npx -y @modelcontextprotocol/inspector --transport http --server-url http://localhost:5008/mcp
     ```
   - The process prints:
     - proxy port (commonly `6277`)
     - UI URL (commonly `6274`)
     - auth token query parameter for the web UI
   - Open the printed UI URL directly.
   - In the UI, click **Connect**, then explicitly click:
     - `List Resources`
     - `List Prompts`
     - `List Tools`
     Do not assume those lists auto-populate on connect.

5. **Interpret partial visibility carefully**
   - If Inspector can connect and `tools/list` returns only a small subset, do **not** assume the server failed to register everything.
   - Check for:
     - auth requirements
     - role/capability filtering
     - visibility middleware
     - public vs protected tools
     - search/call wrapper tools like `search_tools` / `call_tool`

## CLI patterns

### List tools
```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list
```

### Call a tool
```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/call --tool-name health_check
```

### Common responses and what they mean
- `405 Method Not Allowed` on `GET /mcp`
  - server is up; wrong verb for MCP endpoint
- `400 Bad Request` with JSON-RPC validation error
  - server is up; request shape is wrong
- `Authentication required. No valid credentials provided.`
  - MCP route works; auth is the blocker, not transport

## Proxy and private-network guidance

### Private IPs may fail differently through a proxy vs direct connect
When testing MCP endpoints on RFC1918/private IPs (for example `10.x.x.x`), inspect whether your shell is using `http_proxy` / `https_proxy` / `ALL_PROXY`.

A useful two-path probe is:
1. **Default environment** — see what the configured proxy does
2. **Proxy-disabled direct connect** — prove whether the target is reachable without the proxy

Patterns:
```bash
# Observe proxy-mediated behaviour
curl -sv --max-time 15 http://10.159.5.18:5008/mcp

# Force a true direct test
env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u all_proxy \
  curl --noproxy '*' -sv --max-time 10 http://10.159.5.18:5008/mcp
```

Interpretation:
- **Proxy path returns `502 Bad Gateway`** → the proxy cannot reach the target or refuses to route it
- **Direct path times out** → the target is not reachable from the current host/network even without the proxy
- **User shell succeeds but agent probe times out** → treat this as an execution-context mismatch first, not proof the MCP service is down. Compare proxy env vars, VPN/routing context, and whether the agent runtime inherits the same network path as the interactive shell.
- If both fail, Inspector UI usually stays **Disconnected** with little or no visible error; treat that as a network-path problem first, not an Inspector UI bug

For Inspector CLI / UI, apply the same proxy-disabled environment when needed:
```bash
env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u all_proxy \
  npx -y @modelcontextprotocol/inspector --cli http://10.159.5.18:5008/mcp --method tools/list
```

## Docker-specific guidance

### If the MCP dependency exists in the image but the service is not reachable
Check whether the compose file exposes a dedicated MCP service and publishes the port. Many repos have MCP entrypoints in container scripts but no separate compose service.

### If you need pre-commit inside Docker for config-only verification
A compose app container may not contain the full `.git` worktree, so `pre-commit` can fail even after installation. Use a one-shot `docker run` with the whole repo mounted and a writable cache directory instead.

Pattern:
```bash
docker run --rm \
  -v "$PWD":/src \
  -w /src \
  -e PRE_COMMIT_HOME=/tmp/pre-commit-cache \
  <image> \
  /bin/sh -lc 'mkdir -p /tmp/pre-commit-cache && /app/.venv/bin/pre-commit run check-yaml --files docker-compose.yml'
```

## Verification checklist
- [ ] MCP endpoint responds at transport level (`405`/`400` acceptable for smoke test)
- [ ] Inspector CLI `tools/list` succeeds
- [ ] Inspector web UI connects
- [ ] Resources/Prompts/Tools lists are explicitly loaded from the UI
- [ ] History shows a sane initialization flow (for example `initialize`, `logging/setLevel`, then `resources/list` / `prompts/list` / `tools/list`)
- [ ] Any missing tools are explained by auth/visibility, not by transport failure

## Superset-specific note
For Superset MCP, Inspector often shows only four top-level tools in `tools/list` / the Tools UI:
- `get_instance_info`
- `health_check`
- `search_tools`
- `call_tool`

This is expected when the server uses discovery compression. Use `search_tools` to discover the larger catalog, then `call_tool` to invoke the selected business tool. Do not misdiagnose the server as partially registered just because the UI lists only these four.

## References
- `references/private-ip-proxy-debugging.md` — How to distinguish proxy-mediated 502s from true direct-connect timeouts when testing private-IP MCP endpoints.
- `references/superset-docker.md` — Superset-specific Docker + MCP + Inspector notes from a real validation session.
- `references/superset-inspector-ui.md` — Concrete Inspector UI validation notes for Superset MCP, including expected tabs, history entries, and the four-tool discovery surface.

## Pitfalls
- Do not claim "MCP is broken" when `tools/list` works but `tools/call` is blocked by auth.
- Do not place `--method` before the target URL in Inspector CLI examples.
- Do not treat an empty Inspector page before clicking `List Tools` / `List Resources` / `List Prompts` as proof that nothing is exposed.
- Do not run `pre-commit` in a compose container that lacks `.git` and then conclude the repo hooks are broken.
