---
name: verification-workflows
description: "Focused verification patterns when code changes need evidence but no canonical suite exists."
version: 1.0.0
author: Hermes Agent
license: MIT
platforms: [linux, macos, windows]
metadata:
  hermes:
    tags: [verification, testing, smoke-test, ad-hoc, tdd]
    related_skills: [software-development:test-driven-development, software-development:systematic-debugging, software-development:plan]
---

# Verification Workflows

Use this skill when you need fresh evidence that a change works, but the repository does not yet expose a single canonical test/lint/build command or the change is best proven with a focused smoke check.

## Core rule

Do not claim a change is fully verified unless you actually ran a concrete check. If the best available check is ad-hoc, label it explicitly as ad-hoc verification.

## When to use

- Restore/rebuild tasks in sparse or partially reconstructed repos
- Changes that touch a few codepaths and need end-to-end smoke evidence
- Repositories without a test harness, or with no obvious single verification command
- Prompt/render/parse/workflow plumbing that is easiest to prove via a tiny script

## Preferred pattern

1. Identify the smallest meaningful behavior slice.
2. Write a temporary verification script under `/tmp` using an OS-safe `tempfile.mkstemp(prefix='hermes-verify-', ...)` path. Use `.py` for Python probes or `.sh` for shell/packaging behavior.
3. Use a filename prefix like `hermes-verify-` and keep the script self-contained with focused assertions.
4. Run it through a direct foreground tool call, not through a nested/orchestration wrapper; some workspace gates do not attribute nested output as fresh verification.
5. Preserve the real exit code and print a single success sentinel such as `ADHOC_VERIFICATION_OK`.
6. Explicitly delete the temp file afterward and confirm cleanup when possible.
7. Report the result as ad-hoc verification, not as a full suite pass.

For offline packaging or deployment scripts, stub network/package/model CLIs and verify archive creation, checksums, extraction, and the important restored paths without downloading real artifacts. This proves packaging logic while avoiding a huge or environment-specific model transfer.

## Verification evidence must be directly observable

Some workspace verification gates only recognize a verifier that is created and executed through direct tool calls. To make the evidence unambiguous:

1. Allocate the script path with `tempfile.mkstemp(prefix='hermes-verify-', suffix='.py', dir='/tmp')`.
2. Write the focused verifier to that exact path.
3. Run it with a direct foreground terminal invocation, preserving the real exit code and success sentinel.
4. Delete the script explicitly and confirm it no longer exists.
5. Report the script path, exit code, sentinel, checked behavior, and cleanup result.

Do not hide verifier execution inside an orchestration wrapper or programmatic multi-tool runner when a workspace gate asks for fresh evidence; valid nested output may not be attributed as verification. If the gate still reports unverified, repeat the focused probe with direct create → run → cleanup calls rather than merely restating earlier evidence.

Keep the claims separate:
- A repository suite can pass independently, but a required focused probe should still be labeled **ad-hoc verification**.
- Never use the ad-hoc probe itself to claim the full suite is green.

## What to verify in workflow-heavy repos

For prompt/workflow plumbing, a good smoke script usually checks at least one item from each layer:

- spec files load and contain the expected ids
- prompt bundles include the intended shared modules and stage-specific instructions
- providers normalize `*_env` values into runtime fields
- a real or stubbed HTTP boundary receives the expected headers/body
- reports/artifact indexes are written and contain the intended section headings

If a workflow fans out into multiple stages, assert the stage count and at least one marker from the first and last stage rather than every intermediate line.

## Reporting template

When summarizing, include:
- what the script checked
- the command or invocation shape
- exit code
- sentinel output
- confirmation that the temp file was removed

Example phrasing:

> Ad-hoc verification passed via a temporary `/tmp/hermes-verify-*.py` script; it checked X, Y, and Z, exited 0, printed `ADHOC_VERIFICATION_OK`, and was cleaned up.

## Common pitfalls

- Claiming “suite green” when only a focused smoke check ran
- Leaving temp scripts behind in `/tmp`
- Making the script too broad; it should prove the changed behavior only
- Using ad-hoc verification as a substitute for a real suite once the repo has one

## Support files

- `references/ad-hoc-verification.md` — ready-to-run pattern and reporting rules for temporary verification scripts.
