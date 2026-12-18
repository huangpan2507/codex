---
name: mcp-private-network-validation
description: Validate MCP services behind VPNs, proxies, tunnels, gateways, and internal load balancers; distinguish direct reachability, proxy reachability, and Host/SNI routing issues.
version: 1.0.0
author: Hermes Agent
license: MIT
---

# MCP Private-Network Validation

Use this skill when an MCP endpoint lives behind a corporate VPN, HTTP proxy, APISIX/nginx gateway, internal load balancer, or app-tunnel product and plain Inspector tests are ambiguous.

## When to use
- MCP URL is an internal IP (`10.x`, `172.16-31.x`, `192.168.x`) or internal domain
- The user mentions VPN, zero-trust access, tunnel mode, office network, or proxy settings
- `curl` and Inspector disagree depending on whether proxy env vars are set
- HTTP returns gateway errors like `421 Misdirected Request`
- HTTPS reaches CONNECT but TLS fails before any HTTP response
- `ping` fails and the user assumes the service is down

## Core model: separate the paths
Always distinguish these transport paths:

1. **Proxy path** — requests follow `http_proxy` / `https_proxy`
2. **Direct path** — requests bypass proxy env vars entirely
3. **Gateway-routed path** — requests hit a reverse proxy that may require the correct Host/SNI/path
4. **Application-tunnel path** — VPN grants only specific TCP/UDP targets, not general network reachability

Do not collapse these into a single verdict like "service is unreachable" until you test them separately.

## Probe sequence

### 1. Test the URL through the current environment
```bash
curl -v --max-time 10 http://HOST_OR_IP/mcp
```

### 2. Force direct access with no proxy
Linux/macOS/WSL:
```bash
env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u all_proxy \
  curl --noproxy '*' -v --max-time 10 http://HOST_OR_IP/mcp
```

### 3. Check bare port reachability
```bash
nc -vz -w 5 HOST_OR_IP 80
nc -vz -w 5 HOST_OR_IP 443
nc -vz -w 5 HOST_OR_IP 5008
```

### 4. Only then try Inspector CLI
```bash
npx -y @modelcontextprotocol/inspector --cli http://HOST_OR_IP/mcp --method tools/list
```

### 5. If transport looks plausible, try Inspector UI
```bash
npx -y @modelcontextprotocol/inspector --transport http --server-url http://HOST_OR_IP/mcp
```

## How to interpret common outcomes

### `421 Misdirected Request` from APISIX or another gateway
This is a strong signal that you **reached the gateway** but did **not** match the expected route.

Most likely causes:
- wrong `Host` header
- gateway expects a **domain**, not raw IP
- wrong path (`/mcp` vs `/api/mcp` etc.)
- wrong protocol (HTTP vs HTTPS)

This is **not** the same as a generic network outage.

### HTTPS proxy CONNECT succeeds, then `SSL_ERROR_SYSCALL`
If you see:
- proxy tunnel to `:443` established
- TLS handshake fails before any HTTP response

suspect:
- incorrect SNI because you used an IP instead of a domain
- upstream only serves TLS for a specific hostname
- gateway closes the connection on unexpected SNI/Host

In these cases, ask for the exact external URL the owner uses successfully.

### Direct path times out but proxy path reaches a gateway
This means:
- your machine cannot directly reach the target IP/port
- but the corporate proxy / VPN path can reach some internal edge

Do not keep retrying direct Inspector access; the next question is route correctness, not raw reachability.

### `ping` fails
Do **not** conclude the service is down from ICMP failure alone.

Many enterprise VPN / tunnel products:
- expose only selected TCP/UDP applications
- block ICMP entirely
- allow HTTP to a target while `ping` still shows 100% packet loss

Treat `ping` as weak evidence in app-tunnel environments.

## Questions to ask the service owner
When the gateway is reachable but the MCP endpoint still fails, ask for all four of these explicitly:

1. the exact **client-facing URL**
2. required **protocol** (`http` or `https`)
3. required **domain name / Host header**
4. exact **path**

If they answer only with an IP and say "I did HTTP forwarding", that is incomplete whenever a gateway routes by Host/SNI.

## If the owner gives only an IP
Explain this distinction:
- `http://10.159.5.18/mcp` means HTTP default port 80 with `Host: 10.159.5.18`
- `https://10.159.5.18/mcp` means TLS to 443 with SNI/Host tied to the IP

A reverse proxy may require a domain such as `mcp.internal.example` even if it ultimately forwards to `10.159.5.18:5008` behind the scenes.

## Validation commands once a domain is supplied
### Plain HTTP with explicit Host header against an IP
```bash
curl -v --max-time 10 \
  -H 'Host: MCP_DOMAIN' \
  http://TARGET_IP/mcp
```

### HTTPS with correct SNI routed to an IP
```bash
curl -vk --max-time 10 \
  --resolve MCP_DOMAIN:443:TARGET_IP \
  https://MCP_DOMAIN/mcp
```

The `--resolve` form is preferred for HTTPS because it fixes both DNS resolution and TLS SNI.

## Inspector guidance for successful private-network tests
Once the URL is correct and reachable:
- use Inspector CLI `tools/list` first
- then open Inspector UI
- click `List Resources`, `List Prompts`, and `List Tools` explicitly
- for Superset MCP specifically, expect only four top-level tools in `tools/list` and use `search_tools` / `call_tool` for the deeper catalog

## Pitfalls
- Do not treat proxy-path success as proof that direct path works
- Do not treat direct timeout as proof that the gateway URL is wrong
- Do not assume ping failure means HTTP failure
- Do not assume IP-based HTTPS works when the gateway is configured for domain-based SNI routing
- Do not keep asking only for port numbers when the real missing input is the public URL/host rule

## Support files
- `references/apisix-vpn-inspector-case.md` — session-derived notes on APISIX 421, HTTPS CONNECT+TLS failure, and enterprise tunnel interpretation
