---
name: superset-dev-runtime
description: Run and troubleshoot Apache Superset local development services in the source repo, including web UI, frontend assets, Docker Compose, and MCP.
version: 1.0.0
author: Hermes Agent
license: MIT
---

# Superset Dev Runtime

Use this skill when working in the Apache Superset source repo and the task involves starting, validating, or troubleshooting the local dev stack.

## When to use
- Superset Docker Compose startup/debugging
- Frontend loads forever, static assets 404, service worker/icon issues
- MCP server startup and local client connectivity
- Questions about which service/port to use in local dev

## Core rules
1. For **source-repo development**, prefer `docker-compose.yml`, not `docker-compose-image-tag.yml`.
2. Treat the stack as **multi-service**: backend, frontend dev server, nginx proxy, db, redis, optional websocket, optional MCP.
3. For MCP, distinguish **host Python** from **container runtime** before diagnosing missing dependencies.
4. Validate with **service-level probes** (`docker compose config`, `docker compose ps`, logs, HTTP probes) rather than unrelated repo-wide tests.

## Source-dev compose choice
Use `docker-compose.yml` for local source verification.

Why:
- `docker-compose-image-tag.yml` can mix a prebuilt `apache/superset:latest-dev` image with editable installs from the checked-out repo.
- That can produce dependency skew, especially between packaged `apache-superset` and local `apache-superset-core`.
- A common failure shape is incompatible `sqlglot` requirements between image-installed and source-installed packages.

## Web UI startup workflow
1. Start the normal dev stack:
   - `docker compose -f docker-compose.yml up -d superset superset-node nginx`
2. Confirm config parses:
   - `docker compose -f docker-compose.yml config`
3. Confirm service status:
   - `docker compose -f docker-compose.yml ps`
4. Probe backend:
   - `http://localhost:8088/health`
5. Probe frontend/nginx path:
   - `http://localhost/`
   - `http://localhost:8088/login/?next=%2Fwelcome%2F`

## Frontend asset pitfall
If the login page hangs and browser devtools show 404s like:
- `/static/service-worker.js`
- `/static/assets/images/pwa/icon-192.png`

then **do not assume the backend is broken**.

Check instead:
- `superset-node` is still compiling webpack assets
- `nginx` is waiting for `http://host.docker.internal:9000/static/assets/manifest.json`

Interpretation:
- Early 404s for service worker / PWA icon can be a startup-timing issue while frontend assets are not ready yet.
- Wait for nginx log signal:
  - `Webpack dev server is ready; starting nginx.`
- After that, re-probe the asset URLs and page.

## MCP runtime model
Superset MCP is a **separate process** from the normal web app.

Useful commands/paths:
- CLI group: `superset mcp ...`
- Compose entrypoint branch: `/app/docker/docker-bootstrap.sh mcp`
- Default HTTP endpoint: `http://localhost:5008/mcp`

## MCP dependency diagnosis
When MCP "won't start", separate the two environments:

### Host Python
If running on the host, verify whether the host Python environment actually has Superset runtime deps first. A failure on `flask_appbuilder` means the issue is broader than `fastmcp` alone.

### Container runtime
In the dev container, `fastmcp` may already be present even when the host lacks it. Verify in-container behavior before adding packages blindly.

## MCP Compose pattern
For local dev, prefer a dedicated compose service for MCP instead of ad-hoc backgrounding inside the web container.

Recommended service shape:
- same build/env/volumes anchor as `superset`
- command: `[/app/docker/docker-bootstrap.sh, mcp]`
- port mapping: `${MCP_PORT:-5008}:5008`
- depends on `superset-init`

This makes MCP reachable from host clients at `localhost:5008`.

## MCP verification pattern
Use protocol-aware probes:
- `GET /mcp` returning `405 Method Not Allowed` is evidence that the listener is up.
- `POST /mcp` with invalid `{}` returning `400` JSON-RPC validation error is stronger evidence that the MCP server is running and parsing requests.

