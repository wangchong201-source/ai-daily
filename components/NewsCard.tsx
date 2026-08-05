import {
  categoryLabels,
  type NewsItem,
} from "@/lib/types";
import { compactNumber } from "@/lib/data";

interface NewsCardProps {
  item: NewsItem;
  rank?: number;
  featured?: boolean;
}

export function NewsCard({ item, rank, featured = false }: NewsCardProps) {
  const visibleSignals = item.signals.filter(
    (signal) => signal !== "Agent 主题匹配",
  );

  return (
    <article className={featured ? "news-card news-card-featured" : "news-card"}>
      <div className="card-topline">
        <span className={`category-tag category-${item.category}`}>
          {categoryLabels[item.category]}
        </span>
        {typeof rank === "number" ? (
          <span className="rank">#{String(rank).padStart(2, "0")}</span>
        ) : null}
      </div>

      <h3>
        <a href={item.url} target="_blank" rel="noreferrer">
          {item.title}
          <span className="external-mark" aria-hidden="true">
            ↗
          </span>
        </a>
      </h3>

      <p className="original-description" lang={item.language}>
        {item.descriptionOriginal}
      </p>

      <div
        className="signals"
        aria-label={visibleSignals.length > 0 ? "上榜理由" : undefined}
        aria-hidden={visibleSignals.length === 0 ? true : undefined}
      >
        {visibleSignals.map((signal) => (
          <span key={signal}>{signal}</span>
        ))}
      </div>

      <footer className="card-footer">
        <span>{item.source}</span>
        {item.metrics ? (
          <span className="metric-group">
            ★ {compactNumber(item.metrics.stars)}
          </span>
        ) : null}
      </footer>
    </article>
  );
}
