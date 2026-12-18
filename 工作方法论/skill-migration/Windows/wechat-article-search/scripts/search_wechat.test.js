const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');
const { createRequire } = require('node:module');
const { test } = require('node:test');

const scriptPath = process.env.WECHAT_SEARCH_SCRIPT || path.join(__dirname, 'search_wechat.js');

function loadSearch({ blocked = false, searchBlocked = false, articleHref, redirectUrl } = {}) {
  const calls = [];
  let expectedCookie;
  let searchAgent;
  let sequence = 0;
  let random = 0;
  const transport = {
    request(options, callback) {
      const call = { ...options, headers: { ...options.headers } };
      calls.push(call);
      const req = new EventEmitter();
      req.setTimeout = () => {};
      req.destroy = () => {};
      req.end = () => queueMicrotask(() => {
        const res = new EventEmitter();
        res.statusCode = 200;
        res.headers = {};
        let body = '';
        const url = new URL(`https://${options.hostname}${options.path}`);
        const cookies = Object.fromEntries(String(options.headers.Cookie || '').split(';').filter(Boolean).map(part => {
          const index = part.indexOf('=');
          return [part.slice(0, index).trim(), part.slice(index + 1)];
        }));
        if (url.hostname === 'v.sogou.com') {
          res.headers['set-cookie'] = ['wuid=video; Path=/'];
        } else if (url.pathname === '/weixin' && searchBlocked) {
          res.statusCode = 302;
          res.headers.location = 'https://weixin.sogou.com/antispider/';
        } else if (url.pathname === '/weixin') {
          const page = Number(url.searchParams.get('page'));
          if (page === 1) searchAgent = options.headers['User-Agent'];
          if (page > 1 && cookies.SNUID !== expectedCookie) {
            body = '<title>Missing search session</title>';
          } else {
            expectedCookie = `search-${++sequence}`;
            res.headers['set-cookie'] = [`SNUID=${expectedCookie}; Path=/`, 'EQUAL=a=b; Path=/', 'ABTEST=current; Path=/'];
            body = '<ul class="news-list">' + Array.from({ length: 10 }, (_, i) => {
              const id = (page - 1) * 10 + i;
              return `<li><h3><a href="${articleHref || `/link?id=${id}`}">Article ${id}</a></h3><p class="txt-info">Summary</p></li>`;
            }).join('') + '</ul>';
          }
        } else if (url.pathname === '/link') {
          if (blocked || cookies.SNUID !== expectedCookie || cookies.EQUAL !== 'a=b' || options.headers['User-Agent'] !== searchAgent) {
            res.statusCode = 302;
            res.headers.location = 'https://weixin.sogou.com/antispider/';
          } else if (redirectUrl) {
            res.statusCode = 302;
            res.headers.location = redirectUrl;
          } else {
            expectedCookie = `article-${++sequence}`;
            res.headers['set-cookie'] = [`SNUID=${expectedCookie}; Path=/`];
            body = `<script>var url='';url += 'https://mp.';url += 'weixin.qq.com/s/article-${url.searchParams.get('id')}';window.location.replace(url)</script>`;
          }
        } else {
          throw new Error(`Unexpected request ${url}`);
        }
        callback(res);
        res.emit('data', Buffer.from(body));
        res.emit('end');
      });
      return req;
    },
  };
  const localRequire = createRequire(scriptPath);
  const sandbox = {
    module: { exports: {} },
    require: name => name === 'https' ? transport : localRequire(name),
    console: { log() {}, error() {} },
    URL, Buffer,
    setTimeout: callback => { callback(); return 0; },
    Math: Object.assign(Object.create(Math), { random: () => ((random++ % 20) + 0.5) / 20 }),
  };
  vm.runInNewContext(fs.readFileSync(scriptPath, 'utf8'), sandbox, { filename: scriptPath });
  return { search: sandbox.module.exports.searchWechatArticles, calls };
}

test('resolves search results using the cookies issued by the search page', async () => {
  const { search } = loadSearch();
  const articles = await search('test', 3, true);
  assert.equal(articles.length, 3);
  assert.ok(articles.every(a => a.url_resolved === true));
});

test('shares cookies and one User-Agent across pagination and article resolution', async () => {
  const { search, calls } = loadSearch();
  const articles = await search('test', 11, true);
  assert.equal(articles.length, 11);
  assert.ok(articles.every(a => a.url_resolved === true && new URL(a.url).hostname === 'mp.weixin.qq.com'));
  assert.equal(new Set(calls.map(c => c.headers['User-Agent'])).size, 1);
  assert.ok(calls.every(c => c.hostname === 'weixin.sogou.com'));
  assert.equal(calls.filter(c => c.path.startsWith('/weixin')).length, 2);
  assert.equal(calls.filter(c => c.path.startsWith('/link')).length, 11);
});

test('separate searches start with independent cookies and search-only mode does not resolve', async () => {
  const { search, calls } = loadSearch();
  await search('first', 1, false);
  await search('second', 1, false);
  assert.equal(calls.length, 2);
  assert.ok(calls.every(c => !c.headers.Cookie));
  assert.ok(calls.every(c => c.path.startsWith('/weixin')));
});

test('keeps CAPTCHA results unresolved without following the challenge', async () => {
  const { search, calls } = loadSearch({ blocked: true });
  const articles = await search('test', 1, true);
  assert.equal(articles.length, 1);
  assert.equal(articles[0].url_resolved, false);
  assert.equal(articles[0].url, 'https://weixin.sogou.com/link?id=0');
  assert.ok(calls.every(c => !c.path.includes('/antispider')));
});

test('validates destination hosts and never sends the search session to unrelated hosts', async () => {
  const link = 'https://example.test/?next=weixin.sogou.com';
  const external = loadSearch({ articleHref: link });
  const externalResults = await external.search('test', 1, true);
  assert.equal(externalResults[0].url_resolved, false);
  assert.equal(external.calls.length, 1);
  const wrongDestination = loadSearch({ redirectUrl: 'https://mp.weixin.qq.com.example.test/s/article' });
  const results = await wrongDestination.search('test', 1, true);
  assert.equal(results[0].url_resolved, false);
});

test('reports search verification as an error rather than an empty result', async () => {
  const { search } = loadSearch({ searchBlocked: true });
  await assert.rejects(search('test', 1, true), { code: 'SOGOU_VERIFICATION_REQUIRED' });
});
