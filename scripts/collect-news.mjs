import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  buildSignals,
  classifyItem,
  orderIssue,
  scoreItem,
  stableId,
  validateIssue,
} from "./lib/news-rules.mjs";

const now = new Date();
const generatedAt = now.toISOString();
const date = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(now);
const sevenDaysAgo = new Date(now.getTime() - 7 * 86_400_000)
  .toISOString()
  .slice(0, 10);

const githubToken = process.env.GITHUB_TOKEN;
const githubHeaders = {
  accept: "application/vnd.github+json",
  "x-github-api-version": "2022-11-28",
  "user-agent": "ai-daily-collector",
  ...(githubToken ? { authorization: `Bearer ${githubToken}` } : {}),
};

const queries = [
  "topic:ai-agent",
  "topic:llm-agent",
  "topic:generative-ai",
  "topic:model-context-protocol",
  "topic:rag",
];

const watchlist = [
  "openai/openai-agents-python",
  "langchain-ai/langgraph",
  "microsoft/autogen",
  "crewAIInc/crewAI",
  "run-llama/llama_index",
  "modelcontextprotocol/servers",
  "browser-use/browser-use",
  "All-Hands-AI/OpenHands",
  "e2b-dev/awesome-ai-agents",
  "Shubhamsaboo/awesome-llm-apps",
];

const feeds = [
  {
    name: "OpenAI 官方",
    url: "https://openai.com/news/rss.xml",
  },
  {
    name: "Google DeepMind 官方",
    url: "https://deepmind.google/blog/rss.xml",
  },
  {
    name: "Hugging Face 官方",
    url: "https://huggingface.co/blog/feed.xml",
  },
];

function decodeEntities(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function trimDescription(value = "") {
  const clean = decodeEntities(value);
  return clean.length > 317 ? `${clean.slice(0, 317)}…` : clean;
}

function tagValue(block, tag) {
  const match = block.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i"),
  );
  return match ? decodeEntities(match[1]) : "";
}

function parseFeed(xml, source) {
  const blocks = [
    ...(xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? []),
    ...(xml.match(/<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi) ?? []),
  ].slice(0, 8);

  return blocks
    .map((block) => {
      const title = tagValue(block, "title");
      const href =
        block.match(/<link[^>]+href=["']([^"']+)["']/i)?.[1] ??
        tagValue(block, "link") ??
        tagValue(block, "guid");
      const publishedAt =
        tagValue(block, "pubDate") ||
        tagValue(block, "published") ||
        tagValue(block, "updated");
      const description =
        tagValue(block, "description") ||
        tagValue(block, "summary") ||
        tagValue(block, "content");

      if (!title || !href || !publishedAt) return null;
      return {
        id: stableId(href),
        title,
        descriptionOriginal: trimDescription(description || title),
        url: href,
        source: source.name,
        sourceType: "official",
        topics: [],
        publishedAt: new Date(publishedAt).toISOString(),
        collectedAt: generatedAt,
        language: "en",
        isWatchlist: true,
      };
    })
    .filter(Boolean);
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: githubHeaders });
  if (!response.ok) {
    throw new Error(`GitHub ${response.status}: ${url}`);
  }
  return response.json();
}

async function fetchGithub(previousState) {
  const records = new Map();

  for (const query of queries) {
    const params = new URLSearchParams({
      q: `${query} pushed:>=${sevenDaysAgo} stars:>=20`,
      sort: "stars",
      order: "desc",
      per_page: "10",
    });
    const result = await fetchJson(
      `https://api.github.com/search/repositories?${params}`,
    );
    for (const repo of result.items ?? []) records.set(repo.full_name, repo);
  }

  for (const name of watchlist) {
    try {
      const repo = await fetchJson(`https://api.github.com/repos/${name}`);
      records.set(repo.full_name, repo);
    } catch (error) {
      console.warn(String(error));
    }
  }

  return [...records.values()].map((repo) => {
    const previousStars = previousState.repositories?.[repo.full_name]?.stars;
    const starDelta24h =
      typeof previousStars === "number"
        ? Math.max(0, repo.stargazers_count - previousStars)
        : 0;
    const raw = {
      id: stableId(repo.html_url),
      title: repo.full_name,
      descriptionOriginal: trimDescription(
        repo.description || "No repository description provided.",
      ),
      url: repo.html_url,
      source: `GitHub · ${repo.owner.login}`,
      sourceType: "github",
      topics: repo.topics ?? [],
      publishedAt: repo.pushed_at || repo.updated_at,
      collectedAt: generatedAt,
      language: "en",
      metrics: {
        stars: repo.stargazers_count,
        starDelta24h,
        forks: repo.forks_count,
      },
      isWatchlist: watchlist.includes(repo.full_name),
      isNew: new Date(repo.created_at) >= new Date(`${sevenDaysAgo}T00:00:00Z`),
    };
    const category = classifyItem(raw);
    const item = { ...raw, category };
    return {
      ...item,
      score: scoreItem(item, now),
      signals: buildSignals(item),
    };
  });
}

async function fetchOfficial() {
  const items = [];
  const health = {};

  for (const source of feeds) {
    try {
      const response = await fetch(source.url, {
        headers: { "user-agent": "ai-daily-collector" },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const parsed = parseFeed(await response.text(), source)
        .filter((item) => new Date(item.publishedAt) >= new Date(`${sevenDaysAgo}T00:00:00Z`))
        .map((raw) => {
          const item = { ...raw, category: "official" };
          return {
            ...item,
            score: scoreItem(item, now),
            signals: buildSignals(item),
          };
        });
      items.push(...parsed);
      health[source.name] = { status: "ok", count: parsed.length };
    } catch (error) {
      console.warn(`${source.name}: ${String(error)}`);
      health[source.name] = { status: "failed", count: 0 };
    }
  }

  return { items, health };
}

async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(resolve(path), "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJsonAtomic(path, value) {
  const absolute = resolve(path);
  await mkdir(dirname(absolute), { recursive: true });
  const temporary = `${absolute}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporary, absolute);
}

const previousState = await readJson("data/state.json", { repositories: {} });
const githubItems = await fetchGithub(previousState);
const official = await fetchOfficial();
const items = orderIssue([...githubItems, ...official.items]);

const issue = {
  date,
  generatedAt,
  items,
  sourceHealth: {
    github: { status: "ok", count: githubItems.length },
    ...official.health,
  },
};

const validationErrors = validateIssue(issue);
if (validationErrors.length > 0) {
  throw new Error(`Publication blocked: ${validationErrors.join("; ")}`);
}

const existingIndex = await readJson("data/index.json", {
  latest: date,
  issues: [],
});
const archiveEntry = {
  date,
  generatedAt,
  itemCount: items.length,
  leadTitle: items[0].title,
};
const index = {
  latest: date,
  issues: [
    archiveEntry,
    ...existingIndex.issues.filter((entry) => entry.date !== date),
  ].slice(0, 365),
};
const state = {
  capturedAt: generatedAt,
  repositories: Object.fromEntries(
    githubItems.map((item) => [
      item.title,
      {
        stars: item.metrics.stars,
        forks: item.metrics.forks,
        capturedAt: generatedAt,
      },
    ]),
  ),
};

await writeJsonAtomic(`data/daily/${date}.json`, issue);
await writeJsonAtomic("data/index.json", index);
await writeJsonAtomic("data/state.json", state);

console.log(
  `Published ${date}: ${items.length} items from ${githubItems.length} GitHub candidates and ${official.items.length} official updates.`,
);
