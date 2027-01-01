import { useEffect, useState, type ReactNode } from "react";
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
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { LanguageToggle } from "../components/common/LanguageToggle";

const SIDEBAR_STORAGE_KEY = "saravkatta_sidebar_collapsed";

const navItems = [
  { to: "/student/dashboard", labelBi: "मुख्यपृष्ठ · Dashboard", labelEn: "Dashboard", shortBi: "मुख्य", shortEn: "Home", icon: Home, group: "main" },
  { to: "/student/mock-test", labelBi: "Live Mock Test", labelEn: "Mock Test", shortBi: "टेस्ट", shortEn: "Test", icon: PlayCircle, group: "main" },
  { to: "/student/practice", labelBi: "सराव परीक्षा · Practice", labelEn: "Practice", shortBi: "सराव", shortEn: "Practice", icon: BookOpen, group: "study" },
  { to: "/student/subjects", labelBi: "विषयानुसार सराव · Subjects", labelEn: "Subjects", shortBi: "विषय", shortEn: "Subjects", icon: Layers, group: "study" },
  { to: "/student/refresh", labelBi: "नवीन प्रश्न · Refresh", labelEn: "Refresh Questions", shortBi: "नवीन", shortEn: "Refresh", icon: RefreshCw, group: "study" },
  { to: "/student/incorrect", labelBi: "चुकलेले प्रश्न · Mistakes", labelEn: "Mistakes", shortBi: "चुका", shortEn: "Mistakes", icon: AlertTriangle, group: "review" },
  { to: "/student/bookmarks", labelBi: "जतन केलेले · Bookmarks", labelEn: "Bookmarks", shortBi: "जतन", shortEn: "Saved", icon: Bookmark, group: "review" },
  { to: "/student/history", labelBi: "मागील परीक्षा · History", labelEn: "History", shortBi: "इतिहास", shortEn: "History", icon: History, group: "progress" },
  { to: "/student/performance", labelBi: "माझी प्रगती · Progress", labelEn: "Progress", shortBi: "प्रगती", shortEn: "Progress", icon: BarChart3, group: "progress" },
  { to: "/student/profile", labelBi: "माझे प्रोफाइल · Profile", labelEn: "Profile", shortBi: "प्रोफाइल", shortEn: "Profile", icon: UserCircle, group: "account" },
];

