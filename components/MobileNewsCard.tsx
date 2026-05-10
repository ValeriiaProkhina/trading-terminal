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
        <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.06em] text-gray-600 dark:text-gray-300">
          {article.category}
        </p>
        <p className="mb-1.5 line-clamp-2 text-[14px] font-semibold leading-snug tracking-[-0.012em] text-gray-900 dark:text-white/[0.92]">
          {title}
        </p>
        <p className="text-[12px] text-gray-500 dark:text-white/50">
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
