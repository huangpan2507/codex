# Superset Docker + MCP notes

## Source-repo compose choice
For Apache Superset source development, prefer `docker-compose.yml` over `docker-compose-image-tag.yml`.

Reason:
- image-tag mode can combine a prebuilt `apache/superset:latest-dev` package set with editable installs from the checked-out repo.
- This can surface dependency skew, notably between packaged `apache-superset` and local `apache-superset-core`.
- One observed failure mode was conflicting `sqlglot` bounds.

## Frontend asset timing symptom
Observed symptom:
- Login page appears stuck/spinning.
- Browser console shows 404s for:
  - `/static/service-worker.js`
  - `/static/assets/images/pwa/icon-192.png`

Interpretation:
- This can happen before `superset-node` finishes webpack compilation and before nginx starts proxying the dev assets.
- Check nginx logs for:
  - `Waiting for webpack dev server at http://host.docker.internal:9000/static/assets/manifest.json...`
  - `Webpack dev server is ready; starting nginx.`

Once frontend assets are ready, the same URLs can return 200 without code changes.

## MCP environment split
Host Python and container Python should be diagnosed separately.

Observed host failure shape:
- host Python had `superset` importable from cwd
- but lacked `flask_appbuilder`
- and lacked `fastmcp`

Meaning:
- Host-side failure is not proof that the Docker dev environment lacks MCP dependencies.

## MCP compose service pattern
A durable local-dev pattern is a dedicated compose service:
- command: `/app/docker/docker-bootstrap.sh mcp`
- port mapping: `5008:5008`
- same build/env/volumes anchors as the main `superset` service

## MCP probe interpretation
Useful probe outcomes:
- `GET /mcp` → `405 Method Not Allowed`
- `POST /mcp` with invalid `{}` → `400` JSON-RPC validation error

These responses mean:
- the service is listening
- the endpoint is real
- the server is parsing MCP/JSON-RPC traffic

A bare 200 on GET is not required for success.

## Verification lesson
For pure compose wiring changes, the most relevant verification is:
1. compose config parses
2. changed service starts
3. logs show startup signal
4. host can reach the expected port/protocol

This is stronger evidence than unrelated repo-wide tests for this class of change.
