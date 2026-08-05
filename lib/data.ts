import { sampleArchive, sampleIssue } from "./sample-data";
import type { ArchiveIndex, DailyIssue } from "./types";

const remoteBase = process.env.AI_DAILY_DATA_BASE_URL?.replace(/\/$/, "");

async function fetchJson<T>(path: string): Promise<T | null> {
  if (!remoteBase) return null;

  try {
    const response = await fetch(`${remoteBase}/${path}`, {
      headers: { accept: "application/json" },
    });

    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function getArchive(): Promise<ArchiveIndex> {
  return (await fetchJson<ArchiveIndex>("data/index.json")) ?? sampleArchive;
}

export async function getIssue(date?: string): Promise<DailyIssue | null> {
  const archive = await getArchive();
  const requestedDate = date ?? archive.latest;
  const remoteIssue = await fetchJson<DailyIssue>(
    `data/daily/${requestedDate}.json`,
  );

  if (remoteIssue) return remoteIssue;
  return requestedDate === sampleIssue.date ? sampleIssue : null;
}

export function formatIssueDate(date: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date(`${date}T00:00:00+08:00`));
}

export function formatTime(date: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat("zh-CN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function issueByCategory(issue: DailyIssue) {
  return Map.groupBy(issue.items, (item) => item.category);
}
