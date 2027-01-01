import { useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  BookOpen,
  PlayCircle,
  RefreshCw,
  Layers,
  History,
  BarChart3,
  AlertTriangle,
  Bookmark,
  UserCircle,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { LanguageToggle } from "../components/common/LanguageToggle";

const navItems = [
  { to: "/student/dashboard", labelBi: "मुख्यपृष्ठ · Dashboard", labelEn: "Dashboard", icon: Home },
  { to: "/student/practice", labelBi: "सराव परीक्षा · Practice", labelEn: "Practice", icon: BookOpen },
  { to: "/student/mock-test", labelBi: "Live Mock Test", labelEn: "Live Mock Test", icon: PlayCircle },
  { to: "/student/refresh", labelBi: "नवीन प्रश्न · Refresh", labelEn: "Refresh Questions", icon: RefreshCw },
  { to: "/student/subjects", labelBi: "विषयानुसार सराव · Subjects", labelEn: "Subjects", icon: Layers },
  { to: "/student/history", labelBi: "मागील परीक्षा · History", labelEn: "History", icon: History },
  { to: "/student/performance", labelBi: "माझी प्रगती · Progress", labelEn: "Progress", icon: BarChart3 },
  { to: "/student/incorrect", labelBi: "चुकलेले प्रश्न · Mistakes", labelEn: "Mistakes", icon: AlertTriangle },
  { to: "/student/bookmarks", labelBi: "जतन केलेले · Bookmarks", labelEn: "Bookmarks", icon: Bookmark },
  { to: "/student/profile", labelBi: "माझे प्रोफाइल · Profile", labelEn: "Profile", icon: UserCircle },
];

export function StudentLayout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast(
      t("तुम्ही यशस्वीरीत्या लॉगआउट झाला आहात.", "You have been logged out successfully."),
      "success",
    );
    navigate("/login");
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200 dark:border-slate-800">
        <img
          src="/icons/logo.jpg"
          alt="SIES Logo"
          className="w-10 h-10 rounded-full object-cover bg-white shrink-0 ring-1 ring-slate-200 dark:ring-slate-700"
        />
        <div className="min-w-0">
          <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
            {t("MPSC व तलाठी भरती", "MPSC & Talathi Bharti")}
          </p>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
            {t("विद्यार्थी पोर्टल · Student Portal", "Student Portal")}
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map(({ to, labelBi, labelEn, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white"
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(labelBi, labelEn)}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
        >
          <LogOut className="w-4 h-4" />
          <span>{t("लॉगआउट · Logout", "Logout")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl">
            <button
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {t(`नमस्कार / Welcome, ${user?.name}`, `Welcome, ${user?.name}`)}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
            <button
              onClick={toggleTheme}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
