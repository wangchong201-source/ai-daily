import assert from "node:assert/strict";
import test from "node:test";
import {
  buildSignals,
  classifyItem,
  dedupeItems,
  orderIssue,
  scoreItem,
  stableId,
  validateIssue,
} from "../scripts/lib/news-rules.mjs";

const now = new Date("2026-08-05T00:00:00Z");

function item(overrides = {}) {
  return {
    id: overrides.id ?? stableId(overrides.url ?? "https://example.com/item"),
    title: "Example agent framework",
    descriptionOriginal: "A framework for building reliable AI agents.",
    url: "https://example.com/item",
    source: "GitHub · example",
    sourceType: "github",
    topics: ["ai-agent"],
    category: "agent-tech",
    publishedAt: "2026-08-04T00:00:00Z",
    collectedAt: now.toISOString(),
    language: "en",
    score: 80,
    signals: ["24h Star 增长"],
    ...overrides,
  };
}

test("creates stable ids and classifies agent projects", () => {
  assert.equal(stableId("https://example.com/a"), stableId("https://example.com/a"));
  assert.notEqual(stableId("https://example.com/a"), stableId("https://example.com/b"));
  assert.equal(classifyItem(item()), "agent-tech");
});

test("does not publish the redundant agent theme signal", () => {
  const signals = buildSignals(item({ metrics: { starDelta24h: 2 } }));
  assert.deepEqual(signals, ["24h Star 增长"]);
});

test("scores recent authoritative items above stale equivalents", () => {
  const recent = scoreItem(item({ isWatchlist: true }), now);
  const stale = scoreItem(
    item({ publishedAt: "2026-07-01T00:00:00Z", isWatchlist: false }),
    now,
  );
  assert.ok(recent > stale);
});

test("deduplicates canonical urls and keeps the stronger item", () => {
  const result = dedupeItems([
    item({ score: 30, url: "https://example.com/item?ref=one" }),
    item({ score: 90, url: "https://example.com/item#readme" }),
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].score, 90);
});

test("focus order contains official coverage and at least two agent items", () => {
  const candidates = [
    item({ id: "one", url: "https://example.com/1", score: 99 }),
    item({ id: "two", url: "https://example.com/2", score: 98 }),
    item({
      id: "official",
      url: "https://official.example/news",
      title: "Official update",
      source: "Official",
      sourceType: "official",
      category: "official",
      score: 50,
    }),
    item({
      id: "agent-two",
      url: "https://example.com/agent-two",
      score: 60,
    }),
    item({
      id: "tool",
      url: "https://example.com/tool",
      category: "tooling",
      score: 95,
    }),
    item({
      id: "hot",
      url: "https://example.com/hot",
      category: "ai-hot",
      score: 94,
    }),
  ];

  const focus = orderIssue(candidates).slice(0, 5);
  assert.ok(focus.some((entry) => entry.sourceType === "official"));
  assert.ok(focus.filter((entry) => entry.category === "agent-tech").length >= 2);
});

test("publication gate rejects malformed and undersized issues", () => {
  const errors = validateIssue({
    date: "not-a-date",
    generatedAt: now.toISOString(),
    items: [item({ url: "http://unsafe.example/item" })],
    sourceHealth: {},
  });
  assert.ok(errors.includes("invalid date"));
  assert.ok(errors.includes("too few items"));
  assert.ok(errors.some((error) => error.startsWith("unsafe url")));
});
