import { Sheet, SheetContent } from './ui/sheet';
import { ContactUsLeadForm } from './forms/ContactUsLeadForm';
import { cn } from './ui/utils';
import type { Language } from '../App';
import { translations } from '../translations';

export type ContactUsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplicationFormClick?: () => void;
  language: Language;
};

export function ContactUsSheet({
  open,
  onOpenChange,
  onApplicationFormClick,
  language,
}: ContactUsSheetProps) {
  const th = translations[language]?.hero ?? translations.en.hero;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        overlayClassName="z-[100]"
        className={cn(
          'flex h-full w-full flex-col gap-0 border-l border-border p-0 sm:max-w-[min(100vw,640px)]',
          'z-[100] overflow-hidden shadow-xl',
        )}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-8 pt-8 pr-14">
          <h1 className="mb-8 font-heading text-4xl font-light tracking-tight text-foreground">
            {th.contactUs}
          </h1>
          <ContactUsLeadForm
            idPrefix="sheet-contact"
            selectContentZClass="z-[110]"
            afterSubmit={
              <>
                <span className="text-muted-foreground">{th.contactLeadIn} </span>
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
                  onClick={() => {
                    onOpenChange(false);
                    onApplicationFormClick?.();
                  }}
                >
                  {th.contactApplicationLink}
                </button>
              </>
            }
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
