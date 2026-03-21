import { useState, type FormEvent, type ReactNode } from 'react';
import { Checkbox } from '../ui/checkbox';
import {
  CONSENT_EXT_TEXT,
  CountrySelectField,
  FloatingField,
  FloatingTextarea,
  LeadFormAccountTypeTabs,
  SubmitArrow,
} from './leadFormShared';
import { cn } from '../ui/utils';

export type ContactUsLeadFormProps = {
  idPrefix: string;
  /** Extra row under submit (e.g. link to Open Account). */
  afterSubmit?: ReactNode;
  selectContentZClass?: string;
  className?: string;
};

export function ContactUsLeadForm({
  idPrefix,
  afterSubmit,
  selectContentZClass,
  className,
}: ContactUsLeadFormProps) {
  const [accountType, setAccountType] = useState<'individual' | 'corporate'>('individual');
  const [companyName, setCompanyName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    console.log('Form submitted:', {
      form: 'contact-us',
      accountType,
      companyName,
      firstName,
      lastName,
      email,
      phone,
      country,
      comment,
      consent,
    });
  };

  const appearance = 'fintech' as const;

  return (
    <div className={cn('flex flex-col', className)}>
      <LeadFormAccountTypeTabs
        value={accountType}
        onValueChange={setAccountType}
        individualLabel="Individual"
        corporateLabel="Corporate"
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <FloatingField
            id={`${idPrefix}-company`}
            label="Company Name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            autoComplete="organization"
            appearance={appearance}
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FloatingField
              id={`${idPrefix}-first`}
              label="First Name*"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
              appearance={appearance}
            />
            <FloatingField
              id={`${idPrefix}-last`}
              label="Last Name*"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
              appearance={appearance}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FloatingField
              id={`${idPrefix}-email`}
              label="Email*"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              appearance={appearance}
            />
            <FloatingField
              id={`${idPrefix}-phone`}
              label="Phone*"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              appearance={appearance}
            />
          </div>

          <CountrySelectField
            id={`${idPrefix}-country`}
            label="Country of Residence"
            value={country}
            onValueChange={setCountry}
            contentZClass={selectContentZClass}
            appearance={appearance}
          />

          <FloatingTextarea
            id={`${idPrefix}-comment`}
            label="Comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            appearance={appearance}
          />
        </div>

        <div className="mt-4 flex items-start gap-3">
          <Checkbox
            id={`${idPrefix}-consent`}
            checked={consent}
            onCheckedChange={(v) => setConsent(v === true)}
            className="mt-0.5 size-5 rounded border-border"
            aria-required
          />
          <label
            htmlFor={`${idPrefix}-consent`}
            className="cursor-pointer text-left text-sm leading-snug text-muted-foreground"
          >
            {CONSENT_EXT_TEXT}
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
          <button
            type="submit"
            className="group flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-md bg-primary text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-[140px]"
          >
            <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">Submit</span>
            <SubmitArrow />
          </button>
          {afterSubmit ? <div className="text-sm text-muted-foreground sm:flex-1">{afterSubmit}</div> : null}
        </div>
      </form>
    </div>
  );
}
