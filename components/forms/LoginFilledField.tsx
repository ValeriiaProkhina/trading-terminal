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

const filledInputClass =
  'MuiInputBase-input MuiFilledInput-input block h-14 w-full bg-transparent px-4 pb-2 pt-6 text-base text-loginText outline-none disabled:cursor-not-allowed disabled:opacity-60 read-only:opacity-90';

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
  ...rest
}: LoginFilledInputProps) {
  const [focused, setFocused] = useState(false);
  const strValue = typeof value === 'string' ? value : String(value ?? '');
  const hasValue = strValue.length > 0;
  const shrink = focused || hasValue;
  const invalid =
    invalidProp === true || ariaInvalid === true || ariaInvalid === 'true';

  return (
    <div className="InputWrapper w-full">
      <div className="relative w-full">
        <div className={loginFilledShellClassNames(invalid)}>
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
            className={cn(filledInputClass, endAdornment && 'pr-11', inputClassName)}
            {...rest}
          />
          <label
            htmlFor={id}
            data-shrink={shrink}
            className={cn(
              'pointer-events-none absolute left-4 origin-top-left transition-all duration-200',
              shrink
                ? 'top-2 text-xs font-medium text-primary'
                : 'top-1/2 -translate-y-1/2 text-base text-muted',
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
}: LoginFilledPasswordFieldProps) {
  const [focused, setFocused] = useState(false);
  const strValue = typeof value === 'string' ? value : String(value ?? '');
  const hasValue = strValue.length > 0;
  const shrink = focused || hasValue;

  return (
    <div className="InputWrapper w-full">
      <div className="relative w-full">
        <div className={loginFilledShellClassNames(false)}>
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
            className={cn(filledInputClass, 'pr-11')}
          />
          <label
            htmlFor={id}
            data-shrink={shrink}
            className={cn(
              'pointer-events-none absolute left-4 origin-top-left transition-all duration-200',
              shrink
                ? 'top-2 text-xs font-medium text-primary'
                : 'top-1/2 -translate-y-1/2 text-base text-muted',
            )}
          >
            {label}
          </label>
          <button
            type="button"
            onClick={onTogglePassword}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-loginText"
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

export type LoginFilledTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'placeholder' | 'className'
> & {
  id: string;
  label: string;
  wrapperClassName?: string;
  invalid?: boolean;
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
  ...rest
}: LoginFilledTextareaProps) {
  const [focused, setFocused] = useState(false);
  const strValue = typeof value === 'string' ? value : String(value ?? '');
  const hasValue = strValue.length > 0;
  const shrink = focused || hasValue;
  const invalid =
    invalidProp === true || ariaInvalid === true || ariaInvalid === 'true';

  return (
    <div className={cn('InputWrapper w-full', wrapperClassName)}>
      <div className="relative w-full">
        <div className={loginFilledShellClassNames(invalid)}>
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
            className={filledTextareaClass}
            {...rest}
          />
          <label
            htmlFor={id}
            data-shrink={shrink}
            className={cn(
              'pointer-events-none absolute left-4 origin-top-left transition-all duration-200',
              shrink
                ? 'top-2 text-xs font-medium text-primary'
                : 'top-6 text-base text-muted -translate-y-1/2',
            )}
          >
            {label}
          </label>
        </div>
      </div>
    </div>
  );
}
