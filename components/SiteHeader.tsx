import Link from "next/link";
import { formatIssueDate } from "@/lib/data";
import type { ArchiveEntry } from "@/lib/types";

export function SiteHeader({ issues }: { issues: ArchiveEntry[] }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" href="/" aria-label="AI 日报首页">
          <span className="brand-mark">AI</span>
          <span className="brand-copy">
            <strong>AI 日报</strong>
            <small>Daily signal for builders</small>
          </span>
        </Link>
        <nav className="primary-nav" aria-label="主导航">
          <details className="date-picker">
            <summary>日期</summary>
            <div className="date-picker-menu">
              <strong>选择日报日期</strong>
              {issues.map((issue, index) => (
                <Link href={`/daily/${issue.date}`} key={issue.date}>
                  <span>{formatIssueDate(issue.date)}</span>
                  {index === 0 ? <small>最新</small> : null}
                </Link>
              ))}
            </div>
          </details>
          <Link href="/archive">归档</Link>
          <a
            href="https://github.com/topics/ai-agent"
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>
        </nav>
      </div>
    </header>
  );
}
