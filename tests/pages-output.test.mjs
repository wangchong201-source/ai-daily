import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

const outputRoot = new URL("../_site/", import.meta.url);

test("creates a script-free GitHub Pages homepage with repository-prefixed assets", async () => {
  const html = await readFile(new URL("index.html", outputRoot), "utf8");

  assert.match(html, /AI 日报/);
  assert.match(html, /想象力比知识更重要/);
  assert.match(html, /href="\/ai-daily\/archive"/);
  assert.match(html, /href="\/ai-daily\/daily\/2026-08-05"/);
  assert.match(html, /href="\/ai-daily\/_next\/static\/css\//);
  assert.doesNotMatch(html, /<script\b/i);
  assert.doesNotMatch(html, /chatgpt\.site/i);
  assert.doesNotMatch(html, /规则筛选|Agent 主题匹配/);
  assert.match(html, /★/);
  assert.match(html, /3\.9万/);
  assert.doesNotMatch(
    html,
    /\+2 \/ 24h|指标待首次同步|>92<|查看历史日报|保留原始标题与简介|来源可追溯|规则自动审核/,
  );
});

test("exports archive, daily issue, social card, and nojekyll marker", async () => {
  const archive = await readFile(new URL("archive/index.html", outputRoot), "utf8");
  assert.match(archive, /AI 日报归档/);

  await access(new URL("daily/2026-08-05/index.html", outputRoot));
  await access(new URL("og.png", outputRoot));
  await access(new URL(".nojekyll", outputRoot));

  const cssDirectory = new URL("_next/static/css/", outputRoot);
  const cssFiles = (await readdir(cssDirectory)).filter((name) => name.endsWith(".css"));
  assert.ok(cssFiles.length > 0);
  const css = await readFile(new URL(cssFiles[0], cssDirectory), "utf8");
  assert.doesNotMatch(css, /url\(\/_next\//);
});
