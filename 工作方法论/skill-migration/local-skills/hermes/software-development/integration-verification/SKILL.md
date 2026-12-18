---
name: integration-verification
description: Verify integration-boundary changes with focused probes, local HTTP stubs, and explicit ad-hoc evidence when a canonical suite is unavailable.
version: 1.0.0
author: Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [verification, integration, http, adapters, providers, testing]
---

# Integration Boundary Verification

Use this skill when the change crosses a boundary: provider adapters, protocol translation, env-driven config, request/response parsing, prompt-runtime wiring, or any code path where a small probe is more trustworthy than a broad suite.

> Goal: prove the boundary contract with the smallest possible executable check.

## When to Use

- Provider configuration or env var mapping changes
- HTTP request construction or header selection
- Response shape parsing / extraction changes
- Prompt bundle assembly that feeds a live API call
- Integration fixes where you need to inspect the exact request that would be sent

## Core Principles

- Prefer one focused probe over a vague end-to-end run.
- Verify the actual wire contract, not just internal function return values.
- If the canonical suite is unavailable, say so and label the result as **ad-hoc verification**.
- Clean up every temporary artifact you create.

## Recommended Workflow

1. Identify the boundary contract.
   - URL/path
   - auth header
   - version/header metadata
   - request body shape
   - response extraction path

2. Write a temporary verifier under `/tmp`.
   - Use `tempfile.mkstemp(prefix='hermes-verify-', suffix='.py')`.
   - Keep the script deterministic and self-cleaning.

3. Stub the upstream with a tiny local server when possible.
   - `ThreadingHTTPServer` is usually enough.
   - Record the incoming request before responding.

4. Run the real code path.
   - Feed it env-driven config if that is part of the contract.
   - Avoid mocking the code under test when the goal is to inspect the wire shape.

5. Assert the exact boundary contract.
   - Path, headers, payload fields, and response parsing.

6. Clean up.
   - Stop the server.
   - Close the socket.
   - Delete the temp script.
   - Remove any temp directories.

7. Report clearly.
   - Say **ad-hoc verification passed** if that is what happened.
   - Do not claim suite green unless you actually ran the suite.

## Provider HTTP Probe Pattern

For Anthropic-style provider calls, the useful assertions are usually:

- `POST /v1/messages`
- `x-api-key` present and carries the raw token
- `anthropic-version` present and matches the configured API version
- body contains `model`, `system`, `messages`
- optional `thinking` block when enabled

For OpenAI-compatible calls, verify:

- `POST /chat/completions`
- `Authorization: Bearer ...`
- `messages` array and sampling params

## Env-Driven Provider Normalization

When a provider record uses `*_env` fields, verify the adapter resolves them before invocation:

- `endpoint_url_env` → `endpoint_url`
- `api_key_env` → `api_key`
- `model_name_env` → `model_name`
- `thinking_budget_tokens_env` → integer budget field

This is the cleanest way to keep local provider files non-secret while still exercising the live path.

## Ad-hoc Evidence Template

When reporting, keep it short and explicit:

- temporary script path
- exit code
- `ADHOC_VERIFICATION_OK`
- what boundary was checked
- whether cleanup was performed

## Deployment-Preparation Verification

For offline/deployment work, distinguish three states in the final report:

1. **Repository preparation complete**: scripts/config/docs exist and local syntax or static checks pass.
2. **Simulated/ad-hoc verification complete**: a deterministic probe exercised the changed packaging/configuration behavior with stubs.
3. **Real deployment complete**: the actual provider binary/model was downloaded, transferred, installed on the target, and the application ran successfully.

Never collapse (1) or (2) into (3). If a required binary, model, credential, or target host is unavailable, name that concrete blocker and provide the exact command the user must run in the real environment.

When a verifier is required by the workspace gate, create it with direct tool calls, run it in the foreground, print `ADHOC_VERIFICATION_OK`, and make the verifier self-delete in `finally` when external cleanup may be blocked. Confirm cleanup explicitly if possible.

## Common Pitfalls

- **Forgetting cleanup**: temp scripts and temp dirs linger and confuse later runs.
- **Testing the mock instead of the boundary**: the point is to see the real request shape.
- **Claiming suite green**: ad-hoc probes are evidence, not a substitute for the full suite.
- **Claiming real deployment from a generated script**: a bundle builder is not proof that Ollama/model transfer or target startup succeeded.
- **Leaving provider identity ambiguous**: record the exact model tag and endpoint used; aliases or guessed tags can make a transferred model unavailable.
- **Overfitting to one provider**: keep the probe focused on the protocol class, not a single API key or host.

## Companion Reference

See `references/provider-http-verification.md` for a compact probe recipe and a checklist for Anthropic-native requests.
