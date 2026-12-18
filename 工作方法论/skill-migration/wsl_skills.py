#!/usr/bin/env python3
"""备份和恢复 WSL 常用技能或盘点中的全部用户技能。只依赖 Python 标准库。"""
import argparse
import fcntl
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import stat
import sys
import tarfile
import tempfile

SKILLS = {
    "codex": """using-superpowers diagnose karpathy-coding grill-with-docs grilling
        domain-modeling Enterprise-Ontology-Modeling-Methods api-design-principles
        architecture-patterns archify improve-codebase-architecture tdd
        fix-retrospective to-spec answer-me-with-html obsidian-markdown mcp-builder review""".split(),
    "agents": "sharpen in-your-own-words reframe researchkit ppt-master feature-spike".split(),
    "langflow": """frontend-i18n e2e-testing frontend-query-mutation backend-code-review
        frontend-code-review component-refactoring""".split(),
    "hermes": """software-development/verification-workflows software-development/domain-modeling
        software-development/integration-verification software-development/mcp-service-validation
        software-development/adr-authoring obsidian-markdown architecture-patterns
        software-development/plan software-development/systematic-debugging""".split(),
}
KEYS = [f"{group}/{name}" for group, names in SKILLS.items() for name in names]
FULL_SKILLS = {
    "codex": SKILLS["codex"] + """before-you-build bmad bmad-deep-recon bmod-core-tools
        canvas-design design-system find-skills git-guardrails-claude-code grill-me handoff
        humanizer hyperspec implement json-canvas obsidian-vault postgresql-table-design
        saga-orchestration setup-pre-commit spike temporal-python-testing to-issues to-tickets
        triage ui-styling ui-ux-pro-max workflow-orchestration-patterns write-a-skill""".split(),
    "agents": SKILLS["agents"] + ["archify", "code-review", "implement-spec", "wechat-article-extractor"],
}
FULL_KEYS = sorted(f"{group}/{name}" for group, names in FULL_SKILLS.items() for name in names)
SUPPORTED_KEYS = set(KEYS) | set(FULL_KEYS)
# These are references established in the report. The digest identifies the actual backup.
REPORT_REFS = {
    **{f"codex/{name}": "mattpocock/skills@49dd158d1076134a641b33efb035946536778336"
       for name in ("grill-with-docs", "grilling", "domain-modeling")},
    "agents/ppt-master": "hugohe3/ppt-master@v6.11.0",
    "agents/code-review": "mattpocock/skills@abeeaf95660ba9e8b7c753eb38f441ca707a8823",
    "agents/implement-spec": "vinvcn/mattpocock-skills-zh-CN@d97aa0788b120c9363ebddfd47b87618d9314c3e",
    "codex/Enterprise-Ontology-Modeling-Methods":
        "huangpan2507/Enterprise-Ontology-Modeling-Methods@6b438946f28febe865002ad689d5beb2a17fcb0c",
    **{f"langflow/{name}": "langflow-ai/langflow@21381e5b2964fb4c714dc91fcd5187d4cfc2a67f"
       for name in SKILLS["langflow"]},
    **{f"hermes/software-development/{name}":
       "NousResearch/hermes-agent@536ffedbf4704f220fc184cc3dc1ef0bd5f91fb7"
       for name in ("plan", "systematic-debugging")},
}


def locations(project):
    home = Path.home()
    if project:
        project = project.expanduser().resolve(strict=True)
        if not project.is_dir():
            raise ValueError(f"项目路径不是目录：{project}")
    else:
        for candidate in (Path.cwd(), Path.cwd() / "langflow", home / "github_repo/langflow"):
            if (candidate / "src/backend/base/langflow").is_dir():
                project = candidate
                break
    return {
        "codex": Path(os.environ.get("CODEX_HOME") or home / ".codex") / "skills",
        "agents": home / ".agents/skills",
        "hermes": Path(os.environ.get("HERMES_HOME") or home / ".hermes") / "skills",
        "langflow": project / ".agents/skills" if project else None,
    }


def destination(roots, key):
    group, name = key.split("/", 1)
    return roots[group] / name if roots[group] else None


def digest(folder):
    """Hash relative names, file bytes, empty directories and executable bits."""
    if not (folder / "SKILL.md").is_file():
        raise ValueError(f"缺少 SKILL.md：{folder}")
    result = hashlib.sha256()
    for path in sorted(folder.rglob("*")):
        mode = path.lstat().st_mode
        if stat.S_ISREG(mode):
            content = hashlib.sha256()
            with path.open("rb") as stream:
                for block in iter(lambda: stream.read(1024 * 1024), b""):
                    content.update(block)
            info = f"file:{mode & 0o111}:{content.hexdigest()}"
        elif stat.S_ISDIR(mode):
            info = "dir"
        else:
            raise ValueError(f"目录内含链接或特殊文件：{path}")
        result.update(os.fsencode(path.relative_to(folder)) + b"\0" + info.encode() + b"\0")
    return result.hexdigest()


