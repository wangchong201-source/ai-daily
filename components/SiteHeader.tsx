import Link from "next/link";

export function SiteHeader() {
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
          <Link href="/">今日</Link>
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
