"use client";

import { useEffect, useState } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

/** Tailwind `md` breakpoint — keep in sync with mobile trading layouts. */
const MOBILE_MAX = 767;

function readMobileMatch(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(`(max-width: ${MOBILE_MAX}px)`).matches;
}

/** Default visibility for success/info toasts (ms). Longer messages can override per call. */
const DEFAULT_TOAST_DURATION_MS = 3000;

const Toaster = ({ ...props }: ToasterProps) => {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [placement, setPlacement] = useState(() =>
    readMobileMatch()
      ? {
          position: "top-center" as const,
          offset: { top: "calc(env(safe-area-inset-top, 0px) + 12px)" } as const,
        }
      : {
          position: "top-right" as const,
          offset: { top: 16, right: 16 } as const,
        },
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${MOBILE_MAX}px)`);
    const apply = () =>
      setPlacement(
        mq.matches
          ? {
              position: "top-center",
              offset: { top: "calc(env(safe-area-inset-top, 0px) + 12px)" },
            }
          : { position: "top-right", offset: { top: 16, right: 16 } },
      );
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    // Определяем тему по классу dark на document.documentElement
    const updateTheme = () => {
      const isDark = document.documentElement.classList.contains("dark");
      setTheme(isDark ? "dark" : "light");
    };

    // Проверяем при монтировании
    updateTheme();

    // Слушаем изменения через MutationObserver
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <Sonner
      theme={theme}
      position={placement.position}
      offset={placement.offset}
      duration={DEFAULT_TOAST_DURATION_MS}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--toast-bg)",
          "--normal-text": "var(--toast-text)",
          "--normal-border": "var(--toast-border)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
