# Third-Party Skill Compatibility Heuristics

Condensed notes from a Hermes ACP / VS Code Remote-WSL skill-library audit.

## Durable heuristics

### 1. ACP compatibility is mostly about Hermes runtime placement
If ACP runs Hermes inside the WSL extension host, skills need to exist in the WSL Hermes profile to be naturally available. A Windows-mounted directory such as `/mnt/c/...` is a source to review, not an installed library by itself.

### 2. Duplicate names are an immediate curation check
If a candidate skill has the same name as an installed Hermes skill, do not import it blindly. Choose one of:
- keep the existing skill
- replace intentionally after review
- rename the candidate before import

Concrete examples from the audit:
- `humanizer` overlapped an installed `humanizer`
- `spike` overlapped an installed `spike`

### 3. Another-agent ecosystem references are strong incompatibility signals
These usually mean the skill should be rejected or heavily adapted first.

Examples:
- `.claude/settings.json` or `~/.claude/hooks/...` → Claude-specific operational skill, not Hermes-native
- `Codex`-specific positioning without Hermes adaptation
- `Superpowers` meta-workflow instructions that try to control all conversations
- repo bootstrap commands such as `/setup-...` that assume foreign slash commands or file layouts

### 4. Repo-specific workflow skills should not be imported as general ACP skills
If a skill depends on files like:
- `docs/agents/...`
- issue-tracker conventions unique to one repo
- local label/state-machine mappings
then classify it as repo-specific unless the user explicitly wants that repo's workflow ported into Hermes.

### 5. Hard-coded personal paths require adaptation
Skills that embed vaults or filesystem locations should be changed before import.

Concrete example:
- an Obsidian skill hard-coded `/mnt/d/Obsidian Vault/AI Research/`, which is not safe as a general Hermes skill

### 6. Semantic overlap matters even without exact name collisions
Potentially confusing overlaps found during the audit:
- external `tdd` vs installed `test-driven-development`
- external `write-a-skill` vs installed `hermes-agent-skill-authoring`
- external review/triage issue-workflow skills vs installed GitHub review/workflow skills

Recommendation: favor the broader Hermes-native umbrella unless the external skill adds clearly superior process detail.

### 7. Tool examples may need WSL normalization
In WSL environments where `python3` exists but `python` does not, script examples that say `python ...` should be normalized during adaptation. Capture the fix, not the failure.

## Example decision buckets from the audit

### Recommended install
General, Hermes-compatible, low-overlap skills such as:
- API design
- architecture patterns
- pre-build/risk-check skills
- PostgreSQL table design
- MCP server building

### Install after adaptation
Useful but needs cleanup first:
- duplicate-name skills
- path-bound Obsidian skills
- frontend/UI skills with command normalization needs

### Do not install
Reject as-is when the skill is:
- a Claude Code hook/config skill
- a Superpowers meta-skill
- a repo-specific review/triage workflow tied to foreign slash commands or repo files

## Reporting pattern

A good report for users should include:
1. recommended install
2. install after adaptation
3. do not install
4. conflicts with existing skills
5. first small batch to import
