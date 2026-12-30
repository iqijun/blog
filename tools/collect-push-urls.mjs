#!/usr/bin/env node
// 从 Hexo 生成的 sitemap.xml 中解析本次需要推送给搜索引擎的文章 URL。
//
// 用法:
//   node tools/collect-push-urls.mjs --sitemap public/sitemap.xml --changed-files list.txt
//   node tools/collect-push-urls.mjs --sitemap public/sitemap.xml --latest 5
//   node tools/collect-push-urls.mjs --test
//
// --changed-files 文件每行一个路径,例如 source/_posts/标题.md
// 标准输出每行一个绝对 URL。匹配失败的文章写到 stderr,不中断。

import { readFileSync, existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

export const SITE_ORIGIN = 'https://blog.full-stacker.com';
export const POST_PATH_RE = /^\/\d{4}\/\d{2}\/\d{2}\/.+\/$/;

export function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseSitemap(xml) {
  const entries = [];
  const blocks = String(xml).split(/<url>/i).slice(1);
  for (const block of blocks) {
    const loc = (block.match(/<loc>\s*([^<]+?)\s*<\/loc>/i) || [])[1];
    if (!loc) continue;
    const lastmod = (block.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/i) || [])[1] || '';
    entries.push({ loc: loc.trim(), lastmod: lastmod.trim() });
  }
  return entries;
}

export function isPostUrl(url, origin = SITE_ORIGIN) {
  try {
    const parsed = new URL(url);
    if (parsed.origin !== origin) return false;
    return POST_PATH_RE.test(safeDecode(parsed.pathname));
  } catch {
    return false;
  }
}

export function parseFrontMatter(text) {
  const src = String(text).replace(/^\uFEFF/, '');
  if (!src.startsWith('---')) return {};
  const end = src.indexOf('\n---', 3);
  if (end < 0) return {};
  const fm = src.slice(3, end);
  const read = (key) => {
    const match = fm.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
    if (!match) return '';
    let value = match[1].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    return value;
  };
  return {
    title: read('title'),
    slug: read('slug'),
    permalink: read('permalink'),
    url: read('url'),
    date: read('date'),
  };
}

function normalizePath(path) {
  let value = String(path || '').trim();
  if (!value) return '';
  if (!value.startsWith('/')) value = `/${value}`;
  if (!value.endsWith('/')) value = `${value}/`;
  return value;
}

function pathnameOf(url) {
  return safeDecode(new URL(url).pathname);
}

function lastSegment(url) {
  const parts = pathnameOf(url).split('/').filter(Boolean);
  return parts[parts.length - 1] || '';
}

