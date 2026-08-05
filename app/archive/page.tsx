import type { Metadata } from "next";
import Link from "next/link";
import { formatIssueDate, getArchive } from "@/lib/data";

export const metadata: Metadata = {
  title: "历史归档",
};

export default async function ArchivePage() {
  const archive = await getArchive();

  return (
    <main className="archive-page">
      <header className="page-heading">
        <p className="eyebrow">THE ARCHIVE</p>
        <h1>AI 日报归档</h1>
        <p>按时间回看 AI 热点与 Agent 技术的每日变化。</p>
      </header>

      <div className="archive-list">
        {archive.issues.map((issue, index) => (
          <Link
            className="archive-row"
            href={`/daily/${issue.date}`}
            key={issue.date}
          >
            <span className="archive-index">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              <strong>{formatIssueDate(issue.date)}</strong>
              <small>{issue.leadTitle}</small>
            </span>
            <span className="archive-count">{issue.itemCount} 条</span>
            <span className="archive-arrow">↗</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
