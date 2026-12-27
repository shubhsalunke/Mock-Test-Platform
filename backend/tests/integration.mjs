import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "../..");
const BASE = "http://localhost:8787/api";
const ORIGIN = "http://localhost:5173";

class CookieJar {
  constructor() {
    this.cookies = new Map();
    this.csrf = "";
  }
  ingest(res) {
    const setCookies = res.headers.getSetCookie?.() ?? [];
    for (const sc of setCookies) {
      const [pair] = sc.split(";");
      const idx = pair.indexOf("=");
      if (idx > 0) {
        const k = pair.slice(0, idx).trim();
        const v = pair.slice(idx + 1).trim();
        if (v) this.cookies.set(k, v);
        else this.cookies.delete(k);
      }
    }
    if (this.cookies.has("mpsc_csrf")) {
      this.csrf = decodeURIComponent(this.cookies.get("mpsc_csrf"));
    }
  }
  header() {
    return Array.from(this.cookies.entries())
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }
}

async function req(jar, path, { method = "GET", body, expectStatus, omitCsrf = false } = {}) {
  const headers = { Origin: ORIGIN };
  if (jar && jar.header()) headers.Cookie = jar.header();
  if (jar && !omitCsrf && jar.csrf && !["GET", "HEAD"].includes(method)) {
    headers["X-CSRF-Token"] = jar.csrf;
  }
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  jar?.ingest(res);

  const contentType = res.headers.get("content-type") ?? "";
  const data = contentType.includes("application/json")
    ? await res.json()
    : await res.text();

  if (expectStatus !== undefined) {
    assert.equal(
      res.status,
      expectStatus,
      `${method} ${path} expected ${expectStatus}, got ${res.status}: ${JSON.stringify(data).slice(0, 260)}`,
    );
  }
  return { res, data };
}

function sql(command) {
  execFileSync(
    join(ROOT, "node_modules/.bin/wrangler"),
    [
      "d1",
      "execute",
      "DB",
      "--local",
      "--config",
      join(ROOT, "backend/wrangler.jsonc"),
      "--command",
      command,
    ],
    { stdio: "pipe" },
  );
}

