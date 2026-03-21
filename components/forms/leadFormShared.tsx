import { type ComponentProps, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { cn } from '../ui/utils';
import {
  LoginFilledInput,
  LoginFilledPasswordField,
  LoginFilledTextarea,
  loginFilledShellClassNames,
  loginFintechShellClassNames,
} from './LoginFilledField';

/** Countries matching the 4 site languages. */
export const LEAD_FORM_COUNTRIES = [
  { value: 'gb', label: 'United Kingdom' },
  { value: 'ru', label: 'Russia' },
  { value: 'es', label: 'Spain' },
  { value: 'pl', label: 'Poland' },
] as const;

/** @deprecated — kept only for edge-case overrides */
export const FIELD_BG =
  'h-[50px] rounded-lg border border-gray-200 bg-gray-50 px-3 pt-5 pb-2 text-sm text-gray-900 shadow-none transition-all duration-200 placeholder:text-gray-400 hover:border-gray-300 focus-visible:border-primary focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/20';

/** Plain input classnames reference (floating-label fields use LoginFilledInput instead). */
export const FINTECH_INPUT_FIELD_CLASSNAMES =
  'h-[52px] w-full rounded-lg border border-gray-200 bg-gray-50 px-4 text-gray-900 placeholder:text-gray-400 transition-all duration-200 hover:border-gray-300 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/20 focus:outline-none';

export function FloatingField({
  id,
  label,
  className,
  appearance = 'mui',
  ...props
}: ComponentProps<typeof LoginFilledInput> & { className?: string; appearance?: 'mui' | 'fintech' }) {
  return (
    <div className={cn('w-full', className)}>
      <LoginFilledInput id={id} label={label} appearance={appearance} {...props} />
    </div>
  );
}

/** FloatingField variant with built-in eye toggle. */
export function FloatingPasswordField({
  id,
  label,
  className,
  appearance = 'mui',
  ...props
}: Omit<ComponentProps<typeof LoginFilledPasswordField>, 'showPassword' | 'onTogglePassword'> & {
  className?: string;
  appearance?: 'mui' | 'fintech';
}) {
  const [show, setShow] = useState(false);
  return (
    <div className={cn('w-full', className)}>
      <LoginFilledPasswordField
        id={id}
        label={label}
        appearance={appearance}
        showPassword={show}
        onTogglePassword={() => setShow((s) => !s)}
        {...props}
      />
    </div>
  );
}

export function FloatingTextarea({
  id,
  label,
  className,
  appearance = 'mui',
  ...props
}: ComponentProps<typeof LoginFilledTextarea> & { className?: string; appearance?: 'mui' | 'fintech' }) {
  return (
    <LoginFilledTextarea
      id={id}
      label={label}
      wrapperClassName={className}
      appearance={appearance}
      {...props}
    />
  );
}

/** Underline tabs (not segmented control) for Individual / Corporate */
export function LeadFormAccountTypeTabs({
  value,
  onValueChange,
  individualLabel,
  corporateLabel,
}: {
  value: 'individual' | 'corporate';
  onValueChange: (v: 'individual' | 'corporate') => void;
  individualLabel: string;
  corporateLabel: string;
}) {
  const tabClass = (active: boolean) =>
    cn(
      'pb-2 text-sm font-medium transition-colors',
      active
        ? 'border-b-2 border-primary text-foreground'
        : 'border-b-2 border-transparent text-muted-foreground hover:text-foreground',
    );

  return (
    <div className="mb-6 flex gap-6 border-b border-border">
      <button type="button" className={tabClass(value === 'individual')} onClick={() => onValueChange('individual')}>
        {individualLabel}
      </button>
      <button type="button" className={tabClass(value === 'corporate')} onClick={() => onValueChange('corporate')}>
        {corporateLabel}
      </button>
    </div>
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
  appearance = 'mui',
}: {
  id: string;
  label: string;
  value: string;
  onValueChange: (v: string) => void;
  contentZClass?: string;
  appearance?: 'mui' | 'fintech';
}) {
  const shell = appearance === 'fintech' ? loginFintechShellClassNames(false) : loginFilledShellClassNames(false);
  const triggerClass =
    appearance === 'fintech'
      ? cn(
          'relative z-[2] !h-[52px] min-h-[52px] w-full rounded-none border-0 bg-transparent px-4 pb-2 pt-5 text-left text-base shadow-none',
          'focus:ring-0 focus-visible:border-0 focus-visible:ring-0 focus-visible:ring-offset-0',
          'data-[size=default]:!h-[52px]',
          '[&_svg]:text-gray-400',
          'data-[placeholder]:text-gray-500',
          value ? 'text-gray-900' : 'text-gray-500',
        )
      : cn(
          'relative z-[2] !h-14 min-h-14 w-full rounded-none border-0 bg-transparent px-4 pb-2.5 pt-6 text-left text-base text-loginText shadow-none',
          'focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0',
          'data-[size=default]:!h-14',
          '[&_svg]:text-muted',
          !value && 'text-muted',
        );

  return (
    <div className="InputWrapper w-full">
      <div className="relative w-full">
        <div className={shell}>
          <span
            className={cn(
              'pointer-events-none absolute left-4 top-2 z-[1] text-xs font-medium',
              appearance === 'fintech' ? 'text-gray-500' : 'text-primary',
            )}
          >
            {label}
          </span>
          <Select value={value || undefined} onValueChange={onValueChange}>
            <SelectTrigger id={id} className={triggerClass}>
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