Do not require a 200 on bare `GET /mcp`; that is not the right success criterion for this endpoint.

### Distinguish healthcheck state from real MCP usability
A Docker service can be `unhealthy` and still have a working MCP endpoint.

Common Superset-local-dev failure shape:
- MCP is exposed on `:5008` and works with Inspector
- but the container healthcheck still probes `localhost:8088`
- result: `docker compose ps` shows `unhealthy` even though MCP requests succeed

Interpretation rule:
- If Inspector can complete MCP calls, treat the service as functionally up.
- Then inspect the container healthcheck separately; do not conflate a bad healthcheck target with a broken MCP server.

### Stronger functional proof than HTTP alone
After transport probes, use MCP-native calls:
1. `search_tools` with a narrow query such as `dashboard`
2. `call_tool` against a safe read tool such as `list_dashboards`

This proves more than socket reachability:
- discovery/search path works
- auth/visibility filtering works
- tool execution path works

### Discoverable-tools caveat
When using `search_tools`, remember it returns the **currently discoverable subset** of tools for the active user and search configuration, not necessarily every tool defined in the codebase.

If the codebase contains more tool modules than `search_tools` returns, check:
- user permissions / visibility filtering
- discovery transform configuration
- whether you are enumerating by natural-language search versus code inspection

## What to verify after compose edits
For `docker-compose.yml` changes, verify in this order:
1. `docker compose -f docker-compose.yml config`
2. `docker compose -f docker-compose.yml up -d <changed-service>`
3. `docker compose -f docker-compose.yml ps <changed-service>`
4. Logs for explicit startup signal
5. HTTP probe appropriate to the service protocol
6. If MCP is involved, run Inspector-based `search_tools` and one safe `call_tool` read probe
7. Run the relevant YAML-focused pre-commit hook, not a generic repo-wide code test

Repo-wide `pytest` is usually not the relevant proof for pure compose wiring changes.

### Pre-commit pattern for compose/YAML changes
Use the hook that actually covers YAML files:
- `check-yaml`

Do **not** assume there is a `prettier` pre-commit hook for `docker-compose.yml`. In this repo, the configured frontend prettier hook is `prettier-frontend` and only targets files under `superset-frontend/`.

### Docker path for pre-commit on this repo
If you need to run pre-commit from a container, prefer a one-shot `docker run` with the **full repo mounted**, not `docker compose exec superset`.

Reason:
- the normal dev service mounts source directories but not the full `.git` worktree
- `pre-commit` needs a real git repository
- container defaults may also make `PRE_COMMIT_HOME` unwritable

Working pattern:
1. ensure the image has `/app/.venv/bin/pre-commit`
2. run a disposable container with the repo mounted to a fresh path like `/src`
3. set `PRE_COMMIT_HOME=/tmp/pre-commit-cache`
4. run:
   - `/app/.venv/bin/pre-commit run check-yaml --files docker-compose.yml`

## MCP Inspector pattern
For quick MCP smoke tests from the host, `npx -y @modelcontextprotocol/inspector` works well.

Important CLI shape:
- use CLI mode with the **server URL as the target positional argument**
- then pass `--method ...`

Example:
- `npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list`

Useful interpretations:
- `tools/list` succeeding proves the inspector can connect and complete MCP method calls
- a protected tool returning an authentication error means transport/connectivity are working; the next issue is auth, not startup

## References
- `references/superset-docker-mcp-notes.md` — session-derived notes on compose choice, frontend 404 timing, and MCP probe interpretation.
- `references/superset-mcp-inspector.md` — MCP Inspector invocation details, Docker pre-commit path, and auth interpretation notes.
- `references/superset-mcp-functional-vs-healthcheck.md` — how to interpret working Inspector calls when Docker still marks the MCP container unhealthy, plus discoverable-vs-defined tool inventory notes.
