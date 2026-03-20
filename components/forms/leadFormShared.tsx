import { type ComponentProps } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { cn } from '../ui/utils';
import {
  LoginFilledInput,
  LoginFilledTextarea,
  loginFilledShellClassNames,
} from './LoginFilledField';

/** Страны, совпадающие с языками сайта (en → UK, ru, es, pl). */
export const LEAD_FORM_COUNTRIES = [
  { value: 'gb', label: 'United Kingdom' },
  { value: 'ru', label: 'Russia' },
  { value: 'es', label: 'Spain' },
  { value: 'pl', label: 'Poland' },
] as const;

/** @deprecated Use Login-filled fields; kept for rare overrides */
export const FIELD_BG =
  'h-[50px] rounded-lg border border-gray-200 bg-[#F3F4F6] px-3 pt-5 pb-2 text-sm text-foreground shadow-none focus-visible:border-primary/40 focus-visible:ring-2 focus-visible:ring-primary/25';

export function FloatingField({
  id,
  label,
  className,
  ...props
}: ComponentProps<typeof LoginFilledInput> & { className?: string }) {
  return (
    <div className={cn('w-full', className)}>
      <LoginFilledInput id={id} label={label} {...props} />
    </div>
  );
}

export function FloatingTextarea({
  id,
  label,
  className,
  ...props
}: ComponentProps<typeof LoginFilledTextarea> & { className?: string }) {
  return (
    <LoginFilledTextarea id={id} label={label} wrapperClassName={className} {...props} />
  );
}

export function SubmitArrow() {
  return (
    <span className="btn-chevron-wrap btn-chevron-wrap-5">
      <span className="inline-flex btn-chevron-reveal">
        <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </span>
    </span>
  );
}

export const CONSENT_EXT_TEXT =
  "I consent to be contacted by EXT LTD regarding products and services, in accordance with the company's privacy policy.";

export function CountrySelectField({
  id,
  label,
  value,
  onValueChange,
  contentZClass = 'z-[110]',
}: {
  id: string;
  label: string;
  value: string;
  onValueChange: (v: string) => void;
  contentZClass?: string;
}) {
  return (
    <div className="InputWrapper w-full">
      <div className="relative w-full">
        <div className={loginFilledShellClassNames(false)}>
          {/* Один стиль с инпутами: подпись всегда сверху (как shrink), без конфликта с placeholder */}
          <span className="pointer-events-none absolute left-4 top-2 z-[1] text-xs font-medium text-primary">
            {label}
          </span>
          <Select value={value || undefined} onValueChange={onValueChange}>
            <SelectTrigger
              id={id}
              className={cn(
                'relative z-[2] !h-14 min-h-14 w-full rounded-none border-0 bg-transparent px-4 pb-2.5 pt-6 text-left text-base text-loginText shadow-none',
                'focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0',
                'data-[size=default]:!h-14',
                '[&_svg]:text-muted',
                !value && 'text-muted',
              )}
            >
              <SelectValue placeholder=" " />
            </SelectTrigger>
            <SelectContent
              className={cn(
                'max-h-[min(280px,70vh)] border border-gray-200 bg-white text-foreground shadow-lg dark:border-gray-700 dark:bg-gray-950',
                contentZClass,
              )}
            >
              {LEAD_FORM_COUNTRIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
