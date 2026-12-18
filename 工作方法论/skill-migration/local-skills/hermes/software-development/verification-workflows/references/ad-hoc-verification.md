# Ad-hoc verification when no canonical test command exists

Use this pattern when a repo change needs real evidence, but there is no single trustworthy suite command to run.

## Recipe

1. Create a temporary file under `/tmp` with `tempfile.mkstemp(prefix='hermes-verify-', suffix='.py', dir='/tmp')`.
2. Close the file descriptor immediately.
3. Write a short Python script that imports the changed code and asserts the changed behavior.
4. Run the script with the project root added to `PYTHONPATH`.
5. Print a single sentinel like `ADHOC_VERIFICATION_OK` on success.
6. Prefer direct create → run → cleanup tool calls when a workspace verification gate is tracking fresh evidence. Do not bury execution inside an orchestration wrapper unless the gate explicitly supports nested evidence.
7. Delete the temporary file explicitly, confirm it is gone, and report the cleanup result.

If a valid probe ran but the workspace still says `unverified`, do not just repeat the summary. Re-run the same focused behavior with a directly invoked foreground command so the exit code and sentinel are observable at the top level.

## What to include

- template rendering checks
- parsing/validation checks
- one end-to-end workflow check
- small smoke checks that cover the touched behavior

## What not to do

- Do not present the result as a full suite pass.
- Do not leave the temp file behind.
- Do not inflate the script into a second test suite.

## Reporting

Explicitly state:
- path of the temporary script
- exit code
- sentinel output
- that cleanup succeeded

This gives grounded evidence without overstating coverage.
