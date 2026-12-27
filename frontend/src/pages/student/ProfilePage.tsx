import { useState, type FormEvent } from "react";
import { apiRequest, setCsrfToken } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Badge, Card, ErrorBanner } from "../../components/common/UI";

export function ProfilePage({ isAdmin = false }: { isAdmin?: boolean }) {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (isAdmin) return;
    setSavingProfile(true);
    try {
      await apiRequest("/student/profile", {
        method: "PATCH",
        body: { name: name.trim() },
      });
      await refreshUser();
      showToast("प्रोफाइल अद्ययावत झाले!", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "अद्ययावत करता आले नाही.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwError("");
    if (newPassword.length < 10) {
      setPwError(
        isAdmin
          ? "New password must be at least 10 characters."
          : "नवीन पासवर्ड किमान 10 अक्षरांचा असावा.",
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError(
        isAdmin
          ? "Passwords do not match."
          : "नवीन पासवर्ड जुळत नाही.",
      );
      return;
    }
    setSavingPw(true);
    try {
      const res = await apiRequest<{ csrfToken: string }>("/auth/change-password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      setCsrfToken(res.csrfToken);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast(
        isAdmin ? "Password changed successfully." : "पासवर्ड यशस्वीरीत्या बदलला गेला!",
        "success",
      );
    } catch (err) {
      setPwError(err instanceof Error ? err.message : "पासवर्ड बदलता आला नाही.");
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {isAdmin ? "Admin Profile" : "माझे प्रोफाइल"}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isAdmin
            ? "Account details and password management."
            : "तुमची खाते माहिती आणि पासवर्ड व्यवस्थापन."}
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-lg">{user?.name}</p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
          <Badge tone={user?.role === "admin" ? "blue" : "indigo"}>
            {user?.role === "admin" ? "Admin" : "विद्यार्थी"}
          </Badge>
        </div>

        {!isAdmin && (
          <form onSubmit={handleUpdateProfile} className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <label className="block text-sm font-medium">नाव बदला</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-60"
            >
              {savingProfile ? "जतन होत आहे..." : "प्रोफाइल जतन करा"}
            </button>
          </form>
        )}
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-bold text-base">
          {isAdmin ? "Change Password" : "पासवर्ड बदला"}
        </h2>
        {pwError && <ErrorBanner message={pwError} />}
        <form onSubmit={handleChangePassword} className="space-y-3">
          <div>
            <label className="block text-xs font-medium mb-1">
              {isAdmin ? "Current Password" : "सध्याचा पासवर्ड"}
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              {isAdmin ? "New Password (min 10 chars)" : "नवीन पासवर्ड (किमान 10 अक्षरे)"}
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              {isAdmin ? "Confirm New Password" : "नवीन पासवर्ड पुन्हा टाका"}
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-60"
          >
            {savingPw
              ? isAdmin
                ? "Updating..."
                : "बदलत आहे..."
              : isAdmin
                ? "Update Password"
                : "पासवर्ड बदला"}
          </button>
        </form>
      </Card>
    </div>
  );
}
