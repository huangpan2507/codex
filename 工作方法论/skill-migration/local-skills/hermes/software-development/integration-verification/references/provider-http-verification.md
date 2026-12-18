# Provider HTTP verification probe

A compact recipe for verifying provider-boundary changes with a local stub server.

## What to check

### Anthropic-native calls

- `POST /v1/messages`
- `x-api-key` header contains the raw token
- `anthropic-version` header is present
- body contains `model`, `system`, `messages`
- when thinking is enabled, body includes a `thinking` block or equivalent budget field

### OpenAI-compatible calls

- `POST /chat/completions`
- `Authorization: Bearer ...`
- `messages` array exists
- sampling params are present and forwarded

## Minimal stub pattern

1. Start a `ThreadingHTTPServer` on `127.0.0.1:0`.
2. Capture the incoming request body and headers.
3. Reply with a small JSON payload that matches the extractor expected by the code under test.
4. Assert on the captured wire shape.
5. Shut down the server and close the socket in `finally:`.

## Good assertions from this session

- Provider env values were normalized from `*_env` keys into the runtime provider dict.
- `model_name_env`, `api_key_env`, `endpoint_url_env`, and `thinking_budget_tokens_env` can all be resolved from the environment.
- The request body should be checked as a string and as JSON when useful.
- `run_prompt_lab()` can be exercised through the real provider path while still using a tiny local server as the upstream.

## Reporting template

> Ad-hoc verification passed via a temporary `/tmp/hermes-verify-*.py` script. It checked the provider HTTP contract, exited 0, printed `ADHOC_VERIFICATION_OK`, and the temp file was removed.
