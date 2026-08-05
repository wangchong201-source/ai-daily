import { createHash } from "node:crypto";

const agentTerms = [
  "agent",
  "agentic",
  "multi-agent",
  "mcp",
  "model context protocol",
  "tool calling",
  "computer use",
  "browser automation",
];

const categoryTerms = {
  "agent-tech": agentTerms,
  "ai-hot": ["artificial intelligence", "generative ai", "foundation model", "multimodal"],
  "new-project": ["new", "launch", "release", "open source"],
  tooling: ["framework", "sdk", "library", "platform", "workflow", "rag"],
};

export function stableId(url) {
  return createHash("sha256").update(url).digest("hex").slice(0, 16);
}

export function normalizedText(value = "") {
  return value
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, " ")
    .trim();
}

export function classifyItem(item) {
  if (item.sourceType === "official") return "official";
  const haystack = normalizedText(
    [item.title, item.descriptionOriginal, ...(item.topics ?? [])].join(" "),
  );

  for (const [category, terms] of Object.entries(categoryTerms)) {
    if (terms.some((term) => haystack.includes(term))) return category;
  }

  return item.isNew ? "new-project" : "ai-hot";
}

export function scoreItem(item, now = new Date()) {
  const haystack = normalizedText(
    [item.title, item.descriptionOriginal, ...(item.topics ?? [])].join(" "),
  );
  const relevantMatches = new Set(
    [...agentTerms, ...Object.values(categoryTerms).flat()].filter((term) =>
      haystack.includes(term),
    ),
  ).size;
  const relevance = Math.min(30, 8 + relevantMatches * 4);

  const ageHours = Math.max(
    0,
    (now.getTime() - new Date(item.publishedAt).getTime()) / 3_600_000,
  );
  const recency = Math.max(0, 30 * (1 - ageHours / (24 * 7)));

  const stars = item.metrics?.stars ?? 0;
  const starDelta = item.metrics?.starDelta24h ?? 0;
  const momentum = Math.min(
    25,
    Math.log10(stars + 1) * 4 + Math.log10(starDelta + 1) * 3,
  );

  const authority =
    item.sourceType === "official" || item.isWatchlist ? 15 : 6;

  return Math.round(Math.min(100, relevance + recency + momentum + authority));
}

export function buildSignals(item) {
  const signals = [];
  if (item.sourceType === "official") signals.push("官方来源");
  if (item.isWatchlist) signals.push("重点关注项目");
  if ((item.metrics?.starDelta24h ?? 0) > 0) {
    signals.push("24h Star 增长");
  }
  if (item.isRelease) signals.push("新 Release");
  if (item.isNew) signals.push("近期新项目");

  const haystack = normalizedText(
    [item.title, item.descriptionOriginal, ...(item.topics ?? [])].join(" "),
  );
  if (agentTerms.some((term) => haystack.includes(term))) {
    signals.push("Agent 主题匹配");
  }

  return [...new Set(signals)].slice(0, 3);
}

export function dedupeItems(items) {
  const byUrl = new Map();

  for (const item of items) {
    const key = item.url.replace(/[?#].*$/, "").replace(/\/$/, "").toLowerCase();
    const existing = byUrl.get(key);
    if (!existing || item.score > existing.score) byUrl.set(key, item);
  }

  return [...byUrl.values()];
}

export function orderIssue(items, maxItems = 20) {
  const sorted = dedupeItems(items).sort(
    (a, b) => b.score - a.score || a.title.localeCompare(b.title),
  );
  const focus = [];

  for (const item of sorted) {
    const sourceCount = focus.filter((entry) => entry.source === item.source).length;
    if (sourceCount < 2) focus.push(item);
    if (focus.length === 5) break;
  }

  const official = sorted.find((item) => item.sourceType === "official");
  if (official && !focus.some((item) => item.id === official.id)) {
    focus[focus.length - 1] = official;
  }

  const agents = sorted.filter((item) => item.category === "agent-tech");
  while (
    focus.filter((item) => item.category === "agent-tech").length < 2 &&
    agents.length > 0
  ) {
    const candidate = agents.find(
      (item) => !focus.some((entry) => entry.id === item.id),
    );
    if (!candidate) break;
    const replaceAt = [...focus]
      .reverse()
      .findIndex((item) => item.category !== "agent-tech");
    if (replaceAt < 0) break;
    focus[focus.length - 1 - replaceAt] = candidate;
  }

  const focusIds = new Set(focus.map((item) => item.id));
  return [
    ...focus,
    ...sorted.filter((item) => !focusIds.has(item.id)),
  ].slice(0, maxItems);
}

export function validateIssue(issue, minimumItems = 5) {
  const errors = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issue.date)) errors.push("invalid date");
  if (issue.items.length < minimumItems) errors.push("too few items");
  if (issue.items.length > 20) errors.push("too many items");

  const ids = new Set();
  const urls = new Set();

  for (const item of issue.items) {
    if (!item.id || !item.title || !item.url || !item.source || !item.publishedAt) {
      errors.push(`missing required field: ${item.id || item.url || "unknown"}`);
    }
    if (!item.url.startsWith("https://")) errors.push(`unsafe url: ${item.url}`);
    if (ids.has(item.id)) errors.push(`duplicate id: ${item.id}`);
    if (urls.has(item.url)) errors.push(`duplicate url: ${item.url}`);
    if (item.descriptionOriginal.length > 320) {
      errors.push(`description too long: ${item.id}`);
    }
    ids.add(item.id);
    urls.add(item.url);
  }

  return errors;
}
