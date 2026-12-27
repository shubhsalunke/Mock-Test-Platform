import { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: Record<string, unknown>) => string;
      remove: (id: string) => void;
      reset: (id?: string) => void;
    };
  }
}

export function TurnstileWidget({
  onToken,
  resetSignal,
}: {
  onToken: (token: string) => void;
  resetSignal?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const { theme } = useTheme();
  const siteKey =
    import.meta.env.VITE_TURNSTILE_SITE_KEY ||
    (import.meta.env.DEV ? "1x00000000000000000000AA" : "");

  useEffect(() => {
    if (!siteKey) return;
    let mounted = true;
    const interval = window.setInterval(() => {
      if (!mounted || !window.turnstile || !containerRef.current) return;
      window.clearInterval(interval);
      if (widgetIdRef.current !== undefined) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme,
        size: "flexible",
        appearance: "interaction-only",
        callback: (token: string) => {
          if (mounted) onToken(token);
        },
        "expired-callback": () => {
          if (mounted) onToken("");
        },
        "error-callback": () => {
          if (mounted) onToken("");
        },
      });
    }, 150);

    return () => {
      mounted = false;
      window.clearInterval(interval);
      if (widgetIdRef.current !== undefined) {
        try {
          window.turnstile?.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup errors
        }
        widgetIdRef.current = undefined;
      }
    };
  }, [siteKey, theme, onToken]);

  useEffect(() => {
    if (resetSignal && widgetIdRef.current !== undefined) {
      window.turnstile?.reset(widgetIdRef.current);
      onToken("");
    }
  }, [resetSignal, onToken]);

  return <div ref={containerRef} className="w-full empty:hidden" />;
}
