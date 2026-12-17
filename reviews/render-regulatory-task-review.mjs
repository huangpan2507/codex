// Rebuild the review and a read-only specification view with working chapter links.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const reviewDir = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(reviewDir, '../..');
const specPath = path.resolve(reviewDir, '../specs/regulatory-task-integration.md');
const sourcePath = path.join(reviewDir, 'regulatory-task-integration.md');
const cli = '/home/huangpan/.codex/skills/answer-me-with-html/scripts/am.mjs';
const spec = fs.readFileSync(specPath, 'utf8');
const source = fs.readFileSync(sourcePath, 'utf8');
const sections = new Map();
let index = 0;
const specBody = spec.split('\n').map((line, i) => {
  const match = line.match(/^#{2,3} (\d+(?:\.\d+)?)\.? (.*)$/);
  if (match) {
    const panel = String.fromCharCode(65 + index++);
    sections.set(i + 1, panel);
    return `## ${panel} ${match[1]} ${match[2]}`;
  }
  // This is a derived reading view, not another independently edited spec.
  if (i === 0) return '';
  return line.replace(/\]\(([^)]+)\)/g, (all, target) => {
    if (target.startsWith('#') || /^(?:[a-z]+:|\/)/i.test(target)) return all;
    return `](${path.resolve(path.dirname(specPath), target)})`;
  });
}).join('\n');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'regulatory-review-render-'));
function render(draftName, draft, outputName, style = '80') {
  const input = path.join(tempDir, draftName);
  fs.writeFileSync(input, draft);
  execFileSync(process.execPath, [cli, 'render', input, '-o', path.join(reviewDir, outputName), '--no-open', '--style', style], {
    cwd: projectDir,
    env: { ...process.env, AM_NO_UPDATE_CHECK: '1', AM_HOME: '/tmp/reg-lf-r0-review-am' },
    stdio: 'inherit',
  });
}

try {
  const specDraft = `---\ntitle: REG-LF-001 · 规格原文阅读视图\nsubtitle: 自动生成，只读展示；有效依据仍是规格 Markdown\nlang: zh\ntemplate: doc\ntheme: paper\nmode: light\n---\n\n[返回评审页](regulatory-task-integration.html) · [打开实际规格文件](${specPath})\n\n本页从规格原文生成，不是另一份规格。内容与批准状态均以实际规格文件为准。\n\n${specBody}`;
  // Preserve source prose verbatim; do not rewrite an authoritative spec to pass style checks.
  render('spec.md', specDraft, 'regulatory-task-integration.spec.html', 'off');
  const reviewDraft = source.replace(/\]\(([^)]+)\)/g, (all, target) => {
    if (target === specPath) return '](regulatory-task-integration.spec.html)';
    if (target.startsWith(specPath + ':')) {
      const line = Number(target.slice(specPath.length + 1));
      const panel = sections.get(line);
      if (!panel) throw new Error(`Specification chapter link has drifted: ${target}`);
      return `](regulatory-task-integration.spec.html#panel-${panel})`;
    }
    return all;
  });
  render('review.md', reviewDraft, 'regulatory-task-integration.html');
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
