import { Link } from 'react-router-dom';
import { getLocalizedArticle, type NewsArticle } from '../../data/newsArticles';

export function PostCard({
  post,
  variant = 'default',
  lang = 'en',
}: {
  post: NewsArticle;
  variant?: 'default' | 'event';
  lang?: string;
}) {
  const showSchedule = variant === 'event';
  const { title, description } = getLocalizedArticle(post, lang);

  return (
    <article className="group flex h-full w-[85vw] min-w-[280px] flex-shrink-0 snap-center overflow-visible md:min-h-0 md:w-auto md:min-w-0">
      <Link
        to={`/news/${post.slug}`}
        state={{ pulseArticleBack: true }}
        className="flex h-full min-h-[100%] w-full flex-col overflow-hidden rounded-3xl border border-gray-200 bg-white text-left text-inherit no-underline shadow-sm outline-none ring-0 transition-all duration-300 visited:text-inherit hover:-translate-y-1 hover:shadow-md motion-reduce:transition-colors motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2"
      >
        <div className="relative aspect-video shrink-0 overflow-hidden rounded-t-3xl bg-muted/20 after:pointer-events-none after:absolute after:inset-0 after:bg-gradient-to-t after:from-black/10 after:to-transparent">
          <img
            src={post.image}
            alt=""
            className="h-full w-full object-cover brightness-[0.92] transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            onError={(e) => {
              const img = e.currentTarget;
              if (img.dataset.pulseImgFallback === '1') return;
              img.dataset.pulseImgFallback = '1';
              img.src = '/images/fallback.jpg';
            }}
          />
        </div>
        <div className="flex min-h-0 flex-1 flex-col bg-white px-4 pb-5 pt-3">
          <h3 className="mb-2 line-clamp-2 font-heading text-[17px] font-semibold leading-snug text-foreground lg:text-[18px]">
            {post.title}
          </h3>
          {showSchedule ? (
            <p className="mb-2 text-[13px] font-semibold leading-snug tracking-tight text-primary">
              <time dateTime={post.dateIso}>{post.eventSchedule ?? post.date}</time>
            </p>
          ) : null}
          <p className="mb-2 min-h-0 flex-1 text-[15px] font-normal leading-body text-gray-500 line-clamp-2">
            {description}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-[12px] text-gray-500">
            <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              {post.category}
            </span>
            {showSchedule ? null : (
              <>
                <span aria-hidden className="text-gray-300">
                  ·
                </span>
                <time dateTime={post.dateIso}>{post.date}</time>
              </>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
