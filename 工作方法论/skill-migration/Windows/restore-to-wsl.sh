#!/usr/bin/env bash
set -euo pipefail

source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
skills_dir="${CODEX_HOME:-$HOME/.codex}/skills"
mkdir -p -- "$skills_dir"
stage=$(mktemp -d -- "$skills_dir/.windows-restore.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT

for name in wechat-article-search wechat-article-research git-guardrails-Codex book-to-skill; do
  target="$skills_dir/$name"
  if [[ -e "$target" || -L "$target" ]]; then
    printf '已存在，跳过：%s\n' "$target"
    continue
  fi
  cp -a -- "$source_dir/$name" "$stage/$name"
  case "$name" in
    wechat-article-search)
      tar --no-same-owner --no-same-permissions -xzf "$source_dir/wechat-search-node_modules.tar.gz" -C "$stage/$name"
      ;;
    git-guardrails-Codex)
      hook="$stage/$name/scripts/block-dangerous-git.sh"
      sed -i 's/\r$//' "$hook"
      chmod +x "$hook"
      ;;
  esac
  mv -nT -- "$stage/$name" "$target"
  if [[ -d "$stage/$name" ]]; then
    printf '目标已出现，跳过：%s\n' "$target"
  else
    printf '已恢复：%s\n' "$target"
  fi
done
