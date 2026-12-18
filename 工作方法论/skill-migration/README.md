# 在 WSL 恢复技能：常用包与用户全量包

| 你想在新电脑上恢复什么 | 使用哪个包 | 包内范围 |
| --- | --- | --- |
| 平时跨 Codex、Agents、Langflow、Hermes 使用的技能 | [常用包](./common-skills.tar.gz) | **39 个入口**：Codex 用户 18、Agents 共享 6、Langflow 项目 6、Hermes 9 |
| 本次盘点的全部 Codex 用户技能和 Agents 共享技能 | [用户全量包](./full-skills.tar.gz) | **54 个不同技能名，55 个入口**：`~/.codex/skills` 下 45 个，`~/.agents/skills` 下 10 个，两个目录各有一份 `archify` |

两个包共有 24 个相同路径的入口。全量包另有 31 个用户或共享入口；常用包另有 15 个 Langflow 或 Hermes 入口。想同时恢复两个用户目录和常用的 Langflow、Hermes 技能，可以依次恢复两包。全量范围排除了 Codex 的 `.system`、插件缓存、项目目录和 Hermes。

按宿主查看每项技能的本机名、上游原名、GitHub 来源、版本和两包收录情况。[Codex 用户与 Agents 共享技能明细](./SKILLS.md) · [Hermes 全部技能、原生次数与本地文件](./HERMES-SKILLS.md)

## 新电脑一键恢复

在新电脑的 **WSL 终端**准备好 Git 和 Python 3.12（或支持 `tarfile.data_filter` 的 Python 3）。首次使用时按目标**选一段**执行。

**恢复全量包（54 个不同技能名）**

```bash
git clone --depth 1 https://github.com/huangpan2507/codex.git ~/codex-backup &&
  cd ~/codex-backup/工作方法论/skill-migration &&
  python3 wsl_skills.py restore --full
```

在两个空的用户技能目录上，预期结果为“已恢复 55，相同 0，冲突 0，待恢复 0”。

**恢复常用包（39 个入口）**

```bash
git clone --depth 1 https://github.com/huangpan2507/codex.git ~/codex-backup &&
  cd ~/codex-backup/工作方法论/skill-migration &&
  python3 wsl_skills.py restore
```

如果已经克隆过，在仓库里更新，然后按需执行对应的一条恢复命令：

```bash
cd ~/codex-backup/工作方法论/skill-migration && git pull --ff-only
```

```bash
python3 wsl_skills.py restore --full  # 用户全量包
python3 wsl_skills.py restore         # 常用包
```

首次单独恢复常用包时，如果机器上还没有 Langflow 项目，预期是 **33 个已恢复、6 个待恢复**。已有 Langflow 源码时，可用以下命令一次恢复全部 39 个入口，也可以稍后重跑。请把路径换成实际的项目根目录。

```bash
cd ~/codex-backup/工作方法论/skill-migration
python3 wsl_skills.py restore --langflow "$HOME/github_repo/langflow"
```

脚本会先校验备份内容。重复执行时，内容相同的目录计入“相同”；遇到同名但内容不同的目录，会保留现有文件、打印冲突路径并继续处理其他技能。若要采用包内版本，先将该冲突目录移到技能目录之外留存，再重跑。恢复后，在新的 WSL Codex 会话输入 `$karpathy-coding` 即可验证识别情况。

### 改名和版本怎样保留

[恢复脚本](./wsl_skills.py)按快照复制目录名、`SKILL.md` 和配套文件。上游的 `andrej-karpathy-skill` 在新电脑上继续叫 `karpathy-coding`，正文中的本地修改也一并保留。[上游仓库](https://github.com/duolahypercho/andrej-karpathy-skills)

包内 `manifest.json` 为每个入口记录内容摘要 `sha256`。其中的 `report_ref` 表示盘点时核实的来源引用，之后重新备份时，实际文件版本以新摘要为准。两包均保留了 `ppt-master` 的 `v6.11.0` 引用；全量包还记录了安装锁中的 `code-review` 提交 `abeeaf9` 和 `implement-spec` 提交 `d97aa07`。没有可核实提交的技能按本地文件原样恢复。

全量快照中文件自报的版本包括：两份 `archify` 的 `package.json` 均为 `2.14.0`，`humanizer` 为 `2.8.2`，`design-system`、`spike` 和 `ui-styling` 均为 `1.0.0`，`bmod-core-tools` 的模块版本为 `6.13.0-next`。在本目录运行以下命令可查看各入口的路径、摘要和已记录的上游引用：

```bash
tar -xOzf full-skills.tar.gz manifest.json
```

## 只恢复 fix-retrospective

在已克隆的仓库中运行：

```bash
cd ~/codex-backup/工作方法论/skill-migration
python3 wsl_skills.py restore --only codex/fix-retrospective
```

要从全量包取这一项，可运行 `python3 wsl_skills.py restore full-skills.tar.gz --only codex/fix-retrospective`。

技能会恢复为独立目录，旧电脑上的 `yingxiang` 项目链接无需重建。打开 `~/.codex/skills/fix-retrospective/SKILL.md` 即可查看；如果设置了 `CODEX_HOME`，目录位于 `$CODEX_HOME/skills` 下。

## 以后更新 GitHub 上的备份

### 更新用户全量包

在装有这 54 个技能的源电脑上运行。命令按本次盘点的固定清单重新备份 55 个入口。更新只提交全量包，常用包继续保留原快照。

```bash
cd ~/codex-backup/工作方法论/skill-migration &&
  git pull --ff-only &&
  new_archive="full-skills-$(date +%Y%m%d-%H%M%S).tar.gz" &&
  python3 wsl_skills.py backup "$new_archive" --full &&
  mv -- "$new_archive" full-skills.tar.gz &&
  git add -- full-skills.tar.gz &&
  git commit --only -m "更新 WSL 用户技能全量备份" -- full-skills.tar.gz &&
  git push origin main
```

### 更新常用包

在**已有完整技能的源电脑**上操作，使用该仓库的 `main` 分支和具有推送权限的 GitHub 账号。下面沿用 `~/codex-backup` 作为仓库目录。把 `langflow_dir` 改成源电脑上含有 `.agents/skills` 的 Langflow 源码根目录。

```bash
cd ~/codex-backup/工作方法论/skill-migration
langflow_dir="$HOME/github_repo/langflow"
new_archive="common-skills-$(date +%Y%m%d-%H%M%S).tar.gz"

git pull --ff-only &&
  python3 wsl_skills.py backup "$new_archive" --langflow "$langflow_dir" &&
  mv -- "$new_archive" common-skills.tar.gz
```

脚本要求使用新文件名。以上命令会在新包生成成功后替换默认包。这个仓库是公开的，提交前请确认新增的本地技能内容也适合公开。然后从同一目录提交并推送备份包：

```bash
git add -- common-skills.tar.gz &&
  git commit --only -m "更新 WSL 常用技能备份" -- common-skills.tar.gz &&
  git push origin main
```

推送成功后，其他电脑执行上面的“从已有仓库更新并恢复”命令即可获取新版。

如果只想另存 `fix-retrospective`，可以生成单项包。请保留它自己的文件名，以便 `common-skills.tar.gz` 继续用于完整恢复：

```bash
fix_archive="fix-retrospective-$(date +%Y%m%d-%H%M%S).tar.gz"
python3 wsl_skills.py backup "$fix_archive" --only codex/fix-retrospective
```

在目标电脑上，使用实际文件名运行 `python3 wsl_skills.py restore 单项包文件名.tar.gz`。
