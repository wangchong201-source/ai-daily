import Link from "next/link";
import { IssueHero } from "@/components/IssueHero";
import { NewsCard } from "@/components/NewsCard";
import { formatIssueDate, getIssue } from "@/lib/data";
import {
  categoryLabels,
  type NewsCategory,
} from "@/lib/types";

const sections: NewsCategory[] = [
  "agent-tech",
  "ai-hot",
  "new-project",
  "tooling",
  "official",
];

export default async function Home() {
  const issue = await getIssue();

  if (!issue) {
    return (
      <main className="empty-state">
        <p className="eyebrow">AI DAILY</p>
        <h1>今日数据正在生成</h1>
        <p>自动审核通过后，本期日报会出现在这里。</p>
      </main>
    );
  }

  return (
    <main>
      <IssueHero issue={issue} />

      <section className="digest-intro">
        <div>
          <p className="eyebrow">DAILY BRIEFING</p>
          <h2>今天，共筛选出 {issue.items.length} 条值得关注的信号</h2>
        </div>
        <p>
          我们不改写来源、不制造结论。每条信息保留原始描述，并公开上榜依据，
          让你用更少时间完成自己的判断。
        </p>
      </section>

      <div className="sections">
        {sections.map((category) => {
          const categoryItems = issue.items.filter(
            (item) => item.category === category,
          );
          if (categoryItems.length === 0) return null;

          return (
            <section className="category-section" key={category}>
              <div className="section-heading">
                <h2>{categoryLabels[category]}</h2>
                <span>{String(categoryItems.length).padStart(2, "0")}</span>
              </div>
              <div className="card-grid">
                {categoryItems.map((item) => (
                  <NewsCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="archive-cta">
        <div>
          <p className="eyebrow">KEEP THE CONTEXT</p>
          <h2>热点会过去，脉络会留下。</h2>
          <p>{formatIssueDate(issue.date)} 的完整记录已进入日报归档。</p>
        </div>
        <Link href="/archive">查看历史日报 <span>→</span></Link>
      </section>
    </main>
  );
}
