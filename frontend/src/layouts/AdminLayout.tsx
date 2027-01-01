import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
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
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";

const ADMIN_COLLAPSE_KEY = "saravkatta_adm_sidebar_collapsed";

const navSections = [
  {
    label: "Overview",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
      { to: "/admin/results", label: "Results", icon: ClipboardList },
    ],
  },
  {
    label: "Content",
    items: [
      { to: "/admin/questions", label: "Question Bank", icon: Database },
      { to: "/admin/import", label: "Import Questions", icon: Upload },
      { to: "/admin/subjects", label: "Subjects", icon: BookMarked },
      { to: "/admin/topics", label: "Topics", icon: Tags },
    ],
  },
  {
    label: "People & exams",
    items: [
      { to: "/admin/exams", label: "Mock Tests", icon: FileCheck2 },
      { to: "/admin/students", label: "Students", icon: Users },
    ],
  },
  {
    label: "System",
    items: [
      { to: "/admin/settings", label: "Exam Settings", icon: Settings },
      { to: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
      { to: "/admin/profile", label: "Profile", icon: UserCircle },
    ],
  },
];

function getInitials(name?: string): string {
  if (!name) return "AD";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function AdminLayout({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADMIN_COLLAPSE_KEY) === "true";
    } catch {
      return false;
    }
  });

  const profileRef = useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_COLLAPSE_KEY, String(collapsed));
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen]);

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    showToast("Signed out successfully.", "success");
    navigate("/login");
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/admin/questions?q=${encodeURIComponent(q)}` : "/admin/questions");
  };

  const renderSidebar = (isCompact: boolean, isMobile = false) => (
    <div
      className="flex flex-col h-full"
      style={{
        backgroundColor: "var(--adm-surface)",
        borderRight: "1px solid var(--adm-border)",
      }}
    >
      {/* Brand header — matches 56px top bar */}
      <div
        className={`h-[56px] flex items-center shrink-0 ${
          isCompact ? "justify-center px-2" : "justify-between px-4"
        }`}
        style={{ borderBottom: "1px solid var(--adm-border)" }}
      >
        <NavLink
          to="/admin/dashboard"
          onClick={(e) => {
            if (e.detail > 0) e.currentTarget.blur();
            if (isMobile) setDrawerOpen(false);
          }}
          title="SaravKatta Admin"
          className="adm-focus flex items-center gap-2.5 min-w-0 rounded-[6px]"
        >
          <img
            src="/icons/logo.jpg"
            alt="SaravKatta Logo"
            className="w-7 h-7 rounded-[6px] object-cover shrink-0"
            style={{ border: "1px solid var(--adm-border)" }}
          />
          {!isCompact && (
            <div className="min-w-0 leading-tight">
              <p
                className="font-bold text-[15px] truncate"
                style={{ color: "var(--adm-text)" }}
              >
                SaravKatta
              </p>
              <p
                className="text-[11px] font-medium truncate"
                style={{ color: "var(--adm-muted)" }}
              >
                Admin Console
              </p>
            </div>
          )}
        </NavLink>

        {isMobile && (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="adm-focus h-8 w-8 inline-flex items-center justify-center rounded-[6px]"
            style={{ color: "var(--adm-muted)" }}
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Grouped navigation — fits cleanly at 900px & 768px with no inner scrollbar */}
      <nav aria-label="Admin navigation" className="flex-1 px-2.5 py-3 space-y-4">
        {navSections.map((section, sectionIdx) => (
          <div
            key={section.label}
            className={sectionIdx > 0 && isCompact ? "pt-2" : ""}
            style={
              sectionIdx > 0 && isCompact
                ? { borderTop: "1px solid var(--adm-border)" }
                : undefined
            }
          >
            {!isCompact && (
              <p
                className="px-2.5 mb-1.5 text-[11px] font-semibold tracking-wide"
                style={{ color: "var(--adm-muted)" }}
              >
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={isCompact ? label : undefined}
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                    if (isMobile) setDrawerOpen(false);
                  }}
                  className={({ isActive }) =>
                    `adm-focus relative flex items-center rounded-[6px] text-[14px] transition-colors ${
                      isActive ? "" : "hover:bg-[var(--adm-surface-muted)]"
                    }`
                  }
                  style={({ isActive }) => ({
                    height: "36px",
                    padding: isCompact ? "0" : "0 10px",
                    justifyContent: isCompact ? "center" : "flex-start",
                    gap: isCompact ? "0" : "10px",
                    width: isCompact ? "40px" : "100%",
                    margin: isCompact ? "0 auto" : "0",
                    fontWeight: isActive ? 600 : 500,
                    backgroundColor: isActive ? "var(--adm-primary-soft)" : "transparent",
                    color: isActive ? "var(--adm-primary)" : "var(--adm-text)",
                  })}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && !isCompact && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full"
                          style={{ backgroundColor: "var(--adm-primary)" }}
                        />
                      )}
                      <Icon
                        className="w-[17px] h-[17px] shrink-0"
                        strokeWidth={isActive ? 2.2 : 1.75}
                        style={{
                          color: isActive ? "var(--adm-primary)" : "var(--adm-muted)",
                        }}
                      />
                      {!isCompact && <span className="truncate">{label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapse & Logout pinned at bottom */}
      <div
        className="px-2.5 py-2.5 space-y-0.5 shrink-0"
        style={{ borderTop: "1px solid var(--adm-border)" }}
      >
        {!isMobile && (
          <button
            type="button"
            onClick={(e) => {
              if (e.detail > 0) e.currentTarget.blur();
              setCollapsed((v) => !v);
            }}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="adm-focus w-full flex items-center rounded-[6px] text-[14px] font-medium transition-colors hover:bg-[var(--adm-surface-muted)]"
            style={{
              height: "36px",
              padding: isCompact ? "0" : "0 10px",
              justifyContent: isCompact ? "center" : "flex-start",
              gap: isCompact ? "0" : "10px",
              color: "var(--adm-muted)",
            }}
          >
            {isCompact ? (
              <PanelLeftOpen className="w-[17px] h-[17px] shrink-0" />
            ) : (
              <>
                <PanelLeftClose className="w-[17px] h-[17px] shrink-0" />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? "Logout" : undefined}
          className="adm-focus w-full flex items-center rounded-[6px] text-[14px] font-medium transition-colors hover:bg-[var(--adm-danger-soft)] hover:text-[var(--adm-danger)]"
          style={{
            height: "36px",
            padding: isCompact ? "0" : "0 10px",
            justifyContent: isCompact ? "center" : "flex-start",
            gap: isCompact ? "0" : "10px",
            color: "var(--adm-muted)",
          }}
        >
          <LogOut className="w-[17px] h-[17px] shrink-0" />
          {!isCompact && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="adm-root min-h-screen flex">
      {/* Desktop 232px White Sidebar (Drawer below 1024px) */}
      <aside
        className={`hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-150 ${
          collapsed ? "w-[60px]" : "w-[232px]"
        }`}
      >
        {renderSidebar(collapsed, false)}
      </aside>

      {/* Mobile Drawer (< 1024px) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/45"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-[232px] max-w-[82vw] h-full">
            {renderSidebar(false, true)}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 56px Top Bar */}
        <header
          className="sticky top-0 z-30 h-[56px] px-4 lg:px-6 flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: "var(--adm-surface)",
            borderBottom: "1px solid var(--adm-border)",
          }}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="adm-focus lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-[6px] shrink-0"
              style={{
                border: "1px solid var(--adm-border)",
                color: "var(--adm-text)",
              }}
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <form
              onSubmit={handleSearch}
              className="relative flex-1 max-w-sm min-w-0"
            >
              <Search
                className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--adm-muted)" }}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search questions"
                className="adm-focus w-full h-9 pl-8 pr-3 rounded-[6px] text-[14px]"
                style={{
                  backgroundColor: "var(--adm-bg)",
                  border: "1px solid var(--adm-border)",
                  color: "var(--adm-text)",
                }}
              />
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="adm-focus h-9 w-9 inline-flex items-center justify-center rounded-[6px] transition-colors hover:bg-[var(--adm-surface-muted)]"
              style={{
                border: "1px solid var(--adm-border)",
                color: "var(--adm-text)",
              }}
              aria-label="Toggle theme"
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Profile Menu Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                className="adm-focus h-9 pl-1.5 pr-2 inline-flex items-center gap-2 rounded-[6px] transition-colors hover:bg-[var(--adm-surface-muted)]"
                style={{
                  border: "1px solid var(--adm-border)",
                  color: "var(--adm-text)",
                }}
              >
                <span
                  className="h-6 w-6 rounded-[4px] text-[11px] font-bold inline-flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: "var(--adm-primary-soft)",
                    color: "var(--adm-primary)",
                  }}
                >
                  {getInitials(user?.name)}
                </span>
                <span className="hidden sm:inline text-[14px] font-medium max-w-[120px] truncate">
                  {user?.name || "Admin"}
                </span>
                <ChevronDown
                  className="w-3.5 h-3.5 hidden sm:inline shrink-0"
                  style={{ color: "var(--adm-muted)" }}
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-52 rounded-[8px] p-1 z-50"
                  style={{
                    backgroundColor: "var(--adm-surface)",
                    border: "1px solid var(--adm-border)",
                  }}
                >
                  <div
                    className="px-3 py-2 mb-1"
                    style={{ borderBottom: "1px solid var(--adm-border)" }}
                  >
                    <p
                      className="text-[14px] font-semibold truncate"
                      style={{ color: "var(--adm-text)" }}
                    >
                      {user?.name || "Admin"}
                    </p>
                    <p
                      className="text-[12px] truncate"
                      style={{ color: "var(--adm-muted)" }}
                    >
                      {user?.email}
                    </p>
                  </div>
                  <NavLink
                    to="/admin/profile"
                    role="menuitem"
                    onClick={() => setProfileOpen(false)}
                    className="adm-focus flex items-center gap-2 px-3 py-2 rounded-[6px] text-[14px] hover:bg-[var(--adm-surface-muted)]"
                    style={{ color: "var(--adm-text)" }}
                  >
                    <UserCircle className="w-4 h-4 shrink-0" />
                    Profile
                  </NavLink>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="adm-focus w-full flex items-center gap-2 px-3 py-2 rounded-[6px] text-[14px] hover:bg-[var(--adm-danger-soft)]"
                    style={{ color: "var(--adm-danger)" }}
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 w-full px-4 py-5 lg:px-6 lg:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
