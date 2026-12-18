# Superset MCP Inspector and Docker pre-commit notes

Session-derived notes for Apache Superset local dev runtime work.

## MCP Inspector CLI shape
The top-level inspector wrapper and the lower-level inspector CLI have a slightly non-obvious calling convention.

For HTTP MCP servers, use:

```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list
```

Key point:
- the MCP server URL is the **positional target argument**
- `--method` comes after it

A form like this is wrong/incomplete for CLI mode:

```bash
npx -y @modelcontextprotocol/inspector --cli --transport http --server-url http://localhost:5008/mcp --method tools/list
```

That wrapper form can fail because the CLI subcommand still expects a positional `target`.

## Good smoke-test sequence
1. List tools:

```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/list
```

2. Call a lightweight tool, for example:

```bash
npx -y @modelcontextprotocol/inspector --cli http://localhost:5008/mcp --method tools/call --tool-name health_check
```

## How to interpret results
- `tools/list` returning JSON means inspector connectivity is good and MCP method calls are working.
- If `tools/call` returns an authentication error, the service is still working; the next issue is auth/credentials, not startup.
- A protocol-level 400/405 from `/mcp` is still evidence of a live MCP endpoint.

## Docker path for pre-commit on compose files
`docker compose exec superset` is not enough for pre-commit in this repo because `/app` is not a full git worktree.

A working pattern is:

```bash
docker run --rm \
  -v /absolute/path/to/repo:/src \
  -w /src \
  -e PRE_COMMIT_HOME=/tmp/pre-commit-cache \
  <superset-image> \
  /bin/sh -lc '/app/.venv/bin/pre-commit run check-yaml --files docker-compose.yml'
```

Important details:
- mount the **entire repo**, including `.git`
- set `PRE_COMMIT_HOME` to a writable temp path
- use the repo's YAML hook (`check-yaml`) for compose changes

## Repo-specific pre-commit detail
In this repo:
- `check-yaml` covers `docker-compose.yml`
- `prettier-frontend` is only for files under `superset-frontend/`
- there is no generic `prettier` hook for compose YAML
