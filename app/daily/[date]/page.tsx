import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsCard } from "@/components/NewsCard";
import { formatIssueDate, getIssue } from "@/lib/data";
import { categoryLabels } from "@/lib/types";

interface DailyPageProps {
  params: Promise<{ date: string }>;
}

export async function generateMetadata({
  params,
}: DailyPageProps): Promise<Metadata> {
  const { date } = await params;
  return { title: `${date} 日报` };
}

export default async function DailyPage({ params }: DailyPageProps) {
  const { date } = await params;
  const issue = await getIssue(date);
  if (!issue) notFound();

  return (
    <main className="daily-page">
      <header className="page-heading daily-heading">
        <p className="eyebrow">DAILY ISSUE · {issue.date}</p>
        <h1>{formatIssueDate(issue.date)}</h1>
        <p>
          {issue.items.length} 条信号，来自 GitHub 与官方来源。所有简介保留原文。
        </p>
      </header>

      <div className="daily-list">
        {issue.items.map((item, index) => (
          <div className="daily-item" key={item.id}>
            <div className="daily-item-index">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <small>{categoryLabels[item.category]}</small>
            </div>
            <NewsCard item={item} />
          </div>
        ))}
      </div>
    </main>
  );
}