function datePathPrefix(date) {
  const match = String(date || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `/${match[1]}/${match[2]}/${match[3]}/` : '';
}

function findByPath(postUrls, path) {
  const wanted = normalizePath(path);
  if (!wanted) return null;
  const hits = postUrls.filter((url) => pathnameOf(url) === wanted);
  return hits.length === 1 ? hits[0] : hits[0] || null;
}

function findBySegment(postUrls, segment, date) {
  if (!segment) return null;
  const hits = postUrls.filter((url) => lastSegment(url) === segment);
  if (hits.length === 1) return hits[0];
  if (hits.length > 1) {
    const prefix = datePathPrefix(date);
    if (prefix) {
      const dated = hits.filter((url) => pathnameOf(url).startsWith(prefix));
      if (dated.length === 1) return dated[0];
    }
  }
  return null;
}

export function matchPostUrl(postFile, sitemapUrls, options = {}) {
  const postsDir = options.postsDir || 'source/_posts';
  const origin = options.origin || SITE_ORIGIN;
  const filename = basename(postFile);
  if (!filename.endsWith('.md')) return null;

  const stem = filename.slice(0, -3);
  const fullPath = existsSync(postFile) ? postFile : join(postsDir, filename);
  const frontMatter = existsSync(fullPath)
    ? parseFrontMatter(readFileSync(fullPath, 'utf8'))
    : {};

  const postUrls = sitemapUrls.filter((url) => isPostUrl(url, origin));

  if (frontMatter.permalink) {
    const hit = findByPath(postUrls, frontMatter.permalink);
    if (hit) return hit;
  }

  if (frontMatter.url) {
    const hit = findByPath(sitemapUrls, frontMatter.url);
    if (hit) return hit;
  }

  const slugHit = findBySegment(postUrls, frontMatter.slug, frontMatter.date);
  if (slugHit) return slugHit;

  const stemHit = findBySegment(postUrls, stem, frontMatter.date);
  if (stemHit) return stemHit;

  // 文件名含空格、书名号时,sitemap 里是百分号编码;解码后再比一次。
  const encodedStem = encodeURIComponent(stem);
  const encodedHit = postUrls.find((url) => {
    const rawLast = new URL(url).pathname.split('/').filter(Boolean).pop() || '';
    return rawLast === encodedStem || safeDecode(rawLast) === stem;
  });
  if (encodedHit) return encodedHit;

  return findBySegment(postUrls, frontMatter.title, frontMatter.date);
}

export function collectChangedPostUrls(changedFiles, sitemapXml, options = {}) {
  const entries = parseSitemap(sitemapXml);
  const sitemapUrls = entries.map((entry) => entry.loc);
  const urls = [];
  const missing = [];
  const seen = new Set();

  for (const file of changedFiles) {
    const trimmed = String(file || '').trim();
    if (!trimmed || !trimmed.endsWith('.md')) continue;
    const underPosts = trimmed.includes('_posts/');
    const bareName = !trimmed.includes('/');
    if (!underPosts && !bareName) continue;
    const url = matchPostUrl(trimmed, sitemapUrls, options);
    if (!url) {
      missing.push(trimmed);
      continue;
    }
    if (!seen.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  }

  return { urls, missing };
}

export function latestPostUrls(sitemapXml, count, origin = SITE_ORIGIN) {
  const n = Math.max(0, Number(count) || 0);
  return parseSitemap(sitemapXml)
    .map((entry) => entry.loc)
    .filter((url) => isPostUrl(url, origin))
    .slice(0, n);
}

function parseArgs(argv) {
  const args = {
    sitemap: 'public/sitemap.xml',
    postsDir: 'source/_posts',
    changedFiles: '',
    latest: 0,
    test: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--test') args.test = true;
    else if (arg === '--sitemap') args.sitemap = argv[++i];
    else if (arg === '--posts-dir') args.postsDir = argv[++i];
    else if (arg === '--changed-files') args.changedFiles = argv[++i];
    else if (arg === '--latest') args.latest = Number(argv[++i]) || 0;
  }
  return args;
}

function readChangedFiles(listPath) {
  if (!listPath || !existsSync(listPath)) return [];
  return readFileSync(listPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

async function runCli() {
  const args = parseArgs(process.argv.slice(2));
  if (args.test) {
    await runTests();
    return;
  }

  if (!existsSync(args.sitemap)) {
    console.error(`找不到 sitemap: ${args.sitemap}`);
    process.exit(1);
  }

  const xml = readFileSync(args.sitemap, 'utf8');
  let urls = [];

  if (args.latest > 0) {
    urls = latestPostUrls(xml, args.latest);
  } else {
    const changed = readChangedFiles(args.changedFiles);
    const result = collectChangedPostUrls(changed, xml, { postsDir: args.postsDir });
    urls = result.urls;
    for (const file of result.missing) {
      console.error(`未在 sitemap 中匹配到文章 URL: ${file}`);
    }
  }

  for (const url of urls) {
    console.log(url);
  }
}

const FIXTURE_SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://blog.full-stacker.com/2026/12/30/hexo-ga4-baidu-analytics-guide/</loc>
    <lastmod>2026-12-30</lastmod>
  </url>
  <url>
    <loc>https://blog.full-stacker.com/2026/12/29/%E3%80%8A%E7%A7%91%E5%AD%A6%E3%80%8B%E6%B5%8B%E8%AF%95%EF%BC%9A%E7%94%A8AI%E6%9F%A5%E7%97%85%EF%BC%8C%E7%AC%AC%E4%B8%80%E5%8F%A5%E8%BF%98%E5%8F%AB%E4%BD%A0%E5%8E%BB%E6%80%A5%E8%AF%8A%EF%BC%8C%E5%A4%9A%E9%A1%B6%E5%87%A0%E5%8F%A5%E9%83%BD%E6%94%B9%E5%8F%A3%E4%BA%86/</loc>
    <lastmod>2026-12-29</lastmod>
  </url>
  <url>
    <loc>https://blog.full-stacker.com/2026/12/24/Claude%20Code%E5%88%9B%E5%A7%8B%E4%BA%BA%E5%85%AC%E5%BC%8012%E6%9D%A1%E6%9C%80%E6%96%B0%E7%94%A8%E6%B3%95%EF%BC%8C%E4%B8%BA%E4%BB%80%E4%B9%88%E4%BB%96%E8%AF%B4%E5%85%88%E6%8A%8A%E6%97%A7%E8%A7%84%E5%88%99%E5%88%A0%E6%8E%89/</loc>
    <lastmod>2026-12-24</lastmod>
  </url>
  <url>
    <loc>https://blog.full-stacker.com/2022/05/15/%E3%80%8Ajava8%E5%AE%9E%E6%88%98%E3%80%8B%E7%AC%94%E8%AE%B0%EF%BC%881-5%E7%AB%A0%EF%BC%89-1/</loc>
    <lastmod>2022-05-15</lastmod>
  </url>
  <url>
    <loc>https://blog.full-stacker.com/2017/09/16/%E5%B0%86%E6%9C%AC%E5%9C%B0%E5%9B%BE%E7%89%87%20%E6%98%BE%E7%A4%BA%E5%88%B0%E6%B5%8F%E8%A7%88%E5%99%A8%E4%B8%8A-1/</loc>
    <lastmod>2017-09-16</lastmod>
  </url>
  <url>
    <loc>https://blog.full-stacker.com/2016/03/12/%E4%BD%A0%E5%A5%BD%EF%BC%8C2015%EF%BC%81%EF%BC%81%EF%BC%81%5B%E5%8D%9A%E5%AE%A2%E6%90%AC%E5%AE%B6%5D-1/</loc>
    <lastmod>2016-03-12</lastmod>
  </url>
  <url>
    <loc>https://blog.full-stacker.com/about/index.html</loc>
    <lastmod>2026-10-10</lastmod>
  </url>
  <url>
    <loc>https://blog.full-stacker.com/tags/Hexo/</loc>
    <lastmod>2026-12-30</lastmod>
  </url>
</urlset>
`;

async function runTests() {
  const { spawnSync } = await import('node:child_process');
  const result = spawnSync(process.execPath, ['--test', new URL(import.meta.url).pathname], {
    stdio: 'inherit',
    env: { ...process.env, COLLECT_PUSH_URLS_TEST: '1' },
  });
  process.exit(result.status ?? 1);
}

const isDirectRun = process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;
const isTestRun =
  process.env.COLLECT_PUSH_URLS_TEST === '1' ||
  Boolean(process.env.NODE_TEST_CONTEXT) ||
  process.argv.includes('--test-run');

if (isTestRun) {
  describe('parseSitemap / isPostUrl', () => {
    it('extracts loc entries and keeps only dated post URLs', () => {
      const entries = parseSitemap(FIXTURE_SITEMAP);
      assert.equal(entries.length, 8);
      const posts = entries.map((e) => e.loc).filter((url) => isPostUrl(url));
      assert.equal(posts.length, 6);
      assert.ok(posts[1].includes('%E3%80%8A%E7%A7%91%E5%AD%A6%E3%80%8B'));
    });
  });

  describe('matchPostUrl', () => {
    const urls = parseSitemap(FIXTURE_SITEMAP).map((e) => e.loc);

    it('matches slug permalink posts', () => {
      const url = matchPostUrl(
        'source/_posts/2026-12-30-hexo-ga4-baidu-analytics-guide.md',
        urls,
        { postsDir: 'source/_posts' },
      );
      assert.equal(url, 'https://blog.full-stacker.com/2026/12/30/hexo-ga4-baidu-analytics-guide/');
    });

    it('matches Chinese titles with book title marks after URL decoding', () => {
      const url = matchPostUrl(
        'source/_posts/《科学》测试：用AI查病，第一句还叫你去急诊，多顶几句都改口了.md',
        urls,
      );
      assert.equal(
        safeDecode(url),
        'https://blog.full-stacker.com/2026/12/29/《科学》测试：用AI查病，第一句还叫你去急诊，多顶几句都改口了/',
      );
    });

    it('matches filenames that contain spaces', () => {
      const url = matchPostUrl(
        'source/_posts/Claude Code创始人公开12条最新用法，为什么他说先把旧规则删掉.md',
        urls,
      );
      assert.equal(
        safeDecode(url),
        'https://blog.full-stacker.com/2026/12/24/Claude Code创始人公开12条最新用法，为什么他说先把旧规则删掉/',
      );
    });

    it('matches filenames with inner spaces and the -1 suffix', () => {
      const url = matchPostUrl('source/_posts/将本地图片 显示到浏览器上-1.md', urls);
      assert.equal(
        safeDecode(url),
        'https://blog.full-stacker.com/2017/09/16/将本地图片 显示到浏览器上-1/',
      );
    });

    it('matches book-title filenames even when front matter still has /archives/ urls', () => {
      const url = matchPostUrl('source/_posts/《java8实战》笔记（1-5章）-1.md', urls);
      assert.equal(
        safeDecode(url),
        'https://blog.full-stacker.com/2022/05/15/《java8实战》笔记（1-5章）-1/',
      );
    });

    it('matches punctuation-heavy filenames', () => {
      const url = matchPostUrl('source/_posts/你好，2015！！！[博客搬家]-1.md', urls);
      assert.equal(
        safeDecode(url),
        'https://blog.full-stacker.com/2016/03/12/你好，2015！！！[博客搬家]-1/',
      );
    });

    it('does not treat tag or about pages as posts', () => {
      assert.equal(isPostUrl('https://blog.full-stacker.com/tags/Hexo/'), false);
      assert.equal(isPostUrl('https://blog.full-stacker.com/about/index.html'), false);
    });
  });

  describe('collectChangedPostUrls / latestPostUrls', () => {
    it('returns unique matched URLs and reports missing files', () => {
      const { urls, missing } = collectChangedPostUrls(
        [
          'source/_posts/《科学》测试：用AI查病，第一句还叫你去急诊，多顶几句都改口了.md',
          'source/_posts/Claude Code创始人公开12条最新用法，为什么他说先把旧规则删掉.md',
          'source/_posts/does-not-exist.md',
          'docs/README.md',
        ],
        FIXTURE_SITEMAP,
      );
      assert.equal(urls.length, 2);
      assert.deepEqual(missing, ['source/_posts/does-not-exist.md']);
    });

    it('returns the newest N post URLs from sitemap order', () => {
      const latest = latestPostUrls(FIXTURE_SITEMAP, 2);
      assert.deepEqual(latest, [
        'https://blog.full-stacker.com/2026/12/30/hexo-ga4-baidu-analytics-guide/',
        'https://blog.full-stacker.com/2026/12/29/%E3%80%8A%E7%A7%91%E5%AD%A6%E3%80%8B%E6%B5%8B%E8%AF%95%EF%BC%9A%E7%94%A8AI%E6%9F%A5%E7%97%85%EF%BC%8C%E7%AC%AC%E4%B8%80%E5%8F%A5%E8%BF%98%E5%8F%AB%E4%BD%A0%E5%8E%BB%E6%80%A5%E8%AF%8A%EF%BC%8C%E5%A4%9A%E9%A1%B6%E5%87%A0%E5%8F%A5%E9%83%BD%E6%94%B9%E5%8F%A3%E4%BA%86/',
      ]);
    });
  });
} else if (isDirectRun) {
  runCli().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
