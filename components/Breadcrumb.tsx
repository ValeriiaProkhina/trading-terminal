import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from './ui/utils';

export type BreadcrumbItem = {
  label: string;
  /** Omit on the current page (last segment). */
  to?: string;
};

type BreadcrumbProps = {
  items: BreadcrumbItem[];
  className?: string;
  /** Localized `aria-label` for the `<nav>`. */
  ariaLabel?: string;
};

/**
 * Reusable breadcrumbs: links use React Router; last item is plain text with `aria-current="page"`.
 */
export function Breadcrumb({ items, className, ariaLabel = 'Breadcrumb' }: BreadcrumbProps) {
  if (!items.length) return null;

  return (
    <nav aria-label={ariaLabel} className={cn(className)}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm text-muted-foreground">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          const showLink = !isLast && item.to;

          return (
            <li key={`${item.label}-${i}`} className="inline-flex max-w-full items-center gap-1">
              {i > 0 && (
                <ChevronRight className="size-3.5 shrink-0 text-muted-foreground/50" strokeWidth={2} aria-hidden />
              )}
              {showLink ? (
                <Link
                  to={item.to!}
                  className="truncate rounded-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  className={cn(
                    'truncate',
                    /* Current page: light gray from tailwind theme (inputUnderline #9ca3af) */
                    isLast && 'font-medium text-inputUnderline'
                  )}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