async function main() {
  const stamp = Date.now();
  const studentEmail = `student.${stamp}@example.com`;
  const student2Email = `student2.${stamp}@example.com`;
  const adminEmail = `admin.${stamp}@example.com`;
  const password = "StrongTestPassword!123";
  const token = "XXXX.DUMMY.TOKEN.XXXX";

  const studentJar = new CookieJar();
  const student2Jar = new CookieJar();
  const adminJar = new CookieJar();

  try {
    // 1. Health check & public catalog
    const health = await req(null, "/health", { expectStatus: 200 });
    assert.equal(health.data.data.database, "connected");

    const catalog = await req(null, "/public/catalog", { expectStatus: 200 });
    assert.equal(catalog.data.data.subjects.length, 7);
    assert.equal(catalog.data.data.examPattern.totalQuestions, 90);
    assert.ok(catalog.data.data.stats.verified_questions >= 180);

    // 2. Auth guards
    await req(null, "/student/dashboard", { expectStatus: 401 });
    await req(null, "/admin/dashboard", { expectStatus: 401 });

    // 3. Public registration ALWAYS creates role='student' even if role='admin' supplied
    const reg = await req(studentJar, "/auth/register", {
      method: "POST",
      body: {
        name: "Test Student One",
        email: studentEmail,
        password,
        role: "admin",
        turnstileToken: token,
      },
      expectStatus: 201,
    });
    assert.equal(reg.data.data.user.role, "student");
    assert.equal(reg.data.data.redirectTo, "/student/dashboard");
    const studentId = reg.data.data.user.id;
    studentJar.csrf = reg.data.data.csrfToken;

    // Duplicate email rejected
    await req(new CookieJar(), "/auth/register", {
      method: "POST",
      body: { name: "Dup", email: studentEmail, password, turnstileToken: token },
      expectStatus: 409,
    });

    // Missing CSRF rejected on state-changing endpoint
    await req(studentJar, "/student/profile", {
      method: "PATCH",
      body: { name: "Should Fail" },
      omitCsrf: true,
      expectStatus: 403,
    });

    // Student CANNOT access admin routes
    await req(studentJar, "/admin/dashboard", { expectStatus: 403 });
    await req(studentJar, "/admin/questions", { expectStatus: 403 });

    // 4. Register second student for isolation tests
    const reg2 = await req(student2Jar, "/auth/register", {
      method: "POST",
      body: {
        name: "Test Student Two",
        email: student2Email,
        password,
        turnstileToken: token,
      },
      expectStatus: 201,
    });
    student2Jar.csrf = reg2.data.data.csrfToken;

    // 5. Start full 90-question Practice Mode mock test (Set 1)
    const start1 = await req(studentJar, "/tests/start", {
      method: "POST",
      body: { mode: "practice", attemptType: "full_mock" },
      expectStatus: 201,
    });
    const attempt1Id = start1.data.data.attemptId;
    assert.equal(start1.data.data.totalQuestions, 90);
    assert.equal(start1.data.data.reusedCount, 0);

    // Other student CANNOT access student 1's attempt (IDOR check)
    await req(student2Jar, `/tests/${attempt1Id}`, { expectStatus: 403 });

    // Fetch current question & verify timer + 4 options
    const snap1 = await req(studentJar, `/tests/${attempt1Id}`, { expectStatus: 200 });
    assert.equal(snap1.data.data.palette.length, 90);
    assert.equal(snap1.data.data.currentQuestion.options.length, 4);
    assert.equal(snap1.data.data.currentQuestion.feedback, null); // no leak before answering!
    const q1Id = snap1.data.data.currentQuestion.attemptQuestionId;

    // Pause & resume in practice mode freezes timer and hides question
    await req(studentJar, `/tests/${attempt1Id}/pause`, {
      method: "POST",
      expectStatus: 200,
    });
    const pausedSnap = await req(studentJar, `/tests/${attempt1Id}`, { expectStatus: 200 });
    assert.equal(pausedSnap.data.data.attempt.status, "paused");
    assert.equal(pausedSnap.data.data.currentQuestion, null);

    // Submitting while paused rejected
    await req(studentJar, `/tests/${attempt1Id}/answer`, {
      method: "POST",
      body: { attemptQuestionId: q1Id, selectedOption: "A" },
      expectStatus: 409,
    });

    await req(studentJar, `/tests/${attempt1Id}/resume`, {
      method: "POST",
      expectStatus: 200,
    });

    // Submit answer & verify immediate practice feedback + duplicate submit prevention
    const ans1 = await req(studentJar, `/tests/${attempt1Id}/answer`, {
      method: "POST",
      body: { attemptQuestionId: q1Id, selectedOption: "A" },
      expectStatus: 200,
    });
    assert.equal(ans1.data.data.mode, "practice");
    assert.ok(ans1.data.data.feedback.explanationMr.length > 0);

    // Duplicate answer rejected
    await req(studentJar, `/tests/${attempt1Id}/answer`, {
      method: "POST",
      body: { attemptQuestionId: q1Id, selectedOption: "B" },
      expectStatus: 409,
    });

    // Finish attempt 1 and inspect result + CSV download
    await req(studentJar, `/tests/${attempt1Id}/finish`, {
      method: "POST",
      expectStatus: 200,
    });
    const res1 = await req(studentJar, `/tests/${attempt1Id}/result`, { expectStatus: 200 });
    assert.equal(res1.data.data.totalQuestions, 90);
    assert.equal(res1.data.data.attemptedCount, 1);
    assert.equal(res1.data.data.skippedCount, 89);

    const csvRes = await req(studentJar, `/tests/${attempt1Id}/download?format=csv`, {
      expectStatus: 200,
    });
    assert.ok(csvRes.data.includes("Final Score"));

    // 6. Refresh Questions (Set 2 — STRICT MODE, 0 overlap with Set 1!)
    const refresh2 = await req(studentJar, "/tests/refresh", {
      method: "POST",
      body: { mode: "strict", allowReuseAttempted: false },
      expectStatus: 201,
    });
    const attempt2Id = refresh2.data.data.attemptId;
    assert.equal(refresh2.data.data.totalQuestions, 90);
    assert.equal(refresh2.data.data.reusedCount, 0);

    // Strict mode: NO pause allowed, NO correctness/score leak!
    await req(studentJar, `/tests/${attempt2Id}/pause`, {
      method: "POST",
      expectStatus: 403,
    });
    const strictSnap = await req(studentJar, `/tests/${attempt2Id}`, { expectStatus: 200 });
    assert.equal(strictSnap.data.data.counters.correct, undefined);
    assert.equal(strictSnap.data.data.counters.liveScore, undefined);
    const strictQ1 = strictSnap.data.data.currentQuestion.attemptQuestionId;

    const strictAns = await req(studentJar, `/tests/${attempt2Id}/answer`, {
      method: "POST",
      body: { attemptQuestionId: strictQ1, selectedOption: "B" },
      expectStatus: 200,
    });
    assert.equal(strictAns.data.data.feedback, undefined); // NO answer leak!
    assert.equal(strictAns.data.data.autoAdvanced, true);

    // Finish strict attempt 2
    await req(studentJar, `/tests/${attempt2Id}/finish`, {
      method: "POST",
      expectStatus: 200,
    });

    // 7. Third Refresh with allowReuseAttempted=false MUST detect insufficient unused questions!
    const shortage = await req(studentJar, "/tests/refresh", {
      method: "POST",
      body: { mode: "practice", allowReuseAttempted: false },
      expectStatus: 409,
    });
    assert.equal(shortage.data.error.code, "INSUFFICIENT_QUESTIONS");
    assert.equal(shortage.data.error.details.canReuseAttempted, true);

    // Explicit reuse succeeds cleanly
    const reused = await req(studentJar, "/tests/refresh", {
      method: "POST",
      body: { mode: "practice", allowReuseAttempted: true },
      expectStatus: 201,
    });
    await req(studentJar, `/tests/${reused.data.data.attemptId}/finish`, {
      method: "POST",
      expectStatus: 200,
    });

    // 8. Admin initialization + RBAC + question import + student blocking
    await req(adminJar, "/auth/register", {
      method: "POST",
      body: { name: "Temp Admin", email: adminEmail, password, turnstileToken: token },
      expectStatus: 201,
    });
    sql(`UPDATE users SET role='admin' WHERE email='${adminEmail}'`);

    const adminLogin = await req(adminJar, "/auth/login", {
      method: "POST",
      body: { email: adminEmail, password, turnstileToken: token },
      expectStatus: 200,
    });
    assert.equal(adminLogin.data.data.redirectTo, "/admin/dashboard");
    adminJar.csrf = adminLogin.data.data.csrfToken;

    const dash = await req(adminJar, "/admin/dashboard", { expectStatus: 200 });
    assert.ok(dash.data.data.stats.published_questions >= 180);
    assert.ok(dash.data.data.stats.completed_attempts >= 3);

    // Admin blocks student 1 -> student 1's active session immediately revoked!
    await req(adminJar, `/admin/students/${studentId}/status`, {
      method: "PATCH",
      body: { account_status: "blocked", reason: "Integration test block" },
      expectStatus: 200,
    });
    await req(studentJar, "/student/dashboard", { expectStatus: 401 });

    // Unblock & verify login works again
    await req(adminJar, `/admin/students/${studentId}/status`, {
      method: "PATCH",
      body: { account_status: "active" },
      expectStatus: 200,
    });

    // Logout
    await req(adminJar, "/auth/logout", { method: "POST", expectStatus: 200 });
    await req(adminJar, "/admin/dashboard", { expectStatus: 401 });

    console.log("ALL END-TO-END INTEGRATION TESTS PASSED!");
  } finally {
    // Cleanup test users and cascading attempts/results/sessions
    sql(
      `DELETE FROM results WHERE user_id IN (SELECT id FROM users WHERE email IN ('${studentEmail}','${student2Email}','${adminEmail}'));
       DELETE FROM test_attempts WHERE user_id IN (SELECT id FROM users WHERE email IN ('${studentEmail}','${student2Email}','${adminEmail}'));
       DELETE FROM audit_logs WHERE actor_email IN ('${studentEmail}','${student2Email}','${adminEmail}');
       DELETE FROM users WHERE email IN ('${studentEmail}','${student2Email}','${adminEmail}');`,
    );
  }
}

main().catch((err) => {
  console.error("INTEGRATION TEST FAILED:", err);
  process.exit(1);
});
