import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { apiRequest } from "../services/api";

/**
 * "en" = English only UI
 * "mr" = Bilingual UI (Marathi + English), matching DB users.preferred_language
 */
export type AppLanguage = "en" | "mr";

const STORAGE_KEY = "mpsc_language";

interface LanguageContextValue {
  language: AppLanguage;
  isEnglish: boolean;
  isBilingual: boolean;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  /** Return English text in "en" mode, or bilingual (Marathi + English) text in "mr" mode. */
  t: (bilingual: string, english: string) => string;
  saving: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readStoredLanguage(): AppLanguage | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "en" || raw === "mr") return raw;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeStoredLanguage(lang: AppLanguage): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { user, refreshUser } = useAuth();
  const [language, setLanguageState] = useState<AppLanguage>(
    () => readStoredLanguage() ?? "mr",
  );
  const [saving, setSaving] = useState(false);

  // Sync language preference from authenticated student profile on load/login
  useEffect(() => {
    if (!user) return;
    if (user.role === "student" && (user.preferred_language === "en" || user.preferred_language === "mr")) {
      setLanguageState(user.preferred_language);
      writeStoredLanguage(user.preferred_language);
    }
  }, [user?.id, user?.role, user?.preferred_language]);

  // Reflect document language attribute for accessibility/fonts
  useEffect(() => {
    document.documentElement.lang = language === "en" ? "en" : "mr";
  }, [language]);

  const setLanguage = useCallback(
    (next: AppLanguage) => {
      setLanguageState(next);
      writeStoredLanguage(next);

      if (user?.role === "student" && user.preferred_language !== next) {
        setSaving(true);
        void apiRequest("/student/profile", {
          method: "PATCH",
          body: { preferred_language: next },
        })
          .then(() => refreshUser())
          .catch(() => {
            // Keep local selection even if profile persistence fails temporarily
          })
          .finally(() => setSaving(false));
      }
    },
    [user, refreshUser],
  );

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "en" ? "mr" : "en");
  }, [language, setLanguage]);

  const t = useCallback(
    (bilingual: string, english: string) => (language === "en" ? english : bilingual),
    [language],
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        isEnglish: language === "en",
        isBilingual: language === "mr",
        setLanguage,
        toggleLanguage,
        t,
        saving,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}