const mobileNavRoutes = [
  "/student/dashboard",
  "/student/practice",
  "/student/subjects",
  "/student/history",
  "/student/profile",
];

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-[#0F172A]";

function getInitials(name?: string): string {
  if (!name) return "SK";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function StudentLayout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  const handleLogout = async () => {
    await logout();
    showToast(
      t("तुम्ही यशस्वीरीत्या लॉगआउट झाला आहात.", "You have been logged out successfully."),
      "success",
    );
    navigate("/login");
  };

  const mobileTabs = mobileNavRoutes
    .map((path) => navItems.find((item) => item.to === path))
    .filter((item): item is (typeof navItems)[number] => Boolean(item));

  const renderNavContent = (isCompact: boolean, isMobileDrawer = false) => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div
        className={`h-16 flex items-center border-b border-slate-200 dark:border-slate-800 shrink-0 ${
          isCompact ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <NavLink
          to="/student/dashboard"
          onClick={() => isMobileDrawer && setDrawerOpen(false)}
          className={`flex items-center gap-2.5 min-w-0 rounded-xl ${FOCUS_RING}`}
          title="SaravKatta"
        >
          <img
            src="/icons/logo.jpg"
            alt="SaravKatta Logo"
            className="w-8 h-8 rounded-xl object-cover shrink-0 ring-1 ring-slate-200 dark:ring-slate-700"
          />
          {!isCompact && (
            <div className="min-w-0">
              <p className="font-bold text-sm text-[#0F172A] dark:text-white leading-tight truncate">
                {t("सरावकट्टा", "SaravKatta")}
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight truncate">
                {t("MPSC सराव", "Study App")}
              </p>
            </div>
          )}
        </NavLink>

        {isMobileDrawer && (
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
        {navItems.map(({ to, labelBi, labelEn, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={isCompact ? t(labelBi, labelEn) : undefined}
            onClick={() => isMobileDrawer && setDrawerOpen(false)}
            className={({ isActive }) =>
              `relative flex items-center rounded-xl text-[13px] font-medium transition-colors ${FOCUS_RING} ${
                isCompact ? "justify-center h-10 w-10 mx-auto" : "gap-3 px-3 h-10"
              } ${
                isActive
                  ? "bg-[#4F46E5]/10 text-[#4F46E5] dark:bg-[#4F46E5]/20 dark:text-indigo-300 font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-[#0F172A] dark:hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && !isCompact && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-[#4F46E5] dark:bg-indigo-400"
                  />
                )}
                <Icon className="w-[18px] h-[18px] shrink-0" />
                {!isCompact && <span className="truncate">{t(labelBi, labelEn)}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer actions */}
      <div className="p-2 border-t border-slate-200 dark:border-slate-800 space-y-1 shrink-0">
        {!isMobileDrawer && (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`w-full flex items-center rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#0F172A] dark:hover:text-white transition-colors ${FOCUS_RING} ${
              isCompact ? "justify-center h-9" : "gap-3 px-3 h-9"
            }`}
          >
            {isCompact ? (
              <PanelLeftOpen className="w-4 h-4 shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4 shrink-0" />
                <span>{t("साइडबार लहान करा", "Collapse")}</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? t("लॉगआउट · Logout", "Logout") : undefined}
          className={`w-full flex items-center rounded-xl text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors ${FOCUS_RING} ${
            isCompact ? "justify-center h-10" : "gap-3 px-3 h-10"
          }`}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!isCompact && <span>{t("लॉगआउट · Logout", "Logout")}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100">
      {/* Slim Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 bg-white dark:bg-[#0F172A] border-r border-slate-200 dark:border-slate-800 sticky top-0 h-screen transition-[width] duration-200 ease-out ${
          collapsed ? "w-[68px]" : "w-56"
        }`}
      >
        {renderNavContent(collapsed, false)}
      </aside>

      {/* Mobile Full Menu Drawer (for secondary links: Refresh, Mistakes, Bookmarks, Progress, Logout) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-64 max-w-[82vw] bg-white dark:bg-[#0F172A] h-full shadow-2xl border-r border-slate-200 dark:border-slate-800">
            {renderNavContent(false, true)}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Clean Minimal Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className={`lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 ${FOCUS_RING}`}
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 lg:hidden min-w-0">
              <img
                src="/icons/logo.jpg"
                alt="SaravKatta Logo"
                className="w-7 h-7 rounded-lg object-cover shrink-0"
              />
              <span className="font-bold text-sm truncate hidden min-[420px]:inline">
                {t("सरावकट्टा", "SaravKatta")}
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <span className="font-medium">
                {t("MPSC व तलाठी भरती सराव", "MPSC & Talathi Bharti Prep")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
            <button
              type="button"
              onClick={toggleTheme}
              className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5]/40"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <NavLink
              to="/student/profile"
              title={user?.name}
              className={`hidden sm:inline-flex items-center justify-center h-9 w-9 rounded-xl bg-[#0F172A] dark:bg-[#4F46E5] text-white text-xs font-bold shrink-0 hover:opacity-90 transition-opacity ${FOCUS_RING}`}
            >
              {getInitials(user?.name)}
            </NavLink>
          </div>
        </header>

        {/* Page Content (fuller width on large screens + safe bottom padding for mobile nav) */}
        <main className="flex-1 px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-6 pb-24 lg:pb-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 px-2"
      >
        {mobileTabs.map(({ to, shortBi, shortEn, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 rounded-xl mx-0.5 my-1 text-[11px] font-medium transition-colors ${FOCUS_RING} ${
                isActive
                  ? "text-[#4F46E5] dark:text-indigo-400 font-semibold"
                  : "text-slate-500 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span
                  className={`flex items-center justify-center w-8 h-6 rounded-full transition-colors ${
                    isActive ? "bg-[#4F46E5]/12 dark:bg-[#4F46E5]/25" : ""
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <span className="leading-none truncate max-w-full">
                  {t(shortBi, shortEn)}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
