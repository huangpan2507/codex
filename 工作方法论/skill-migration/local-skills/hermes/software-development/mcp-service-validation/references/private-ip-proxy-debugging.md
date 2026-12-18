# Private-IP MCP debugging via Inspector

Use this note when an MCP endpoint is on an internal/private IP (for example `10.x.x.x`) and Inspector cannot connect.

## Diagnostic pattern

1. Test the endpoint with the shell's default proxy environment.
2. Test again with proxy variables removed and `curl --noproxy '*'`.
3. Compare the failure mode before blaming Inspector.

## Example outcomes

### Proxy-mediated failure
```text
HTTP/1.1 502 Bad Gateway
```
This usually means the configured HTTP proxy cannot route to the private IP.

### Direct-connect failure
```text
Trying 10.159.5.18:5008...
Connection timed out
```
This means the current host/network cannot directly reach the target either.

## Inspector-specific symptom
When the backend target is unreachable, Inspector UI may simply remain:
- `Disconnected`
- with no useful notification
- and no history entries like `initialize` / `tools/list`

Treat that as evidence to re-check the network path, proxy config, VPN, or firewall scope.

## Useful commands
```bash
curl -sv --max-time 15 http://10.159.5.18:5008/mcp

env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u all_proxy \
  curl --noproxy '*' -sv --max-time 10 http://10.159.5.18:5008/mcp

env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u all_proxy \
  npx -y @modelcontextprotocol/inspector --cli http://10.159.5.18:5008/mcp --method tools/list
```
