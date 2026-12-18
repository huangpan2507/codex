---
name: debugging-mcp-services
description: "Debug HTTP/streamable MCP servers end-to-end: transport, inspector usage, auth, visibility filtering, and discovery transforms."
version: 1.0.0
author: Hermes Agent
license: MIT
---

# Debugging MCP Services

Use this skill when an MCP server appears to "not work", exposes fewer tools than expected, or behaves differently between raw HTTP, Inspector, and authenticated clients.

## When to use

Trigger this skill for any of these:
- `tools/list` shows only a few tools when code/logs suggest many were registered
- Inspector CLI or web UI connects but tool calls fail with auth errors
- MCP works in one environment (container, local, browser, CLI) but not another
- The user wants to validate what an MCP server *actually* exposes, not what the code suggests it should expose
- You need to compare anonymous vs authenticated MCP visibility

## Core workflow

### 1. Separate these layers first
Do not conflate them:
1. **Server startup** — process binds and responds on `/mcp`
2. **Transport validity** — HTTP/SSE/stdio handshakes work
3. **Discovery surface** — what `tools/list`, `resources/list`, and `prompts/list` expose
4. **Auth resolution** — how the server maps a request to a user
5. **Call-time authorization** — whether a listed tool can actually run

A server can be healthy at layers 1-2 and still be heavily filtered at 3-5.

### 2. Establish a tight MCP probe loop
For HTTP MCP, verify these in order:
- `GET /mcp` returning `405 Method Not Allowed` is often a *good* sign: endpoint exists, wrong verb
- malformed `POST /mcp` returning JSON-RPC validation `400` is also a *good* sign: parser is live
- `Inspector --cli ... --method tools/list` proves real MCP connectivity

Do not stop at port-open checks.

### 3. Use Inspector CLI correctly
For `@modelcontextprotocol/inspector` CLI mode, the target URL comes **before** `--method`.

Correct shape:
```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/call --tool-name health_check
```

Common pitfall:
- Passing only `--server-url` in `--cli` mode without the positional target URL
- Forgetting that `tools/call` requires `--tool-name`

### 4. Use Inspector web UI when you need to inspect actual surface area
Launch it with:
```bash
npx -y @modelcontextprotocol/inspector --transport http --server-url http://localhost:5008/mcp
```

Capture from startup logs:
- proxy port
- UI URL
- proxy auth token

Then inspect these tabs in order:
1. Resources
2. Prompts
3. Tools
4. History

Explicitly click `List Resources`, `List Prompts`, and `List Tools`. Many UIs do not auto-fetch all three.

### 5. Distinguish discovery compression from auth filtering
If `tools/list` shows only a tiny set, do **not** assume auth is the only cause.
Check whether the server uses a discovery/search transform that intentionally replaces the full catalog with:
- pinned tools
- synthetic discovery tools such as `search_tools`
- synthetic execution proxies such as `call_tool`

If present, use the synthetic discovery tool to enumerate the hidden catalog before changing config.

### 6. Enumerate hidden tools without config changes
If the server exposes `search_tools`, try:
- no query / omitted query
- object nouns (`dashboard`, `chart`, `dataset`, `database`, `report`)
- action verbs (`list`, `create`, `update`, `delete`, `execute`)
- product nouns (`sql`, `saved query`, `native filter`, `annotation`, `role`, `tag`)

Treat search recall as imperfect. Empty search results do **not** prove the underlying tool is absent.

### 7. Test authentication hypotheses with the real auth sources
Do not assume a browser login cookie authenticates MCP.
Read the server's user-resolution path and verify accepted sources, typically things like:
- JWT bearer token
- API key bearer token
- configured dev username
- externally injected request user/context

If browser session cookies are not part of that chain, carrying `Cookie: session=...` into Inspector will not help.

### 8. Compare anonymous vs authenticated results explicitly
Run the same checks twice:
- unauthenticated `tools/list`
- authenticated `tools/list`
- unauthenticated `tools/call` on a harmless tool
- authenticated `tools/call` on the same tool

Document whether auth changes:
- the visible tool list
- only call-time behavior
- neither

## Pitfalls

### Pitfall: assuming registered tools equal visible tools
Startup logs may show dozens of `Registered MCP tool:` lines while clients only see four tools. That can be normal when a search/discovery transform is active.

### Pitfall: treating `405 /mcp` as failure
For streamable HTTP MCP, `GET /mcp -> 405` can be expected. It proves the endpoint exists.

### Pitfall: using the wrong Inspector CLI syntax
`--cli` mode requires the target URL as a positional argument. Put the MCP URL before `--method`.

### Pitfall: assuming web login session == MCP auth
Browser login can succeed while MCP still reports `Authentication required`. Verify the MCP auth chain in code before trying to reuse browser cookies.

### Pitfall: over-interpreting empty search results
Search-based discovery may be filtered by permissions, ranking, or query vocabulary. Retry with different terms before concluding a tool is absent.

## Verification checklist

- [ ] `/mcp` responds at HTTP level (405/400 class protocol responses are acceptable)
- [ ] Inspector CLI `tools/list` succeeds
- [ ] Inspector web UI connects and shows Connected state
- [ ] Resources/Prompts/Tools tabs were each explicitly listed
- [ ] Anonymous and authenticated behavior were compared if auth is in scope
- [ ] Any discovery transform / visibility middleware was read in code, not guessed

## References

- `references/superset-mcp-notes.md` — concrete notes from debugging Apache Superset MCP: tool search transform, Inspector usage, and auth findings.
