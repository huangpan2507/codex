const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { collect, parseOptions } = require('./research.cjs');

const toText = html => html.replace(/<[^>]+>/g, '').trim();
const article = id => ({ title: `Search ${id}`, summary: 'Only a search snippet', source: 'Search account', url: `https://mp.weixin.qq.com/s/${id}`, url_resolved: true });
const result = id => ({ done: true, code: 0, data: { msg_title: `Original ${id}`, account_name: 'Original account', msg_content: `<p>Full article ${id} and its supporting argument.</p>` } });
const output = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wechat-workflow-test-'));

test('runs search with URL resolution and saves article bodies plus authoritative metadata', async () => {
  const dir = output();
  const requested = [];
  const collected = await collect({ query: 'test', count: 2, outputDir: dir }, {
    search: async (...args) => { requested.push(args); return [article(1), article(2)]; },
    extract: async url => result(url.endsWith('/1') ? 1 : 2), toText,
  });
  assert.deepEqual(requested, [['test', 2, true]]);
  assert.equal(collected.exitCode, 0);
  assert.equal(collected.report.extracted, 2);
  assert.equal(collected.report.summary_status, 'pending');
  const first = collected.report.articles[0];
  assert.equal(first.metadata.msg_title, 'Original 1');
  assert.equal(first.metadata.account_name, 'Original account');
  assert.equal(first.search.source, 'Search account');
  assert.equal(fs.readFileSync(first.text_path, 'utf8'), 'Full article 1 and its supporting argument.');
  assert.equal(JSON.parse(fs.readFileSync(collected.reportPath, 'utf8')).status, 'collected');
});

test('skips unresolved links, records failures and empty bodies, and preserves successful articles', async () => {
  const calls = [];
  const collected = await collect({ query: 'test', count: 4, outputDir: output() }, {
    search: async () => [{ ...article(0), url: 'https://weixin.sogou.com/link?a=1', url_resolved: false }, article(1), article(2), article(3)],
    extract: async url => {
      calls.push(url);
      if (url.endsWith('/1')) return { done: false, code: 2005, msg: 'Deleted' };
      if (url.endsWith('/2')) return { done: true, code: 0, data: { msg_content: '<p></p>' } };
      return result(3);
    }, toText,
  });
  assert.equal(calls.length, 3);
  assert.equal(collected.exitCode, 2);
  assert.equal(collected.report.extracted, 1);
  assert.deepEqual(collected.report.articles.map(a => a.status), ['unresolved', 'extraction_failed', 'empty_body', 'extracted']);
});

test('records search verification as a failure and never invokes the extractor', async () => {
  const collected = await collect({ query: 'test', count: 2, outputDir: output() }, {
    search: async () => { throw Object.assign(new Error('Verification required'), { code: 'SOGOU_VERIFICATION_REQUIRED' }); },
    extract: async () => assert.fail('Extractor must not run'), toText,
  });
  assert.equal(collected.exitCode, 1);
  assert.equal(collected.report.status, 'search_failed');
  assert.equal(collected.report.error.code, 'SOGOU_VERIFICATION_REQUIRED');
  assert.equal(collected.report.summary_status, 'not_available');
});

test('continues after an extraction timeout and reports insufficient search results', async () => {
  const collected = await collect({ query: 'test', count: 3, outputDir: output() }, {
    search: async () => [article(1), article(2)],
    extract: async url => {
      if (url.endsWith('/1')) throw Object.assign(new Error('killed'), { killed: true });
      return result(2);
    }, toText,
  });
  assert.equal(collected.exitCode, 2);
  assert.equal(collected.report.searched, 2);
  assert.equal(collected.report.extracted, 1);
  assert.equal(collected.report.articles[0].error.code, 'EXTRACTION_TIMEOUT');
});

test('validates inputs and refuses to overwrite an existing output directory', async () => {
  for (const args of [[], ['test', '-n', '0'], ['test', '-n', '51'], ['test', '-n', '2.5'], ['test', '-n', '2x']]) assert.throws(() => parseOptions(args));
  assert.equal(parseOptions(['企业 知识管理', '-n', '3']).count, 3);
  const dir = output();
  const existing = path.join(dir, 'keep.txt');
  fs.writeFileSync(existing, 'keep');
  await assert.rejects(collect({ query: 'test', count: 1, outputDir: dir }, { search: async () => assert.fail('Must not search'), extract: null, toText }), /输出目录非空/);
  assert.equal(fs.readFileSync(existing, 'utf8'), 'keep');
});
