# Superset MCP via Inspector UI

Use this when validating Apache Superset's MCP server through the Inspector web UI.

## Known-good launch
```bash
npx -y @modelcontextprotocol/inspector --transport http --server-url http://localhost:5008/mcp
```

Expected startup output includes:
- proxy port (commonly `localhost:6277`)
- UI URL with `MCP_PROXY_AUTH_TOKEN=...`
- connection log lines such as:
  - `New StreamableHttp connection request`
  - `Created StreamableHttp client transport`
  - `Received POST message`

## Expected UI flow
1. Open the printed UI URL.
2. Confirm the left pane shows:
   - Transport Type: `Streamable HTTP`
   - URL: `http://localhost:5008/mcp`
   - Connection Type: `Via Proxy`
3. Click `Connect` and verify the status flips to `Connected`.
4. Confirm server metadata appears, e.g.:
   - `Superset MCP Server`
   - version string (session example: `3.4.2`)
5. Explicitly click:
   - `List Resources`
   - `List Prompts`
   - `List Tools`

## Expected History entries
A healthy session typically shows, in some order:
- `initialize`
- `logging/setLevel`
- `resources/list`
- `prompts/list`
- `tools/list`

These history entries are useful evidence when the main panel is visually sparse.

## Expected surface for Superset MCP
### Resources
Session example returned resources such as:
- `get_chart_configs_resource`
- `get_instance_metadata_resource`
- `get_chart_schema_resource`
- `get_dataset_schema_resource`
- `get_dashboard_schema_resource`
- `get_all_schemas_resource`

### Prompts
Session example returned prompts such as:
- `create_chart_guided`
- `quickstart`

### Tools
Top-level tools may show only:
- `get_instance_info`
- `health_check`
- `search_tools`
- `call_tool`

This is normal for Superset MCP when discovery compression is active. Use:
- `search_tools` to enumerate the broader business-tool catalog
- `call_tool` to invoke the selected tool

## Important interpretation rule
If the UI connects and Resources/Prompts/Tools list successfully, the MCP transport is working even if the UI does not immediately expose an obvious run form for a selected tool. In that case, verify execution via Inspector CLI before concluding the service is broken.
