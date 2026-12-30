#!/usr/bin/env node
// 部署完成后向 Bing IndexNow 和百度普通收录 API 推送文章 URL。
// 推送失败只打印警告并以 0 退出,避免拖垮博客部署 workflow。
//
// 环境变量:
//   INDEXNOW_KEY          可选;缺省时从 source/<32位hex>.txt 读取
//   BAIDU_PUSH_TOKEN      百度推送 token;为空则跳过百度
//   PUSH_URLS_FILE        URL 列表文件,每行一条
//   SITE_HOST             默认 blog.full-stacker.com
//   WAIT_BEFORE_POLL_MS   首次等待,默认 30000
//   POLL_RETRIES          轮询次数,默认 8
//   POLL_INTERVAL_MS      轮询间隔,默认 10000
//   SKIP_WAIT             设为 1 时跳过等待(本地自测)

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const SITE_HOST = process.env.SITE_HOST || 'blog.full-stacker.com';
const SITE_ORIGIN = `https://${SITE_HOST}`;
const WAIT_BEFORE_POLL_MS = Number(process.env.WAIT_BEFORE_POLL_MS || 30000);
const POLL_RETRIES = Number(process.env.POLL_RETRIES || 8);
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS || 10000);

function warn(message) {
  console.warn(`::warning::${message}`);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function findIndexNowKey() {
  if (process.env.INDEXNOW_KEY && /^[0-9a-f]{32}$/.test(process.env.INDEXNOW_KEY)) {
    return process.env.INDEXNOW_KEY;
  }
  const files = existsSync('source')
    ? readdirSync('source').filter((name) => /^[0-9a-f]{32}\.txt$/.test(name))
    : [];
  if (files.length !== 1) {
    throw new Error('未找到唯一的 IndexNow 密钥文件 source/<32位hex>.txt');
  }
  const key = files[0].slice(0, -4);
  const body = readFileSync(join('source', files[0]), 'utf8').trim();
  if (body !== key) {
    throw new Error('IndexNow 密钥文件内容与文件名不一致');
  }
  return key;
}

function readUrls(file) {
  if (!file || !existsSync(file)) return [];
  return readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

async function waitForKeyFile(key) {
  if (process.env.SKIP_WAIT === '1') {
    console.log('SKIP_WAIT=1,跳过 GitHub Pages 上线等待');
    return true;
  }

  const keyUrl = `${SITE_ORIGIN}/${key}.txt`;
  console.log(`等待约 ${Math.round(WAIT_BEFORE_POLL_MS / 1000)} 秒,确认 ${keyUrl} 已上线`);
  await sleep(WAIT_BEFORE_POLL_MS);

  for (let attempt = 1; attempt <= POLL_RETRIES; attempt += 1) {
    try {
      const res = await fetch(keyUrl, { redirect: 'follow' });
      const text = (await res.text()).trim();
      if (res.ok && text === key) {
        console.log(`IndexNow 密钥文件已上线 (HTTP ${res.status}, 第 ${attempt} 次检查)`);
        return true;
      }
      console.log(`第 ${attempt} 次检查未就绪: HTTP ${res.status}`);
    } catch (error) {
      console.log(`第 ${attempt} 次检查失败: ${error.message}`);
    }
    if (attempt < POLL_RETRIES) await sleep(POLL_INTERVAL_MS);
  }

  warn(`GitHub Pages 上尚未读到 ${keyUrl},仍继续尝试推送`);
  return false;
}

async function pushIndexNow(key, urls) {
  const urlList = [`${SITE_ORIGIN}/`, ...urls.filter((url) => url !== `${SITE_ORIGIN}/`)];
  const payload = {
    host: SITE_HOST,
    key,
    keyLocation: `${SITE_ORIGIN}/${key}.txt`,
    urlList,
  };

  console.log(`IndexNow 推送 ${urlList.length} 条 URL`);
  for (const url of urlList) console.log(`  ${url}`);

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });
  const body = await res.text();
  if (res.ok || res.status === 202) {
    console.log(`IndexNow 成功: HTTP ${res.status}${body ? ` ${body}` : ''}`);
    return;
  }
  throw new Error(`IndexNow 失败: HTTP ${res.status}${body ? ` ${body}` : ''}`);
}

async function pushBaidu(urls) {
  const token = (process.env.BAIDU_PUSH_TOKEN || '').trim();
  if (!token) {
    console.log('未配置 BAIDU_PUSH_TOKEN,跳过百度普通收录推送');
    return;
  }

  const batch = urls.slice(0, 10);
  if (urls.length > 10) {
    console.log(`百度单次最多 10 条,本次提交前 10 条,其余 ${urls.length - 10} 条跳过`);
  }

  const endpoint = `http://data.zz.baidu.com/urls?site=${encodeURIComponent(SITE_ORIGIN)}&token=${encodeURIComponent(token)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: `${batch.join('\n')}\n`,
  });
  const body = await res.text();
  console.log(`百度返回 HTTP ${res.status}: ${body}`);
  if (!res.ok) {
    throw new Error(`百度推送失败: HTTP ${res.status}`);
  }
}

async function main() {
  const urls = readUrls(process.env.PUSH_URLS_FILE || 'push-urls.txt');
  if (urls.length === 0) {
    console.log('没有需要推送的文章 URL,跳过 IndexNow 和百度推送');
    return;
  }

  const key = findIndexNowKey();
  await waitForKeyFile(key);

  try {
    await pushIndexNow(key, urls);
  } catch (error) {
    warn(error.message);
  }

  try {
    await pushBaidu(urls);
  } catch (error) {
    warn(error.message);
  }
}

main().catch((error) => {
  warn(error.message);
  process.exit(0);
});
