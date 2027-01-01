import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Moon, Sun, ShieldCheck, Timer, Award, BookOpen, ArrowUpRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const isRegister = location.pathname === "/register";

  return (
    <div className="min-h-screen grid lg:grid-cols-[46%_54%] bg-slate-100/80 dark:bg-slate-950">
      {/* Left Hero Panel */}
      <aside className="hidden lg:flex flex-col justify-between p-10 xl:p-14 relative overflow-hidden bg-slate-950 text-white">
        {/* Atmospheric radial glows + subtle dot grid */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(79,70,229,0.58),transparent_48%),radial-gradient(circle_at_85%_82%,rgba(37,99,235,0.48),transparent_50%),radial-gradient(circle_at_55%_45%,rgba(99,102,241,0.2),transparent_60%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />

        {/* Brand */}
        <Link to="/home" className="relative z-10 flex items-center gap-3 w-fit group max-w-lg">
          <img
            src="/icons/logo.jpg"
            alt="SaravKatta Logo"
            className="w-12 h-12 rounded-full object-cover bg-white shadow-lg ring-2 ring-white/30 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-bold text-lg leading-tight tracking-tight">
              सरावकट्टा (SaravKatta)
            </p>
            <p className="text-xs text-indigo-200/90 leading-snug mt-0.5">
              रोजच्या प्रश्नपत्रिका, सराव चाचण्या आणि अभ्यासाचे हक्काचे ठिकाण.
            </p>
          </div>
        </Link>

        {/* Center Value Prop + Frosted Exam Pattern Cards */}
        <div className="relative z-10 space-y-8 my-auto py-8 max-w-lg">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm text-xs font-medium text-indigo-100">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Maharashtra Competitive Exams · Live Mock Platform
            </span>
            <h2 className="text-4xl xl:text-[42px] font-bold leading-[1.18] tracking-tight">
              स्पर्धा परीक्षेची
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-sky-200 to-white">
                खरी व अचूक तयारी.
              </span>
            </h2>
            <p className="text-sm xl:text-base text-slate-300 leading-relaxed max-w-md">
              Real exam interface with server-verified timer, negative marking, instant Marathi explanations, and deep subject analytics.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-white/[0.08] border border-white/12 backdrop-blur-md p-4">
              <BookOpen className="w-4 h-4 text-sky-300" />
              <p className="mt-2.5 text-2xl font-bold tabular-nums">90</p>
              <p className="text-xs text-slate-300 mt-0.5">प्रश्न · Questions / Test</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] border border-white/12 backdrop-blur-md p-4">
              <Timer className="w-4 h-4 text-amber-300" />
              <p className="mt-2.5 text-2xl font-bold tabular-nums">25s</p>
              <p className="text-xs text-slate-300 mt-0.5">प्रति प्रश्न · Per Question</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] border border-white/12 backdrop-blur-md p-4">
              <Award className="w-4 h-4 text-emerald-300" />
              <p className="mt-2.5 text-2xl font-bold tabular-nums">+1 / -0.25</p>
              <p className="text-xs text-slate-300 mt-0.5">Negative Marking</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] border border-white/12 backdrop-blur-md p-4">
              <ShieldCheck className="w-4 h-4 text-indigo-300" />
              <p className="mt-2.5 text-2xl font-bold tabular-nums">7 विषय</p>
              <p className="text-xs text-slate-300 mt-0.5">Practice &amp; Strict Mode</p>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
          <span>Powered by Cloudflare Workers &amp; D1</span>
          <Link
            to="/home"
            className="inline-flex items-center gap-1 text-indigo-200 hover:text-white font-medium"
          >
            Exam Pattern <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </aside>

      {/* Right Auth Panel */}
      <main className="flex flex-col min-h-screen">
        <header className="flex items-center justify-between px-5 sm:px-8 pt-5">
          <Link to="/home" className="flex items-center gap-2.5 lg:invisible">
            <img
              src="/icons/logo.jpg"
              alt="SaravKatta Logo"
              className="w-9 h-9 rounded-full object-cover bg-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 shrink-0"
            />
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              सरावकट्टा (SaravKatta)
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/home"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            >
              परीक्षा माहिती · Info
            </Link>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
          <div className="w-full max-w-[440px]">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-7 sm:p-9 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.18)]">
              {/* Segmented Switcher */}
              <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 mb-7">
                <Link
                  to="/login"
                  className={`py-2 text-center rounded-xl text-sm font-semibold transition-all ${!isRegister
                    ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                >
                  लॉगिन · Login
                </Link>
                <Link
                  to="/register"
                  className={`py-2 text-center rounded-xl text-sm font-semibold transition-all ${isRegister
                    ? "bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                >
                  नोंदणी · Register
                </Link>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {title}
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>

              <div className="mt-6">{children}</div>
            </div>

            <p className="lg:hidden text-center text-xs text-slate-500 dark:text-slate-400 mt-5">
              <Link to="/home" className="hover:text-indigo-600 underline underline-offset-2">
                परीक्षा पॅटर्न व विषय पहा · View Exam Pattern
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
