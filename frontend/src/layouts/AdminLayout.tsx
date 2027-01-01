import { useState, type FormEvent, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Database,
  BookMarked,
  Tags,
  FileCheck2,
  Users,
  ClipboardList,
  BarChart3,
  Upload,
  Settings,
  ScrollText,
  UserCircle,
  LogOut,
  Menu,
  X,
  Moon,
  Sun,
  Search,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";

const navSections = [
  {
    title: "Overview",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { to: "/admin/results", label: "Results", icon: ClipboardList },
    ],
  },
  {
    title: "Content",
    items: [
      { to: "/admin/questions", label: "Question Bank", icon: Database },
      { to: "/admin/import", label: "Import Questions", icon: Upload },
      { to: "/admin/subjects", label: "Subjects", icon: BookMarked },
      { to: "/admin/topics", label: "Topics", icon: Tags },
    ],
  },
  {
    title: "Management",
    items: [
      { to: "/admin/exams", label: "Mock Tests", icon: FileCheck2 },
      { to: "/admin/students", label: "Students", icon: Users },
    ],
  },
  {
    title: "System",
    items: [
      { to: "/admin/settings", label: "Exam Settings", icon: Settings },
      { to: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
      { to: "/admin/profile", label: "Profile", icon: UserCircle },
    ],
  },
];

function getInitials(name?: string): string {
  if (!name) return "AD";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast("Signed out successfully.", "success");
    navigate("/login");
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/admin/questions?q=${encodeURIComponent(q)}` : "/admin/questions");
  };

  const sidebar = (
    <div className="flex flex-col h-full text-slate-200">
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <img
          src="/icons/logo.jpg"
          alt="SaravKatta Logo"
          className="w-10 h-10 rounded-full object-cover bg-white shrink-0 ring-2 ring-sky-300/40 shadow-md"
        />
        <div className="min-w-0">
          <p className="font-bold text-sm text-white truncate tracking-tight">
            सरावकट्टा Admin
          </p>
          <p className="text-[11px] text-sky-300/90 font-medium">
            SaravKatta Console
          </p>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-200/45">
              {section.title}
            </p>
            {section.items.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setDrawerOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-gradient-to-r from-sky-400/25 to-cyan-300/15 text-white border border-sky-300/30 shadow-[0_4px_14px_-6px_rgba(56,189,248,0.65)]"
                      : "text-slate-300/85 hover:bg-white/[0.08] hover:text-white border border-transparent"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Bottom logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex v2-canvas">
      {/* Desktop Ocean-Teal Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 v2-sidebar sticky top-0 h-screen">
        {sidebar}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] v2-sidebar h-full shadow-2xl">
            <button
              onClick={() => setDrawerOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-white/80 hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            {sidebar}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="sticky top-0 z-30 h-16 v2-topbar px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearch} className="hidden sm:flex items-center relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions, subjects..."
                className="w-full h-9 pl-9 pr-4 rounded-full bg-white/75 dark:bg-slate-900/60 border border-white/90 dark:border-white/10 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-sky-500/35"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={toggleTheme}
              className="h-9 w-9 inline-flex items-center justify-center rounded-full border border-white/85 dark:border-white/10 bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-full bg-white/80 dark:bg-slate-900/70 border border-white/85 dark:border-white/10 shadow-xs">
              <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#0b3447] to-[#0ea5e9] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                {getInitials(user?.name)}
              </span>
              <div className="hidden md:block leading-tight">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[130px]">
                  {user?.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Admin
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
