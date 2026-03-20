import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from './ui/sheet';
import { ContactUsLeadForm } from './forms/ContactUsLeadForm';
import { cn } from './ui/utils';

export type ContactUsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplicationFormClick?: () => void;
};

export function ContactUsSheet({ open, onOpenChange, onApplicationFormClick }: ContactUsSheetProps) {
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
        <SheetHeader className="shrink-0 space-y-0 border-b border-border px-6 py-5 pr-14 text-left">
          <SheetTitle className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Contact Us
          </SheetTitle>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-8 pt-5">
          <ContactUsLeadForm
            idPrefix="sheet-contact"
            selectContentZClass="z-[110]"
            afterSubmit={
              <p className="pt-3 text-center text-sm text-muted-foreground">
                Ready to open an account?{' '}
                <button
                  type="button"
                  className="font-medium text-primary underline-offset-2 transition-colors hover:text-primary-active hover:underline"
                  onClick={() => {
                    onOpenChange(false);
                    onApplicationFormClick?.();
                  }}
                >
                  Check out our application form →
                </button>
              </p>
            }
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
