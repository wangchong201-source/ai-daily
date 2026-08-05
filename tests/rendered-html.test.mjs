import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);
const previewRoot = new URL("../app/_sites-preview/", import.meta.url);

async function render(path = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${path}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${path}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the finished AI Daily homepage", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>AI 日报｜AI 热点与 Agent 技术<\/title>/i);
  assert.match(html, /穿过噪声/);
  assert.match(html, /想象力比知识更重要/);
  assert.match(html, /<summary>日期<\/summary>/);
  assert.match(html, /href="\/daily\/2026-08-05"/);
  assert.doesNotMatch(html, /规则筛选|Agent 主题匹配/);
  assert.match(html, /★/);
  assert.match(html, /3\.9万/);
  assert.doesNotMatch(
    html,
    /\+2 \/ 24h|指标待首次同步|>92<|查看历史日报|保留原始标题与简介|来源可追溯|规则自动审核/,
  );
  assert.match(html, /href="\/archive"/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("renders archive and daily detail routes", async () => {
  const archive = await render("/archive");
  assert.equal(archive.status, 200);
  const archiveHtml = await archive.text();
  assert.match(archiveHtml, /AI 日报归档/);
  assert.match(archiveHtml, /\/daily\/2026-08-05/);

  const daily = await render("/daily/2026-08-05");
  assert.equal(daily.status, 200);
  const dailyHtml = await daily.text();
  assert.match(dailyHtml, /2026-08-05/);
  assert.match(dailyHtml, /所有简介保留原文/);
});

test("removes disposable starter preview code and dependency", async () => {
  const packageJson = await readFile(new URL("../package.json", import.meta.url), "utf8");
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  await assert.rejects(access(previewRoot));
  await access(new URL("../data/index.json", import.meta.url));
  await access(new URL("../data/daily/2026-08-05.json", import.meta.url));
  await access(templateRoot);
});
