import { useState, type FormEvent, type ReactNode } from 'react';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';
import {
  CONSENT_EXT_TEXT,
  CountrySelectField,
  FloatingField,
  FloatingTextarea,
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

  return (
    <div className={cn('flex flex-col', className)}>
      <div className="pb-4">
        <Tabs
          value={accountType}
          onValueChange={(v) => setAccountType(v as 'individual' | 'corporate')}
          className="w-full gap-4"
        >
          <TabsList className="grid h-11 w-full grid-cols-2 rounded-lg bg-muted/80 p-1">
            <TabsTrigger value="individual" className="rounded-md text-sm font-medium">
              Individual
            </TabsTrigger>
            <TabsTrigger value="corporate" className="rounded-md text-sm font-medium">
              Corporate
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FloatingField
          id={`${idPrefix}-company`}
          label="Company Name"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          autoComplete="organization"
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FloatingField
            id={`${idPrefix}-first`}
            label="First Name*"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            autoComplete="given-name"
          />
          <FloatingField
            id={`${idPrefix}-last`}
            label="Last Name*"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            autoComplete="family-name"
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
          />
          <FloatingField
            id={`${idPrefix}-phone`}
            label="Phone*"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
          />
        </div>

        <CountrySelectField
          id={`${idPrefix}-country`}
          label="Country of Residence"
          value={country}
          onValueChange={setCountry}
          contentZClass={selectContentZClass}
        />

        <FloatingTextarea
          id={`${idPrefix}-comment`}
          label="Comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />

        <div className="flex gap-3 pt-1">
          <Checkbox
            id={`${idPrefix}-consent`}
            checked={consent}
            onCheckedChange={(v) => setConsent(v === true)}
            className="mt-0.5 size-[18px] rounded border-gray-300"
            aria-required
          />
          <Label
            htmlFor={`${idPrefix}-consent`}
            className="cursor-pointer text-left text-[13px] font-normal leading-snug text-foreground"
          >
            {CONSENT_EXT_TEXT}
          </Label>
        </div>

        <button
          type="submit"
          className="group mt-2 flex h-[52px] w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary-active focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span className="transition-transform duration-200 ease-out group-hover:-translate-x-0.5">Submit</span>
          <SubmitArrow />
        </button>

        {afterSubmit}
      </form>
    </div>
  );
}