def backup(archive, roots, keys):
    if archive.exists() or archive.is_symlink():
        raise FileExistsError(f"备份文件已存在，请指定新文件名：{archive}")
    if not roots["langflow"] and any(key.startswith("langflow/") for key in keys):
        raise ValueError("备份需要 Langflow 检出目录，请加 --langflow 路径")
    # A single flattened copy of each entry point preserves top-level linked skills.
    with tempfile.TemporaryDirectory() as work, tempfile.NamedTemporaryFile(
        dir=archive.parent, prefix=".skills-", suffix=".tmp"
    ) as output:
        stage = Path(work)
        entries = {}
        with tarfile.open(fileobj=output, mode="w:gz", compresslevel=5) as tar:
            for key in keys:
                source = destination(roots, key).resolve(strict=True)
                if source in archive.resolve().parents:
                    raise ValueError(f"备份包请放在技能目录以外：{source}")
                skill = stage / key
                shutil.copytree(source, skill, symlinks=True,
                                ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".git"))
                entries[key] = {"sha256": digest(skill)}
                if key in REPORT_REFS:
                    entries[key]["report_ref"] = REPORT_REFS[key]
                if key == "codex/karpathy-coding":
                    entries[key]["upstream_name"] = "andrej-karpathy-skill"
                tar.add(skill, arcname=key)
            manifest = json.dumps({"format": 1, "skills": entries}, indent=2).encode()
            member = tarfile.TarInfo("manifest.json")
            member.size = len(manifest)
            tar.addfile(member, io.BytesIO(manifest))
        output.flush()
        # Publish only complete archives and never replace a concurrent backup.
        os.link(output.name, archive)
    print(f"已备份 {len(entries)} 个技能入口：{archive}")


def regular_member(member, target):
    # Extract only ordinary files/directories into a private, empty staging directory.
    if not (member.isdir() or member.type in (tarfile.REGTYPE, tarfile.AREGTYPE)):
        raise ValueError(f"备份包包含非普通条目：{member.name}")
    if any(part in ("", ".", "..") for part in member.name.split("/")):
        raise ValueError(f"备份包包含无效路径：{member.name}")
    tarfile.data_filter(member, target)
    return member.replace(uid=None, gid=None, uname=None, gname=None,
                          mode=0o700 if member.isdir() else 0o600 | (member.mode & 0o155))


def restore(archive, roots, only=None, full=False):
    with tempfile.TemporaryDirectory() as work:
        stage = Path(work)
        with tarfile.open(archive, "r:gz") as tar:
            tar.extractall(stage, filter=regular_member)
        manifest = json.loads((stage / "manifest.json").read_text())
        entries = manifest["skills"]
        if manifest["format"] != 1 or not entries or set(entries) - SUPPORTED_KEYS:
            raise ValueError("备份清单格式或技能名无法识别")
        if full and set(entries) != set(FULL_KEYS):
            raise ValueError("全量包清单与盘点的用户技能入口不一致")
        if only and only not in entries:
            raise ValueError(f"备份包中没有选定技能：{only}")
        for key, entry in entries.items():
            if digest(stage / key) != entry["sha256"]:
                raise ValueError(f"内容校验失败：{key}")

        counts = {"已恢复": 0, "相同": 0, "冲突": 0, "待恢复": 0}
        for key in ([only] if only else entries):
            dest = destination(roots, key)
            if dest is None:
                counts["待恢复"] += 1
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            # Serialize parallel restores into the same parent; publish one complete skill at a time.
            fd = os.open(dest.parent, os.O_RDONLY | os.O_DIRECTORY)
            try:
                fcntl.flock(fd, fcntl.LOCK_EX)
                if os.path.lexists(dest):
                    try:
                        identical = digest(dest) == manifest["skills"][key]["sha256"]
                    except (ValueError, OSError):
                        identical = False
                    if not identical:
                        print(f"冲突，已保留原目录：{dest}", file=sys.stderr)
                    counts["相同" if identical else "冲突"] += 1
                    continue
                with tempfile.TemporaryDirectory(dir=dest.parent, prefix=".restore-") as tmp:
                    new = Path(tmp) / "skill"
                    shutil.copytree(stage / key, new)
                    new.rename(dest)
                counts["已恢复"] += 1
            finally:
                os.close(fd)
    print("，".join(f"{label} {number}" for label, number in counts.items()))
    if counts["待恢复"]:
        print("Langflow 技能留在包内。检出项目后，以 --langflow 项目路径 重跑 restore。")
    return 1 if counts["冲突"] else 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["backup", "restore"])
    parser.add_argument("archive", nargs="?", type=Path,
                        help="备份包路径，省略时按所选范围使用脚本旁的包")
    parser.add_argument("--langflow", type=Path, metavar="项目根目录",
                        help="Langflow 检出目录，省略时尝试识别当前仓库")
    scope = parser.add_mutually_exclusive_group()
    scope.add_argument("--full", action="store_true",
                       help="选择 54 个用户技能的全量包 full-skills.tar.gz")
    scope.add_argument("--only", choices=sorted(SUPPORTED_KEYS), metavar="宿主/技能",
                       help="只备份或恢复指定入口，例如 codex/fix-retrospective")
    args = parser.parse_args()
    if not hasattr(tarfile, "data_filter"):
        parser.exit(2, "请使用含 tarfile.data_filter 的 Python（例如 Python 3.12）。\n")
    try:
        roots = locations(args.langflow)
        default_name = "full-skills.tar.gz" if args.full else "common-skills.tar.gz"
        archive = (args.archive or Path(__file__).resolve().with_name(default_name)).expanduser().absolute()
        if args.action == "backup":
            keys = FULL_KEYS if args.full else KEYS
            backup(archive, roots, [args.only] if args.only else keys)
            return 0
        return restore(archive, roots, args.only, args.full)
    except (OSError, ValueError, KeyError, TypeError, EOFError, tarfile.TarError) as exc:
        parser.exit(1, f"失败：{exc}\n")


if __name__ == "__main__":
    sys.exit(main())
