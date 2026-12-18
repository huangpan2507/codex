# 在 WSL 恢复常用技能

这个目录保存了 [恢复脚本](./wsl_skills.py) 和 [39 个技能入口的备份包](./common-skills.tar.gz)。恢复的是备份时的文件，因此可以继续使用 `$karpathy-coding` 等本机调用名。准备好 Git 和 Python 3.12（或支持 `tarfile.data_filter` 的 Python 3），在 **WSL 终端**运行以下命令。

## 新电脑一键恢复

首次使用时，整段复制执行：

```bash
git clone --depth 1 https://github.com/huangpan2507/codex.git ~/codex-backup &&
  cd ~/codex-backup/工作方法论/skill-migration &&
  python3 wsl_skills.py restore
```

如果已经克隆过，直接从已有仓库更新并恢复：

```bash
cd ~/codex-backup/工作方法论/skill-migration &&
  git pull --ff-only &&
  python3 wsl_skills.py restore
```

首次在空环境中看到 **“已恢复 33，待恢复 6”**，表示 18 个 Codex 用户技能、6 个 Agents 共享技能和 9 个 Hermes 技能已就位。其余 6 个属于 Langflow 项目。已有 Langflow 源码时，可直接使用以下命令恢复全部技能，也可以稍后重跑。请把路径换成实际的项目根目录。

```bash
cd ~/codex-backup/工作方法论/skill-migration
python3 wsl_skills.py restore --langflow "$HOME/github_repo/langflow"
```

脚本会先校验备份内容。重复执行时，内容相同的目录计入“相同”；遇到同名但内容不同的目录，会保留现有文件、打印冲突路径并继续处理其他技能。若要采用包内版本，先将该冲突目录移到技能目录之外留存，再重跑。恢复后，在新的 WSL Codex 会话输入 `$karpathy-coding` 即可验证识别情况。

## 只恢复 fix-retrospective

在已克隆的仓库中运行：

```bash
cd ~/codex-backup/工作方法论/skill-migration
python3 wsl_skills.py restore --only codex/fix-retrospective
```

技能会恢复为独立目录，旧电脑上的 `yingxiang` 项目链接无需重建。打开 `~/.codex/skills/fix-retrospective/SKILL.md` 即可查看；如果设置了 `CODEX_HOME`，目录位于 `$CODEX_HOME/skills` 下。

## 以后更新 GitHub 上的完整备份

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
