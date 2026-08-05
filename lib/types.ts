export type NewsCategory =
  | "ai-hot"
  | "agent-tech"
  | "new-project"
  | "tooling"
  | "official";

export type SourceType = "github" | "official";

export interface NewsMetrics {
  stars: number;
  starDelta24h: number;
  forks: number;
}

export interface NewsItem {
  id: string;
  title: string;
  descriptionOriginal: string;
  url: string;
  source: string;
  sourceType: SourceType;
  category: NewsCategory;
  publishedAt: string;
  collectedAt: string;
  language: string;
  score: number;
  signals: string[];
  metrics?: NewsMetrics;
}

export interface SourceHealth {
  status: "ok" | "skipped" | "failed";
  count: number;
}

export interface DailyIssue {
  date: string;
  generatedAt: string;
  items: NewsItem[];
  sourceHealth: Record<string, SourceHealth>;
}

export interface ArchiveEntry {
  date: string;
  generatedAt: string;
  itemCount: number;
  leadTitle: string;
}

export interface ArchiveIndex {
  latest: string;
  issues: ArchiveEntry[];
}

export const categoryLabels: Record<NewsCategory, string> = {
  "ai-hot": "AI 热点",
  "agent-tech": "Agent 技术",
  "new-project": "新项目",
  tooling: "工具与框架",
  official: "官方更新",
};
