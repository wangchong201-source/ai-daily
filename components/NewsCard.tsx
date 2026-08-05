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

      {visibleSignals.length > 0 ? (
        <div className="signals" aria-label="上榜理由">
          {visibleSignals.map((signal) => (
            <span key={signal}>{signal}</span>
          ))}
        </div>
      ) : null}

      <footer className="card-footer">
        <span>{item.source}</span>
        <span className="metric-group">
          {item.metrics ? (
            <>
              <span>★ {compactNumber(item.metrics.stars)}</span>
              {item.metrics.starDelta24h > 0 ? (
                <span className="delta">
                  +{compactNumber(item.metrics.starDelta24h)} / 24h
                </span>
              ) : null}
            </>
          ) : (
            <span>指标待首次同步</span>
          )}
          <strong>{item.score}</strong>
        </span>
      </footer>
    </article>
  );
}
