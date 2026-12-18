# APISIX / VPN / Inspector case notes

Session-derived reference for validating MCP services behind enterprise networking.

## Observed patterns

### Local Superset MCP (healthy baseline)
- `GET http://localhost:5008/mcp` -> `405 Method Not Allowed`
- `POST http://localhost:5008/mcp` with proper Accept header can return a valid `tools/list` result stream
- Inspector UI connects and shows:
  - service name `Superset MCP Server`
  - version `3.4.2`
  - resources list
  - prompts list
  - four top-level tools: `get_instance_info`, `health_check`, `search_tools`, `call_tool`

### Remote internal address through proxy
- `curl http://IP/mcp` through corporate proxy reached `APISIX/3.16.0`
- response: `421 Misdirected Request`
- interpretation: request reached the gateway, but route selection likely depends on Host/domain/path/protocol

### Remote internal address direct path
- forcing `curl --noproxy '*' http://IP:PORT/...` timed out
- `nc -vz` to the target port timed out
- interpretation: direct reachability absent even if a proxy path exists

### HTTPS through proxy
- CONNECT tunnel to `IP:443` succeeded
- TLS failed with `OpenSSL SSL_connect: SSL_ERROR_SYSCALL`
- interpretation: the HTTPS edge is reachable, but TLS/SNI is wrong or unsupported for direct IP access

### Tunnel-mode VPN nuance
- VPN metadata exposed only specific TCP targets (for example `IP:80`)
- `ping` still failed with 100% packet loss
- interpretation: app-tunnel VPNs may expose selected TCP/UDP flows while blocking ICMP entirely

## Durable diagnostic lessons
- `421 Misdirected Request` is a routing clue, not generic downtime
- HTTPS CONNECT success + TLS handshake failure often means "use the right domain/SNI" rather than "port 443 is closed"
- If the owner says they "did HTTP forwarding", ask for the exact external URL they themselves use; IP + path may still be insufficient behind APISIX/nginx/ingress
- When testing private MCP endpoints, report proxy-path and direct-path results separately

## Suggested owner questions
Ask for:
1. exact client-facing URL
2. required protocol (`http` / `https`)
3. required domain / Host header
4. exact path
5. a known-good `curl` example they ran successfully
