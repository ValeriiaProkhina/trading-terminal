/**
 * Иконка privacy через CSS mask: заливка = currentColor родителя
 * (полупрозрачность — через классы text-* и opacity на обёртке).
 */
export function PrivacyLegalIcon({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`privacy-icon-mask ${className ?? ''}`.trim()}
    />
  );
}
