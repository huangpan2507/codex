# WSL 技能目录与迁移指南

查某个技能的用途、来源或常用副本，从对应宿主的明细进入。要在新电脑恢复技能，先按下表选择备份包。

## 查找技能

| 使用位置 | 明细里可以查什么 |
| --- | --- |
| [Codex 用户与 Agents 共享技能](./SKILLS.md) | 分两个目录列出 45 和 10 个入口，共 54 个不同技能名。可查看分类、使用场景、本机名与上游原名、仓库、版本、读取路径和两包收录情况。 |
| [Hermes 技能](./HERMES-SKILLS.md) | 按场景列出 106 个入口，其中 72 项在 Hermes 随附清单中。可查看安装子目录、上游或本地来源、版本、原生使用次数和两包收录情况。 |
| [Codex 本地快照](./local-skills/codex/) · [Hermes 本地快照](./local-skills/hermes/) | 直接浏览尚未核实公开上游的技能文件。Codex 收录 1 项，Hermes 收录 17 项。同名的 `fix-retrospective` 在两个宿主下各存一份。 |
| [Windows 单独备份](./Windows/) | 两项微信公众号技能、Codex 版 Git 防护和文档转换技能 `book-to-skill`，共 4 项。按下方“从 Windows 备份恢复到 WSL”操作。 |

**怎么看重名标记？** 明细里的 ★ 表示在盘点样本中，Codex 读取该同名技能最多的已确认路径。例如，`archify` 在 Codex 用户目录读过 **4 轮 ★**，在 Agents 共享目录读过 **2 轮**。Hermes 的“已用”依据宿主自己的使用计数，两种数字分开看。

## 选择备份包

| 恢复范围 | 常用包 | 用户全量包 |
| --- | ---: | ---: |
| Codex 用户目录 | 18 | 45 |
| Agents 共享目录 | 6 | 10 |
| Langflow 项目目录 | 6 | 0 |
| Hermes 技能目录 | 9 | 0 |
| **可恢复入口数** | **[39 个入口](./common-skills.tar.gz)** | **[55 个入口](./full-skills.tar.gz)** |

要迁移盘点中的全部 Codex 用户和 Agents 共享技能，选**用户全量包**。要迁移平时跨四个目录使用的技能，选**常用包**。也可以依次恢复两个包，脚本会识别 24 个共有入口。Codex 系统技能和插件由各自的安装机制提供。

Hermes 明细覆盖 106 个入口，常用包可直接恢复其中 9 个。其余技能可按明细中的安装子目录，从对应的本地快照复制或从上游获取。17 份本地快照与常用包有重叠。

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

## 从 Windows 备份恢复到 WSL

这四项单独保存在 `Windows/`，独立于常用包和用户全量包。准备好仓库后，在 WSL 中执行：

```bash
cd ~/codex-backup/工作方法论/skill-migration &&
  git pull --ff-only &&
  bash Windows/restore-to-wsl.sh
```

| 技能 | Windows 原目录（相对于用户主目录） | WSL 恢复位置（相对于 `$CODEX_HOME/skills`，默认 `~/.codex/skills`） |
| --- | --- | --- |
| [搜公众号文章](./Windows/wechat-article-search/) | `.codex/skills/wechat-article-search` | `wechat-article-search/` |
| [提取并综合多篇文章](./Windows/wechat-article-research/) | `.codex/skills/wechat-article-research` | `wechat-article-research/` |
| [Codex 版 Git 防护](./Windows/git-guardrails-Codex/) | `.agents/skills/git-guardrails-claude-code` | **`git-guardrails-Codex/`** |
| [将书籍或文档转为技能](./Windows/book-to-skill/) | `.agents/skills/book-to-skill` | `book-to-skill/` |

**book-to-skill 的版本和宿主。** Windows 与 WSL 的 Claude 副本都声明版本 `1.3.0`，两个检出的基础提交均为 `b74286d`。本目录备份 Windows 工作区的实际文件，保留本地修改和 MIT 许可证。恢复脚本将其装到 Codex 用户目录，已有的 `~/.claude/skills/book-to-skill/` 可同时使用。提取脚本要求 Python 3.9 或更高版本，PDF、EPUB 等格式另有可选依赖。[上游基础提交](https://github.com/virgiliojr94/book-to-skill/tree/b74286d1277ff1ae048e7b7392985bf54aa2987a) · [备份中的使用说明](./Windows/book-to-skill/README.md)

**两份 Git 防护如何共存。** Windows 原目录沿用了 Claude Code 的名字，文件内声明的技能名却是 `git-guardrails-Codex`。恢复脚本按声明名新建目录，只处理上表的四个目标。已有目录或符号链接会跳过，原有 `git-guardrails-claude-code/` 可继续使用。

**恢复文件与启用钩子是两个步骤。** 脚本仅把 Git 防护脚本转成 WSL 的 LF 换行并赋予执行权限。它不会注册钩子或修改 Codex、Claude Code 的配置。原件中的设置示例含 `.Codex/settings.json` 和 `$CLAUDE_PROJECT_DIR`，不能据此确认当前 Codex 已启用防护。安装了 `jq` 后，可以单独检查脚本的拦截行为；示例只传入模拟命令文本：

```bash
hook="${CODEX_HOME:-$HOME/.codex}/skills/git-guardrails-Codex/scripts/block-dangerous-git.sh"
command -v jq >/dev/null && (
  printf '%s\n' '{"tool_input":{"command":"git push origin main"}}' | "$hook"
  test "$?" -eq 2
)
```

**公众号技能依赖。** 搜索技能的 Windows 快照包含实际安装的 `node_modules`（含 `cheerio@1.2.0`），脚本会一并解包。建议使用 Node.js 22.12 或更高版本。研究技能还需要 `wechat-article-extractor` 及其依赖。新电脑可在本目录从用户全量包单独恢复提取器，再按其锁文件安装依赖：

```bash
python3 wsl_skills.py restore full-skills.tar.gz --only agents/wechat-article-extractor &&
  npm ci --prefix "$HOME/.agents/skills/wechat-article-extractor"
```

## 单独恢复本地技能

### Codex 的 fix-retrospective

在已克隆的仓库中运行：

```bash
cd ~/codex-backup/工作方法论/skill-migration
python3 wsl_skills.py restore --only codex/fix-retrospective
```

要从全量包取这一项，可运行 `python3 wsl_skills.py restore full-skills.tar.gz --only codex/fix-retrospective`。

技能会恢复为独立目录，旧电脑上的 `yingxiang` 项目链接无需重建。打开 `~/.codex/skills/fix-retrospective/SKILL.md` 即可查看；如果设置了 `CODEX_HOME`，目录位于 `$CODEX_HOME/skills` 下。

### Hermes 的 fix-retrospective

从仓库根目录进入迁移目录后，执行以下命令恢复 Hermes 副本。目标已存在时，命令会显示路径并保留原目录。

```bash
cd ~/codex-backup/工作方法论/skill-migration && (
  dst="${HERMES_HOME:-$HOME/.hermes}/skills/fix-retrospective"
  if [ -e "$dst" ] || [ -L "$dst" ]; then
    printf '已存在，保留原目录：%s\n' "$dst"
  else
    mkdir -p -- "$(dirname "$dst")" &&
      cp -aT -- local-skills/hermes/fix-retrospective "$dst"
  fi
)
```

恢复其他 Hermes 本地技能时，保留表中列出的安装子目录，例如 `software-development/verification-workflows/`。[查看 Hermes 安装路径及单项恢复示例](./HERMES-SKILLS.md)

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
