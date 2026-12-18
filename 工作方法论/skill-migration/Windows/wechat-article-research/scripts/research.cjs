#!/usr/bin/env node
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createRequire } = require('node:module');
const { execFile } = require('node:child_process');
const { promisify, parseArgs } = require('node:util');

function parseOptions(args) {
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
    num: { type: 'string', short: 'n', default: '5' },
    output: { type: 'string', short: 'o' },
  } });
  const query = positionals.join(' ').trim();
  const count = Number(values.num);
  if (!query || !/^\d+$/.test(values.num) || !Number.isInteger(count) || count < 1 || count > 50) {
    throw new Error('用法：node research.cjs "关键词" -n <1–50> [--output 输出目录]');
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  return { query, count, outputDir: path.resolve(values.output || path.join('wechat-research', stamp)) };
}

function findSkillScript(skill, file) {
  const roots = [
    path.resolve(__dirname, '../..'),
    process.env.CODEX_HOME && path.join(process.env.CODEX_HOME, 'skills'),
    path.join(os.homedir(), '.codex', 'skills'),
    path.join(os.homedir(), '.agents', 'skills'),
  ].filter(Boolean);
  for (const root of new Set(roots)) {
    const script = path.join(root, skill, 'scripts', file);
    if (fs.existsSync(script)) return script;
  }
  throw new Error(`缺少依赖 skill：${skill}（scripts/${file}）`);
}

function loadDependencies() {
  const searchPath = findSkillScript('wechat-article-search', 'search_wechat.js');
  const extractorPath = findSkillScript('wechat-article-extractor', 'extract.js');
  const cheerio = createRequire(extractorPath)('cheerio');
  return {
    search: require(searchPath).searchWechatArticles,
    extract: async url => {
      const { stdout } = await promisify(execFile)(process.execPath,
        [path.join(__dirname, 'extract-one.cjs'), extractorPath, url],
        { timeout: 30000, maxBuffer: 16 * 1024 * 1024, windowsHide: true });
      return JSON.parse(stdout);
    },
    toText: html => {
      const $ = cheerio.load(html);
      $('script,style').remove();
      $('p,section,div,br,li,tr').each((_, element) => $(element).append('\n'));
      return $.root().text().replace(/\n[ \t]*\n+/g, '\n\n').trim();
    },
  };
}

async function collect({ query, count, outputDir }, { search, extract, toText }) {
  if (fs.existsSync(outputDir) && fs.readdirSync(outputDir).length > 0) {
    throw new Error(`输出目录非空，请使用新目录：${outputDir}`);
  }
  fs.mkdirSync(outputDir, { recursive: true });
  const report = {
    query, requested: count, collected_at: new Date().toISOString(),
    status: 'collecting', searched: 0, extracted: 0, summary_status: 'pending', articles: [],
  };
  const reportPath = path.join(outputDir, 'results.json');
  const save = () => fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
  save();
  let found;
  try {
    found = await search(query, count, true);
  } catch (error) {
    report.status = 'search_failed';
    report.summary_status = 'not_available';
    report.error = { code: error.code || 'SEARCH_FAILED', message: error.message };
    save();
    return { report, reportPath, exitCode: 1 };
  }
  report.searched = found.length;
  for (const [index, article] of found.slice(0, count).entries()) {
    const record = { id: index + 1, search: article, url: article.url, status: 'unresolved' };
    report.articles.push(record);
    let realUrl = false;
    try {
      const parsed = new URL(article.url);
      realUrl = article.url_resolved === true && ['http:', 'https:'].includes(parsed.protocol) && parsed.hostname === 'mp.weixin.qq.com';
    } catch {}
    if (!realUrl) {
      record.error = { code: 'URL_UNRESOLVED', message: '未获得微信真实文章链接' };
      save();
      continue;
    }
    try {
      const result = await extract(article.url);
      if (!result.done || result.code !== 0) {
        record.status = 'extraction_failed';
        record.error = { code: result.code, message: result.msg || '文章提取失败' };
      } else {
        const { msg_content: html = '', ...metadata } = result.data || {};
        const text = toText(html);
        if (!text) {
          record.status = 'empty_body';
          record.error = { code: 'EMPTY_BODY', message: '返回页面不含可总结的正文' };
        } else {
          const articleDir = path.join(outputDir, 'articles');
          fs.mkdirSync(articleDir, { recursive: true });
          const prefix = String(record.id).padStart(2, '0');
          record.html_path = path.join(articleDir, `${prefix}.html`);
          record.text_path = path.join(articleDir, `${prefix}.txt`);
          fs.writeFileSync(record.html_path, html);
          fs.writeFileSync(record.text_path, text);
          record.status = 'extracted';
          record.metadata = metadata;
          record.text_characters = text.length;
          report.extracted++;
        }
      }
    } catch (error) {
      record.status = 'extraction_failed';
      record.error = { code: error.killed ? 'EXTRACTION_TIMEOUT' : 'EXTRACTION_FAILED', message: error.killed ? '正文提取超过 30 秒，已停止该请求' : error.message };
    }
    save();
  }
  report.status = report.extracted === count ? 'collected' : report.extracted > 0 ? 'partial' : 'no_content';
  if (report.extracted === 0) report.summary_status = 'not_available';
  save();
  return { report, reportPath, exitCode: report.extracted === count ? 0 : report.extracted > 0 ? 2 : 1 };
}

if (require.main === module) {
  (async () => {
    const options = parseOptions(process.argv.slice(2));
    const result = await collect(options, loadDependencies());
    console.log(JSON.stringify({ results_file: result.reportPath, status: result.report.status, requested: result.report.requested, searched: result.report.searched, extracted: result.report.extracted, error: result.report.error,
      articles: result.report.articles.map(a => ({ id: a.id, title: a.metadata?.msg_title || a.search.title, status: a.status, text_path: a.text_path, text_characters: a.text_characters, error: a.error })),
      next_step: result.report.extracted ? '读取所有成功文章的 text_path，基于全文总结并保存 summary.json。' : '未获得可总结的正文，报告失败原因。' }, null, 2));
    process.exitCode = result.exitCode;
  })().catch(error => { console.error(error.message); process.exitCode = 1; });
}

module.exports = { collect, parseOptions };
