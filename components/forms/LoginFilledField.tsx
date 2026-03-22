import {
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '../ui/utils';

/** MuiFilledInput-root: filled bg, top rounded, bottom border → primary on focus */
export function loginFilledShellClassNames(invalid?: boolean) {
  return cn(
    'relative overflow-hidden rounded-t border-b-2 bg-inputFilledBg transition-colors hover:bg-inputFilledHover',
    invalid
      ? 'border-destructive focus-within:border-destructive'
      : 'border-inputUnderline focus-within:border-primary',
  );
}

/**
 * Fintech lead / sidebar fields: light surface, gray border, primary focus ring.
 * Mirrors: bg-gray-50, border-gray-200, hover:border-gray-300, focus-within:bg-white + ring.
 */
export function loginFintechShellClassNames(invalid?: boolean) {
  return cn(
    'relative min-h-[52px] overflow-hidden rounded-lg border bg-gray-50',
    'transition-all duration-200',
    // Always use the same green shadow on focus — error state shown via border only
    'focus-within:bg-white focus-within:outline-none focus-within:shadow-[0_0_0_2px_rgba(3,89,74,0.18)]',
    invalid
      ? 'border-destructive focus-within:border-destructive'
      : 'border-gray-200 hover:border-primary/30 focus-within:border-primary/30',
  );
}

const filledInputClass =
  'MuiInputBase-input MuiFilledInput-input block h-14 w-full bg-transparent px-4 pb-2 pt-6 text-base text-loginText outline-none disabled:cursor-not-allowed disabled:opacity-60 read-only:opacity-90';

const fintechInputClass =
  'block min-h-[52px] w-full bg-transparent px-4 pb-2.5 pt-5 text-base text-gray-900 outline-none focus:outline-none focus-visible:outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-60 read-only:opacity-90';

export type LoginFilledInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'placeholder' | 'className'
> & {
  id: string;
  label: string;
  /** Extra classes on the native input */
  inputClassName?: string;
  /** Right slot (spinner, checkmark) — adds horizontal padding on the input */
  endAdornment?: ReactNode;
  /** Error / invalid: destructive underline */
  invalid?: boolean;
  /** Flat fintech sidebar / lead forms */
  appearance?: 'mui' | 'fintech';
};

/**
 * MUI Filled–style input (same as Login):
 * InputWrapper → filled shell → input + animated label (+ optional end adornment).
 */
export function LoginFilledInput({
  id,
  label,
  name,
  type = 'text',
  value,
  onChange,
  disabled,
  readOnly,
  autoComplete,
  required,
  maxLength,
  minLength,
  onBlur,
  onFocus,
  'aria-invalid': ariaInvalid,
  endAdornment,
  inputClassName,
  invalid: invalidProp,
  appearance = 'mui',
  ...rest
}: LoginFilledInputProps) {
  const [focused, setFocused] = useState(false);
  const strValue = typeof value === 'string' ? value : String(value ?? '');
  const hasValue = strValue.length > 0;
  const shrink = focused || hasValue;
  const invalid =
    invalidProp === true || ariaInvalid === true || ariaInvalid === 'true';

  const shell =
    appearance === 'fintech'
      ? loginFintechShellClassNames(invalid)
      : loginFilledShellClassNames(invalid);
  const inputCls =
    appearance === 'fintech'
      ? cn(fintechInputClass, endAdornment && 'pr-11', inputClassName)
      : cn(filledInputClass, endAdornment && 'pr-11', inputClassName);
  const labelMuted = appearance === 'fintech' ? 'text-gray-400' : 'text-muted';
  const labelFloated = appearance === 'fintech' ? 'text-gray-500' : undefined;

  return (
    <div className="InputWrapper w-full">
      <div className="relative w-full">
        <div className={shell}>
          <input
            id={id}
            name={name ?? id}
            type={type}
            value={value}
            onChange={onChange}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            disabled={disabled}
            readOnly={readOnly}
            placeholder=""
            autoComplete={autoComplete}
            required={required}
            maxLength={maxLength}
            minLength={minLength}
            aria-invalid={ariaInvalid}
            className={inputCls}
            {...rest}
          />
          <label
            htmlFor={id}
            data-shrink={shrink}
            className={cn(
              'pointer-events-none absolute left-4 origin-top-left transition-all duration-200',
              shrink
                ? cn(
                    'top-2 text-xs font-medium',
                    labelFloated ?? 'text-primary',
                  )
                : cn('top-1/2 -translate-y-1/2 text-base', labelMuted),
            )}
          >
            {label}
          </label>
          {endAdornment ? (
            <span className="pointer-events-none absolute right-4 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center">
              {endAdornment}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export type LoginFilledPasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'placeholder' | 'className' | 'type'
> & {
  id: string;
  label: string;
  showPassword: boolean;
  onTogglePassword: () => void;
  invalid?: boolean;
  appearance?: 'mui' | 'fintech';
};

/** Password field with visibility toggle (Login page). */
export function LoginFilledPasswordField({
  id,
  label,
  name,
  value,
  onChange,
  disabled,
  autoComplete = 'current-password',
  required,
  maxLength,
  minLength,
  onBlur,
  onFocus,
  showPassword,
  onTogglePassword,
  title,
  invalid = false,
  appearance = 'mui',
}: LoginFilledPasswordFieldProps) {
  const [focused, setFocused] = useState(false);
  const strValue = typeof value === 'string' ? value : String(value ?? '');
  const hasValue = strValue.length > 0;
  const shrink = focused || hasValue;

  const shell =
    appearance === 'fintech' ? loginFintechShellClassNames(invalid) : loginFilledShellClassNames(invalid);
  const inputCls = appearance === 'fintech' ? cn(fintechInputClass, 'pr-11') : cn(filledInputClass, 'pr-11');
  const labelMuted = appearance === 'fintech' ? 'text-gray-400' : 'text-muted';
  const labelFloated = appearance === 'fintech' ? 'text-gray-500' : undefined;

  return (
    <div className="InputWrapper w-full">
      <div className="relative w-full">
        <div className={shell}>
          <input
            id={id}
            name={name ?? id}
            type={showPassword ? 'text' : 'password'}
            value={value}
            onChange={onChange}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            disabled={disabled}
            placeholder=""
            autoComplete={autoComplete}
            required={required}
            maxLength={maxLength}
            minLength={minLength}
            title={title}
            className={inputCls}
          />
          <label
            htmlFor={id}
            data-shrink={shrink}
            className={cn(
              'pointer-events-none absolute left-4 origin-top-left transition-all duration-200',
              shrink
                ? cn(
                    'top-2 text-xs font-medium',
                    labelFloated ?? 'text-primary',
                  )
                : cn('top-1/2 -translate-y-1/2 text-base', labelMuted),
            )}
          >
            {label}
          </label>
          <button
            type="button"
            onClick={onTogglePassword}
            className={cn(
              'absolute right-4 top-1/2 -translate-y-1/2',
              appearance === 'fintech'
                ? 'text-gray-400 hover:text-gray-900'
                : 'text-muted-foreground hover:text-foreground',
            )}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}

const filledTextareaClass =
  'MuiInputBase-input MuiFilledInput-input block min-h-[120px] w-full resize-y bg-transparent px-4 pb-3 pt-8 text-base text-loginText outline-none disabled:cursor-not-allowed disabled:opacity-60 read-only:opacity-90';

const fintechTextareaClass =
  'block min-h-[120px] w-full resize-y bg-transparent px-4 pb-3 pt-7 text-base text-gray-900 outline-none focus:outline-none focus-visible:outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-60 read-only:opacity-90';

export type LoginFilledTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'placeholder' | 'className'
> & {
  id: string;
  label: string;
  wrapperClassName?: string;
  invalid?: boolean;
  appearance?: 'mui' | 'fintech';
};

export function LoginFilledTextarea({
  id,
  label,
  value,
  onChange,
  disabled,
  readOnly,
  rows = 4,
  onBlur,
  onFocus,
  'aria-invalid': ariaInvalid,
  wrapperClassName,
  invalid: invalidProp,
  appearance = 'mui',
  ...rest
}: LoginFilledTextareaProps) {
  const [focused, setFocused] = useState(false);
  const strValue = typeof value === 'string' ? value : String(value ?? '');
  const hasValue = strValue.length > 0;
  const shrink = focused || hasValue;
  const invalid =
    invalidProp === true || ariaInvalid === true || ariaInvalid === 'true';

  const shell =
    appearance === 'fintech'
      ? loginFintechShellClassNames(invalid)
      : loginFilledShellClassNames(invalid);
  const taClass = appearance === 'fintech' ? fintechTextareaClass : filledTextareaClass;
  const labelMuted = appearance === 'fintech' ? 'text-gray-400' : 'text-muted';
  const labelFloated = appearance === 'fintech' ? 'text-gray-500' : undefined;

  return (
    <div className={cn('InputWrapper w-full', wrapperClassName)}>
      <div className="relative w-full">
        <div className={shell}>
          <textarea
            id={id}
            value={value}
            onChange={onChange}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              onBlur?.(e);
            }}
            disabled={disabled}
            readOnly={readOnly}
            rows={rows}
            placeholder=""
            aria-invalid={ariaInvalid}
            className={taClass}
            {...rest}
          />
          <label
            htmlFor={id}
            data-shrink={shrink}
            className={cn(
              'pointer-events-none absolute left-4 origin-top-left transition-all duration-200',
              shrink
                ? cn(
                    'top-2 text-xs font-medium',
                    labelFloated ?? 'text-primary',
                  )
                : cn(
                    'top-6 text-base -translate-y-1/2',
                    labelMuted,
                  ),
            )}
          >
            {label}
          </label>
        </div>
      </div>
    </div>
  );
}
