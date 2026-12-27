import { useCallback, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, LockKeyhole, ArrowRight } from "lucide-react";
import { AuthLayout } from "../../layouts/AuthLayout";
import { TurnstileWidget } from "../../components/common/TurnstileWidget";
import { ErrorBanner } from "../../components/common/UI";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { ApiError } from "../../services/api";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [resetSignal, setResetSignal] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!turnstileToken) {
      setError("Please wait for verification. (पडताळणी पूर्ण होण्याची प्रतीक्षा करा.)");
      return;
    }
    setBusy(true);
    try {
      const redirectTo = await login(email.trim(), password, turnstileToken);
      showToast("लॉगिन यशस्वी! (Signed in.)", "success");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Login failed. Please try again.",
      );
      setResetSignal((s) => s + 1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Student किंवा Admin खात्यात लॉगिन करा."
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {error && <ErrorBanner message={error} />}

        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
          >
            Email · ईमेल
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-12 pl-10 pr-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 text-sm focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
          >
            Password · पासवर्ड
          </label>
          <div className="relative">
            <LockKeyhole className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              className="w-full h-12 pl-10 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950 text-sm focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <TurnstileWidget onToken={handleToken} resetSignal={resetSignal} />

        <button
          type="submit"
          disabled={busy}
          className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-all"
        >
          {busy ? "Signing in..." : "Sign In · लॉगिन करा"}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {import.meta.env.DEV && (
        <div className="mt-6 pt-5 border-t border-dashed border-slate-200 dark:border-slate-800 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center">
            Demo Accounts · Dev Testing Only
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEmail("admin@mpsc.local");
                setPassword("Admin@123456");
                setError("");
              }}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60 hover:border-indigo-400 dark:hover:border-indigo-500 px-3 py-2.5 transition-colors"
            >
              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">Admin</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                admin@mpsc.local
              </p>
              <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                Admin@123456
              </p>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail("student@mpsc.local");
                setPassword("Student@1234");
                setError("");
              }}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/60 hover:border-emerald-400 dark:hover:border-emerald-500 px-3 py-2.5 transition-colors"
            >
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Student</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                student@mpsc.local
              </p>
              <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                Student@1234
              </p>
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400">
            Click to auto-fill · Automatically hidden in production builds
          </p>
        </div>
      )}
    </AuthLayout>
  );
}
