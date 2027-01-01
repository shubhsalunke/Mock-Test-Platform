import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "../types";
import { apiRequest, setCsrfToken } from "../services/api";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, turnstileToken: string) => Promise<string>;
  register: (
    name: string,
    email: string,
    phone: string,
    password: string,
    turnstileToken: string,
  ) => Promise<string>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: User; csrfToken: string }>("/auth/me");
      setUser(data.user);
      setCsrfToken(data.csrfToken);
    } catch {
      setUser(null);
      setCsrfToken("");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string, turnstileToken: string) => {
      const data = await apiRequest<{
        user: User;
        csrfToken: string;
        redirectTo: string;
      }>("/auth/login", {
        method: "POST",
        body: { email, password, turnstileToken },
      });
      setCsrfToken(data.csrfToken);
      setUser(data.user);
      return data.redirectTo;
    },
    [],
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      phone: string,
      password: string,
      turnstileToken: string,
    ) => {
      const data = await apiRequest<{
        user: User;
        csrfToken: string;
        redirectTo: string;
      }>("/auth/register", {
        method: "POST",
        body: {
          name,
          email,
          phone: phone.trim() || undefined,
          password,
          turnstileToken,
          preferred_language: "mr",
        },
      });
      setCsrfToken(data.csrfToken);
      setUser(data.user);
      return data.redirectTo;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setCsrfToken("");
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
