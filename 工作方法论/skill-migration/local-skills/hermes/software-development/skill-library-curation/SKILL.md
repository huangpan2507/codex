---
name: skill-library-curation
description: Audit, import, and rationalize third-party or user-authored skill libraries for Hermes. Use when evaluating whether external skills should be installed, checking compatibility with Hermes/ACP, identifying duplicates or overlap, or deciding what to rename, skip, or adapt before import.
---

# Skill Library Curation

Evaluate skill libraries as a **curation task**, not a bulk-copy task. The goal is a small, coherent, class-level library that fits Hermes's execution model.

## When to Use

Use this skill when:
- A user points at a directory/repo of skills and asks what should be installed
- Comparing external skills against existing Hermes skills
- Assessing compatibility for Hermes CLI, ACP, VS Code, or Remote-WSL setups
- Deciding whether a skill should be installed as-is, renamed, adapted, or skipped

## Core Evaluation Axes

For each candidate skill, check:

1. **Hermes compatibility**
   - Does it assume Hermes concepts and tools, or another agent ecosystem?
   - Does it depend on slash commands, hooks, or tool names that Hermes does not own?

2. **Environment fit**
   - Is it usable from the actual runtime surface (e.g. ACP in WSL)?
   - Does it hard-code machine-specific paths, vaults, shells, or host-only assumptions?

3. **Library overlap**
   - Is there already a built-in or installed Hermes skill covering the same class of work?
   - Is the candidate meaningfully better, or just a parallel duplicate that will confuse routing?

4. **Abstraction level**
   - Prefer class-level skills over one-repo or one-workflow artifacts.
   - Repo-specific bootstrap instructions belong in references or should be rejected unless the user wants repo-local customization.

## Decision Buckets

Place each skill into one of these buckets:

### Recommend install
Use for skills that are:
- General enough to apply across projects
- Compatible with Hermes's tool model
- Not duplicative with existing built-ins
- Valuable in ACP/WSL without special adaptation

### Install after adaptation
Use for skills that are useful but need cleanup first, such as:
- Rename to avoid collision with an existing skill
- Replace hard-coded paths with parameters or generic wording
- Remove references to another agent's commands or hooks
- Convert ambiguous workflow text into Hermes-native steps

### Do not install
Reject skills that:
- Depend on another agent ecosystem (`Claude Code`, `Codex`, `Superpowers`, etc.) in a way that changes workflow
- Require repo-local bootstrap files or slash commands that will not exist generally
- Are near-duplicates of existing Hermes skills with no clear benefit
- Act as meta-instructions that override Hermes's own skill-selection behavior

## Red Flags

Treat these as strong reasons to reject or adapt:
- References to another agent's settings or hook files (for example `.claude/...`)
- Instructions to run repo-specific setup commands before normal use
- Hard-coded personal vault or filesystem paths
- Meta-skills that try to force a universal workflow across all conversations
- Heavy reliance on non-Hermes tool names, agent roles, or slash commands
- Same name as an existing installed skill

## Recommended Workflow

1. Inventory candidate skill names.
2. Compare names against installed Hermes skills and flag duplicates first.
3. Read each candidate's `SKILL.md` and classify it by the four evaluation axes above.
4. Separate general skills from repo-specific or ecosystem-specific ones.
5. Produce a recommendation table:
   - install
   - install after adaptation
   - do not install
6. When useful, suggest the first small batch to import instead of importing everything.

## Remote-WSL / ACP Notes

For ACP in VS Code Remote-WSL:
- Skills must ultimately live in the WSL Hermes profile (for example under `~/.hermes/skills`) to be naturally available to the ACP-hosted agent.
- A directory on `/mnt/c/...` is a source to curate from, not proof that ACP will auto-load it.
- Tool examples that assume `python` may need normalization to `python3` in WSL environments where only `python3` exists.

## Output Format

When reporting back, keep the result structured:
- **Recommended install**
- **Install after adaptation**
- **Do not install**
- **Conflicts / overlap with existing skills**
- **Suggested first import batch**

## References

- See `references/third-party-skill-compatibility.md` for concrete heuristics and examples from a real ACP/Remote-WSL curation pass.
