import { ChevronRight } from 'lucide-react';
import { cn } from '../ui/utils';

export type FAQListItemProps = {
  title: string;
  onSelect?: () => void;
  className?: string;
};

export function FAQListItem({ title, onSelect, className }: FAQListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border border-transparent px-4 py-4 text-left transition-colors duration-200',
        'hover:bg-foreground/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAFAF9]',
        className,
      )}
    >
      <span className="min-w-0 flex-1 font-sans text-[15px] font-medium leading-snug text-content-heading sm:text-base">
        {title}
      </span>
      <ChevronRight
        className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-accent"
        strokeWidth={2}
        aria-hidden
      />
    </button>
  );
}
