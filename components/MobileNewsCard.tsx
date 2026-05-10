import { getLocalizedArticle, type NewsArticle } from '../data/newsArticles';

export function MobileNewsCard({
  article,
  lang,
  onClick,
}: {
  article: NewsArticle;
  lang: string;
  onClick: () => void;
}) {
  const { title } = getLocalizedArticle(article, lang);

  return (
    <div
      className="flex items-start gap-3 py-3 border-b border-gray-100 dark:border-white/[0.06] cursor-pointer active:opacity-70 transition-opacity"
      onClick={onClick}
    >
      {/* Left: meta + title */}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-gray-400 dark:text-white/40 uppercase tracking-wide mb-1">
          {article.category}
        </p>
        <p className="text-[14px] font-semibold leading-snug text-foreground line-clamp-2 mb-1.5">
          {title}
        </p>
        <p className="text-[12px] text-gray-400 dark:text-white/40">
          {article.date}
        </p>
      </div>
      {/* Right: thumbnail */}
      <div className="w-[72px] h-[56px] shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-white/5">
        <img
          src={article.image}
          alt=""
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>
    </div>
  );
}
