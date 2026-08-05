import { formatIssueDate, formatTime } from "@/lib/data";
import type { DailyIssue } from "@/lib/types";
import { NewsCard } from "./NewsCard";

export function IssueHero({ issue }: { issue: DailyIssue }) {
  const [lead, ...rest] = issue.items.slice(0, 5);

  return (
    <section className="hero">
      <div className="hero-heading">
        <div>
          <p className="eyebrow">TODAY’S AI SIGNALS</p>
          <h1>穿过噪声，<br />看见今天真正重要的 AI 进展。</h1>
        </div>
        <div className="issue-meta">
          <span>{formatIssueDate(issue.date)}</span>
          <span>北京时间 {formatTime(issue.generatedAt)} 更新</span>
          <span>“想象力比知识更重要。”——爱因斯坦</span>
        </div>
      </div>

      <div className="focus-grid">
        <NewsCard item={lead} rank={1} featured />
        <div className="focus-list">
          {rest.map((item, index) => (
            <NewsCard key={item.id} item={item} rank={index + 2} />
          ))}
        </div>
      </div>
    </section>
  );
}
