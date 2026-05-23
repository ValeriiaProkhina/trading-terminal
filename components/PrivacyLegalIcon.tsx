export function PrivacyLegalIcon({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`privacy-icon-mask ${className ?? ''}`.trim()}
    />
  );
}
