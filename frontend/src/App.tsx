import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { StudentLayout } from "./layouts/StudentLayout";
import { AdminLayout } from "./layouts/AdminLayout";
import { Spinner } from "./components/common/UI";

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Spinner label="लोड होत आहे... (Loading...)" />
      </div>
    );
  }
  if (user) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin/dashboard" : "/student/dashboard"}
        replace
      />
    );
  }
  return <Navigate to="/login" replace />;
}

const LandingPage = lazy(() =>
  import("./pages/public/LandingPage").then((m) => ({ default: m.LandingPage })),
);
const LoginPage = lazy(() =>
  import("./pages/auth/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("./pages/auth/RegisterPage").then((m) => ({ default: m.RegisterPage })),
);

// Student
const StudentDashboard = lazy(() =>
  import("./pages/student/StudentDashboard").then((m) => ({ default: m.StudentDashboard })),
);
const StartExamPage = lazy(() =>
  import("./pages/student/StartExamPage").then((m) => ({ default: m.StartExamPage })),
);
const SubjectPracticePage = lazy(() =>
  import("./pages/student/SubjectPracticePage").then((m) => ({ default: m.SubjectPracticePage })),
);
const LiveExamPage = lazy(() =>
  import("./pages/student/LiveExamPage").then((m) => ({ default: m.LiveExamPage })),
);
const ResultPage = lazy(() =>
  import("./pages/student/ResultPage").then((m) => ({ default: m.ResultPage })),
);
const ReviewPage = lazy(() =>
  import("./pages/student/ReviewPage").then((m) => ({ default: m.ReviewPage })),
);
const HistoryPage = lazy(() =>
  import("./pages/student/HistoryPage").then((m) => ({ default: m.HistoryPage })),
);
const PerformancePage = lazy(() =>
  import("./pages/student/PerformancePage").then((m) => ({ default: m.PerformancePage })),
);
const IncorrectPracticePage = lazy(() =>
  import("./pages/student/IncorrectPracticePage").then((m) => ({ default: m.IncorrectPracticePage })),
);
const BookmarksPage = lazy(() =>
  import("./pages/student/BookmarksPage").then((m) => ({ default: m.BookmarksPage })),
);
const ProfilePage = lazy(() =>
  import("./pages/student/ProfilePage").then((m) => ({ default: m.ProfilePage })),
);

// Admin
const AdminDashboardPage = lazy(() =>
  import("./pages/admin/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage })),
);
const QuestionsPage = lazy(() =>
  import("./pages/admin/QuestionBankPage").then((m) => ({ default: m.QuestionBankPage })),
);
const SubjectsPage = lazy(() =>
  import("./pages/admin/SubjectsPage").then((m) => ({ default: m.SubjectsPage })),
);
const TopicsPage = lazy(() =>
  import("./pages/admin/TopicsPage").then((m) => ({ default: m.TopicsPage })),
);
const ExamsPage = lazy(() =>
  import("./pages/admin/ExamsPage").then((m) => ({ default: m.ExamsPage })),
);
const StudentsPage = lazy(() =>
  import("./pages/admin/StudentsPage").then((m) => ({ default: m.StudentsPage })),
);
const ResultsAdminPage = lazy(() =>
  import("./pages/admin/ResultsAdminPage").then((m) => ({ default: m.ResultsAdminPage })),
);
const AnalyticsPage = lazy(() =>
  import("./pages/admin/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage })),
);
const ImportQuestionsPage = lazy(() =>
  import("./pages/admin/ImportQuestionsPage").then((m) => ({ default: m.ImportQuestionsPage })),
);
const SettingsPage = lazy(() =>
  import("./pages/admin/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);
const AuditLogsPage = lazy(() =>
  import("./pages/admin/AuditLogsPage").then((m) => ({ default: m.AuditLogsPage })),
);

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <LanguageProvider>
            <BrowserRouter>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center">
                  <Spinner />
                </div>
              }
            >
              <Routes>
                {/* Public & Auth (Login opens first at /) */}
                <Route path="/" element={<RootRedirect />} />
                <Route path="/home" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                {/* Distraction-Free Live Exam */}
                <Route
                  path="/exam/:attemptId"
                  element={
                    <ProtectedRoute role="student">
                      <LiveExamPage />
                    </ProtectedRoute>
                  }
                />

                {/* Student Routes */}
                <Route
                  path="/student/dashboard"
                  element={<ProtectedRoute role="student"><StudentLayout><StudentDashboard /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/practice"
                  element={<ProtectedRoute role="student"><StudentLayout><StartExamPage defaultMode="practice" /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/mock-test"
                  element={<ProtectedRoute role="student"><StudentLayout><StartExamPage defaultMode="strict" /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/refresh"
                  element={<ProtectedRoute role="student"><StudentLayout><StartExamPage defaultMode="practice" isRefresh /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/subjects"
                  element={<ProtectedRoute role="student"><StudentLayout><SubjectPracticePage /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/history"
                  element={<ProtectedRoute role="student"><StudentLayout><HistoryPage /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/performance"
                  element={<ProtectedRoute role="student"><StudentLayout><PerformancePage /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/incorrect"
                  element={<ProtectedRoute role="student"><StudentLayout><IncorrectPracticePage /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/bookmarks"
                  element={<ProtectedRoute role="student"><StudentLayout><BookmarksPage /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/results/:attemptId"
                  element={<ProtectedRoute role="student"><StudentLayout><ResultPage /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/results/:attemptId/review"
                  element={<ProtectedRoute role="student"><StudentLayout><ReviewPage /></StudentLayout></ProtectedRoute>}
                />
                <Route
                  path="/student/profile"
                  element={<ProtectedRoute role="student"><StudentLayout><ProfilePage /></StudentLayout></ProtectedRoute>}
                />

                {/* Admin Routes */}
                <Route
                  path="/admin/dashboard"
                  element={<ProtectedRoute role="admin"><AdminLayout><AdminDashboardPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/questions"
                  element={<ProtectedRoute role="admin"><AdminLayout><QuestionsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/subjects"
                  element={<ProtectedRoute role="admin"><AdminLayout><SubjectsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/topics"
                  element={<ProtectedRoute role="admin"><AdminLayout><TopicsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/exams"
                  element={<ProtectedRoute role="admin"><AdminLayout><ExamsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/students"
                  element={<ProtectedRoute role="admin"><AdminLayout><StudentsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/results"
                  element={<ProtectedRoute role="admin"><AdminLayout><ResultsAdminPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/analytics"
                  element={<ProtectedRoute role="admin"><AdminLayout><AnalyticsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/import"
                  element={<ProtectedRoute role="admin"><AdminLayout><ImportQuestionsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/settings"
                  element={<ProtectedRoute role="admin"><AdminLayout><SettingsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/audit-logs"
                  element={<ProtectedRoute role="admin"><AdminLayout><AuditLogsPage /></AdminLayout></ProtectedRoute>}
                />
                <Route
                  path="/admin/profile"
                  element={<ProtectedRoute role="admin"><AdminLayout><ProfilePage isAdmin /></AdminLayout></ProtectedRoute>}
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
          </LanguageProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
export default App;
