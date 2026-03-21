import { X } from 'lucide-react';
import { ContactUsLeadForm } from './forms/ContactUsLeadForm';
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
  const close = () => onOpenChange(false);

  return (
    <>
      {/* Overlay */}
      <div
        aria-hidden={!open}
        className="fixed inset-0 z-[55] bg-black/40 transition-opacity duration-300 ease-out"
        style={{ opacity: open ? 1 : 0, pointerEvents: open ? 'auto' : 'none' }}
        onClick={close}
      />

      {/* Panel — same animation as Sidebar */}
      <aside
        aria-label={th.contactUs}
        aria-modal="true"
        role="dialog"
        aria-hidden={!open}
        className="fixed inset-y-0 right-0 z-[60] flex h-full w-full flex-col bg-background shadow-[0_25px_50px_-12px_rgba(15,23,42,0.12),0_0_0_1px_rgba(15,23,42,0.06)] transition-transform duration-300 ease-out sm:max-w-[min(100vw,640px)]"
        style={{ transform: open ? 'translateX(0)' : 'translateX(100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header — matches SidebarPanelHeader (no center title; title lives in content) */}
        <header className="sticky top-0 z-10 grid h-14 w-full shrink-0 grid-cols-3 items-center border-b border-border bg-background/95 px-6 backdrop-blur-md supports-[backdrop-filter]:bg-background/85">
          <span className="inline-block w-9 shrink-0" aria-hidden />
          <span />
          <div className="flex justify-end">
            <button
              type="button"
              className="group rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Close"
              onClick={close}
            >
              <X className="size-6 transition-transform duration-200 ease-out group-hover:rotate-90" aria-hidden />
            </button>
          </div>
        </header>

        {/* Scrollable body — matches sidebar contact view padding */}
        <div className="min-h-0 flex-1 overflow-y-auto px-8 py-8 lg:px-12">
          <h1 className="mb-8 font-heading text-4xl font-light tracking-tight text-foreground">
            {th.contactUs}
          </h1>          <ContactUsLeadForm
            idPrefix="sheet-contact"
            selectContentZClass="z-[110]"
            afterSubmit={
              <>
                <span className="text-muted-foreground">{th.contactLeadIn} </span>
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
                  onClick={() => {
                    close();
                    onApplicationFormClick?.();
                  }}
                >
                  {th.contactApplicationLink}
                </button>
              </>
            }
          />
        </div>
      </aside>
    </>
  );
}

