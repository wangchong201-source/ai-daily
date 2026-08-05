import Link from "next/link";

export default function NotFound() {
  return (
    <main className="empty-state">
      <p className="eyebrow">404 · NO SIGNAL</p>
      <h1>这期日报还不存在</h1>
      <p>可能尚未生成，或日期不在归档中。</p>
      <Link className="text-link" href="/archive">
        返回日报归档 →
      </Link>
    </main>
  );
}
